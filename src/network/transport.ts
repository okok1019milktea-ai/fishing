import { Peer, DataConnection } from 'peerjs';
import { ChatMessage, FishingPhase, NetEnvelope, RoomPeerState } from '../types/game';
import {
  MAX_ROOM_PLAYERS,
  PROTOCOL_VERSION,
  RECONNECT_GRACE_MS,
  createEnvelope,
  isValidEnvelope,
  sanitizeText,
} from './protocol';

export interface MultiplayerSnapshot {
  connected: boolean;
  isHost: boolean;
  hostPeerId: string | null;
  myPeerId: string | null;
  roomId: string | null;
  status: 'idle' | 'connecting' | 'connected' | 'error';
  errorMessage: string | null;
  peers: RoomPeerState[];
  chat: ChatMessage[];
}

type Listener = (snapshot: MultiplayerSnapshot) => void;

/**
 * Host-star PeerJS WebRTC transport (max 4 players, casual/unranked).
 * Degrades cleanly to offline/local mode if WebRTC signaling is unreachable.
 */
export class PeerJsTransport {
  private peer: Peer | null = null;
  private connections = new Map<string, DataConnection>(); // playerId -> conn (host)
  private hostConn: DataConnection | null = null; // guest -> host
  private seq = 0;
  private ack = 0;
  private roomEpoch = 1;
  private myPlayerId = '';
  private myName = 'Ngư thủ';
  private lastChatAt = 0;
  private heartbeatTimer: number | null = null;
  private listeners = new Set<Listener>();

  public state: MultiplayerSnapshot = {
    connected: false,
    isHost: false,
    hostPeerId: null,
    myPeerId: null,
    roomId: null,
    status: 'idle',
    errorMessage: null,
    peers: [],
    chat: [],
  };

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    const snap: MultiplayerSnapshot = {
      ...this.state,
      peers: [...this.state.peers],
      chat: [...this.state.chat],
    };
    this.listeners.forEach((l) => l(snap));
  }

  private pushSystemChat(text: string) {
    this.state.chat = [
      ...this.state.chat,
      {
        id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fromPlayerId: 'system',
        fromName: 'System',
        text: sanitizeText(text, 150),
        sentAt: Date.now(),
        system: true,
      },
    ].slice(-60);
  }

  hostRoom(localPlayer: Omit<RoomPeerState, 'isHost' | 'lastSeen' | 'pingMs' | 'status'>): void {
    this.disconnect();
    this.myPlayerId = localPlayer.playerId;
    this.myName = localPlayer.displayName;
    const roomId = `HWF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    this.state = {
      connected: false,
      isHost: true,
      hostPeerId: null,
      myPeerId: null,
      roomId,
      status: 'connecting',
      errorMessage: null,
      peers: [
        {
          ...localPlayer,
          isHost: true,
          lastSeen: Date.now(),
          pingMs: 0,
          status: 'online',
        },
      ],
      chat: [],
    };
    this.emit();

    try {
      const peer = new Peer();
      this.peer = peer;

      peer.on('open', (id) => {
        this.state.myPeerId = id;
        this.state.hostPeerId = id;
        this.state.connected = true;
        this.state.status = 'connected';
        this.pushSystemChat(`Phòng ${roomId} đã mở (tối đa 4 người, Casual).`);
        this.startHeartbeat();
        this.emit();
      });

      peer.on('connection', (conn) => {
        this.handleIncomingGuest(conn);
      });

      peer.on('error', (err) => {
        this.state.status = 'error';
        this.state.errorMessage = `PeerJS: ${err.message || 'Không thể kết nối máy chủ tín hiệu.'}`;
        this.emit();
      });
    } catch (e) {
      this.state.status = 'error';
      this.state.errorMessage = e instanceof Error ? e.message : 'WebRTC không khả dụng.';
      this.emit();
    }
  }

  joinRoom(
    hostPeerId: string,
    localPlayer: Omit<RoomPeerState, 'isHost' | 'lastSeen' | 'pingMs' | 'status'>,
    roomIdHint?: string
  ): void {
    this.disconnect();
    this.myPlayerId = localPlayer.playerId;
    this.myName = localPlayer.displayName;

    this.state = {
      connected: false,
      isHost: false,
      hostPeerId,
      myPeerId: null,
      roomId: roomIdHint ?? hostPeerId.slice(0, 8),
      status: 'connecting',
      errorMessage: null,
      peers: [],
      chat: [],
    };
    this.emit();

    try {
      const peer = new Peer();
      this.peer = peer;

      peer.on('open', (myId) => {
        this.state.myPeerId = myId;
        const conn = peer.connect(hostPeerId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          this.sendToHost('HELLO', {
            player: { ...localPlayer, isHost: false, lastSeen: Date.now(), pingMs: 0, status: 'online' },
            protocolVersion: PROTOCOL_VERSION,
          });
        });

        conn.on('data', (raw) => this.handleGuestData(raw));

        conn.on('close', () => {
          this.state.connected = false;
          this.state.status = 'idle';
          this.pushSystemChat('Đã ngắt kết nối khỏi host.');
          this.emit();
        });

        conn.on('error', (err) => {
          this.state.status = 'error';
          this.state.errorMessage = `Kết nối thất bại: ${err.message || 'host không phản hồi'}`;
          this.emit();
        });
      });

      peer.on('error', (err) => {
        this.state.status = 'error';
        this.state.errorMessage = `PeerJS: ${err.message || 'Không tìm thấy phòng host.'}`;
        this.emit();
      });
    } catch (e) {
      this.state.status = 'error';
      this.state.errorMessage = e instanceof Error ? e.message : 'WebRTC không khả dụng.';
      this.emit();
    }
  }

  private handleIncomingGuest(conn: DataConnection) {
    let boundPlayerId = '';
    conn.on('data', (raw) => {
      if (!isValidEnvelope(raw)) return;
      this.ack = Math.max(this.ack, raw.seq);
      const roomId = this.state.roomId ?? 'HWF';

      if (raw.type === 'HELLO') {
        const p = (raw.payload as { player?: RoomPeerState }).player;
        if (!p || !p.playerId) return;
        const alreadyIdx = this.state.peers.findIndex((x) => x.playerId === p.playerId);
        if (alreadyIdx < 0 && this.state.peers.length >= MAX_ROOM_PLAYERS) {
          conn.send(createEnvelope(roomId, this.roomEpoch, this.myPlayerId, ++this.seq, this.ack, 'REJECT', { reason: 'ROOM_FULL' }));
          setTimeout(() => conn.close(), 120);
          return;
        }
        boundPlayerId = p.playerId;
        this.connections.set(boundPlayerId, conn);
        const safePeer: RoomPeerState = {
          ...p,
          displayName: sanitizeText(p.displayName || 'Guest', 24),
          isHost: false,
          lastSeen: Date.now(),
          pingMs: Math.max(0, Date.now() - raw.sentAt),
          status: 'online',
        };
        if (alreadyIdx >= 0) this.state.peers[alreadyIdx] = safePeer;
        else this.state.peers.push(safePeer);
        this.pushSystemChat(`${safePeer.displayName} đã vào phòng.`);
        conn.send(
          createEnvelope(roomId, this.roomEpoch, this.myPlayerId, ++this.seq, this.ack, 'WELCOME', {
            roomId,
            peers: this.state.peers,
            chat: this.state.chat,
          })
        );
        this.broadcastSnapshot();
        this.emit();
        return;
      }

      if (raw.type === 'PLAYER_STATE') {
        const upd = raw.payload as Partial<RoomPeerState>;
        const idx = this.state.peers.findIndex((x) => x.playerId === raw.fromPlayerId);
        if (idx >= 0) {
          this.state.peers[idx] = {
            ...this.state.peers[idx],
            x: typeof upd.x === 'number' ? upd.x : this.state.peers[idx].x,
            y: typeof upd.y === 'number' ? upd.y : this.state.peers[idx].y,
            facing: upd.facing === -1 ? -1 : 1,
            moving: Boolean(upd.moving),
            islandId: upd.islandId ?? this.state.peers[idx].islandId,
            fishingPhase: upd.fishingPhase ?? this.state.peers[idx].fishingPhase,
            rodId: upd.rodId ?? this.state.peers[idx].rodId,
            level: upd.level ?? this.state.peers[idx].level,
            rodPower: upd.rodPower ?? this.state.peers[idx].rodPower,
            skinSummary: upd.skinSummary ?? this.state.peers[idx].skinSummary,
            lastSeen: Date.now(),
            pingMs: Math.max(0, Date.now() - raw.sentAt),
            status: 'online',
          };
          this.broadcastSnapshot();
          this.emit();
        }
      } else if (raw.type === 'READY_STATE') {
        const ready = Boolean((raw.payload as { ready?: boolean }).ready);
        const idx = this.state.peers.findIndex((x) => x.playerId === raw.fromPlayerId);
        if (idx >= 0) {
          this.state.peers[idx] = { ...this.state.peers[idx], ready };
          this.broadcastSnapshot();
          this.emit();
        }
      } else if (raw.type === 'CHAT_MESSAGE') {
        const text = sanitizeText(String((raw.payload as { text?: string }).text ?? ''));
        if (!text) return;
        const sender = this.state.peers.find((x) => x.playerId === raw.fromPlayerId);
        const msg: ChatMessage = {
          id: raw.messageId,
          fromPlayerId: raw.fromPlayerId,
          fromName: sender?.displayName ?? 'Guest',
          text,
          sentAt: Date.now(),
        };
        this.state.chat = [...this.state.chat, msg].slice(-60);
        this.broadcast('CHAT_MESSAGE', msg);
        this.emit();
      } else if (raw.type === 'HEARTBEAT') {
        const idx = this.state.peers.findIndex((x) => x.playerId === raw.fromPlayerId);
        if (idx >= 0) {
          this.state.peers[idx] = { ...this.state.peers[idx], lastSeen: Date.now(), status: 'online' };
        }
      } else if (raw.type === 'LEAVE') {
        this.removeGuest(raw.fromPlayerId, 'đã rời phòng.');
      }
    });

    conn.on('close', () => {
      if (boundPlayerId) {
        const idx = this.state.peers.findIndex((x) => x.playerId === boundPlayerId);
        if (idx >= 0) {
          this.state.peers[idx] = { ...this.state.peers[idx], status: 'reconnecting' };
          this.broadcastSnapshot();
          this.emit();
        }
      }
    });
  }

  private handleGuestData(raw: unknown) {
    if (!isValidEnvelope(raw)) return;
    this.ack = Math.max(this.ack, raw.seq);
    if (raw.type === 'WELCOME') {
      const p = raw.payload as { roomId: string; peers: RoomPeerState[]; chat: ChatMessage[] };
      this.state.connected = true;
      this.state.status = 'connected';
      this.state.roomId = p.roomId;
      this.state.peers = p.peers;
      this.state.chat = p.chat ?? [];
      this.startHeartbeat();
      this.emit();
    } else if (raw.type === 'REJECT') {
      this.state.status = 'error';
      this.state.errorMessage = 'Phòng đã đầy hoặc phiên bản không khớp.';
      this.emit();
    } else if (raw.type === 'ROOM_SNAPSHOT') {
      const p = raw.payload as { peers: RoomPeerState[] };
      if (Array.isArray(p.peers)) {
        this.state.peers = p.peers;
        this.emit();
      }
    } else if (raw.type === 'CHAT_MESSAGE') {
      const msg = raw.payload as ChatMessage;
      if (msg && msg.text && !this.state.chat.some((c) => c.id === msg.id)) {
        this.state.chat = [...this.state.chat, { ...msg, text: sanitizeText(msg.text) }].slice(-60);
        this.emit();
      }
    } else if (raw.type === 'KICK') {
      this.state.errorMessage = 'Bạn đã bị host mời ra khỏi phòng.';
      this.disconnect();
    }
  }

  private removeGuest(playerId: string, suffix: string) {
    const p = this.state.peers.find((x) => x.playerId === playerId);
    const conn = this.connections.get(playerId);
    if (conn) {
      try { conn.close(); } catch { /* ignore */ }
      this.connections.delete(playerId);
    }
    this.state.peers = this.state.peers.filter((x) => x.playerId !== playerId);
    if (p) this.pushSystemChat(`${p.displayName} ${suffix}`);
    this.broadcastSnapshot();
    this.emit();
  }

  kickPlayer(playerId: string) {
    if (!this.state.isHost) return;
    const conn = this.connections.get(playerId);
    if (conn) {
      try {
        conn.send(createEnvelope(this.state.roomId ?? 'HWF', this.roomEpoch, this.myPlayerId, ++this.seq, this.ack, 'KICK', { reason: 'HOST_KICK' }));
      } catch { /* ignore */ }
    }
    setTimeout(() => this.removeGuest(playerId, 'đã bị mời ra.'), 100);
  }

  updateLocalState(update: {
    islandId: string;
    x: number;
    y: number;
    facing?: 1 | -1;
    moving?: boolean;
    fishingPhase: FishingPhase;
    rodId: string;
    level: number;
    rodPower: number;
    skinSummary?: RoomPeerState['skinSummary'];
  }) {
    if (!this.state.connected) return;
    if (this.state.isHost) {
      const idx = this.state.peers.findIndex((p) => p.playerId === this.myPlayerId);
      if (idx >= 0) {
        this.state.peers[idx] = { ...this.state.peers[idx], ...update, lastSeen: Date.now(), status: 'online' };
      }
      this.broadcastSnapshot();
    } else {
      this.sendToHost('PLAYER_STATE', update);
    }
  }

  toggleReady() {
    if (!this.state.connected) return;
    const me = this.state.peers.find((p) => p.playerId === this.myPlayerId);
    const nextReady = !me?.ready;
    if (this.state.isHost) {
      const idx = this.state.peers.findIndex((p) => p.playerId === this.myPlayerId);
      if (idx >= 0) this.state.peers[idx] = { ...this.state.peers[idx], ready: nextReady };
      this.broadcastSnapshot();
      this.emit();
    } else {
      this.sendToHost('READY_STATE', { ready: nextReady });
    }
  }

  sendChat(rawText: string): boolean {
    if (!this.state.connected) return false;
    const now = Date.now();
    if (now - this.lastChatAt < 750) return false; // rate limit
    const text = sanitizeText(rawText);
    if (!text) return false;
    this.lastChatAt = now;

    if (this.state.isHost) {
      const msg: ChatMessage = {
        id: `msg_${this.myPlayerId}_${now}`,
        fromPlayerId: this.myPlayerId,
        fromName: this.myName,
        text,
        sentAt: now,
      };
      this.state.chat = [...this.state.chat, msg].slice(-60);
      this.broadcast('CHAT_MESSAGE', msg);
      this.emit();
    } else {
      this.sendToHost('CHAT_MESSAGE', { text });
    }
    return true;
  }

  private broadcast(type: NetEnvelope['type'], payload: unknown) {
    const roomId = this.state.roomId ?? 'HWF';
    const env = createEnvelope(roomId, this.roomEpoch, this.myPlayerId, ++this.seq, this.ack, type, payload);
    this.connections.forEach((conn) => {
      if (conn.open) {
        try { conn.send(env); } catch { /* ignore */ }
      }
    });
  }

  private broadcastSnapshot() {
    this.broadcast('ROOM_SNAPSHOT', { peers: this.state.peers });
  }

  private sendToHost(type: NetEnvelope['type'], payload: unknown) {
    if (!this.hostConn || !this.hostConn.open) return;
    const env = createEnvelope(this.state.roomId ?? 'HWF', this.roomEpoch, this.myPlayerId, ++this.seq, this.ack, type, payload);
    try { this.hostConn.send(env); } catch { /* ignore */ }
  }

  private startHeartbeat() {
    if (this.heartbeatTimer !== null) clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = window.setInterval(() => {
      if (!this.state.connected) return;
      if (this.state.isHost) {
        const now = Date.now();
        let changed = false;
        const kept: RoomPeerState[] = [];
        for (const p of this.state.peers) {
          if (p.isHost) {
            kept.push({ ...p, lastSeen: now });
          } else if (now - p.lastSeen > RECONNECT_GRACE_MS) {
            this.connections.get(p.playerId)?.close();
            this.connections.delete(p.playerId);
            this.pushSystemChat(`${p.displayName} mất kết nối (hết 10s chờ).`);
            changed = true;
          } else {
            kept.push(p);
          }
        }
        if (changed) {
          this.state.peers = kept;
          this.broadcastSnapshot();
          this.emit();
        }
      } else {
        this.sendToHost('HEARTBEAT', {});
      }
    }, 2500);
  }

  disconnect() {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (!this.state.isHost && this.hostConn?.open) {
      try { this.sendToHost('LEAVE', {}); } catch { /* ignore */ }
    }
    this.connections.forEach((c) => { try { c.close(); } catch { /* ignore */ } });
    this.connections.clear();
    if (this.hostConn) { try { this.hostConn.close(); } catch { /* ignore */ } this.hostConn = null; }
    if (this.peer) { try { this.peer.destroy(); } catch { /* ignore */ } this.peer = null; }
    this.state = {
      connected: false,
      isHost: false,
      hostPeerId: null,
      myPeerId: null,
      roomId: null,
      status: 'idle',
      errorMessage: null,
      peers: [],
      chat: [],
    };
    this.emit();
  }
}

export const peerTransport = new PeerJsTransport();

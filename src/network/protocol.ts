import { NetEnvelope, NetMessageType } from '../types/game';

export const PROTOCOL_VERSION = 1;
export const MAX_MESSAGE_BYTES = 32 * 1024; // 32 KB limit per Chapter 01
export const MAX_CHAT_LENGTH = 150;
export const MAX_ROOM_PLAYERS = 4;
export const RECONNECT_GRACE_MS = 10_000;

const ALLOWED_TYPES = new Set<NetMessageType>([
  'HELLO',
  'WELCOME',
  'REJECT',
  'HEARTBEAT',
  'PLAYER_STATE',
  'ROOM_SNAPSHOT',
  'READY_STATE',
  'ISLAND_VOTE',
  'CHAT_MESSAGE',
  'KICK',
  'LEAVE',
]);

export function sanitizeText(input: string, maxLen = MAX_CHAT_LENGTH): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function createEnvelope<T>(
  roomId: string,
  roomEpoch: number,
  fromPlayerId: string,
  seq: number,
  ack: number,
  type: NetMessageType,
  payload: T
): NetEnvelope<T> {
  return {
    v: PROTOCOL_VERSION,
    roomId,
    roomEpoch,
    fromPlayerId,
    seq,
    ack,
    messageId: `${fromPlayerId}_${seq}_${Date.now()}`,
    type,
    sentAt: Date.now(),
    payload,
  };
}

export function isValidEnvelope(data: unknown): data is NetEnvelope {
  if (!data || typeof data !== 'object') return false;
  const e = data as Record<string, unknown>;
  if (e.v !== PROTOCOL_VERSION) return false;
  if (typeof e.roomId !== 'string' || typeof e.fromPlayerId !== 'string') return false;
  if (typeof e.seq !== 'number' || typeof e.sentAt !== 'number') return false;
  if (typeof e.type !== 'string' || !ALLOWED_TYPES.has(e.type as NetMessageType)) return false;
  try {
    const size = JSON.stringify(data).length * 2;
    if (size > MAX_MESSAGE_BYTES) return false;
  } catch {
    return false;
  }
  return true;
}

export function buildInviteUrl(hostPeerId: string, roomId: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('host', hostPeerId);
  url.searchParams.set('room', roomId);
  url.searchParams.set('v', String(PROTOCOL_VERSION));
  return url.toString();
}

export function parseInviteInput(raw: string): { hostPeerId: string; roomId?: string } | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.includes('host=')) {
    try {
      const url = new URL(s.startsWith('http') ? s : `https://local.test/?${s.replace(/^\?/, '')}`);
      const host = url.searchParams.get('host');
      const room = url.searchParams.get('room') ?? undefined;
      if (host) return { hostPeerId: host.trim(), roomId: room };
    } catch { /* fall through */ }
  }
  return { hostPeerId: s };
}

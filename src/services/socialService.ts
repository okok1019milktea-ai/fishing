import {
  collection,
  deleteDoc,
  doc,
  endAt,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAt,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { CustomSkinConfig, PlayerProfile } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebaseClient';

export const RENAME_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export interface SkinSummary {
  skin: string;
  hair: string;
  outfit: string;
  accent: string;
  hat: string;
  scarf: string;
  aura: string;
  rodGlow: string;
  hatStyle: CustomSkinConfig['hatStyle'];
  hairStyle: CustomSkinConfig['hairStyle'];
  robeStyle: CustomSkinConfig['robeStyle'];
  auraEnabled: boolean;
}

export interface PublicProfileDoc {
  uid: string;
  displayName: string;
  nameLower: string;
  level: number;
  rodPower: number;
  equippedRodId: string;
  skinSummary: SkinSummary;
  photoUrl?: string;
  hasRenamed: boolean;
  lastNameChangedAtMs: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface FriendRequestDoc {
  id: string;
  fromUid: string;
  toUid: string;
  fromName: string;
  toName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface FriendshipDoc {
  id: string;
  uidA: string;
  uidB: string;
  participants: [string, string];
  createdAtMs: number;
}

export interface PartyInviteDoc {
  id: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  hostPeerId: string;
  roomId: string;
  createdAtMs: number;
}

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export function clampColor(raw: string | undefined, fallback: string): string {
  const s = (raw ?? fallback).trim();
  if (s.length >= 4 && s.length <= 16) return s;
  return fallback;
}

export function toSkinSummary(skin: CustomSkinConfig): SkinSummary {
  return {
    skin: clampColor(skin.colors.skin, '#f3d2be'),
    hair: clampColor(skin.colors.hair, '#1c2432'),
    outfit: clampColor(skin.colors.outfit, '#2f4868'),
    accent: clampColor(skin.colors.accent, '#e0b158'),
    hat: clampColor(skin.colors.hat, '#c89b52'),
    scarf: clampColor(skin.colors.scarf, '#b83b3b'),
    aura: clampColor(skin.colors.aura, '#f2cf78'),
    rodGlow: clampColor(skin.colors.rodGlow, '#67e8f9'),
    hatStyle: skin.hatStyle,
    hairStyle: skin.hairStyle,
    robeStyle: skin.robeStyle,
    auraEnabled: Boolean(skin.auraEnabled),
  };
}

export function sanitizeDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 24);
}

export function getSortedPairId(a: string, b: string): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function getRenameCooldownRemainingMs(pub: PublicProfileDoc | null): number {
  if (!pub || !pub.hasRenamed) return 0;
  const unlockAt = pub.lastNameChangedAtMs + RENAME_COOLDOWN_MS;
  return Math.max(0, unlockAt - Date.now());
}

export function formatCooldownDuration(ms: number): string {
  if (ms <= 0) return '0s';
  const totalSec = Math.ceil(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

function mapPublicProfile(id: string, data: Record<string, unknown>): PublicProfileDoc {
  const sk = (data.skinSummary ?? {}) as Partial<SkinSummary>;
  return {
    uid: String(data.uid ?? id),
    displayName: String(data.displayName ?? 'Ngư thủ'),
    nameLower: String(data.nameLower ?? '').toLowerCase(),
    level: Math.max(1, Math.floor(Number(data.level ?? 1))),
    rodPower: Math.max(0, Number(data.rodPower ?? 0)),
    equippedRodId: String(data.equippedRodId ?? 'ROD-001'),
    skinSummary: {
      skin: clampColor(sk.skin, '#f3d2be'),
      hair: clampColor(sk.hair, '#1c2432'),
      outfit: clampColor(sk.outfit, '#2f4868'),
      accent: clampColor(sk.accent, '#e0b158'),
      hat: clampColor(sk.hat, '#c89b52'),
      scarf: clampColor(sk.scarf, '#b83b3b'),
      aura: clampColor(sk.aura, '#f2cf78'),
      rodGlow: clampColor(sk.rodGlow, '#67e8f9'),
      hatStyle: sk.hatStyle ?? 'conical',
      hairStyle: sk.hairStyle ?? 'short',
      robeStyle: sk.robeStyle ?? 'martial',
      auraEnabled: Boolean(sk.auraEnabled),
    },
    photoUrl: typeof data.photoUrl === 'string' && data.photoUrl ? data.photoUrl : undefined,
    hasRenamed: Boolean(data.hasRenamed),
    lastNameChangedAtMs: tsToMs(data.lastNameChangedAt),
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

function safePhotoUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') && trimmed.length <= 512) return trimmed;
  return '';
}

export async function getPublicProfile(uid: string): Promise<PublicProfileDoc | null> {
  const cleanUid = uid.trim();
  if (!cleanUid || !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) return null;
  const path = `publicProfiles/${cleanUid}`;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', cleanUid));
    if (!snap.exists()) return null;
    return mapPublicProfile(snap.id, snap.data() as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function ensurePublicProfile(
  uid: string,
  fallbackDisplayName: string,
  photoUrl: string | null | undefined,
  localProfile: PlayerProfile,
  rodPower: number
): Promise<PublicProfileDoc> {
  const path = `publicProfiles/${uid}`;
  const existing = await getPublicProfile(uid);
  const safeLevel = Math.min(99999, Math.max(1, Math.floor(localProfile.level || 1)));
  const safePower = Math.min(1_000_000_000_000, Math.max(0, Math.floor(rodPower || 0)));
  const safeRodId = (localProfile.equippedRodId || 'ROD-001').slice(0, 64);
  const skinSummary = toSkinSummary(localProfile.customSkin);
  const cleanPhoto = safePhotoUrl(photoUrl);

  if (!existing) {
    const rawName = sanitizeDisplayName(fallbackDisplayName || localProfile.displayName || 'Ngư thủ mới');
    const displayName = rawName.length >= 2 ? rawName : 'Ngư thủ mới';
    const payload: Record<string, unknown> = {
      uid,
      displayName,
      nameLower: displayName.toLowerCase(),
      level: safeLevel,
      rodPower: safePower,
      equippedRodId: safeRodId,
      skinSummary,
      photoUrl: cleanPhoto,
      hasRenamed: false,
      lastNameChangedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'publicProfiles', uid), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
    return (await getPublicProfile(uid))!;
  }

  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      level: safeLevel,
      rodPower: safePower,
      equippedRodId: safeRodId,
      skinSummary,
      photoUrl: cleanPhoto,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
  return (await getPublicProfile(uid))!;
}

export async function syncPublicProgress(
  uid: string,
  localProfile: PlayerProfile,
  rodPower: number,
  photoUrl?: string | null
): Promise<void> {
  const path = `publicProfiles/${uid}`;
  const safeLevel = Math.min(99999, Math.max(1, Math.floor(localProfile.level || 1)));
  const safePower = Math.min(1_000_000_000_000, Math.max(0, Math.floor(rodPower || 0)));
  const safeRodId = (localProfile.equippedRodId || 'ROD-001').slice(0, 64);
  try {
    const upd: Record<string, unknown> = {
      level: safeLevel,
      rodPower: safePower,
      equippedRodId: safeRodId,
      skinSummary: toSkinSummary(localProfile.customSkin),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl !== undefined) {
      upd.photoUrl = safePhotoUrl(photoUrl);
    }
    await updateDoc(doc(db, 'publicProfiles', uid), upd);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function renamePlayer(
  uid: string,
  newNameRaw: string,
  currentPub: PublicProfileDoc
): Promise<{ ok: boolean; error?: string; updated?: PublicProfileDoc }> {
  const cleanName = sanitizeDisplayName(newNameRaw);
  if (cleanName.length < 2 || cleanName.length > 24) {
    return { ok: false, error: 'Tên phải từ 2 đến 24 ký tự.' };
  }
  if (cleanName === currentPub.displayName) {
    return { ok: false, error: 'Tên mới trùng với tên hiện tại.' };
  }
  const remaining = getRenameCooldownRemainingMs(currentPub);
  if (remaining > 0) {
    return {
      ok: false,
      error: `Chưa thể đổi tên. Vui lòng chờ ${formatCooldownDuration(remaining)}.`,
    };
  }
  const path = `publicProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      displayName: cleanName,
      nameLower: cleanName.toLowerCase(),
      hasRenamed: true,
      lastNameChangedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const updated = await getPublicProfile(uid);
    return { ok: true, updated: updated ?? undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED')) {
      return { ok: false, error: 'Hệ thống từ chối: mỗi 7 ngày chỉ được đổi tên 1 lần.' };
    }
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/** Strips large custom PNG base64 blob and keeps history bounded so doc stays compact (<1MB). */
export function buildCloudSavePayload(profile: PlayerProfile): Record<string, unknown> {
  const safeCustomSkin = {
    ...profile.customSkin,
    customPngDataUrl: null,
  };
  return {
    ...profile,
    customSkin: safeCustomSkin,
    caughtFish: (profile.caughtFish ?? []).slice(-120),
    gachaHistory: (profile.gachaHistory ?? []).slice(-40),
    transactions: (profile.transactions ?? []).slice(-40),
  };
}

export async function saveCloudProfile(uid: string, profile: PlayerProfile): Promise<void> {
  const path = `users/${uid}/private/save`;
  const compact = buildCloudSavePayload(profile);
  try {
    await setDoc(doc(db, 'users', uid, 'private', 'save'), {
      ownerUid: uid,
      schemaVersion: Math.max(1, Math.min(100, Math.floor(profile.schemaVersion || 1))),
      revision: Math.max(0, Math.min(100000000, Math.floor(profile.revision || 0))),
      savedAt: serverTimestamp(),
      profileData: compact,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadCloudProfile(uid: string): Promise<{ revision: number; profileData: Partial<PlayerProfile> } | null> {
  const path = `users/${uid}/private/save`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'save'));
    if (!snap.exists()) return null;
    const data = snap.data() as { revision?: number; profileData?: Partial<PlayerProfile> };
    if (!data.profileData || typeof data.profileData !== 'object') return null;
    return {
      revision: Math.floor(Number(data.revision ?? 0)),
      profileData: data.profileData,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function searchPlayers(rawQuery: string, myUid: string): Promise<PublicProfileDoc[]> {
  const qText = rawQuery.trim();
  if (!qText) return [];
  const results = new Map<string, PublicProfileDoc>();

  // 1. Exact UID lookup if valid ID shape
  if (/^[a-zA-Z0-9_-]{6,128}$/.test(qText) && qText !== myUid) {
    try {
      const exact = await getPublicProfile(qText);
      if (exact && exact.uid !== myUid) {
        results.set(exact.uid, exact);
      }
    } catch {
      // ignore if not found
    }
  }

  // 2. Display name prefix search
  const lower = qText.toLowerCase();
  if (lower.length >= 1) {
    const path = 'publicProfiles';
    try {
      const q = query(
        collection(db, path),
        orderBy('nameLower'),
        startAt(lower),
        endAt(`${lower}\uf8ff`),
        limit(15)
      );
      const snap = await getDocs(q);
      snap.forEach((d) => {
        if (d.id !== myUid) {
          results.set(d.id, mapPublicProfile(d.id, d.data() as Record<string, unknown>));
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  return Array.from(results.values()).slice(0, 15);
}

export async function sendFriendRequest(
  fromUid: string,
  fromName: string,
  target: PublicProfileDoc
): Promise<void> {
  if (fromUid === target.uid) return;
  const reqId = `${fromUid}_${target.uid}`;
  const path = `friendRequests/${reqId}`;
  try {
    await setDoc(doc(db, 'friendRequests', reqId), {
      fromUid,
      toUid: target.uid,
      fromName: sanitizeDisplayName(fromName).slice(0, 24) || 'Ngư thủ',
      toName: sanitizeDisplayName(target.displayName).slice(0, 24) || 'Ngư thủ',
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function acceptFriendRequest(req: FriendRequestDoc, myUid: string): Promise<void> {
  if (req.toUid !== myUid || req.status !== 'pending') return;
  const pairId = getSortedPairId(req.fromUid, req.toUid);
  const [uidA, uidB] = req.fromUid < req.toUid ? [req.fromUid, req.toUid] : [req.toUid, req.fromUid];
  const path = `friendRequests/${req.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'friendRequests', req.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'friendships', pairId), {
      uidA,
      uidB,
      participants: [uidA, uidB],
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function declineFriendRequest(req: FriendRequestDoc): Promise<void> {
  const path = `friendRequests/${req.id}`;
  try {
    await updateDoc(doc(db, 'friendRequests', req.id), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFriendRequest(reqId: string): Promise<void> {
  const path = `friendRequests/${reqId}`;
  try {
    await deleteDoc(doc(db, 'friendRequests', reqId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function removeFriend(myUid: string, friendUid: string): Promise<void> {
  const pairId = getSortedPairId(myUid, friendUid);
  const path = `friendships/${pairId}`;
  try {
    await deleteDoc(doc(db, 'friendships', pairId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchFriendProfiles(friendUids: string[]): Promise<PublicProfileDoc[]> {
  const unique = Array.from(new Set(friendUids)).slice(0, 50);
  const profiles: PublicProfileDoc[] = [];
  await Promise.all(
    unique.map(async (fUid) => {
      try {
        const p = await getPublicProfile(fUid);
        if (p) profiles.push(p);
      } catch {
        // skip inaccessible profile
      }
    })
  );
  return profiles.sort((a, b) => b.level - a.level);
}

export async function sendPartyInvite(
  fromUid: string,
  fromName: string,
  toUid: string,
  hostPeerId: string,
  roomId: string
): Promise<void> {
  const invId = `${fromUid}_${toUid}`;
  const path = `partyInvites/${invId}`;
  try {
    await setDoc(doc(db, 'partyInvites', invId), {
      fromUid,
      fromName: sanitizeDisplayName(fromName).slice(0, 24) || 'Ngư thủ',
      toUid,
      hostPeerId: hostPeerId.slice(0, 128),
      roomId: roomId.slice(0, 32),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deletePartyInvite(invId: string): Promise<void> {
  const path = `partyInvites/${invId}`;
  try {
    await deleteDoc(doc(db, 'partyInvites', invId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeFriendRequests(
  uid: string,
  onChange: (incoming: FriendRequestDoc[], outgoing: FriendRequestDoc[]) => void
): Unsubscribe {
  let incomingDocs: FriendRequestDoc[] = [];
  let outgoingDocs: FriendRequestDoc[] = [];

  const mapReq = (id: string, data: Record<string, unknown>): FriendRequestDoc => ({
    id,
    fromUid: String(data.fromUid ?? ''),
    toUid: String(data.toUid ?? ''),
    fromName: String(data.fromName ?? 'Ngư thủ'),
    toName: String(data.toName ?? 'Ngư thủ'),
    status: (data.status as FriendRequestDoc['status']) ?? 'pending',
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  });

  const qIn = query(collection(db, 'friendRequests'), where('toUid', '==', uid), limit(30));
  const qOut = query(collection(db, 'friendRequests'), where('fromUid', '==', uid), limit(30));

  const unsubIn = onSnapshot(
    qIn,
    (snap) => {
      incomingDocs = snap.docs
        .map((d) => mapReq(d.id, d.data() as Record<string, unknown>))
        .filter((r) => r.status === 'pending');
      onChange(incomingDocs, outgoingDocs);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'friendRequests');
    }
  );

  const unsubOut = onSnapshot(
    qOut,
    (snap) => {
      outgoingDocs = snap.docs
        .map((d) => mapReq(d.id, d.data() as Record<string, unknown>))
        .filter((r) => r.status === 'pending' || r.status === 'declined');
      onChange(incomingDocs, outgoingDocs);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'friendRequests');
    }
  );

  return () => {
    unsubIn();
    unsubOut();
  };
}

export function subscribeFriendships(
  uid: string,
  onChange: (friendships: FriendshipDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'friendships'), where('participants', 'array-contains', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: FriendshipDoc[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          uidA: String(data.uidA ?? ''),
          uidB: String(data.uidB ?? ''),
          participants: (data.participants as [string, string]) ?? ['', ''],
          createdAtMs: tsToMs(data.createdAt),
        };
      });
      onChange(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'friendships');
    }
  );
}

export function subscribePartyInvites(
  uid: string,
  onChange: (invites: PartyInviteDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'partyInvites'), where('toUid', '==', uid), limit(15));
  return onSnapshot(
    q,
    (snap) => {
      const list: PartyInviteDoc[] = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            fromUid: String(data.fromUid ?? ''),
            fromName: String(data.fromName ?? 'Bạn bè'),
            toUid: String(data.toUid ?? ''),
            hostPeerId: String(data.hostPeerId ?? ''),
            roomId: String(data.roomId ?? ''),
            createdAtMs: tsToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onChange(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'partyInvites');
    }
  );
}

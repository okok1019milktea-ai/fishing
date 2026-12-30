import { createDefaultSkin } from '../data/skins';
import { PlayerProfile } from '../types/game';

const DB_NAME = 'heavyweight_fishing_db';
const DB_VERSION = 1;
const STORE_NAME = 'profiles';
const PRIMARY_KEY = 'primary_profile';
const BACKUP_KEY = 'backup_profile';
const LS_PRIMARY = 'hwf_save_v1';
const LS_BACKUP = 'hwf_save_backup_v1';

export const CURRENT_SCHEMA_VERSION = 1;

export function createInitialProfile(): PlayerProfile {
  const now = Date.now();
  const id = `plr_${Math.random().toString(36).slice(2, 10)}`;
  const profile: PlayerProfile = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    revision: 1,
    checksum: '',
    playerId: id,
    displayName: 'Ngư thủ mới',
    createdAt: now,
    updatedAt: now,

    level: 1,
    exp: 0,
    statPoints: 0,
    armorLevel: 0,
    weaponSkillLevel: 0,
    hpBonusPoints: 0,
    luckStatPoints: 0,

    // Spec requirement: New profile Level 1, 100 Cash, 0 Crystal, 0 Ticket, ISL-001 unlocked, NO Golden Starwing Rod
    cash: 100,
    crystals: 0,
    tickets: 0,
    traitRerolls: 0,

    currentIslandId: 'ISL-001',
    unlockedIslandIds: ['ISL-001'],

    equippedRodId: 'ROD-001',
    ownedRods: {
      'ROD-001': { rodId: 'ROD-001', upgradeLevel: 0, socketedOrbIds: [] },
    },
    equippedBaitId: 'BAIT-01',
    baits: { 'BAIT-01': 10 },
    orbs: {},
    materials: {},

    learnedSkillIds: ['SKILL-001'],
    equippedSkillIds: ['SKILL-001', null, null, null, null, null],
    activeTraitId: null,
    traitRollCount: 0,
    gachaRollCount: 0,

    caughtFish: [],
    fishCodex: {},
    bossCodex: {},

    pity: {
      taiji: { pullsTotal: 0, sinceLegendary: 0, sinceMythical: 0, sinceSecret: 0 },
      egoless: { pullsTotal: 0, sinceLegendary: 0, sinceMythical: 0, sinceSecret: 0 },
    },
    gachaHistory: [],

    quests: {},
    pinnedQuestIds: ['QUEST-001'],

    redeemedCodes: [],
    transactions: [],

    settings: {
      locale: 'vi',
      masterVolume: 0.85,
      musicVolume: 0.16,
      sfxVolume: 0.92,
      muted: false,
      fontScale: 100,
      reducedMotion: false,
      highContrast: false,
      reelMode: 'hold',
      graphicsQuality: 'high',
      cutsceneSpeed: 'balanced',
    },
    customSkin: createDefaultSkin(),

    totalCatches: 0,
    totalBossDefeats: 0,
    totalCasts: 0,
    lineBreaks: 0,
  };
  profile.checksum = computeChecksum(profile);
  return profile;
}

/** Deterministic lightweight FNV-1a checksum to detect corrupted saves. */
export function computeChecksum(profile: PlayerProfile): string {
  const clone = { ...profile, checksum: '' };
  const raw = JSON.stringify(clone);
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function idbGet(key: string): Promise<PlayerProfile | null> {
  return openDb().then((db) => {
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve((req.result as PlayerProfile) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  });
}

function idbSet(key: string, value: PlayerProfile): Promise<boolean> {
  return openDb().then((db) => {
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  });
}

function migrateProfile(raw: Partial<PlayerProfile>): PlayerProfile {
  const base = createInitialProfile();
  const merged: PlayerProfile = {
    ...base,
    ...raw,
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    customSkin: {
      ...base.customSkin,
      ...(raw.customSkin ?? {}),
      colors: {
        ...base.customSkin.colors,
        ...(raw.customSkin?.colors ?? {}),
      },
    },
    pity: {
      taiji: { ...base.pity.taiji, ...(raw.pity?.taiji ?? {}) },
      egoless: { ...base.pity.egoless, ...(raw.pity?.egoless ?? {}) },
    },
    ownedRods: raw.ownedRods && Object.keys(raw.ownedRods).length > 0 ? raw.ownedRods : base.ownedRods,
    equippedSkillIds: Array.isArray(raw.equippedSkillIds) && raw.equippedSkillIds.length === 6
      ? raw.equippedSkillIds
      : base.equippedSkillIds,
    cash: Math.max(0, Number(raw.cash ?? base.cash)),
    crystals: Math.max(0, Number(raw.crystals ?? base.crystals)),
    tickets: Math.max(0, Number(raw.tickets ?? base.tickets)),
    traitRerolls: Math.max(0, Number(raw.traitRerolls ?? base.traitRerolls)),
    schemaVersion: CURRENT_SCHEMA_VERSION,
  };
  return merged;
}

export async function loadProfile(): Promise<{ profile: PlayerProfile; restoredFromBackup: boolean; isNew: boolean }> {
  // Attempt IndexedDB primary -> IDB backup -> localStorage primary -> localStorage backup
  const candidates: Array<{ data: PlayerProfile | null; isBackup: boolean }> = [
    { data: await idbGet(PRIMARY_KEY), isBackup: false },
    { data: await idbGet(BACKUP_KEY), isBackup: true },
  ];

  try {
    const lsRaw = localStorage.getItem(LS_PRIMARY);
    if (lsRaw) candidates.push({ data: JSON.parse(lsRaw) as PlayerProfile, isBackup: false });
  } catch { /* ignore corrupted JSON */ }

  try {
    const lsBak = localStorage.getItem(LS_BACKUP);
    if (lsBak) candidates.push({ data: JSON.parse(lsBak) as PlayerProfile, isBackup: true });
  } catch { /* ignore corrupted JSON */ }

  for (const c of candidates) {
    if (!c.data || typeof c.data !== 'object') continue;
    const expected = computeChecksum(c.data);
    if (c.data.checksum === expected || !c.data.checksum) {
      return { profile: migrateProfile(c.data), restoredFromBackup: c.isBackup, isNew: false };
    }
  }

  return { profile: createInitialProfile(), restoredFromBackup: false, isNew: true };
}

export async function saveProfile(profile: PlayerProfile): Promise<{ saved: boolean; estimatedBytes: number; revision: number }> {
  const next: PlayerProfile = {
    ...profile,
    revision: profile.revision + 1,
    updatedAt: Date.now(),
    cash: Math.max(0, Math.floor(profile.cash)),
    crystals: Math.max(0, Math.floor(profile.crystals)),
    tickets: Math.max(0, Math.floor(profile.tickets)),
    traitRerolls: Math.max(0, Math.floor(profile.traitRerolls)),
  };
  next.checksum = computeChecksum(next);

  const json = JSON.stringify(next);
  const estimatedBytes = json.length * 2;

  let ok = false;
  try {
    const prev = localStorage.getItem(LS_PRIMARY);
    if (prev) localStorage.setItem(LS_BACKUP, prev);
    localStorage.setItem(LS_PRIMARY, json);
    ok = true;
  } catch {
    ok = false;
  }

  try {
    const prevIdb = await idbGet(PRIMARY_KEY);
    if (prevIdb) await idbSet(BACKUP_KEY, prevIdb);
    const idbOk = await idbSet(PRIMARY_KEY, next);
    ok = ok || idbOk;
  } catch { /* keep localStorage result */ }

  return { saved: ok, estimatedBytes, revision: next.revision };
}

export async function clearAllSaves(): Promise<void> {
  try {
    localStorage.removeItem(LS_PRIMARY);
    localStorage.removeItem(LS_BACKUP);
  } catch { /* ignore */ }
  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export function hasExistingSave(): boolean {
  try {
    return Boolean(localStorage.getItem(LS_PRIMARY));
  } catch {
    return false;
  }
}

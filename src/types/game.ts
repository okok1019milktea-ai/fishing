export type Locale = 'vi' | 'en';

export type WeatherKind = 'Clear' | 'Rain' | 'Snow' | 'Storm' | 'Fog' | 'Embers' | 'Starlight';

export type TensionZone = 'SLACK' | 'OPTIMAL' | 'WARNING' | 'SNAPPING';

export type FishingPhase =
  | 'IDLE'
  | 'CASTING'
  | 'WAITING_FOR_BITE'
  | 'BITE'
  | 'HOOKED'
  | 'REEL_COMBAT'
  | 'BOSS_TELEGRAPH'
  | 'BOSS_ATTACK'
  | 'DODGE_WINDOW'
  | 'CATCH_SUCCESS'
  | 'CATCH_FAILED'
  | 'RESULT';

export type TelegraphShape = 'wide_sweep' | 'line_pierce' | 'ring_pulse' | 'dive';

export type RenderStyleFilter = 'cel' | 'watercolor' | 'retro';

export interface CustomSkinConfig {
  presetId: string;
  renderStyle: RenderStyleFilter;
  hatStyle: 'conical' | 'bamboo_wide' | 'crown' | 'hood' | 'none';
  hairStyle: 'short' | 'ponytail' | 'long' | 'wild';
  robeStyle: 'tunic' | 'martial' | 'celestial';
  auraEnabled: boolean;
  colors: {
    skin: string;
    hair: string;
    outfit: string;
    accent: string;
    hat: string;
    scarf: string;
    aura: string;
    rodGlow: string;
  };
  customPngDataUrl: string | null;
  customPngMode: 'replace_sprite' | 'overlay_head';
  customPngScale: number;
}

export type ActiveModal =
  | null
  | 'compass'
  | 'sage'
  | 'inventory'
  | 'island_rods'
  | 'quests'
  | 'codex'
  | 'codes'
  | 'multiplayer'
  | 'friends'
  | 'skin'
  | 'settings';

export type BannerId = 'taiji' | 'egoless';

export type CutsceneSpeed = 'flash' | 'balanced' | 'epic';

export interface CaughtFishRecord {
  uid: string;
  speciesId: string;
  name: string;
  rarity: string;
  element: string;
  islandId: string;
  weightKgStr: string; // BigInt-safe decimal/integer string up to 80,000,000+
  quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic';
  sellCashStr: string; // BigInt-safe string
  caughtAt: number;
  isBoss?: boolean;
}

export interface GachaHistoryEntry {
  id: string;
  banner: BannerId;
  itemId: string;
  itemName: string;
  rarity: string;
  kind: 'skill' | 'orb' | 'bait' | 'material';
  at: number;
  wasPity: boolean;
}

export interface BannerPityState {
  pullsTotal: number;
  sinceLegendary: number;
  sinceMythical: number;
  sinceSecret: number;
}

export interface QuestProgress {
  questId: string;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export interface RodInstanceState {
  rodId: string;
  upgradeLevel: number;
  socketedOrbIds: string[]; // max 3 base, 4 at lv7, 5 at lv10
}

export interface SettingsState {
  locale: Locale;
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  fontScale: 100 | 115 | 130 | 150;
  reducedMotion: boolean;
  highContrast: boolean;
  reelMode: 'hold' | 'toggle';
  graphicsQuality: 'low' | 'medium' | 'high';
  cutsceneSpeed?: CutsceneSpeed;
}

export interface CodexEntry {
  caughtCount: number;
  bestWeightKgStr: string;
  firstCaughtAt: number;
}

export interface BossCodexEntry {
  defeatedCount: number;
  bestTimeSec: number;
  firstDefeatedAt: number;
}

export interface TransactionRecord {
  id: string;
  reason: string;
  cashDelta: number;
  crystalDelta: number;
  ticketDelta: number;
  at: number;
}

export interface PlayerProfile {
  schemaVersion: number;
  revision: number;
  checksum: string;
  playerId: string;
  displayName: string;
  createdAt: number;
  updatedAt: number;

  // Core progression
  level: number;
  exp: number;
  statPoints: number;
  armorLevel: number;
  weaponSkillLevel: number;
  hpBonusPoints: number;
  luckStatPoints: number;

  // Currencies (strictly >= 0)
  cash: number;
  crystals: number;
  tickets: number;
  traitRerolls: number;

  // Location
  currentIslandId: string;
  unlockedIslandIds: string[];

  // Equipment
  equippedRodId: string;
  ownedRods: Record<string, RodInstanceState>;
  equippedBaitId: string | null;
  baits: Record<string, number>;
  orbs: Record<string, number>; // owned spare count in bag
  materials: Record<string, number>;

  // Skills & Traits
  learnedSkillIds: string[];
  equippedSkillIds: (string | null)[]; // 6 slots
  activeTraitId: string | null;
  traitRollCount: number;
  gachaRollCount: number;

  // Inventory & Codex
  caughtFish: CaughtFishRecord[];
  fishCodex: Record<string, CodexEntry>;
  bossCodex: Record<string, BossCodexEntry>;

  // Gacha
  pity: Record<BannerId, BannerPityState>;
  gachaHistory: GachaHistoryEntry[];

  // Quests
  quests: Record<string, QuestProgress>;
  pinnedQuestIds: string[]; // max 3

  // Giftcodes & Transactions
  redeemedCodes: string[];
  transactions: TransactionRecord[];

  // Preferences
  settings: SettingsState;
  customSkin: CustomSkinConfig;

  // Stats
  totalCatches: number;
  totalBossDefeats: number;
  totalCasts: number;
  lineBreaks: number;
}

export interface DerivedStats {
  level: number;
  maxHp: number;
  baseDamage: number;
  rodPower: number;
  rodBasePower: number;
  maxTension: number;
  reelRate: number;
  elasticity: number;
  lineDurability: number;
  critChance: number;
  critDamageMult: number;
  cdr: number;
  luckPoints: number;
  luckMult: number;
  resistanceBonus: number;
  elementalDamageBonus: number;
  damageBonusMult: number;
  maxOrbSockets: number;
  unlockedSkillSlots: number;
  armorBreak: number;
}

export interface ActiveEncounter {
  encounterId: string;
  kind: 'fish' | 'boss';
  entityId: string;
  name: string;
  rarity: string;
  element: string;
  weakness: string;
  islandId: string;
  maxHp: number;
  hp: number;
  shieldHp: number;
  armor: number;
  tensionDamagePerSec: number;
  attackDamage: number;
  attackCooldown: number;
  attackTimer: number;
  weightKgStr: string;
  quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic';
  // Boss state
  phaseIndex: number; // 0, 1, 2
  phaseName: string;
  telegraphShape: TelegraphShape;
  telegraphDuration: number;
  telegraphTimer: number;
  attackActiveTimer: number;
  recoveryTimer: number;
  chainHitsLeft: number;
  chainCadenceTimer: number;
  hitFlashTimer: number;
  invulnerable: boolean;
  stunTimer: number;
  stunResistance: number;
  stunHistoryTimestamps: number[];
  startedAt: number;
  comboDamageDealt: number;
}

export interface FloatingNumber {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface CatchResultPayload {
  encounterId: string;
  success: boolean;
  reason: string;
  kind: 'fish' | 'boss';
  entityId: string;
  name: string;
  rarity: string;
  element: string;
  weightKgStr: string;
  quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic';
  expGained: number;
  cashEstimate: number;
  materialDropped: string | null;
  orbDropped: string | null;
  skillDropped: string | null;
  caughtRecord?: CaughtFishRecord;
  leveledUp: boolean;
  newLevel: number;
  durationSec: number;
}

// Network Protocol Envelope (Chapter 01 / PeerJS Host-Star)
export type NetMessageType =
  | 'HELLO'
  | 'WELCOME'
  | 'REJECT'
  | 'HEARTBEAT'
  | 'PLAYER_STATE'
  | 'ROOM_SNAPSHOT'
  | 'READY_STATE'
  | 'ISLAND_VOTE'
  | 'CHAT_MESSAGE'
  | 'KICK'
  | 'LEAVE';

export interface NetEnvelope<T = unknown> {
  v: number;
  roomId: string;
  roomEpoch: number;
  fromPlayerId: string;
  seq: number;
  ack: number;
  messageId: string;
  type: NetMessageType;
  sentAt: number;
  payload: T;
}

export interface RoomPeerState {
  playerId: string;
  displayName: string;
  islandId: string;
  x: number; // world px position along pier
  y: number;
  facing?: 1 | -1;
  moving?: boolean;
  fishingPhase: FishingPhase;
  rodId: string;
  level: number;
  rodPower: number;
  ready: boolean;
  isHost: boolean;
  lastSeen: number;
  pingMs: number;
  status: 'online' | 'reconnecting' | 'offline';
  voteIslandId?: string;
  skinSummary?: {
    outfit: string;
    accent: string;
    scarf: string;
    hair: string;
    hat: string;
    skin: string;
    hatStyle: CustomSkinConfig['hatStyle'];
    hairStyle: CustomSkinConfig['hairStyle'];
    robeStyle: CustomSkinConfig['robeStyle'];
  };
}

export interface ChatMessage {
  id: string;
  fromPlayerId: string;
  fromName: string;
  text: string;
  sentAt: number;
  system?: boolean;
}

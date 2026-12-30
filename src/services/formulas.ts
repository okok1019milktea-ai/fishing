import { BAITS, ORBS, RODS } from '../data/equipment';
import { FISH_SPECIES, FishData } from '../data/fish';
import { ISLANDS } from '../data/islands';
import { SCHOOLS } from '../data/skills';
import { TRAITS } from '../data/traits';
import { BannerId, DerivedStats, PlayerProfile, TensionZone } from '../types/game';
import { SeededRandom } from '../core/rng';

export const CONSTANTS = {
  LEVEL_CAP: 250,
  GLOBAL_COOLDOWN: 0.35,
  DODGE_IMMUNITY_SEC: 0.22,
  DODGE_COOLDOWN_SEC: 1.6,
  SNAP_HOLD_SEC: 0.8,
  BOSS_COMBO_MAX_HP_PCT: 0.35,
  STUN_DR_WINDOW_SEC: 12,
  STUN_DR_STEPS: [1.0, 0.65, 0.35, 0.1] as const,
  SKILL_SLOT_UNLOCK_LEVELS: [1, 20, 50, 80, 110, 140] as const,
  PITY_LEGENDARY: 30,
  PITY_MYTHICAL: 120,
  PITY_SECRET: 1000,
  TICKET_CRYSTAL_COST: 3,
  REROLL_CRYSTAL_COST: 2,
};

export interface BannerOdds {
  Common: number;
  Rare: number;
  Epic: number;
  Legendary: number;
  Mythical: number;
  Secret: number;
}

export const GACHA_ODDS: Record<BannerId, BannerOdds> = {
  taiji: { Common: 48, Rare: 29, Epic: 15, Legendary: 6, Mythical: 1.8, Secret: 0.2 },
  egoless: { Common: 40, Rare: 30, Epic: 18, Legendary: 8, Mythical: 3.5, Secret: 0.5 },
};

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Chapter 03: EXP(L) = floor(90 * L^1.72 + 35 * L + 100) */
export function expRequiredForLevel(level: number): number {
  const L = Math.max(1, Math.floor(level));
  return Math.floor(90 * Math.pow(L, 1.72) + 35 * L + 100);
}

/** Chapter 03: Normal fish EXP = round(12 * sqrt(weightKg) * islandFactor * rarityFactor) */
export function computeFishExp(weightKgNum: number, islandIndex: number, rarity: string): number {
  const rarityFactor = getRarityFactor(rarity);
  const islandFactor = 1 + 0.18 * Math.max(0, islandIndex - 1);
  // Cap sqrt growth for ultra-heavy mythicals so one fish doesn't break level progression
  const safeW = Math.min(Math.max(1, weightKgNum), 50000);
  return Math.max(15, Math.round(12 * Math.sqrt(safeW) * islandFactor * rarityFactor));
}

/** Chapter 03: Boss EXP = round(250 * LevelBoss^1.35 * phaseFactor) */
export function computeBossExp(bossLevel: number, phaseFactor = 1.2): number {
  return Math.max(250, Math.round(250 * Math.pow(Math.max(1, bossLevel), 1.35) * phaseFactor));
}

export function getRarityFactor(rarity: string): number {
  switch (rarity.toLowerCase()) {
    case 'common': return 1.0;
    case 'rare': return 1.35;
    case 'epic': return 1.75;
    case 'legendary': return 2.3;
    case 'mythical': return 3.2;
    case 'secret': return 4.2;
    default: return 1.0;
  }
}

export function getIslandIndex(islandId: string): number {
  const idx = ISLANDS.findIndex((i) => i.id === islandId);
  return idx >= 0 ? idx + 1 : 1;
}

export function getMaxOrbSockets(upgradeLevel: number): number {
  if (upgradeLevel >= 10) return 5;
  if (upgradeLevel >= 7) return 4;
  return 3;
}

export function getUnlockedSkillSlots(level: number): number {
  let count = 1;
  for (let i = 1; i < CONSTANTS.SKILL_SLOT_UNLOCK_LEVELS.length; i++) {
    if (level >= CONSTANTS.SKILL_SLOT_UNLOCK_LEVELS[i]) count++;
  }
  return count;
}

export function computeDerivedStats(profile: PlayerProfile): DerivedStats {
  const rod = RODS.find((r) => r.id === profile.equippedRodId) ?? RODS[0];
  const rodState = profile.ownedRods[rod.id] ?? { rodId: rod.id, upgradeLevel: 0, socketedOrbIds: [] };
  const bait = profile.equippedBaitId ? BAITS.find((b) => b.id === profile.equippedBaitId) : null;
  const trait = profile.activeTraitId ? TRAITS.find((tr) => tr.id === profile.activeTraitId) : null;

  let orbPower = 0;
  let orbElemBonus = 0;
  let orbRes = 0;
  let orbLuck = 0;
  let orbHp = 0;
  const maxSockets = getMaxOrbSockets(rodState.upgradeLevel);
  for (const oid of rodState.socketedOrbIds.slice(0, maxSockets)) {
    const orb = ORBS.find((o) => o.id === oid);
    if (!orb) continue;
    orbPower += orb.powerBonus;
    orbElemBonus += orb.elementalDamageBonus;
    orbRes += orb.resistanceBonus;
    orbLuck += orb.luckBonus;
  }

  const traitEffects = trait?.effects ?? {};
  const traitHp = Number(traitEffects.hpFlat ?? 0);
  const traitHpPct = Number(traitEffects.maxHpBonus ?? 0);
  const traitPower = Number(traitEffects.powerBonus ?? 0);
  const traitFlat = Number(traitEffects.damageFlat ?? 0);
  const traitDmgBonus = Number(traitEffects.damageBonus ?? 0);
  const traitCdr = Number(traitEffects.cooldownReduction ?? 0);
  const traitCrit = Number(traitEffects.critChanceBonus ?? 0);
  const traitCritDmg = Number(traitEffects.critDamageBonus ?? 0);
  const traitLuck = Number(traitEffects.luckBonus ?? 0);

  const upgradeFactor = 1 + rodState.upgradeLevel * 0.08;
  const rodBasePower = Math.round(rod.rodPower * upgradeFactor * 10) / 10;

  const L = profile.level;
  const baseMaxHp = 100 + 5 * (L - 1) + 12 * profile.armorLevel + profile.hpBonusPoints * 15 + traitHp + orbHp;
  const maxHp = Math.round(baseMaxHp * (1 + traitHpPct));
  const baseDamage = 10 + 2.4 * (L - 1) + profile.weaponSkillLevel * 6 + traitFlat;
  const rodPower = Math.round((rodBasePower + 0.35 * L + orbPower + traitPower) * 10) / 10;

  const critChance = clamp(0.05 + rod.critChanceBonus + traitCrit, 0, 0.75);
  const critDamageMult = clamp(1.5 + traitCritDmg, 1.5, 3.5);
  const cdr = clamp(traitCdr, 0, 0.6);

  const luckPoints = rod.luckBonus + orbLuck + traitLuck + (bait?.luckBonusPoints ?? 0) + profile.luckStatPoints * 2;
  const luckMult = clamp(1 + luckPoints / 100, 1, 4.0);

  return {
    level: L,
    maxHp,
    baseDamage,
    rodPower,
    rodBasePower,
    maxTension: rod.maxTension * (1 + rodState.upgradeLevel * 0.04),
    reelRate: rod.reelRate * (1 + rodState.upgradeLevel * 0.03),
    elasticity: clamp(rod.elasticity + rodState.upgradeLevel * 0.015, 0.15, 0.92),
    lineDurability: rod.lineDurability * (1 + rodState.upgradeLevel * 0.05),
    critChance,
    critDamageMult,
    cdr,
    luckPoints,
    luckMult,
    resistanceBonus: clamp(orbRes, 0, 0.5),
    elementalDamageBonus: orbElemBonus,
    damageBonusMult: 1 + traitDmgBonus,
    maxOrbSockets: maxSockets,
    unlockedSkillSlots: getUnlockedSkillSlots(L),
    armorBreak: clamp(Number(traitEffects.armorBreak ?? 0), 0, 0.5),
  };
}

export function computeEffectiveCooldown(baseCd: number, cdr: number): number {
  const minCd = Math.max(1.0, baseCd * 0.25);
  return Math.max(minCd, baseCd * (1 - clamp(cdr, 0, 0.6)));
}

export function computeElementMult(attackElement: string, targetWeakness: string, targetElement: string): number {
  const school = SCHOOLS.find((s) => s.name.toLowerCase() === attackElement.toLowerCase());
  if (attackElement.toLowerCase() === targetWeakness.toLowerCase()) return 1.2;
  if (school && school.strongAgainst.toLowerCase() === targetElement.toLowerCase()) {
    return 1 + school.damageBonusAgainstStrong;
  }
  if (school && school.weakAgainst.toLowerCase() === targetElement.toLowerCase()) {
    return 1 - school.damagePenaltyAgainstWeak;
  }
  return 1.0;
}

export function computeCombatDamage(params: {
  baseDamage: number;
  skillMultiplier: number;
  skillFlatDamage?: number;
  rodPower: number;
  tempPower?: number;
  targetPower: number;
  targetArmor: number;
  armorBreak: number;
  targetMaxHp: number;
  isFinalBoss: boolean;
  elementMult: number;
  damageBonusMult: number;
  elementalDamageBonus: number;
  nextSkillMult?: number;
  critChance: number;
  critDamageMult: number;
  rng: SeededRandom;
}): { damage: number; isCrit: boolean } {
  const totalPower = params.rodPower + (params.tempPower ?? 0);
  const powerTerm = 0.18 * Math.max(0, totalPower - params.targetPower * 0.45);
  const raw = (params.baseDamage + (params.skillFlatDamage ?? 0) + powerTerm) * params.skillMultiplier;
  const effArmor = Math.max(0, params.targetArmor * (1 - clamp(params.armorBreak, 0, 0.5)));
  const armorMitigation = 100 / (100 + effArmor * 0.4);
  const resistMult = clamp(params.elementMult, 0.1, 1.25);
  let dmg = raw * armorMitigation * resistMult * params.damageBonusMult * (1 + params.elementalDamageBonus) * (params.nextSkillMult ?? 1);
  const isCrit = params.rng.chance(clamp(params.critChance, 0, 0.75));
  if (isCrit) dmg *= params.critDamageMult;
  // Chapter 03 damage cap per hit
  const cap = params.isFinalBoss
    ? Math.max(100, params.targetMaxHp * 0.04)
    : Math.max(100, params.targetMaxHp * 0.08);
  dmg = Math.min(dmg, cap);
  return { damage: Math.max(1, Math.round(dmg)), isCrit };
}

export function computeBossArmor(bossLevel: number, islandIndex: number): number {
  const islandArmorFactor = 1 + 0.12 * Math.max(0, islandIndex - 1);
  return Math.floor(8 * Math.pow(Math.max(1, bossLevel), 1.18) * islandArmorFactor);
}

export function computeBiteChance(baseChance: number, baitBonus: number, luckMult: number): number {
  return clamp(baseChance + baitBonus + (luckMult - 1) * 0.08, 0.02, 0.95);
}

export function computeBossEncounterChance(basePercent: number, baitBossMult: number, luckMult: number): number {
  return clamp((basePercent / 100) * baitBossMult * (1 + (luckMult - 1) * 0.15), 0, 0.25);
}

export function classifyTensionZone(tension: number): TensionZone {
  if (tension > 90) return 'SNAPPING';
  if (tension > 70) return 'WARNING';
  if (tension >= 25) return 'OPTIMAL';
  return 'SLACK';
}

export function computeStunDuration(baseSec: number, stunResistance: number, recentStunTimes: number[], nowSec: number): number {
  const activeCount = recentStunTimes.filter((t) => nowSec - t <= CONSTANTS.STUN_DR_WINDOW_SEC).length;
  const drFactor = CONSTANTS.STUN_DR_STEPS[Math.min(activeCount, CONSTANTS.STUN_DR_STEPS.length - 1)];
  return Math.max(0.25, baseSec * (1 - clamp(stunResistance, 0, 0.85)) * drFactor);
}

/** BigInt-safe weight roll for fish up to 80,000,000 kg (Vermilion Birdblood) */
export function rollFishWeightBigInt(
  fish: FishData,
  baitWeightBonus: number,
  traitWeightBonus: number,
  rng: SeededRandom
): { weightKgStr: string; quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic'; weightRatio: number } {
  const baitMult = clamp(1 + baitWeightBonus, 1, 1.35);
  const traitMult = clamp(1 + traitWeightBonus, 1, 1.25);
  const maxKg = BigInt(Math.max(1, Math.floor(fish.maximumWeightKg)));
  const refKg = BigInt(Math.max(1, Math.floor(fish.referenceWeightKg)));
  const minKg = BigInt(Math.max(1, Math.floor(fish.referenceWeightKg * 0.35)));

  // Skewed distribution favoring near reference, with rare giant spikes
  const roll = Math.pow(rng.next(), 1.65);
  const boost = Math.min(1.68, baitMult * traitMult);
  const scaleFactor = Math.round((0.55 + roll * 2.2) * boost * 1000);
  let w = (refKg * BigInt(scaleFactor)) / 1000n;
  if (w < minKg) w = minKg;
  if (w > maxKg) w = maxKg;

  const ratio = Number(w) / Math.max(1, Number(maxKg));
  let quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic' = 'Normal';
  if (ratio >= 0.82) quality = 'Mythic';
  else if (ratio >= 0.55) quality = 'Superior';
  else if (ratio >= 0.32) quality = 'Fine';

  return { weightKgStr: w.toString(), quality, weightRatio: ratio };
}

export function computeFishSellCash(
  fish: FishData,
  weightKgStr: string,
  quality: 'Normal' | 'Fine' | 'Superior' | 'Mythic',
  marketFactor: number
): number {
  const wNum = Number(weightKgStr);
  const refW = Math.max(1, fish.referenceWeightKg);
  const clampedMarket = clamp(marketFactor, 0.95, 1.2);
  const qMult = quality === 'Mythic' ? 1.8 : quality === 'Superior' ? 1.4 : quality === 'Fine' ? 1.15 : 1.0;
  const ratio = Math.pow(Math.max(0.25, wNum / refW), 0.35);
  return Math.max(5, Math.round(fish.referenceSellCash * ratio * qMult * clampedMarket));
}

export function formatBigWeight(weightKgStr: string): string {
  try {
    const w = BigInt(weightKgStr);
    if (w >= 1_000_000n) {
      const m = Number(w / 10_000n) / 100;
      return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })}M kg`;
    }
    if (w >= 10_000n) {
      const k = Number(w / 10n) / 100;
      return `${k.toLocaleString('en-US', { maximumFractionDigits: 2 })}k kg`;
    }
    return `${w.toLocaleString('en-US')} kg`;
  } catch {
    return `${weightKgStr} kg`;
  }
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.round(n).toLocaleString('en-US');
}

export function getIslandFishPool(islandId: string): FishData[] {
  return FISH_SPECIES.filter((f) => f.islandId === islandId);
}

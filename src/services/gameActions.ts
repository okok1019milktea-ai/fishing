import { GIFTCODES } from '../data/codes';
import { BAITS, ORBS, RODS } from '../data/equipment';
import { ISLANDS } from '../data/islands';
import { QUESTS } from '../data/quests';
import { SKILLS } from '../data/skills';
import { TRAITS } from '../data/traits';
import { BannerId, CaughtFishRecord, GachaHistoryEntry, PlayerProfile } from '../types/game';
import {
  CONSTANTS,
  GACHA_ODDS,
  computeDerivedStats,
  expRequiredForLevel,
  getMaxOrbSockets,
  getUnlockedSkillSlots,
} from './formulas';
import { SeededRandom } from '../core/rng';

export interface ActionResult {
  ok: boolean;
  code: string;
  message: string;
  profile: PlayerProfile;
  extra?: unknown;
}

const MAX_TX_LOG = 80;
const MAX_GACHA_HISTORY = 40;

function recordTx(
  profile: PlayerProfile,
  txId: string,
  reason: string,
  cashDelta: number,
  crystalDelta: number,
  ticketDelta: number
): PlayerProfile {
  const tx = { id: txId, reason, cashDelta, crystalDelta, ticketDelta, at: Date.now() };
  return {
    ...profile,
    cash: Math.max(0, profile.cash + cashDelta),
    crystals: Math.max(0, profile.crystals + crystalDelta),
    tickets: Math.max(0, profile.tickets + ticketDelta),
    transactions: [tx, ...profile.transactions].slice(0, MAX_TX_LOG),
  };
}

export function applyExpAndLevelUp(profile: PlayerProfile, expGain: number): { profile: PlayerProfile; leveledUp: boolean; levelsGained: number } {
  if (expGain <= 0) return { profile, leveledUp: false, levelsGained: 0 };
  let level = profile.level;
  let exp = profile.exp + Math.round(expGain);
  let statPoints = profile.statPoints;
  let levelsGained = 0;

  while (level < CONSTANTS.LEVEL_CAP) {
    const req = expRequiredForLevel(level);
    if (exp >= req) {
      exp -= req;
      level += 1;
      statPoints += 1;
      levelsGained += 1;
    } else {
      break;
    }
  }

  return {
    profile: { ...profile, level, exp, statPoints },
    leveledUp: levelsGained > 0,
    levelsGained,
  };
}

export function spendStatPoint(profile: PlayerProfile, stat: 'hp' | 'armor' | 'weapon' | 'luck'): ActionResult {
  if (profile.statPoints <= 0) {
    return { ok: false, code: 'NO_POINTS', message: 'Không còn điểm nâng chỉ số.', profile };
  }
  const next: PlayerProfile = {
    ...profile,
    statPoints: profile.statPoints - 1,
    hpBonusPoints: stat === 'hp' ? profile.hpBonusPoints + 1 : profile.hpBonusPoints,
    armorLevel: stat === 'armor' ? profile.armorLevel + 1 : profile.armorLevel,
    weaponSkillLevel: stat === 'weapon' ? profile.weaponSkillLevel + 1 : profile.weaponSkillLevel,
    luckStatPoints: stat === 'luck' ? profile.luckStatPoints + 1 : profile.luckStatPoints,
  };
  return { ok: true, code: 'OK', message: 'Đã cộng điểm chỉ số.', profile: next };
}

export function progressQuestsOnEvent(
  profile: PlayerProfile,
  eventKind: 'catch' | 'boss' | 'cast' | 'upgrade',
  count = 1
): PlayerProfile {
  const quests = { ...profile.quests };
  for (const q of QUESTS) {
    const cur = quests[q.id] ?? { questId: q.id, progress: 0, completed: false, claimed: false };
    if (cur.claimed || cur.completed) continue;
    // Check prerequisite & level softly (auto-track unlocked quests)
    if (profile.level < Math.max(1, q.requiredLevel - 2)) continue;
    const isMatch =
      (eventKind === 'catch' && q.objective.event.includes('catch')) ||
      (eventKind === 'boss' && (q.objective.event.includes('boss') || q.objective.event.includes('defeat'))) ||
      (eventKind === 'cast' && q.name.toLowerCase().includes('cast')) ||
      (eventKind === 'upgrade' && q.name.toLowerCase().includes('upgrade'));
    if (!isMatch) continue;
    const target = Math.max(1, Number(q.objective.targetCount ?? 1));
    const nextProg = Math.min(target, cur.progress + count);
    quests[q.id] = {
      ...cur,
      progress: nextProg,
      completed: nextProg >= target,
    };
  }
  return { ...profile, quests };
}

export function claimQuest(profile: PlayerProfile, questId: string): ActionResult {
  const q = QUESTS.find((item) => item.id === questId);
  if (!q) return { ok: false, code: 'NOT_FOUND', message: 'Không tìm thấy nhiệm vụ.', profile };
  const prog = profile.quests[questId];
  if (!prog || !prog.completed) return { ok: false, code: 'NOT_COMPLETE', message: 'Nhiệm vụ chưa hoàn thành.', profile };
  if (prog.claimed) return { ok: false, code: 'ALREADY_CLAIMED', message: 'Đã nhận thưởng rồi.', profile };

  const txId = `quest_${questId}_${profile.playerId}`;
  if (profile.transactions.some((t) => t.id === txId)) {
    return { ok: false, code: 'DUPLICATE_TX', message: 'Thưởng đã được phát.', profile };
  }

  const cash = Number(q.reward.cash ?? 0);
  const crystals = Number(q.reward.crystals ?? 0);
  const tickets = Number(q.reward.tickets ?? 0);
  const exp = Number(q.reward.experience ?? q.reward.exp ?? 0);
  const matId = typeof q.reward.materialId === 'string' ? q.reward.materialId : null;

  let next = recordTx(profile, txId, `Quest: ${q.name}`, cash, crystals, tickets);
  next = applyExpAndLevelUp(next, exp).profile;
  if (matId) {
    next = { ...next, materials: { ...next.materials, [matId]: (next.materials[matId] ?? 0) + 1 } };
  }
  next = {
    ...next,
    quests: {
      ...next.quests,
      [questId]: { ...prog, claimed: true },
    },
  };
  return { ok: true, code: 'CLAIMED', message: `Nhận thưởng: ${q.name} (+${cash} Cash, +${exp} EXP)`, profile: next };
}

export function togglePinQuest(profile: PlayerProfile, questId: string): ActionResult {
  const exists = profile.pinnedQuestIds.includes(questId);
  if (exists) {
    return {
      ok: true,
      code: 'UNPINNED',
      message: 'Đã bỏ ghim nhiệm vụ.',
      profile: { ...profile, pinnedQuestIds: profile.pinnedQuestIds.filter((id) => id !== questId) },
    };
  }
  if (profile.pinnedQuestIds.length >= 3) {
    return { ok: false, code: 'MAX_PINNED', message: 'Chỉ ghim tối đa 3 nhiệm vụ cùng lúc.', profile };
  }
  return {
    ok: true,
    code: 'PINNED',
    message: 'Đã ghim nhiệm vụ.',
    profile: { ...profile, pinnedQuestIds: [...profile.pinnedQuestIds, questId] },
  };
}

export function travelToIsland(profile: PlayerProfile, islandId: string): ActionResult {
  const island = ISLANDS.find((i) => i.id === islandId);
  if (!island) return { ok: false, code: 'INVALID_ISLAND', message: 'Đảo không tồn tại.', profile };
  const stats = computeDerivedStats(profile);
  if (stats.rodPower < island.requiredRodPower) {
    const missing = Math.ceil((island.requiredRodPower - stats.rodPower) * 10) / 10;
    return {
      ok: false,
      code: 'POWER_TOO_LOW',
      message: `Cần ${island.requiredRodPower} Lực cần (thiếu ${missing}).`,
      profile,
    };
  }
  const unlocked = profile.unlockedIslandIds.includes(islandId)
    ? profile.unlockedIslandIds
    : [...profile.unlockedIslandIds, islandId];
  return {
    ok: true,
    code: 'TRAVELED',
    message: `Đã đến ${island.name}.`,
    profile: { ...profile, currentIslandId: islandId, unlockedIslandIds: unlocked },
  };
}

export function buyRod(profile: PlayerProfile, rodId: string): ActionResult {
  const rod = RODS.find((r) => r.id === rodId);
  if (!rod) return { ok: false, code: 'NOT_FOUND', message: 'Không tìm thấy cần.', profile };
  if (profile.ownedRods[rodId]) return { ok: false, code: 'OWNED', message: 'Bạn đã sở hữu cần này.', profile };
  if (profile.cash < rod.purchaseCash) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Cần ${rod.purchaseCash.toLocaleString()} Cash.`, profile };
  }
  const txId = `buy_rod_${rodId}_${Date.now()}`;
  let next = recordTx(profile, txId, `Buy Rod: ${rod.name}`, -rod.purchaseCash, 0, 0);
  next = {
    ...next,
    ownedRods: { ...next.ownedRods, [rodId]: { rodId, upgradeLevel: 0, socketedOrbIds: [] } },
    equippedRodId: rodId,
  };
  return { ok: true, code: 'BOUGHT', message: `Đã mua và trang bị ${rod.name}.`, profile: next };
}

export function equipRod(profile: PlayerProfile, rodId: string): ActionResult {
  if (!profile.ownedRods[rodId]) return { ok: false, code: 'NOT_OWNED', message: 'Bạn chưa sở hữu cần này.', profile };
  return { ok: true, code: 'EQUIPPED', message: 'Đã trang bị cần câu.', profile: { ...profile, equippedRodId: rodId } };
}

export function upgradeRod(profile: PlayerProfile, rodId: string): ActionResult {
  const rod = RODS.find((r) => r.id === rodId);
  const owned = profile.ownedRods[rodId];
  if (!rod || !owned) return { ok: false, code: 'NOT_OWNED', message: 'Không tìm thấy cần đã sở hữu.', profile };
  if (owned.upgradeLevel >= rod.upgradeLevels) {
    return { ok: false, code: 'MAX_LEVEL', message: 'Cần đã đạt cấp cường hóa tối đa (10).', profile };
  }
  const cost = Math.round(rod.upgradeCostCash * (1 + owned.upgradeLevel * 0.45));
  if (profile.cash < cost) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Thiếu Cash (cần ${cost.toLocaleString()}).`, profile };
  }
  const txId = `upg_rod_${rodId}_${owned.upgradeLevel + 1}_${Date.now()}`;
  let next = recordTx(profile, txId, `Upgrade ${rod.name} -> Lv${owned.upgradeLevel + 1}`, -cost, 0, 0);
  next = {
    ...next,
    ownedRods: {
      ...next.ownedRods,
      [rodId]: { ...owned, upgradeLevel: owned.upgradeLevel + 1 },
    },
  };
  next = progressQuestsOnEvent(next, 'upgrade', 1);
  return { ok: true, code: 'UPGRADED', message: `${rod.name} đạt cấp +${owned.upgradeLevel + 1}!`, profile: next };
}

export function socketOrb(profile: PlayerProfile, rodId: string, orbId: string): ActionResult {
  const owned = profile.ownedRods[rodId];
  const orb = ORBS.find((o) => o.id === orbId);
  if (!owned || !orb) return { ok: false, code: 'INVALID', message: 'Không hợp lệ.', profile };
  const maxSockets = getMaxOrbSockets(owned.upgradeLevel);
  if (owned.socketedOrbIds.length >= maxSockets) {
    return { ok: false, code: 'SOCKETS_FULL', message: `Cần đã kín ${maxSockets} lỗ ngọc.`, profile };
  }
  if ((profile.orbs[orbId] ?? 0) <= 0) {
    return { ok: false, code: 'NO_ORB', message: 'Bạn không có ngọc này trong túi.', profile };
  }
  if (profile.cash < orb.socketCostCash) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Cần ${orb.socketCostCash.toLocaleString()} Cash để khảm.`, profile };
  }
  const txId = `socket_${orbId}_${Date.now()}`;
  let next = recordTx(profile, txId, `Socket Orb: ${orb.name}`, -orb.socketCostCash, 0, 0);
  next = {
    ...next,
    orbs: { ...next.orbs, [orbId]: Math.max(0, (next.orbs[orbId] ?? 0) - 1) },
    ownedRods: {
      ...next.ownedRods,
      [rodId]: { ...owned, socketedOrbIds: [...owned.socketedOrbIds, orbId] },
    },
  };
  return { ok: true, code: 'SOCKETED', message: `Đã khảm ${orb.name}.`, profile: next };
}

export function unsocketOrb(profile: PlayerProfile, rodId: string, socketIndex: number): ActionResult {
  const owned = profile.ownedRods[rodId];
  if (!owned) return { ok: false, code: 'NOT_OWNED', message: 'Không có cần.', profile };
  const orbId = owned.socketedOrbIds[socketIndex];
  if (!orbId) return { ok: false, code: 'EMPTY', message: 'Lỗ ngọc trống.', profile };
  // Spec: unsocket is FREE
  const nextSockets = owned.socketedOrbIds.filter((_, i) => i !== socketIndex);
  return {
    ok: true,
    code: 'UNSOCKETED',
    message: 'Đã tháo ngọc (miễn phí).',
    profile: {
      ...profile,
      orbs: { ...profile.orbs, [orbId]: (profile.orbs[orbId] ?? 0) + 1 },
      ownedRods: { ...profile.ownedRods, [rodId]: { ...owned, socketedOrbIds: nextSockets } },
    },
  };
}

export function buyBait(profile: PlayerProfile, baitId: string, qty = 5): ActionResult {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait) return { ok: false, code: 'NOT_FOUND', message: 'Không có loại mồi này.', profile };
  const totalCost = bait.purchaseCash * Math.max(1, Math.floor(qty / Math.max(1, bait.usesPerCraft)));
  if (profile.cash < totalCost) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Cần ${totalCost.toLocaleString()} Cash.`, profile };
  }
  const txId = `buy_bait_${baitId}_${Date.now()}`;
  let next = recordTx(profile, txId, `Buy Bait: ${bait.name} x${qty}`, -totalCost, 0, 0);
  next = {
    ...next,
    baits: { ...next.baits, [baitId]: (next.baits[baitId] ?? 0) + qty },
    equippedBaitId: next.equippedBaitId ?? baitId,
  };
  return { ok: true, code: 'BOUGHT', message: `Đã mua ${qty} ${bait.name}.`, profile: next };
}

export function craftBait(profile: PlayerProfile, baitId: string): ActionResult {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait) return { ok: false, code: 'NOT_FOUND', message: 'Không có công thức mồi.', profile };
  const r = bait.craftingRecipe;
  if (profile.cash < r.cash) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Cần ${r.cash} Cash để chế tạo.`, profile };
  }
  if ((profile.materials[r.materialA] ?? 0) < r.quantityA || (profile.materials[r.materialB] ?? 0) < r.quantityB) {
    return {
      ok: false,
      code: 'INSUFFICIENT_MATS',
      message: `Thiếu nguyên liệu: ${r.quantityA} ${r.materialA} & ${r.quantityB} ${r.materialB}.`,
      profile,
    };
  }
  const txId = `craft_bait_${baitId}_${Date.now()}`;
  let next = recordTx(profile, txId, `Craft Bait: ${bait.name}`, -r.cash, 0, 0);
  next = {
    ...next,
    materials: {
      ...next.materials,
      [r.materialA]: Math.max(0, (next.materials[r.materialA] ?? 0) - r.quantityA),
      [r.materialB]: Math.max(0, (next.materials[r.materialB] ?? 0) - r.quantityB),
    },
    baits: { ...next.baits, [baitId]: (next.baits[baitId] ?? 0) + bait.usesPerCraft },
  };
  return { ok: true, code: 'CRAFTED', message: `Chế tạo thành công ${bait.usesPerCraft} ${bait.name}!`, profile: next };
}

export function buyTicket(profile: PlayerProfile): ActionResult {
  if (profile.crystals < CONSTANTS.TICKET_CRYSTAL_COST) {
    return { ok: false, code: 'INSUFFICIENT_CRYSTAL', message: `Cần ${CONSTANTS.TICKET_CRYSTAL_COST} Crystal.`, profile };
  }
  const txId = `buy_ticket_${Date.now()}`;
  const next = recordTx(profile, txId, 'Buy 1 Gacha Ticket', 0, -CONSTANTS.TICKET_CRYSTAL_COST, 1);
  return { ok: true, code: 'BOUGHT', message: 'Đã đổi 1 Vé Gacha!', profile: next };
}

export function buyReroll(profile: PlayerProfile): ActionResult {
  if (profile.crystals < CONSTANTS.REROLL_CRYSTAL_COST) {
    return { ok: false, code: 'INSUFFICIENT_CRYSTAL', message: `Cần ${CONSTANTS.REROLL_CRYSTAL_COST} Crystal.`, profile };
  }
  const txId = `buy_reroll_${Date.now()}`;
  let next = recordTx(profile, txId, 'Buy 1 Trait Reroll', 0, -CONSTANTS.REROLL_CRYSTAL_COST, 0);
  next = { ...next, traitRerolls: next.traitRerolls + 1 };
  return { ok: true, code: 'BOUGHT', message: 'Đã đổi 1 lượt Reroll Đặc tính!', profile: next };
}

export function learnSkill(profile: PlayerProfile, skillId: string): ActionResult {
  const skill = SKILLS.find((s) => s.id === skillId);
  if (!skill) return { ok: false, code: 'NOT_FOUND', message: 'Không tìm thấy chiêu.', profile };
  if (profile.learnedSkillIds.includes(skillId)) {
    return { ok: false, code: 'ALREADY_LEARNED', message: 'Bạn đã học chiêu này.', profile };
  }
  if (profile.level < skill.requiredLevel) {
    return { ok: false, code: 'LEVEL_TOO_LOW', message: `Cần đạt cấp ${skill.requiredLevel}.`, profile };
  }
  if (profile.cash < skill.learningCostCash) {
    return { ok: false, code: 'INSUFFICIENT_CASH', message: `Cần ${skill.learningCostCash.toLocaleString()} Cash.`, profile };
  }
  const txId = `learn_${skillId}_${Date.now()}`;
  let next = recordTx(profile, txId, `Learn Skill: ${skill.name}`, -skill.learningCostCash, 0, 0);
  next = { ...next, learnedSkillIds: [...next.learnedSkillIds, skillId] };
  return { ok: true, code: 'LEARNED', message: `Đã học chiêu ${skill.name}!`, profile: next };
}

export function equipSkillToSlot(profile: PlayerProfile, skillId: string, slotIndex: number): ActionResult {
  const unlocked = getUnlockedSkillSlots(profile.level);
  if (slotIndex < 0 || slotIndex >= unlocked) {
    return { ok: false, code: 'SLOT_LOCKED', message: 'Ô kỹ năng chưa mở khóa.', profile };
  }
  if (!profile.learnedSkillIds.includes(skillId)) {
    return { ok: false, code: 'NOT_LEARNED', message: 'Chưa học chiêu này.', profile };
  }
  const slots = [...profile.equippedSkillIds];
  const prevIdx = slots.indexOf(skillId);
  if (prevIdx >= 0) slots[prevIdx] = null;
  slots[slotIndex] = skillId;
  return { ok: true, code: 'EQUIPPED', message: `Đã gắn vào ô ${slotIndex + 1}.`, profile: { ...profile, equippedSkillIds: slots } };
}

export function rollGacha(
  profile: PlayerProfile,
  banner: BannerId,
  count: 1 | 10,
  rng: SeededRandom
): ActionResult {
  if (profile.tickets < count) {
    return { ok: false, code: 'INSUFFICIENT_TICKETS', message: `Cần ${count} Vé Gacha.`, profile };
  }
  const odds = GACHA_ODDS[banner];
  let next = recordTx(profile, `gacha_${banner}_${count}_${Date.now()}`, `Gacha ${banner} x${count}`, 0, 0, -count);
  const pity = { ...next.pity[banner] };
  const results: GachaHistoryEntry[] = [];
  const learnedSet = new Set(next.learnedSkillIds);
  const orbs = { ...next.orbs };
  const materials = { ...next.materials };

  for (let i = 0; i < count; i++) {
    pity.pullsTotal += 1;
    pity.sinceLegendary += 1;
    pity.sinceMythical += 1;
    pity.sinceSecret += 1;

    let rarity = 'Common';
    let wasPity = false;
    if (pity.sinceSecret >= CONSTANTS.PITY_SECRET) {
      rarity = 'Secret';
      wasPity = true;
    } else if (pity.sinceMythical >= CONSTANTS.PITY_MYTHICAL) {
      rarity = 'Mythical';
      wasPity = true;
    } else if (pity.sinceLegendary >= CONSTANTS.PITY_LEGENDARY) {
      rarity = 'Legendary';
      wasPity = true;
    } else {
      const r = rng.next() * 100;
      let acc = odds.Secret;
      if (r < acc) rarity = 'Secret';
      else if (r < (acc += odds.Mythical)) rarity = 'Mythical';
      else if (r < (acc += odds.Legendary)) rarity = 'Legendary';
      else if (r < (acc += odds.Epic)) rarity = 'Epic';
      else if (r < (acc += odds.Rare)) rarity = 'Rare';
      else rarity = 'Common';
    }

    if (rarity === 'Secret') {
      pity.sinceSecret = 0;
      pity.sinceMythical = 0;
      pity.sinceLegendary = 0;
    } else if (rarity === 'Mythical') {
      pity.sinceMythical = 0;
      pity.sinceLegendary = 0;
    } else if (rarity === 'Legendary') {
      pity.sinceLegendary = 0;
    }

    // Pick reward from matching rarity pool (Skill or Orb)
    const skillPool = SKILLS.filter((s) => s.rarity.toLowerCase() === rarity.toLowerCase());
    const orbPool = ORBS.filter((o) => o.rarity.toLowerCase() === rarity.toLowerCase());
    const giveSkill = skillPool.length > 0 && (orbPool.length === 0 || rng.chance(0.62));

    let entry: GachaHistoryEntry;
    if (giveSkill) {
      const picked = skillPool[rng.int(0, skillPool.length - 1)];
      const already = learnedSet.has(picked.id);
      if (!already) {
        learnedSet.add(picked.id);
      } else {
        // Duplicate converts to helpful cash & material compensation
        next = { ...next, cash: next.cash + Math.max(80, Math.round(picked.learningCostCash * 0.6)) };
      }
      entry = {
        id: `gh_${Date.now()}_${i}`,
        banner,
        itemId: picked.id,
        itemName: already ? `${picked.name} (đổi Cash)` : picked.name,
        rarity,
        kind: 'skill',
        at: Date.now(),
        wasPity,
      };
    } else if (orbPool.length > 0) {
      const picked = orbPool[rng.int(0, orbPool.length - 1)];
      orbs[picked.id] = (orbs[picked.id] ?? 0) + 1;
      entry = {
        id: `gh_${Date.now()}_${i}`,
        banner,
        itemId: picked.id,
        itemName: picked.name,
        rarity,
        kind: 'orb',
        at: Date.now(),
        wasPity,
      };
    } else {
      const matId = `ESSENCE_${rarity.toUpperCase()}`;
      materials[matId] = (materials[matId] ?? 0) + 2;
      entry = {
        id: `gh_${Date.now()}_${i}`,
        banner,
        itemId: matId,
        itemName: `${rarity} Essence x2`,
        rarity,
        kind: 'material',
        at: Date.now(),
        wasPity,
      };
    }
    results.push(entry);
  }

  next = {
    ...next,
    learnedSkillIds: Array.from(learnedSet),
    orbs,
    materials,
    gachaRollCount: next.gachaRollCount + count,
    pity: { ...next.pity, [banner]: pity },
    gachaHistory: [...results, ...next.gachaHistory].slice(0, MAX_GACHA_HISTORY),
  };

  return {
    ok: true,
    code: 'ROLLED',
    message: `Quay thành công x${count}!`,
    profile: next,
    extra: results,
  };
}

export function rerollTrait(profile: PlayerProfile, rng: SeededRandom): ActionResult {
  if (profile.traitRerolls <= 0) {
    return { ok: false, code: 'NO_REROLL', message: 'Không còn lượt Reroll Đặc tính.', profile };
  }
  const weights = TRAITS.map((tr) => tr.rerollChancePercent);
  const picked = rng.pickWeighted(TRAITS, weights);
  const next: PlayerProfile = {
    ...profile,
    traitRerolls: profile.traitRerolls - 1,
    activeTraitId: picked.id,
    traitRollCount: profile.traitRollCount + 1,
  };
  return {
    ok: true,
    code: 'TRAIT_ROLLED',
    message: `Nhận đặc tính [${picked.tier}] ${picked.name}!`,
    profile: next,
    extra: picked,
  };
}

export function sellFishByUid(profile: PlayerProfile, uid: string): ActionResult {
  const fish = profile.caughtFish.find((f) => f.uid === uid);
  if (!fish) return { ok: false, code: 'NOT_FOUND', message: 'Không tìm thấy cá.', profile };
  const val = Math.max(1, Number(fish.sellCashStr) || 10);
  let next = recordTx(profile, `sell_${uid}`, `Sell Fish: ${fish.name}`, val, 0, 0);
  next = { ...next, caughtFish: next.caughtFish.filter((f) => f.uid !== uid) };
  return { ok: true, code: 'SOLD', message: `Đã bán ${fish.name} (+${val.toLocaleString()} Cash).`, profile: next };
}

export function sellAllFish(profile: PlayerProfile): ActionResult {
  if (profile.caughtFish.length === 0) {
    return { ok: false, code: 'EMPTY', message: 'Không có cá để bán.', profile };
  }
  const total = profile.caughtFish.reduce((sum, f) => sum + (Number(f.sellCashStr) || 0), 0);
  let next = recordTx(profile, `sell_all_${Date.now()}`, `Sell ${profile.caughtFish.length} fish`, total, 0, 0);
  next = { ...next, caughtFish: [] };
  return { ok: true, code: 'SOLD_ALL', message: `Đã bán toàn bộ cá (+${total.toLocaleString()} Cash).`, profile: next };
}

export function convertFishToMaterial(profile: PlayerProfile, fish: CaughtFishRecord): PlayerProfile {
  const matId = `ESSENCE_${fish.element.toUpperCase()}`;
  return {
    ...profile,
    materials: { ...profile.materials, [matId]: (profile.materials[matId] ?? 0) + 2 },
    caughtFish: profile.caughtFish.filter((f) => f.uid !== fish.uid),
  };
}

export function redeemGiftcode(profile: PlayerProfile, input: string): ActionResult {
  const raw = input.trim();
  if (!raw) return { ok: false, code: 'EMPTY', message: 'Vui lòng nhập mã quà tặng.', profile };
  // Strict case-sensitive match per Chapter 11
  const entry = GIFTCODES.find((c) => c.code === raw);
  if (!entry) {
    return { ok: false, code: 'InvalidCode', message: 'Mã không hợp lệ (chú ý chữ HOA / thường).', profile };
  }
  if (entry.status === 'Expired') {
    return { ok: false, code: 'Expired', message: `Mã "${entry.code}" đã hết hạn.`, profile };
  }
  if (profile.redeemedCodes.includes(entry.code)) {
    return { ok: false, code: 'AlreadyUsed', message: `Bạn đã đổi mã "${entry.code}" trước đó.`, profile };
  }
  if (entry.requiredLevel > 0 && profile.level < entry.requiredLevel) {
    return {
      ok: false,
      code: 'LEVEL_REQUIRED',
      message: `Mã "${entry.code}" yêu cầu đạt cấp ${entry.requiredLevel} (hiện cấp ${profile.level}).`,
      profile,
    };
  }
  const totalRolls = profile.gachaRollCount + profile.traitRollCount;
  if (entry.requiredRollCount > 0 && totalRolls < entry.requiredRollCount) {
    return {
      ok: false,
      code: 'ROLLS_REQUIRED',
      message: `Mã "${entry.code}" yêu cầu tối thiểu ${entry.requiredRollCount} lượt roll (hiện ${totalRolls}).`,
      profile,
    };
  }

  const r = entry.reward;
  const txId = `code_${entry.code}_${profile.playerId}`;
  const cash = Number(r.cash ?? 0);
  const crystals = Number(r.crystals ?? 0);
  const tickets = Number(r.tickets ?? 0);
  const rerolls = Number(r.traitRerolls ?? 0);

  let next = recordTx(profile, txId, `Giftcode: ${entry.code}`, cash, crystals, tickets);
  next = {
    ...next,
    traitRerolls: next.traitRerolls + rerolls,
    redeemedCodes: [...next.redeemedCodes, entry.code],
  };

  const parts: string[] = [];
  if (cash > 0) parts.push(`+${cash.toLocaleString()} Cash`);
  if (crystals > 0) parts.push(`+${crystals} Crystal`);
  if (tickets > 0) parts.push(`+${tickets} Vé`);
  if (rerolls > 0) parts.push(`+${rerolls} Reroll`);

  if (typeof r.rod === 'string') {
    const rod = RODS.find((rd) => rd.name === r.rod);
    if (rod) {
      next = {
        ...next,
        ownedRods: {
          ...next.ownedRods,
          [rod.id]: next.ownedRods[rod.id] ?? { rodId: rod.id, upgradeLevel: 0, socketedOrbIds: [] },
        },
      };
      parts.push(`Cần câu: ${rod.name}`);
    }
  }

  if (Number(r.baitCraftBundle ?? 0) > 0) {
    const baits = { ...next.baits };
    for (const b of BAITS.slice(0, 5)) {
      baits[b.id] = (baits[b.id] ?? 0) + 5;
    }
    next = { ...next, baits };
    parts.push('Gói mồi cao cấp');
  }

  return {
    ok: true,
    code: 'REDEEMED',
    message: `Đổi mã "${entry.code}" thành công! (${parts.join(', ')})`,
    profile: next,
  };
}

import type { RodData } from './equipment';

export type RodShapeKind =
  | 'bamboo'
  | 'spine'
  | 'gravity'
  | 'thorn'
  | 'starwing'
  | 'frost'
  | 'coral'
  | 'dragon'
  | 'phoenix'
  | 'void'
  | 'primordial'
  | 'celestial'
  | 'anchor'
  | 'crystal';

export interface IslandRodMerchant {
  islandId: string;
  name: string;
  titleVi: string;
  titleEn: string;
  robeColor: string;
  trimColor: string;
  accentColor: string;
  hatColor: string;
  hairColor: string;
  greetingVi: string;
  greetingEn: string;
}

export interface RodVisualSpec {
  shape: RodShapeKind;
  shaftColor: string;
  shaftDark: string;
  trimColor: string;
  auraColor: string;
  gemColor: string;
  auraTier: 0 | 1 | 2 | 3 | 4;
}

/** 13 unique Rod Merchant NPCs — one standing on every island's pier selling 3 island rods (low → medium → strong). */
export const ISLAND_ROD_MERCHANTS: IslandRodMerchant[] = [
  {
    islandId: 'ISL-001',
    name: 'Lão Tùng',
    titleVi: 'Thợ Cần Khởi Đầu',
    titleEn: 'Starter Rodsmith',
    robeColor: '#6D4C2D',
    trimColor: '#E9BE6A',
    accentColor: '#7CEFD0',
    hatColor: '#C99B5E',
    hairColor: '#2E2620',
    greetingVi: 'Mới đặt chân tới Beginning Isle à? Ta có 3 cây cần từ nhẹ tay đến chuẩn chiến đấu, chọn một cây mà ra khơi!',
    greetingEn: 'Fresh to Beginning Isle? I forged 3 rods from light to stout—pick your partner and cast out!',
  },
  {
    islandId: 'ISL-002',
    name: 'Trúc Sư',
    titleVi: 'Nghệ Nhân Rừng Tre',
    titleEn: 'Bamboo Artisan',
    robeColor: '#215B48',
    trimColor: '#E9C46A',
    accentColor: '#4ADE80',
    hatColor: '#79A86A',
    hairColor: '#1E2D24',
    greetingVi: 'Tre ngàn năm ở Bamboo Isle uốn không gãy. Ba bảo cần này sẽ giúp ngươi thu phục cả Giao Long!',
    greetingEn: 'Millennium bamboo bends yet never snaps. These 3 rods will tame the Jiaolong itself!',
  },
  {
    islandId: 'ISL-003',
    name: 'Thợ Rèn K',
    titleVi: 'Kỹ Sư Thép Tro',
    titleEn: 'Alloy Forgemaster',
    robeColor: '#4B4B57',
    trimColor: '#F59E0B',
    accentColor: '#A3E635',
    hatColor: '#363640',
    hairColor: '#64748B',
    greetingVi: 'Vùng nước độc Fallout Isle cần thép chịu lực hạng nặng. Ba mẫu cần này chống ăn mòn và kéo cực căng!',
    greetingEn: 'Toxic tides demand heavy alloys. My 3 reinforced rods shrug off acid and extreme tension!',
  },
  {
    islandId: 'ISL-004',
    name: 'Hán Tướng',
    titleVi: 'Ngự Chế Hoàng Triều',
    titleEn: 'Imperial Armorer',
    robeColor: '#8B2635',
    trimColor: '#F5C45E',
    accentColor: '#FDE047',
    hatColor: '#5C1822',
    hairColor: '#1C1917',
    greetingVi: 'Sovereign Isle là nơi quy tụ tinh hoa hoàng gia. Xem ba cây thần cần trấn cảng này đi!',
    greetingEn: 'Sovereign Isle honors royal craftsmanship. Behold the 3 harbor-guard rods!',
  },
  {
    islandId: 'ISL-005',
    name: 'Mộc Lâm',
    titleVi: 'Bậc Thầy Đá Rêu',
    titleEn: 'Stonewater Smith',
    robeColor: '#36556B',
    trimColor: '#E2C078',
    accentColor: '#67E8F9',
    hatColor: '#5E6E78',
    hairColor: '#334155',
    greetingVi: 'Cá vược thất cấp rất khôn lường. Ta rèn riêng ba cây cần nhạy bén nhất cho hồ núi Perch Isle!',
    greetingEn: 'Seven-tier Perch are cunning beasts. These 3 mountain-lake rods read every tug!',
  },
  {
    islandId: 'ISL-006',
    name: 'Băng Nương',
    titleVi: 'Thợ Rèn Tuyết Trắng',
    titleEn: 'Frostforge Master',
    robeColor: '#255270',
    trimColor: '#BAE6FD',
    accentColor: '#7DD3FC',
    hatColor: '#D8F3FF',
    hairColor: '#E2E8F0',
    greetingVi: 'Gió băng cắt da ở Frost Isle không làm nứt nổi dây hàn băng. Chọn một trong ba bảo vật tuyết này nhé!',
    greetingEn: 'Glacial gales cannot snap cryo-tempered silk. Choose among my 3 frost-forged rods!',
  },
  {
    islandId: 'ISL-007',
    name: 'Hải Vương Coco',
    titleVi: 'Xưởng Đảo Nhiệt Đới',
    titleEn: 'Lagoon Outfitter',
    robeColor: '#7D4B28',
    trimColor: '#FDE68A',
    accentColor: '#FB923C',
    hatColor: '#D4A359',
    hairColor: '#451A03',
    greetingVi: 'Nước ấm Coconut Isle đầy cá chiến giáp! Ba cây cần chiến đấu này có sức giật như sóng thần đấy!',
    greetingEn: 'Armored battlefish roam Coconut Isle! These 3 war-rods hit like tropical swells!',
  },
  {
    islandId: 'ISL-008',
    name: 'Thạch Hổ',
    titleVi: 'Nghệ Nhân Hổ Phách',
    titleEn: 'Amber Crafter',
    robeColor: '#8C4D1E',
    trimColor: '#FCD34D',
    accentColor: '#FBBF24',
    hatColor: '#B45309',
    hairColor: '#292524',
    greetingVi: 'San hô hổ phách tụ nắng ngàn năm. Ba cây cần ở đây phát sáng rực rỡ và tăng mạnh may mắn!',
    greetingEn: 'Sunlit amber coral traps ancient luck. These 3 radiant rods pull rare beauties!',
  },
  {
    islandId: 'ISL-009',
    name: 'Vân Hạc',
    titleVi: 'Đạo Nhân Cửu Thiên',
    titleEn: 'Skycloud Weaver',
    robeColor: '#3B4270',
    trimColor: '#FDE68A',
    accentColor: '#E0E7FF',
    hatColor: '#EEF2FF',
    hairColor: '#F8FAFC',
    greetingVi: 'Trên mây Celestial Isle trọng lực thật nhẹ. Ba tiên cần này ngưng tụ ánh sao và gió trời!',
    greetingEn: 'Gravity drifts softly on Celestial Isle. These 3 astral rods weave pure starlight!',
  },
  {
    islandId: 'ISL-010',
    name: 'Hư Ảnh',
    titleVi: 'Rèn Giả Vực Sâu',
    titleEn: 'Voidrift Smith',
    robeColor: '#3A1F4D',
    trimColor: '#C084FC',
    accentColor: '#E879F9',
    hatColor: '#1E112A',
    hairColor: '#DDD6FE',
    greetingVi: 'Ở Abyssal Void chỉ cần đủ dị lực mới câu nổi ma ngư. Đừng ngại thử ba ma cần vực thẳm này!',
    greetingEn: 'Only void-tempered shafts survive this abyss. Claim one of these 3 rift rods!',
  },
  {
    islandId: 'ISL-011',
    name: 'Long Tộc',
    titleVi: 'Thị Vệ Long Cung',
    titleEn: 'Palace Keeper',
    robeColor: '#0F5C63',
    trimColor: '#FACC15',
    accentColor: '#2DD4BF',
    hatColor: '#134E4A',
    hairColor: '#99F6E4',
    greetingVi: 'Long cung uy nghiêm mở cửa cho ngư khách xứng đáng. Ba long cần ngọc bích chờ chủ nhân!',
    greetingEn: 'The Dragon Palace honors worthy anglers. Three imperial jade-dragon rods await!',
  },
  {
    islandId: 'ISL-012',
    name: 'Chu Tước Sư',
    titleVi: 'Hộ Vệ Thánh Hỏa',
    titleEn: 'Vermilion Forger',
    robeColor: '#8E1F1F',
    trimColor: '#FBBF24',
    accentColor: '#FB7185',
    hatColor: '#4C0D0D',
    hairColor: '#FDE68A',
    greetingVi: 'Lửa thiêng không tắt trên Vermilion Sanctuary. Ba phượng cần này sẽ thiêu rụi mọi quái cá!',
    greetingEn: 'Sacred embers never cool here. Three phoenix rods blaze with volcanic fury!',
  },
  {
    islandId: 'ISL-013',
    name: 'Thái Cổ Lão',
    titleVi: 'Chủ Nhân Nguyên Thủy',
    titleEn: 'Origin Keeper',
    robeColor: '#2C2952',
    trimColor: '#FFE18A',
    accentColor: '#67E8F9',
    hatColor: '#FDE68A',
    hairColor: '#FFFFFF',
    greetingVi: 'Đây là tận cùng đại dương nguyên sơ. Ba thần cần chí tôn sau là đỉnh cao của vạn giới!',
    greetingEn: 'At the dawn of the Primordial Ocean lie 3 supreme rods—the apex of all seas!',
  },
];

interface IslandRodSeed {
  islandId: string;
  tier1: { name: string; shape: RodShapeKind; power: number; cash: number; lv: number; minPwr: number; reel: number; tension: number; luck: number; crit: number };
  tier2: { name: string; shape: RodShapeKind; power: number; cash: number; lv: number; minPwr: number; reel: number; tension: number; luck: number; crit: number };
  tier3: { name: string; shape: RodShapeKind; power: number; cash: number; lv: number; minPwr: number; reel: number; tension: number; luck: number; crit: number };
}

const SEEDS: IslandRodSeed[] = [
  {
    islandId: 'ISL-001',
    tier1: { name: 'Harbor Pine Rod', shape: 'bamboo', power: 8, cash: 90, lv: 1, minPwr: 0, reel: 1.06, tension: 64, luck: 1, crit: 0.01 },
    tier2: { name: 'Bronze Tide Rod', shape: 'spine', power: 16, cash: 220, lv: 4, minPwr: 0, reel: 1.13, tension: 68, luck: 2.5, crit: 0.018 },
    tier3: { name: 'Gilded Crest Rod', shape: 'starwing', power: 26, cash: 520, lv: 8, minPwr: 0, reel: 1.22, tension: 73, luck: 4.5, crit: 0.028 },
  },
  {
    islandId: 'ISL-002',
    tier1: { name: 'Green Reed Rod', shape: 'bamboo', power: 28, cash: 650, lv: 8, minPwr: 17, reel: 1.24, tension: 72, luck: 4, crit: 0.022 },
    tier2: { name: 'Jade Stalk Rod', shape: 'thorn', power: 38, cash: 1350, lv: 14, minPwr: 17, reel: 1.32, tension: 76, luck: 6, crit: 0.032 },
    tier3: { name: 'Whispering Dragon Rod', shape: 'dragon', power: 50, cash: 2800, lv: 20, minPwr: 17, reel: 1.41, tension: 81, luck: 8.5, crit: 0.042 },
  },
  {
    islandId: 'ISL-003',
    tier1: { name: 'Ash Iron Rod', shape: 'anchor', power: 48, cash: 2400, lv: 18, minPwr: 28, reel: 1.38, tension: 78, luck: 6, crit: 0.03 },
    tier2: { name: 'Radcoil Gravity Rod', shape: 'gravity', power: 62, cash: 4900, lv: 24, minPwr: 28, reel: 1.47, tension: 83, luck: 8.5, crit: 0.04 },
    tier3: { name: 'Chainbreaker Heavy Rod', shape: 'thorn', power: 76, cash: 9400, lv: 30, minPwr: 28, reel: 1.56, tension: 88, luck: 11, crit: 0.052 },
  },
  {
    islandId: 'ISL-004',
    tier1: { name: 'Guard Halberd Rod', shape: 'spine', power: 72, cash: 8500, lv: 32, minPwr: 35, reel: 1.52, tension: 84, luck: 9, crit: 0.04 },
    tier2: { name: 'Crimson Banner Rod', shape: 'phoenix', power: 92, cash: 17500, lv: 38, minPwr: 35, reel: 1.62, tension: 90, luck: 12, crit: 0.052 },
    tier3: { name: 'Imperial Sovereign Rod', shape: 'starwing', power: 116, cash: 36000, lv: 44, minPwr: 35, reel: 1.72, tension: 96, luck: 15.5, crit: 0.068 },
  },
  {
    islandId: 'ISL-005',
    tier1: { name: 'Moss Stone Rod', shape: 'coral', power: 98, cash: 28000, lv: 45, minPwr: 45, reel: 1.68, tension: 92, luck: 12, crit: 0.052 },
    tier2: { name: 'Cascade Silver Rod', shape: 'crystal', power: 118, cash: 56000, lv: 52, minPwr: 45, reel: 1.77, tension: 97, luck: 15, crit: 0.064 },
    tier3: { name: 'Seven-Scale Crown Rod', shape: 'celestial', power: 140, cash: 110000, lv: 58, minPwr: 45, reel: 1.88, tension: 103, luck: 18.5, crit: 0.076 },
  },
  {
    islandId: 'ISL-006',
    tier1: { name: 'Icicle Spike Rod', shape: 'frost', power: 128, cash: 88000, lv: 60, minPwr: 55, reel: 1.82, tension: 98, luck: 14, crit: 0.06 },
    tier2: { name: 'Glacier Fang Rod', shape: 'crystal', power: 152, cash: 175000, lv: 68, minPwr: 55, reel: 1.93, tension: 104, luck: 17.5, crit: 0.072 },
    tier3: { name: 'Kunfish Aurora Rod', shape: 'frost', power: 178, cash: 340000, lv: 74, minPwr: 55, reel: 2.04, tension: 110, luck: 21, crit: 0.084 },
  },
  {
    islandId: 'ISL-007',
    tier1: { name: 'Driftwood War Rod', shape: 'anchor', power: 162, cash: 260000, lv: 75, minPwr: 65, reel: 1.96, tension: 105, luck: 16.5, crit: 0.07 },
    tier2: { name: 'Coral Reef Breaker', shape: 'coral', power: 188, cash: 510000, lv: 82, minPwr: 65, reel: 2.08, tension: 111, luck: 20, crit: 0.082 },
    tier3: { name: 'Koi Whale Harpoon', shape: 'dragon', power: 216, cash: 980000, lv: 88, minPwr: 65, reel: 2.2, tension: 118, luck: 24, crit: 0.095 },
  },
  {
    islandId: 'ISL-008',
    tier1: { name: 'Sunlit Amber Rod', shape: 'crystal', power: 196, cash: 760000, lv: 90, minPwr: 75, reel: 2.1, tension: 112, luck: 20, crit: 0.082 },
    tier2: { name: 'Gilded Reef Spine', shape: 'spine', power: 224, cash: 1480000, lv: 98, minPwr: 75, reel: 2.22, tension: 119, luck: 24, crit: 0.095 },
    tier3: { name: 'Chromatic Halo Rod', shape: 'starwing', power: 256, cash: 2800000, lv: 105, minPwr: 75, reel: 2.34, tension: 126, luck: 28.5, crit: 0.11 },
  },
  {
    islandId: 'ISL-009',
    tier1: { name: 'Cloudsilk Cane', shape: 'bamboo', power: 238, cash: 2200000, lv: 110, minPwr: 90, reel: 2.24, tension: 120, luck: 23, crit: 0.092 },
    tier2: { name: 'Starweave Orbit Rod', shape: 'gravity', power: 270, cash: 4300000, lv: 120, minPwr: 90, reel: 2.37, tension: 128, luck: 27.5, crit: 0.108 },
    tier3: { name: 'Celestial Sovereign Rod', shape: 'celestial', power: 306, cash: 8200000, lv: 128, minPwr: 90, reel: 2.5, tension: 136, luck: 32, crit: 0.125 },
  },
  {
    islandId: 'ISL-010',
    tier1: { name: 'Dusk Rift Rod', shape: 'void', power: 285, cash: 6500000, lv: 135, minPwr: 110, reel: 2.38, tension: 128, luck: 26, crit: 0.104 },
    tier2: { name: 'Abyssal Scythe Rod', shape: 'thorn', power: 322, cash: 12800000, lv: 145, minPwr: 110, reel: 2.52, tension: 136, luck: 31, crit: 0.12 },
    tier3: { name: 'Null Maw Dominion', shape: 'void', power: 362, cash: 24500000, lv: 155, minPwr: 110, reel: 2.66, tension: 145, luck: 36, crit: 0.138 },
  },
  {
    islandId: 'ISL-011',
    tier1: { name: 'Jade Coral Scepter', shape: 'coral', power: 338, cash: 19000000, lv: 165, minPwr: 135, reel: 2.54, tension: 138, luck: 30, crit: 0.118 },
    tier2: { name: 'Tide Dragon Halberd', shape: 'dragon', power: 378, cash: 38000000, lv: 175, minPwr: 135, reel: 2.68, tension: 146, luck: 35, crit: 0.135 },
    tier3: { name: 'Dragon Emperor Pearl', shape: 'dragon', power: 420, cash: 74000000, lv: 185, minPwr: 135, reel: 2.82, tension: 155, luck: 40, crit: 0.152 },
  },
  {
    islandId: 'ISL-012',
    tier1: { name: 'Ember Feather Rod', shape: 'phoenix', power: 392, cash: 58000000, lv: 185, minPwr: 165, reel: 2.68, tension: 146, luck: 34, crit: 0.132 },
    tier2: { name: 'Ashen Solar Lance', shape: 'starwing', power: 436, cash: 115000000, lv: 195, minPwr: 165, reel: 2.84, tension: 155, luck: 39.5, crit: 0.15 },
    tier3: { name: 'Vermilion Rebirth Rod', shape: 'phoenix', power: 486, cash: 225000000, lv: 200, minPwr: 165, reel: 2.98, tension: 165, luck: 45, crit: 0.168 },
  },
  {
    islandId: 'ISL-013',
    tier1: { name: 'Dawn Tide Relic', shape: 'gravity', power: 458, cash: 180000000, lv: 200, minPwr: 200, reel: 2.84, tension: 156, luck: 40, crit: 0.15 },
    tier2: { name: 'Eon Starbreaker', shape: 'celestial', power: 515, cash: 360000000, lv: 200, minPwr: 200, reel: 3.0, tension: 168, luck: 46, crit: 0.17 },
    tier3: { name: 'Primordial Genesis Rod', shape: 'primordial', power: 580, cash: 720000000, lv: 200, minPwr: 200, reel: 3.18, tension: 182, luck: 54, crit: 0.195 },
  },
];

export const ISLAND_EXCLUSIVE_RODS: RodData[] = SEEDS.flatMap((seed, islIdx) =>
  [seed.tier1, seed.tier2, seed.tier3].map((t, tierIdx) => ({
    id: `ROD-I${String(islIdx + 1).padStart(2, '0')}-${tierIdx + 1}`,
    name: t.name,
    series: `Island${islIdx + 1}_${t.shape}`,
    materialTheme: `${t.shape}_tier${tierIdx + 1}`,
    requiredLevel: t.lv,
    minimumRodPower: t.minPwr,
    rodPower: t.power,
    maxTension: t.tension,
    reelRate: t.reel,
    lineDurability: Math.round(110 + t.power * 1.4),
    elasticity: Math.max(0.24, Number((0.54 - islIdx * 0.02 - tierIdx * 0.008).toFixed(3))),
    luckBonus: t.luck,
    critChanceBonus: t.crit,
    purchaseCash: t.cash,
    upgradeMaterial: `MAT_ISL_${String(islIdx + 1).padStart(2, '0')}`,
    upgradeCostCash: Math.max(30, Math.round(t.cash * 0.42)),
    upgradeLevels: 10,
    visualEffect: `VFX_ROD_SHAPE_${t.shape.toUpperCase()}_T${tierIdx + 1}`,
    soundEffect: `SFX_ROD_HEAVY_T${tierIdx + 1}`,
    unlockIslandId: seed.islandId,
  }))
);

const SHAPE_BY_ID: Record<string, RodShapeKind> = {};
for (let i = 0; i < SEEDS.length; i++) {
  const s = SEEDS[i];
  SHAPE_BY_ID[`ROD-I${String(i + 1).padStart(2, '0')}-1`] = s.tier1.shape;
  SHAPE_BY_ID[`ROD-I${String(i + 1).padStart(2, '0')}-2`] = s.tier2.shape;
  SHAPE_BY_ID[`ROD-I${String(i + 1).padStart(2, '0')}-3`] = s.tier3.shape;
}

const SHAPE_PALETTES: Record<RodShapeKind, { shaft: string; dark: string; trim: string; aura: string; gem: string }> = {
  bamboo: { shaft: '#52A368', dark: '#1F4B2C', trim: '#E8C56E', aura: '#6EE7B7', gem: '#A7F3D0' },
  spine: { shaft: '#B9C4D0', dark: '#3E4B59', trim: '#F0C76B', aura: '#93C5FD', gem: '#FDE68A' },
  gravity: { shaft: '#6B72B8', dark: '#282C59', trim: '#E8D59C', aura: '#A78BFA', gem: '#38BDF8' },
  thorn: { shaft: '#4F775A', dark: '#1D3324', trim: '#E2A44F', aura: '#84CC16', gem: '#F97316' },
  starwing: { shaft: '#F5C45E', dark: '#7A5016', trim: '#FFF3C4', aura: '#FDE047', gem: '#FFFFFF' },
  frost: { shaft: '#7DD3FC', dark: '#0E4A6D', trim: '#E0F2FE', aura: '#38BDF8', gem: '#FFFFFF' },
  coral: { shaft: '#E07A5F', dark: '#6E2B20', trim: '#F9D89C', aura: '#FB923C', gem: '#67E8F9' },
  dragon: { shaft: '#1F8A8C', dark: '#0B3E44', trim: '#F5C45E', aura: '#2DD4BF', gem: '#FDE047' },
  phoenix: { shaft: '#D93B3B', dark: '#5E1111', trim: '#FCD34D', aura: '#FB7185', gem: '#FDE047' },
  void: { shaft: '#7C3AED', dark: '#220E47', trim: '#E879F9', aura: '#C084FC', gem: '#F0ABFC' },
  primordial: { shaft: '#E8C16F', dark: '#241F4A', trim: '#A5F3FC', aura: '#67E8F9', gem: '#FFE9A3' },
  celestial: { shaft: '#E0E7FF', dark: '#3730A3', trim: '#FDE68A', aura: '#FDE68A', gem: '#67E8F9' },
  anchor: { shaft: '#64748B', dark: '#1E293B', trim: '#D99B52', aura: '#94A3B8', gem: '#FB923C' },
  crystal: { shaft: '#38BDF8', dark: '#1E3A8A', trim: '#E9D5FF', aura: '#7DD3FC', gem: '#F5D0FE' },
};

export function getIslandMerchant(islandId: string): IslandRodMerchant {
  return ISLAND_ROD_MERCHANTS.find((m) => m.islandId === islandId) ?? ISLAND_ROD_MERCHANTS[0];
}

export function getIslandShopRods(islandId: string): RodData[] {
  return ISLAND_EXCLUSIVE_RODS.filter((r) => r.unlockIslandId === islandId).sort((a, b) => a.rodPower - b.rodPower);
}

/** Deterministic unique silhouette + escalating aura specification for ANY rod (island or legacy). */
export function getRodVisualSpec(rod: Pick<RodData, 'id' | 'name' | 'series' | 'materialTheme' | 'rodPower'>): RodVisualSpec {
  let shape: RodShapeKind = SHAPE_BY_ID[rod.id] ?? 'spine';
  if (!SHAPE_BY_ID[rod.id]) {
    const key = `${rod.name} ${rod.series} ${rod.materialTheme}`.toLowerCase();
    if (key.includes('bamboo') || key.includes('reed')) shape = 'bamboo';
    else if (key.includes('gravity') || key.includes('astral') || key.includes('storm')) shape = 'gravity';
    else if (key.includes('thorn') || key.includes('fallout') || key.includes('perch')) shape = 'thorn';
    else if (key.includes('starwing') || key.includes('golden') || key.includes('pure')) shape = 'starwing';
    else if (key.includes('frost') || key.includes('cryo') || key.includes('ice')) shape = 'frost';
    else if (key.includes('coconut') || key.includes('reef') || key.includes('amber')) shape = 'coral';
    else if (key.includes('dragon') || key.includes('sovereign') || key.includes('imperial') || key.includes('tsunami')) shape = 'dragon';
    else if (key.includes('phoenix') || key.includes('vermilion') || key.includes('inferno') || key.includes('sun')) shape = 'phoenix';
    else if (key.includes('void') || key.includes('abyss') || key.includes('unknown') || key.includes('secret')) shape = 'void';
    else if (key.includes('origin') || key.includes('primordial') || key.includes('eon') || key.includes('mythic')) shape = 'primordial';
    else if (key.includes('celestial') || key.includes('starlight') || key.includes('moonlit') || key.includes('cloud')) shape = 'celestial';
    else if (key.includes('anchor') || key.includes('steel') || key.includes('alloy')) shape = 'anchor';
    else if (key.includes('crystal') || key.includes('diamond') || key.includes('pearl') || key.includes('azure')) shape = 'crystal';
  }

  const pal = SHAPE_PALETTES[shape];
  const pwr = rod.rodPower;
  const auraTier: 0 | 1 | 2 | 3 | 4 =
    pwr >= 320 ? 4 : pwr >= 180 ? 3 : pwr >= 90 ? 2 : pwr >= 30 ? 1 : 0;

  return {
    shape,
    shaftColor: pal.shaft,
    shaftDark: pal.dark,
    trimColor: pal.trim,
    auraColor: pal.aura,
    gemColor: pal.gem,
    auraTier,
  };
}

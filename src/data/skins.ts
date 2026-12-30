import { CustomSkinConfig, RenderStyleFilter } from '../types/game';

export interface SkinPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  colors: CustomSkinConfig['colors'];
  hatStyle: CustomSkinConfig['hatStyle'];
  hairStyle: CustomSkinConfig['hairStyle'];
  robeStyle: CustomSkinConfig['robeStyle'];
  auraEnabled: boolean;
}

/** 6 refined anime / wuxia (kiếm hiệp) skin palettes with balanced contrast & trim. */
export const SKIN_PRESETS: SkinPreset[] = [
  {
    id: 'classic_angler',
    nameVi: 'Thanh Vân Ngư Khách',
    nameEn: 'Azure Cloud Angler',
    hatStyle: 'bamboo_wide',
    hairStyle: 'ponytail',
    robeStyle: 'martial',
    auraEnabled: true,
    colors: {
      skin: '#F9DFC8',
      hair: '#1E2532',
      outfit: '#1E4E68',
      accent: '#E9BE6A',
      hat: '#C99E64',
      scarf: '#D94B43',
      aura: '#7DD3FC',
      rodGlow: '#FFE29E',
    },
  },
  {
    id: 'dark_swordsman',
    nameVi: 'Hắc Dạ Kiếm Khách',
    nameEn: 'Nightblade Swordsman',
    hatStyle: 'none',
    hairStyle: 'long',
    robeStyle: 'martial',
    auraEnabled: true,
    colors: {
      skin: '#F6DEC9',
      hair: '#141923',
      outfit: '#202634',
      accent: '#CBD5E1',
      hat: '#2F3647',
      scarf: '#C82838',
      aura: '#93C5FD',
      rodGlow: '#38BDF8',
    },
  },
  {
    id: 'celestial_angel',
    nameVi: 'Bạch Hạc Tiên Tôn',
    nameEn: 'White Crane Immortal',
    hatStyle: 'crown',
    hairStyle: 'long',
    robeStyle: 'celestial',
    auraEnabled: true,
    colors: {
      skin: '#FBE6D4',
      hair: '#F1E2C2',
      outfit: '#EEF3F7',
      accent: '#DFB054',
      hat: '#F6CE72',
      scarf: '#3B82C4',
      aura: '#FEF08A',
      rodGlow: '#BAE6FD',
    },
  },
  {
    id: 'dragon_sovereign',
    nameVi: 'Thương Long Hải Đế',
    nameEn: 'Sea Dragon Sovereign',
    hatStyle: 'crown',
    hairStyle: 'wild',
    robeStyle: 'celestial',
    auraEnabled: true,
    colors: {
      skin: '#F3D2B6',
      hair: '#0F3642',
      outfit: '#125E66',
      accent: '#F0C76B',
      hat: '#F0C76B',
      scarf: '#2DD4BF',
      aura: '#5EEAD4',
      rodGlow: '#5EEAD4',
    },
  },
  {
    id: 'vermilion_phoenix',
    nameVi: 'Chu Tước Hồng Liên',
    nameEn: 'Vermilion Lotus',
    hatStyle: 'none',
    hairStyle: 'ponytail',
    robeStyle: 'celestial',
    auraEnabled: true,
    colors: {
      skin: '#F9E0CB',
      hair: '#4A1818',
      outfit: '#8E2424',
      accent: '#F7C968',
      hat: '#F59E0B',
      scarf: '#F97316',
      aura: '#FB923C',
      rodGlow: '#FDE047',
    },
  },
  {
    id: 'black_tortoise',
    nameVi: 'Huyền Vũ Băng Tâm',
    nameEn: 'Frost Tortoise',
    hatStyle: 'hood',
    hairStyle: 'short',
    robeStyle: 'tunic',
    auraEnabled: true,
    colors: {
      skin: '#F2DAC5',
      hair: '#334155',
      outfit: '#1F3047',
      accent: '#9AE6F5',
      hat: '#162233',
      scarf: '#38BDF8',
      aura: '#7DD3FC',
      rodGlow: '#A5F3FC',
    },
  },
];

export function createDefaultSkin(): CustomSkinConfig {
  const p = SKIN_PRESETS[0];
  return {
    presetId: p.id,
    renderStyle: 'cel',
    hatStyle: p.hatStyle,
    hairStyle: p.hairStyle,
    robeStyle: p.robeStyle,
    auraEnabled: true,
    colors: { ...p.colors },
    customPngDataUrl: null,
    customPngMode: 'replace_sprite',
    customPngScale: 1,
  };
}

export const RENDER_STYLES: Array<{ id: RenderStyleFilter; labelVi: string; labelEn: string }> = [
  { id: 'cel', labelVi: 'Cel-Shaded Tiên Hiệp', labelEn: 'Cel-Shaded Wuxia' },
  { id: 'watercolor', labelVi: 'Màu Nước Cổ Phong', labelEn: 'Watercolor Ink' },
  { id: 'retro', labelVi: 'Retro Sắc Nét', labelEn: 'Crisp Retro' },
];

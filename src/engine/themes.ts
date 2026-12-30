import { WeatherKind } from '../types/game';

export interface IslandTheme {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunColor: string;
  sunGlow: string;
  farMtn: string;
  midMtn: string;
  waterTop: string;
  waterDeep: string;
  foam: string;
  dockWood: string;
  dockDark: string;
  accent: string;
  weather: WeatherKind;
  landmark: 'hills' | 'bamboo' | 'ruins' | 'crown' | 'cliffs' | 'glacier' | 'palms' | 'amber' | 'celestial' | 'abyss' | 'palace' | 'vermilion' | 'primordial';
}

export const ISLAND_THEMES: Record<string, IslandTheme> = {
  'ISL-001': {
    skyTop: '#0F2E42', skyMid: '#215B70', skyHorizon: '#8CC4B8',
    sunColor: '#FFE5A6', sunGlow: 'rgba(255,214,130,0.28)',
    farMtn: '#1F4B5C', midMtn: '#183C4A',
    waterTop: '#1B6E7E', waterDeep: '#0B2F3D', foam: '#BDF2EE',
    dockWood: '#7D573A', dockDark: '#4D3320', accent: '#E8B14C',
    weather: 'Clear', landmark: 'hills',
  },
  'ISL-002': {
    skyTop: '#122F2B', skyMid: '#23594C', skyHorizon: '#9AC7AE',
    sunColor: '#E9F5CE', sunGlow: 'rgba(200,235,175,0.24)',
    farMtn: '#1C463B', midMtn: '#14332C',
    waterTop: '#1B6357', waterDeep: '#0A2C27', foam: '#B8EBDC',
    dockWood: '#6E5B3A', dockDark: '#423622', accent: '#86EFAC',
    weather: 'Rain', landmark: 'bamboo',
  },
  'ISL-003': {
    skyTop: '#1B1F1D', skyMid: '#37423B', skyHorizon: '#9AA378',
    sunColor: '#D6E29D', sunGlow: 'rgba(195,210,120,0.22)',
    farMtn: '#2A332C', midMtn: '#1F2620',
    waterTop: '#2E5448', waterDeep: '#12211C', foam: '#C8DFBE',
    dockWood: '#52493D', dockDark: '#2E2A23', accent: '#A3E635',
    weather: 'Fog', landmark: 'ruins',
  },
  'ISL-004': {
    skyTop: '#1A1C2E', skyMid: '#3B3452', skyHorizon: '#C9986B',
    sunColor: '#FFD68A', sunGlow: 'rgba(232,177,76,0.32)',
    farMtn: '#2E2A40', midMtn: '#221E30',
    waterTop: '#1F4B66', waterDeep: '#0C1F2E', foam: '#E5D3B3',
    dockWood: '#6B4631', dockDark: '#3F271A', accent: '#F5C45E',
    weather: 'Clear', landmark: 'crown',
  },
  'ISL-005': {
    skyTop: '#0F2538', skyMid: '#244A63', skyHorizon: '#7DAAC2',
    sunColor: '#E0F2FE', sunGlow: 'rgba(165,218,245,0.25)',
    farMtn: '#1E3C52', midMtn: '#152B3B',
    waterTop: '#195470', waterDeep: '#092333', foam: '#BAE6FD',
    dockWood: '#634E3C', dockDark: '#3B2D21', accent: '#7DD3FC',
    weather: 'Rain', landmark: 'cliffs',
  },
  'ISL-006': {
    skyTop: '#0D2233', skyMid: '#254C6B', skyHorizon: '#B8DCF0',
    sunColor: '#F0F9FF', sunGlow: 'rgba(200,235,255,0.3)',
    farMtn: '#3A6280', midMtn: '#224259',
    waterTop: '#1E5B7D', waterDeep: '#0A2538', foam: '#E0F2FE',
    dockWood: '#6B6661', dockDark: '#3B3835', accent: '#A5F3FC',
    weather: 'Snow', landmark: 'glacier',
  },
  'ISL-007': {
    skyTop: '#0D3B4C', skyMid: '#1D7485', skyHorizon: '#F2C794',
    sunColor: '#FFE8AD', sunGlow: 'rgba(255,212,128,0.32)',
    farMtn: '#1B5A61', midMtn: '#134247',
    waterTop: '#168291', waterDeep: '#093842', foam: '#D8FAF5',
    dockWood: '#8A5D3B', dockDark: '#52341E', accent: '#FDBA74',
    weather: 'Clear', landmark: 'palms',
  },
  'ISL-008': {
    skyTop: '#2E1A10', skyMid: '#6E3B1E', skyHorizon: '#E09A55',
    sunColor: '#FFE0A3', sunGlow: 'rgba(245,168,78,0.32)',
    farMtn: '#4A2816', midMtn: '#331A0E',
    waterTop: '#694322', waterDeep: '#26170A', foam: '#F7DFB2',
    dockWood: '#7A4728', dockDark: '#472714', accent: '#F59E0B',
    weather: 'Embers', landmark: 'amber',
  },
  'ISL-009': {
    skyTop: '#0B162C', skyMid: '#1D3561', skyHorizon: '#7DA0D4',
    sunColor: '#FFF3D1', sunGlow: 'rgba(180,210,255,0.32)',
    farMtn: '#16284A', midMtn: '#0F1C36',
    waterTop: '#193C6B', waterDeep: '#081830', foam: '#CFE4FF',
    dockWood: '#5E5348', dockDark: '#362F28', accent: '#93C5FD',
    weather: 'Starlight', landmark: 'celestial',
  },
  'ISL-010': {
    skyTop: '#060A12', skyMid: '#111E2E', skyHorizon: '#2B4257',
    sunColor: '#B5D2E8', sunGlow: 'rgba(100,165,205,0.2)',
    farMtn: '#0D1724', midMtn: '#080F18',
    waterTop: '#0F2536', waterDeep: '#040B12', foam: '#7AA6BF',
    dockWood: '#3B342E', dockDark: '#211D19', accent: '#38BDF8',
    weather: 'Storm', landmark: 'abyss',
  },
  'ISL-011': {
    skyTop: '#0E2930', skyMid: '#1D525C', skyHorizon: '#8FC2B0',
    sunColor: '#FFE8B8', sunGlow: 'rgba(140,224,200,0.28)',
    farMtn: '#173E45', midMtn: '#102C32',
    waterTop: '#155C63', waterDeep: '#07262A', foam: '#BDF5E8',
    dockWood: '#7A3E32', dockDark: '#47211A', accent: '#2DD4BF',
    weather: 'Fog', landmark: 'palace',
  },
  'ISL-012': {
    skyTop: '#240C0C', skyMid: '#591D1A', skyHorizon: '#D46A48',
    sunColor: '#FFD29E', sunGlow: 'rgba(235,98,64,0.34)',
    farMtn: '#3D1412', midMtn: '#2B0D0B',
    waterTop: '#5E241E', waterDeep: '#210A08', foam: '#FFC7AD',
    dockWood: '#5E2920', dockDark: '#361611', accent: '#FB7185',
    weather: 'Embers', landmark: 'vermilion',
  },
  'ISL-013': {
    skyTop: '#08111F', skyMid: '#172E4A', skyHorizon: '#4A7A8C',
    sunColor: '#FFF5D6', sunGlow: 'rgba(232,177,76,0.36)',
    farMtn: '#112238', midMtn: '#0A1524',
    waterTop: '#123A52', waterDeep: '#040E1A', foam: '#DDF7FF',
    dockWood: '#61503A', dockDark: '#362B1F', accent: '#FDE68A',
    weather: 'Starlight', landmark: 'primordial',
  },
};

export function getIslandTheme(islandId: string): IslandTheme {
  return ISLAND_THEMES[islandId] ?? ISLAND_THEMES['ISL-001'];
}

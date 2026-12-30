export interface BossPhase {
  name: string;
  hpThresholdPercent: number;
  pattern: string;
}

export interface BossAttackSequence {
  tickSeconds: number;
  maxHits: number;
  telegraphSeconds: number;
  recoverySeconds: number;
  maxPlayerHpPercentPerCombo: number;
}

export interface BossData {
  id: string;
  name: string;
  islandId: string;
  rarity: string;
  element: string;
  requiredLevel: number;
  minimumRodPower: number;
  hp: number;
  damagePerConfirmedHit: number;
  armor: number;
  attackCooldownSeconds: number;
  attackCadenceSeconds: number;
  encounterChancePercent: number;
  materialDropChancePercent: number;
  referenceRewardCash: number;
  elementWeakness: string;
  stunResistance: number;
  immunityPatterns: string[];
  phases: BossPhase[];
  attackSequence: BossAttackSequence;
  visualEffect: string;
  soundEffect: string;
}

export const BOSSES: BossData[] = [
  {
    "id": "BOSS-001",
    "name": "Azure Carp Warden",
    "islandId": "ISL-001",
    "rarity": "Common",
    "element": "Lightning",
    "requiredLevel": 5,
    "minimumRodPower": 0,
    "hp": 5600,
    "damagePerConfirmedHit": 19.4,
    "armor": 22,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.75,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 325,
    "elementWeakness": "Nature",
    "stunResistance": 0.24,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.94,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_001_PHASE_AURA",
    "soundEffect": "SFX_BOSS_001_ROAR_HIT"
  },
  {
    "id": "BOSS-002",
    "name": "Azure Carp Monarch",
    "islandId": "ISL-001",
    "rarity": "Common",
    "element": "Astral",
    "requiredLevel": 7,
    "minimumRodPower": 0,
    "hp": 6200,
    "damagePerConfirmedHit": 20.9,
    "armor": 24,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.4,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 400,
    "elementWeakness": "Gravity",
    "stunResistance": 0.24,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.94,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_002_PHASE_AURA",
    "soundEffect": "SFX_BOSS_002_ROAR_HIT"
  },
  {
    "id": "BOSS-003",
    "name": "Azure Current Guardian",
    "islandId": "ISL-001",
    "rarity": "Common",
    "element": "Lava",
    "requiredLevel": 10,
    "minimumRodPower": 0,
    "hp": 6799,
    "damagePerConfirmedHit": 22.3,
    "armor": 26,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.05,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 475,
    "elementWeakness": "Phoenix",
    "stunResistance": 0.24,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.94,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_003_PHASE_AURA",
    "soundEffect": "SFX_BOSS_003_ROAR_HIT"
  },
  {
    "id": "BOSS-004",
    "name": "Bluewater Ancient Carp",
    "islandId": "ISL-001",
    "rarity": "Common",
    "element": "Sound",
    "requiredLevel": 13,
    "minimumRodPower": 0,
    "hp": 7400,
    "damagePerConfirmedHit": 23.8,
    "armor": 20,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.7,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 250,
    "elementWeakness": "Metal",
    "stunResistance": 0.24,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.94,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_004_PHASE_AURA",
    "soundEffect": "SFX_BOSS_004_ROAR_HIT"
  },
  {
    "id": "BOSS-005",
    "name": "Azure Crown Leviathan",
    "islandId": "ISL-001",
    "rarity": "Common",
    "element": "Primordial",
    "requiredLevel": 16,
    "minimumRodPower": 0,
    "hp": 8000,
    "damagePerConfirmedHit": 25.2,
    "armor": 22,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 7.1,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 325,
    "elementWeakness": "Wind",
    "stunResistance": 0.24,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.94,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_005_PHASE_AURA",
    "soundEffect": "SFX_BOSS_005_ROAR_HIT"
  },
  {
    "id": "BOSS-006",
    "name": "Jiaolong Dragonfish",
    "islandId": "ISL-002",
    "rarity": "Common",
    "element": "Ice",
    "requiredLevel": 26,
    "minimumRodPower": 17,
    "hp": 15308,
    "damagePerConfirmedHit": 25.6,
    "armor": 37,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.35,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 740,
    "elementWeakness": "Dragon",
    "stunResistance": 0.29,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.98,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_006_PHASE_AURA",
    "soundEffect": "SFX_BOSS_006_ROAR_HIT"
  },
  {
    "id": "BOSS-007",
    "name": "Bamboo Coil Jiaolong",
    "islandId": "ISL-002",
    "rarity": "Common",
    "element": "Light",
    "requiredLevel": 29,
    "minimumRodPower": 17,
    "hp": 8900,
    "damagePerConfirmedHit": 27.6,
    "armor": 40,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 878,
    "elementWeakness": "Crystal",
    "stunResistance": 0.29,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.98,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_007_PHASE_AURA",
    "soundEffect": "SFX_BOSS_007_ROAR_HIT"
  },
  {
    "id": "BOSS-008",
    "name": "Jade River Wyrm",
    "islandId": "ISL-002",
    "rarity": "Common",
    "element": "Spirit",
    "requiredLevel": 32,
    "minimumRodPower": 17,
    "hp": 9968,
    "damagePerConfirmedHit": 29.6,
    "armor": 31,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.65,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 462,
    "elementWeakness": "Celestial",
    "stunResistance": 0.29,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.98,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_008_PHASE_AURA",
    "soundEffect": "SFX_BOSS_008_ROAR_HIT"
  },
  {
    "id": "BOSS-009",
    "name": "Mistscale Dragonfish",
    "islandId": "ISL-002",
    "rarity": "Common",
    "element": "Time",
    "requiredLevel": 8,
    "minimumRodPower": 17,
    "hp": 11036,
    "damagePerConfirmedHit": 31.7,
    "armor": 34,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.3,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 601,
    "elementWeakness": "Water",
    "stunResistance": 0.29,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.98,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_009_PHASE_AURA",
    "soundEffect": "SFX_BOSS_009_ROAR_HIT"
  },
  {
    "id": "BOSS-010",
    "name": "Twin-Reed Serpent",
    "islandId": "ISL-002",
    "rarity": "Common",
    "element": "Abyssal",
    "requiredLevel": 11,
    "minimumRodPower": 17,
    "hp": 12103,
    "damagePerConfirmedHit": 33.7,
    "armor": 37,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.7,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 740,
    "elementWeakness": "Poison",
    "stunResistance": 0.29,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 5,
      "telegraphSeconds": 0.98,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_010_PHASE_AURA",
    "soundEffect": "SFX_BOSS_010_ROAR_HIT"
  },
  {
    "id": "BOSS-011",
    "name": "Chainbound Shark",
    "islandId": "ISL-003",
    "rarity": "Common",
    "element": "Metal",
    "requiredLevel": 24,
    "minimumRodPower": 28,
    "hp": 23446,
    "damagePerConfirmedHit": 50.8,
    "armor": 62,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.95,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 1625,
    "elementWeakness": "Astral",
    "stunResistance": 0.34,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.02,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_011_PHASE_AURA",
    "soundEffect": "SFX_BOSS_011_ROAR_HIT"
  },
  {
    "id": "BOSS-012",
    "name": "Rusted Chain Devourer",
    "islandId": "ISL-003",
    "rarity": "Common",
    "element": "Wind",
    "requiredLevel": 27,
    "minimumRodPower": 28,
    "hp": 25347,
    "damagePerConfirmedHit": 36.3,
    "armor": 48,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.6,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 855,
    "elementWeakness": "Lava",
    "stunResistance": 0.34,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.02,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_012_PHASE_AURA",
    "soundEffect": "SFX_BOSS_012_ROAR_HIT"
  },
  {
    "id": "BOSS-013",
    "name": "Fallout Maw Shark",
    "islandId": "ISL-003",
    "rarity": "Rare",
    "element": "Void",
    "requiredLevel": 30,
    "minimumRodPower": 28,
    "hp": 27248,
    "damagePerConfirmedHit": 39.2,
    "armor": 52,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.25,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 1112,
    "elementWeakness": "Sound",
    "stunResistance": 0.34,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.02,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_013_PHASE_AURA",
    "soundEffect": "SFX_BOSS_013_ROAR_HIT"
  },
  {
    "id": "BOSS-014",
    "name": "Ashen Harbor Breaker",
    "islandId": "ISL-003",
    "rarity": "Rare",
    "element": "Storm",
    "requiredLevel": 33,
    "minimumRodPower": 28,
    "hp": 15842,
    "damagePerConfirmedHit": 42.1,
    "armor": 57,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.9,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 1369,
    "elementWeakness": "Primordial",
    "stunResistance": 0.34,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.02,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_014_PHASE_AURA",
    "soundEffect": "SFX_BOSS_014_ROAR_HIT"
  },
  {
    "id": "BOSS-015",
    "name": "Toxic Ironfin Tyrant",
    "islandId": "ISL-003",
    "rarity": "Rare",
    "element": "Blood",
    "requiredLevel": 36,
    "minimumRodPower": 28,
    "hp": 17743,
    "damagePerConfirmedHit": 45,
    "armor": 62,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 6.3,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 1625,
    "elementWeakness": "Fire",
    "stunResistance": 0.34,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.02,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_015_PHASE_AURA",
    "soundEffect": "SFX_BOSS_015_ROAR_HIT"
  },
  {
    "id": "BOSS-016",
    "name": "Trueform Jiaolongfish",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Water",
    "requiredLevel": 53,
    "minimumRodPower": 35,
    "hp": 34966,
    "damagePerConfirmedHit": 68,
    "armor": 74,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.55,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 1582,
    "elementWeakness": "Light",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_016_PHASE_AURA",
    "soundEffect": "SFX_BOSS_016_ROAR_HIT"
  },
  {
    "id": "BOSS-017",
    "name": "Adult Jiaolong Dragonfish",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Poison",
    "requiredLevel": 56,
    "minimumRodPower": 35,
    "hp": 38350,
    "damagePerConfirmedHit": 72.2,
    "armor": 81,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.2,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 2057,
    "elementWeakness": "Spirit",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_017_PHASE_AURA",
    "soundEffect": "SFX_BOSS_017_ROAR_HIT"
  },
  {
    "id": "BOSS-018",
    "name": "Elder Jiaolong Dragonfish",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Dark",
    "requiredLevel": 32,
    "minimumRodPower": 35,
    "hp": 41734,
    "damagePerConfirmedHit": 51.5,
    "armor": 89,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.85,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 2532,
    "elementWeakness": "Time",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_018_PHASE_AURA",
    "soundEffect": "SFX_BOSS_018_ROAR_HIT"
  },
  {
    "id": "BOSS-019",
    "name": "Elder Chainbound Shark",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Nature",
    "requiredLevel": 35,
    "minimumRodPower": 35,
    "hp": 45118,
    "damagePerConfirmedHit": 55.7,
    "armor": 96,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.5,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 3007,
    "elementWeakness": "Abyssal",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_019_PHASE_AURA",
    "soundEffect": "SFX_BOSS_019_ROAR_HIT"
  },
  {
    "id": "BOSS-020",
    "name": "Sovereign Tide Dragon",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Gravity",
    "requiredLevel": 38,
    "minimumRodPower": 35,
    "hp": 48501,
    "damagePerConfirmedHit": 59.8,
    "armor": 74,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.9,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 1582,
    "elementWeakness": "Wood",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_020_PHASE_AURA",
    "soundEffect": "SFX_BOSS_020_ROAR_HIT"
  },
  {
    "id": "BOSS-021",
    "name": "Crowned Chain Tyrant",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Phoenix",
    "requiredLevel": 41,
    "minimumRodPower": 35,
    "hp": 28198,
    "damagePerConfirmedHit": 63.9,
    "armor": 81,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.55,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 2057,
    "elementWeakness": "Lightning",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_021_PHASE_AURA",
    "soundEffect": "SFX_BOSS_021_ROAR_HIT"
  },
  {
    "id": "BOSS-022",
    "name": "Sovereign Isle Arbiter",
    "islandId": "ISL-004",
    "rarity": "Rare",
    "element": "Metal",
    "requiredLevel": 44,
    "minimumRodPower": 35,
    "hp": 31582,
    "damagePerConfirmedHit": 68,
    "armor": 89,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.2,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 2532,
    "elementWeakness": "Astral",
    "stunResistance": 0.38,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.06,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_022_PHASE_AURA",
    "soundEffect": "SFX_BOSS_022_ROAR_HIT"
  },
  {
    "id": "BOSS-023",
    "name": "Trueform Perch",
    "islandId": "ISL-005",
    "rarity": "Rare",
    "element": "Earth",
    "requiredLevel": 60,
    "minimumRodPower": 45,
    "hp": 62240,
    "damagePerConfirmedHit": 102.5,
    "armor": 150,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.45,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 5563,
    "elementWeakness": "Storm",
    "stunResistance": 0.42,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.1,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_023_PHASE_AURA",
    "soundEffect": "SFX_BOSS_023_ROAR_HIT"
  },
  {
    "id": "BOSS-024",
    "name": "Ascended Perch",
    "islandId": "ISL-005",
    "rarity": "Rare",
    "element": "Dragon",
    "requiredLevel": 63,
    "minimumRodPower": 45,
    "hp": 68263,
    "damagePerConfirmedHit": 73.2,
    "armor": 115,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.1,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 2928,
    "elementWeakness": "Blood",
    "stunResistance": 0.42,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.1,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_024_PHASE_AURA",
    "soundEffect": "SFX_BOSS_024_ROAR_HIT"
  },
  {
    "id": "BOSS-025",
    "name": "Elder Perch Colossus",
    "islandId": "ISL-005",
    "rarity": "Rare",
    "element": "Crystal",
    "requiredLevel": 66,
    "minimumRodPower": 45,
    "hp": 74286,
    "damagePerConfirmedHit": 79,
    "armor": 126,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.5,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 3806,
    "elementWeakness": "Neutral",
    "stunResistance": 0.42,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.1,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_025_PHASE_AURA",
    "soundEffect": "SFX_BOSS_025_ROAR_HIT"
  },
  {
    "id": "BOSS-026",
    "name": "Seven-Scale Perch King",
    "islandId": "ISL-005",
    "rarity": "Rare",
    "element": "Celestial",
    "requiredLevel": 69,
    "minimumRodPower": 45,
    "hp": 80310,
    "damagePerConfirmedHit": 84.9,
    "armor": 138,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.15,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 4685,
    "elementWeakness": "Ice",
    "stunResistance": 0.42,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.1,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_026_PHASE_AURA",
    "soundEffect": "SFX_BOSS_026_ROAR_HIT"
  },
  {
    "id": "BOSS-027",
    "name": "Crownlake Perch Avatar",
    "islandId": "ISL-005",
    "rarity": "Rare",
    "element": "Water",
    "requiredLevel": 45,
    "minimumRodPower": 45,
    "hp": 86333,
    "damagePerConfirmedHit": 90.8,
    "armor": 150,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.8,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 5563,
    "elementWeakness": "Light",
    "stunResistance": 0.42,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 6,
      "telegraphSeconds": 1.1,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_027_PHASE_AURA",
    "soundEffect": "SFX_BOSS_027_ROAR_HIT"
  },
  {
    "id": "BOSS-028",
    "name": "Fleshripper Alpha",
    "islandId": "ISL-006",
    "rarity": "Epic",
    "element": "Lightning",
    "requiredLevel": 63,
    "minimumRodPower": 55,
    "hp": 89344,
    "damagePerConfirmedHit": 137.2,
    "armor": 178,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.05,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 5417,
    "elementWeakness": "Nature",
    "stunResistance": 0.47,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.14,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_028_PHASE_AURA",
    "soundEffect": "SFX_BOSS_028_ROAR_HIT"
  },
  {
    "id": "BOSS-029",
    "name": "Adult Kunfish Warlord",
    "islandId": "ISL-006",
    "rarity": "Epic",
    "element": "Astral",
    "requiredLevel": 66,
    "minimumRodPower": 55,
    "hp": 100066,
    "damagePerConfirmedHit": 145.5,
    "armor": 196,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.7,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 7042,
    "elementWeakness": "Gravity",
    "stunResistance": 0.47,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.14,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_029_PHASE_AURA",
    "soundEffect": "SFX_BOSS_029_ROAR_HIT"
  },
  {
    "id": "BOSS-030",
    "name": "Elder Kunfish Matriarch",
    "islandId": "ISL-006",
    "rarity": "Epic",
    "element": "Lava",
    "requiredLevel": 69,
    "minimumRodPower": 55,
    "hp": 110787,
    "damagePerConfirmedHit": 103.9,
    "armor": 214,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 5.1,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 8667,
    "elementWeakness": "Phoenix",
    "stunResistance": 0.47,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.14,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_030_PHASE_AURA",
    "soundEffect": "SFX_BOSS_030_ROAR_HIT"
  },
  {
    "id": "BOSS-031",
    "name": "Primordial Kunfish",
    "islandId": "ISL-006",
    "rarity": "Epic",
    "element": "Sound",
    "requiredLevel": 72,
    "minimumRodPower": 55,
    "hp": 121509,
    "damagePerConfirmedHit": 112.2,
    "armor": 232,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.75,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 10293,
    "elementWeakness": "Metal",
    "stunResistance": 0.47,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.14,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_031_PHASE_AURA",
    "soundEffect": "SFX_BOSS_031_ROAR_HIT"
  },
  {
    "id": "BOSS-032",
    "name": "Frostbite Trench Maw",
    "islandId": "ISL-006",
    "rarity": "Epic",
    "element": "Primordial",
    "requiredLevel": 75,
    "minimumRodPower": 55,
    "hp": 132230,
    "damagePerConfirmedHit": 120.6,
    "armor": 178,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.4,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 5417,
    "elementWeakness": "Wind",
    "stunResistance": 0.47,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.14,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_032_PHASE_AURA",
    "soundEffect": "SFX_BOSS_032_ROAR_HIT"
  },
  {
    "id": "BOSS-033",
    "name": "Armored Battlefish General",
    "islandId": "ISL-007",
    "rarity": "Epic",
    "element": "Ice",
    "requiredLevel": 93,
    "minimumRodPower": 65,
    "hp": 254454,
    "damagePerConfirmedHit": 183,
    "armor": 305,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.65,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 13029,
    "elementWeakness": "Dragon",
    "stunResistance": 0.52,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.18,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_033_PHASE_AURA",
    "soundEffect": "SFX_BOSS_033_ROAR_HIT"
  },
  {
    "id": "BOSS-034",
    "name": "Darkness Battlefish Shade",
    "islandId": "ISL-007",
    "rarity": "Epic",
    "element": "Light",
    "requiredLevel": 96,
    "minimumRodPower": 65,
    "hp": 273538,
    "damagePerConfirmedHit": 194.8,
    "armor": 332,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.3,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 16035,
    "elementWeakness": "Crystal",
    "stunResistance": 0.52,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.18,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_034_PHASE_AURA",
    "soundEffect": "SFX_BOSS_034_ROAR_HIT"
  },
  {
    "id": "BOSS-035",
    "name": "Dragon Battlefish Tyrant",
    "islandId": "ISL-007",
    "rarity": "Epic",
    "element": "Spirit",
    "requiredLevel": 99,
    "minimumRodPower": 65,
    "hp": 159034,
    "damagePerConfirmedHit": 206.6,
    "armor": 360,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.7,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 19042,
    "elementWeakness": "Celestial",
    "stunResistance": 0.52,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.18,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_035_PHASE_AURA",
    "soundEffect": "SFX_BOSS_035_ROAR_HIT"
  },
  {
    "id": "BOSS-036",
    "name": "Phantom Battlefish Wraith",
    "islandId": "ISL-007",
    "rarity": "Epic",
    "element": "Time",
    "requiredLevel": 75,
    "minimumRodPower": 65,
    "hp": 178118,
    "damagePerConfirmedHit": 147.6,
    "armor": 277,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.35,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 10022,
    "elementWeakness": "Water",
    "stunResistance": 0.52,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.18,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_036_PHASE_AURA",
    "soundEffect": "SFX_BOSS_036_ROAR_HIT"
  },
  {
    "id": "BOSS-037",
    "name": "Mutated Koi Whale",
    "islandId": "ISL-007",
    "rarity": "Epic",
    "element": "Abyssal",
    "requiredLevel": 78,
    "minimumRodPower": 65,
    "hp": 197202,
    "damagePerConfirmedHit": 159.4,
    "armor": 305,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 13029,
    "elementWeakness": "Poison",
    "stunResistance": 0.52,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.18,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_037_PHASE_AURA",
    "soundEffect": "SFX_BOSS_037_ROAR_HIT"
  },
  {
    "id": "BOSS-038",
    "name": "Toxic Chromatic Koi",
    "islandId": "ISL-008",
    "rarity": "Epic",
    "element": "Metal",
    "requiredLevel": 96,
    "minimumRodPower": 75,
    "hp": 384989,
    "damagePerConfirmedHit": 243.1,
    "armor": 515,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.25,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 29666,
    "elementWeakness": "Astral",
    "stunResistance": 0.56,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.22,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_038_PHASE_AURA",
    "soundEffect": "SFX_BOSS_038_ROAR_HIT"
  },
  {
    "id": "BOSS-039",
    "name": "Deadmare Eel Sovereign",
    "islandId": "ISL-008",
    "rarity": "Epic",
    "element": "Wind",
    "requiredLevel": 99,
    "minimumRodPower": 75,
    "hp": 418959,
    "damagePerConfirmedHit": 259.8,
    "armor": 558,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.9,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 35228,
    "elementWeakness": "Lava",
    "stunResistance": 0.56,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.22,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_039_PHASE_AURA",
    "soundEffect": "SFX_BOSS_039_ROAR_HIT"
  },
  {
    "id": "BOSS-040",
    "name": "Stormscale Tautog Emperor",
    "islandId": "ISL-008",
    "rarity": "Epic",
    "element": "Void",
    "requiredLevel": 102,
    "minimumRodPower": 75,
    "hp": 452928,
    "damagePerConfirmedHit": 276.6,
    "armor": 429,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 4.3,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 18541,
    "elementWeakness": "Sound",
    "stunResistance": 0.56,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.22,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_040_PHASE_AURA",
    "soundEffect": "SFX_BOSS_040_ROAR_HIT"
  },
  {
    "id": "BOSS-041",
    "name": "Radiant Goldfish Saint",
    "islandId": "ISL-008",
    "rarity": "Epic",
    "element": "Storm",
    "requiredLevel": 105,
    "minimumRodPower": 75,
    "hp": 486898,
    "damagePerConfirmedHit": 293.4,
    "armor": 472,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.95,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 24103,
    "elementWeakness": "Primordial",
    "stunResistance": 0.56,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.22,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_041_PHASE_AURA",
    "soundEffect": "SFX_BOSS_041_ROAR_HIT"
  },
  {
    "id": "BOSS-042",
    "name": "Amber Abyss Guardian",
    "islandId": "ISL-008",
    "rarity": "Epic",
    "element": "Blood",
    "requiredLevel": 108,
    "minimumRodPower": 75,
    "hp": 283080,
    "damagePerConfirmedHit": 209.6,
    "armor": 515,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.6,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 29666,
    "elementWeakness": "Fire",
    "stunResistance": 0.56,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 7,
      "telegraphSeconds": 1.22,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_042_PHASE_AURA",
    "soundEffect": "SFX_BOSS_042_ROAR_HIT"
  },
  {
    "id": "BOSS-043",
    "name": "Celestial Leviathan",
    "islandId": "ISL-009",
    "rarity": "Epic",
    "element": "Water",
    "requiredLevel": 131,
    "minimumRodPower": 90,
    "hp": 564349,
    "damagePerConfirmedHit": 321.4,
    "armor": 866,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.85,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 65172,
    "elementWeakness": "Light",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_043_PHASE_AURA",
    "soundEffect": "SFX_BOSS_043_ROAR_HIT"
  },
  {
    "id": "BOSS-044",
    "name": "Astral Cloud Seraph",
    "islandId": "ISL-009",
    "rarity": "Epic",
    "element": "Poison",
    "requiredLevel": 134,
    "minimumRodPower": 90,
    "hp": 624815,
    "damagePerConfirmedHit": 345.2,
    "armor": 666,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.5,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 34301,
    "elementWeakness": "Spirit",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_044_PHASE_AURA",
    "soundEffect": "SFX_BOSS_044_ROAR_HIT"
  },
  {
    "id": "BOSS-045",
    "name": "Moonfall Ray Emperor",
    "islandId": "ISL-009",
    "rarity": "Epic",
    "element": "Dark",
    "requiredLevel": 110,
    "minimumRodPower": 90,
    "hp": 685281,
    "damagePerConfirmedHit": 369,
    "armor": 732,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.9,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 44592,
    "elementWeakness": "Time",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_045_PHASE_AURA",
    "soundEffect": "SFX_BOSS_045_ROAR_HIT"
  },
  {
    "id": "BOSS-046",
    "name": "Starwell Guardian",
    "islandId": "ISL-009",
    "rarity": "Epic",
    "element": "Nature",
    "requiredLevel": 113,
    "minimumRodPower": 90,
    "hp": 745747,
    "damagePerConfirmedHit": 392.8,
    "armor": 799,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.55,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 54882,
    "elementWeakness": "Abyssal",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_046_PHASE_AURA",
    "soundEffect": "SFX_BOSS_046_ROAR_HIT"
  },
  {
    "id": "BOSS-047",
    "name": "Heavenly Current Sovereign",
    "islandId": "ISL-009",
    "rarity": "Legendary",
    "element": "Gravity",
    "requiredLevel": 116,
    "minimumRodPower": 90,
    "hp": 806213,
    "damagePerConfirmedHit": 416.6,
    "armor": 866,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.2,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 65172,
    "elementWeakness": "Wood",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_047_PHASE_AURA",
    "soundEffect": "SFX_BOSS_047_ROAR_HIT"
  },
  {
    "id": "BOSS-048",
    "name": "Nine-Orbit Skyfish",
    "islandId": "ISL-009",
    "rarity": "Legendary",
    "element": "Phoenix",
    "requiredLevel": 119,
    "minimumRodPower": 90,
    "hp": 866679,
    "damagePerConfirmedHit": 297.6,
    "armor": 666,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.85,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 34301,
    "elementWeakness": "Lightning",
    "stunResistance": 0.6,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.26,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_048_PHASE_AURA",
    "soundEffect": "SFX_BOSS_048_ROAR_HIT"
  },
  {
    "id": "BOSS-049",
    "name": "Void Maw Sovereign",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Fire",
    "requiredLevel": 147,
    "minimumRodPower": 110,
    "hp": 896912,
    "damagePerConfirmedHit": 456.3,
    "armor": 1136,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.1,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 82495,
    "elementWeakness": "Void",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_049_PHASE_AURA",
    "soundEffect": "SFX_BOSS_049_ROAR_HIT"
  },
  {
    "id": "BOSS-050",
    "name": "Nullfin Obliterator",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Earth",
    "requiredLevel": 150,
    "minimumRodPower": 110,
    "hp": 1004541,
    "damagePerConfirmedHit": 490.1,
    "armor": 1239,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.5,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 101532,
    "elementWeakness": "Storm",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_050_PHASE_AURA",
    "soundEffect": "SFX_BOSS_050_ROAR_HIT"
  },
  {
    "id": "BOSS-051",
    "name": "Abyssal Glassjaw Prime",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Dragon",
    "requiredLevel": 153,
    "minimumRodPower": 110,
    "hp": 1112171,
    "damagePerConfirmedHit": 523.9,
    "armor": 1342,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.15,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 120569,
    "elementWeakness": "Blood",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_051_PHASE_AURA",
    "soundEffect": "SFX_BOSS_051_ROAR_HIT"
  },
  {
    "id": "BOSS-052",
    "name": "Eventide Devourer",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Crystal",
    "requiredLevel": 156,
    "minimumRodPower": 110,
    "hp": 1219800,
    "damagePerConfirmedHit": 557.8,
    "armor": 1032,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.8,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 63457,
    "elementWeakness": "Neutral",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_052_PHASE_AURA",
    "soundEffect": "SFX_BOSS_052_ROAR_HIT"
  },
  {
    "id": "BOSS-053",
    "name": "Black Rift Leviathan",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Celestial",
    "requiredLevel": 159,
    "minimumRodPower": 110,
    "hp": 1327430,
    "damagePerConfirmedHit": 591.6,
    "armor": 1136,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.45,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 82495,
    "elementWeakness": "Ice",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_053_PHASE_AURA",
    "soundEffect": "SFX_BOSS_053_ROAR_HIT"
  },
  {
    "id": "BOSS-054",
    "name": "Hollow Star Eater",
    "islandId": "ISL-010",
    "rarity": "Legendary",
    "element": "Water",
    "requiredLevel": 135,
    "minimumRodPower": 110,
    "hp": 1435059,
    "damagePerConfirmedHit": 422.5,
    "armor": 1239,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.1,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 101532,
    "elementWeakness": "Light",
    "stunResistance": 0.65,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.3,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_054_PHASE_AURA",
    "soundEffect": "SFX_BOSS_054_ROAR_HIT"
  },
  {
    "id": "BOSS-055",
    "name": "Dragon Emperor of Tides",
    "islandId": "ISL-011",
    "rarity": "Legendary",
    "element": "Lightning",
    "requiredLevel": 168,
    "minimumRodPower": 135,
    "hp": 2745986,
    "damagePerConfirmedHit": 648,
    "armor": 2081,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.1,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 223054,
    "elementWeakness": "Nature",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_055_PHASE_AURA",
    "soundEffect": "SFX_BOSS_055_ROAR_HIT"
  },
  {
    "id": "BOSS-056",
    "name": "Pearl Palace Wyrm",
    "islandId": "ISL-011",
    "rarity": "Legendary",
    "element": "Astral",
    "requiredLevel": 171,
    "minimumRodPower": 135,
    "hp": 1596504,
    "damagePerConfirmedHit": 696,
    "armor": 1600,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.75,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 117397,
    "elementWeakness": "Gravity",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_056_PHASE_AURA",
    "soundEffect": "SFX_BOSS_056_ROAR_HIT"
  },
  {
    "id": "BOSS-057",
    "name": "Imperial Coral Dragon",
    "islandId": "ISL-011",
    "rarity": "Legendary",
    "element": "Lava",
    "requiredLevel": 174,
    "minimumRodPower": 135,
    "hp": 1788084,
    "damagePerConfirmedHit": 744,
    "armor": 1760,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.4,
    "materialDropChancePercent": 12.5,
    "referenceRewardCash": 152616,
    "elementWeakness": "Phoenix",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_057_PHASE_AURA",
    "soundEffect": "SFX_BOSS_057_ROAR_HIT"
  },
  {
    "id": "BOSS-058",
    "name": "Eight-Tide Regent",
    "islandId": "ISL-011",
    "rarity": "Legendary",
    "element": "Sound",
    "requiredLevel": 177,
    "minimumRodPower": 135,
    "hp": 1979665,
    "damagePerConfirmedHit": 792,
    "armor": 1921,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.05,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 187835,
    "elementWeakness": "Metal",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_058_PHASE_AURA",
    "soundEffect": "SFX_BOSS_058_ROAR_HIT"
  },
  {
    "id": "BOSS-059",
    "name": "Jade Throne Leviathan",
    "islandId": "ISL-011",
    "rarity": "Mythical",
    "element": "Primordial",
    "requiredLevel": 180,
    "minimumRodPower": 135,
    "hp": 2171245,
    "damagePerConfirmedHit": 840,
    "armor": 2081,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.7,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 223054,
    "elementWeakness": "Wind",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_059_PHASE_AURA",
    "soundEffect": "SFX_BOSS_059_ROAR_HIT"
  },
  {
    "id": "BOSS-060",
    "name": "Dragon Gate Sentinel",
    "islandId": "ISL-011",
    "rarity": "Mythical",
    "element": "Fire",
    "requiredLevel": 183,
    "minimumRodPower": 135,
    "hp": 2362826,
    "damagePerConfirmedHit": 600,
    "armor": 1600,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 3.1,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 117397,
    "elementWeakness": "Void",
    "stunResistance": 0.7,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 8,
      "telegraphSeconds": 1.34,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_060_PHASE_AURA",
    "soundEffect": "SFX_BOSS_060_ROAR_HIT"
  },
  {
    "id": "BOSS-061",
    "name": "Vermilion Birdblood",
    "islandId": "ISL-012",
    "rarity": "Mythical",
    "element": "Light",
    "requiredLevel": 221,
    "minimumRodPower": 165,
    "hp": 500000000,
    "damagePerConfirmedHit": 980,
    "armor": 180000,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.35,
    "materialDropChancePercent": 0.1,
    "referenceRewardCash": 282339,
    "elementWeakness": "Crystal",
    "stunResistance": 0.74,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.38,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_061_PHASE_AURA",
    "soundEffect": "SFX_BOSS_061_ROAR_HIT"
  },
  {
    "id": "BOSS-062",
    "name": "Ashen Phoenix Sovereign",
    "islandId": "ISL-012",
    "rarity": "Mythical",
    "element": "Spirit",
    "requiredLevel": 224,
    "minimumRodPower": 165,
    "hp": 4887856,
    "damagePerConfirmedHit": 988.3,
    "armor": 2977,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2,
    "materialDropChancePercent": 20,
    "referenceRewardCash": 347495,
    "elementWeakness": "Celestial",
    "stunResistance": 0.74,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.38,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_062_PHASE_AURA",
    "soundEffect": "SFX_BOSS_062_ROAR_HIT"
  },
  {
    "id": "BOSS-063",
    "name": "Crimson Sunfire Wyrm",
    "islandId": "ISL-012",
    "rarity": "Mythical",
    "element": "Time",
    "requiredLevel": 200,
    "minimumRodPower": 165,
    "hp": 2841777,
    "damagePerConfirmedHit": 1056.5,
    "armor": 3225,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.65,
    "materialDropChancePercent": 8,
    "referenceRewardCash": 412650,
    "elementWeakness": "Water",
    "stunResistance": 0.74,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.38,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_063_PHASE_AURA",
    "soundEffect": "SFX_BOSS_063_ROAR_HIT"
  },
  {
    "id": "BOSS-064",
    "name": "Vermilion Flame Regent",
    "islandId": "ISL-012",
    "rarity": "Mythical",
    "element": "Abyssal",
    "requiredLevel": 203,
    "minimumRodPower": 165,
    "hp": 3182790,
    "damagePerConfirmedHit": 1124.7,
    "armor": 2481,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.3,
    "materialDropChancePercent": 9.5,
    "referenceRewardCash": 217184,
    "elementWeakness": "Poison",
    "stunResistance": 0.74,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.38,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_064_PHASE_AURA",
    "soundEffect": "SFX_BOSS_064_ROAR_HIT"
  },
  {
    "id": "BOSS-065",
    "name": "Four-Ash Guardian",
    "islandId": "ISL-012",
    "rarity": "Mythical",
    "element": "Wood",
    "requiredLevel": 206,
    "minimumRodPower": 165,
    "hp": 3523803,
    "damagePerConfirmedHit": 1192.8,
    "armor": 2729,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.7,
    "materialDropChancePercent": 11,
    "referenceRewardCash": 282339,
    "elementWeakness": "Dark",
    "stunResistance": 0.74,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.38,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_065_PHASE_AURA",
    "soundEffect": "SFX_BOSS_065_ROAR_HIT"
  },
  {
    "id": "BOSS-066",
    "name": "Primordial Ocean Heart",
    "islandId": "ISL-013",
    "rarity": "Mythical",
    "element": "Wind",
    "requiredLevel": 209,
    "minimumRodPower": 200,
    "hp": 1200000000,
    "damagePerConfirmedHit": 1250,
    "armor": 250000,
    "attackCooldownSeconds": 3.15,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.95,
    "materialDropChancePercent": 0.05,
    "referenceRewardCash": 642866,
    "elementWeakness": "Lava",
    "stunResistance": 0.78,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.42,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_066_PHASE_AURA",
    "soundEffect": "SFX_BOSS_066_ROAR_HIT"
  },
  {
    "id": "BOSS-067",
    "name": "Eon Tide Colossus",
    "islandId": "ISL-013",
    "rarity": "Mythical",
    "element": "Void",
    "requiredLevel": 212,
    "minimumRodPower": 200,
    "hp": 7486377,
    "damagePerConfirmedHit": 1306.6,
    "armor": 4999,
    "attackCooldownSeconds": 3.5,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.6,
    "materialDropChancePercent": 14,
    "referenceRewardCash": 763403,
    "elementWeakness": "Sound",
    "stunResistance": 0.78,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.42,
      "recoverySeconds": 1.95,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_067_PHASE_AURA",
    "soundEffect": "SFX_BOSS_067_ROAR_HIT"
  },
  {
    "id": "BOSS-068",
    "name": "Firstwater Leviathan",
    "islandId": "ISL-013",
    "rarity": "Secret",
    "element": "Storm",
    "requiredLevel": 215,
    "minimumRodPower": 200,
    "hp": 8093381,
    "damagePerConfirmedHit": 1403.4,
    "armor": 3846,
    "attackCooldownSeconds": 3.85,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 1.25,
    "materialDropChancePercent": 15.5,
    "referenceRewardCash": 401791,
    "elementWeakness": "Primordial",
    "stunResistance": 0.78,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.42,
      "recoverySeconds": 1.2,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_068_PHASE_AURA",
    "soundEffect": "SFX_BOSS_068_ROAR_HIT"
  },
  {
    "id": "BOSS-069",
    "name": "Origin Current Sovereign",
    "islandId": "ISL-013",
    "rarity": "Secret",
    "element": "Blood",
    "requiredLevel": 218,
    "minimumRodPower": 200,
    "hp": 8700385,
    "damagePerConfirmedHit": 1500.2,
    "armor": 4230,
    "attackCooldownSeconds": 4.2,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 0.9,
    "materialDropChancePercent": 17,
    "referenceRewardCash": 522328,
    "elementWeakness": "Fire",
    "stunResistance": 0.78,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.42,
      "recoverySeconds": 1.45,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_069_PHASE_AURA",
    "soundEffect": "SFX_BOSS_069_ROAR_HIT"
  },
  {
    "id": "BOSS-070",
    "name": "Primordial Abyss Crown",
    "islandId": "ISL-013",
    "rarity": "Secret",
    "element": "Neutral",
    "requiredLevel": 221,
    "minimumRodPower": 200,
    "hp": 5058363,
    "damagePerConfirmedHit": 1597,
    "armor": 4615,
    "attackCooldownSeconds": 2.8,
    "attackCadenceSeconds": 0.5,
    "encounterChancePercent": 2.3,
    "materialDropChancePercent": 18.5,
    "referenceRewardCash": 642866,
    "elementWeakness": "Earth",
    "stunResistance": 0.78,
    "immunityPatterns": [
      "phase shield",
      "recovery immunity"
    ],
    "phases": [
      {
        "name": "Opening",
        "hpThresholdPercent": 100,
        "pattern": "wide sweep telegraph 1.2s"
      },
      {
        "name": "Pressure",
        "hpThresholdPercent": 65,
        "pattern": "two-hit chain on 0.5s cadence after 1.0s warning"
      },
      {
        "name": "Final Tide",
        "hpThresholdPercent": 30,
        "pattern": "radial burst and delayed line strike with 1.5s warning"
      }
    ],
    "attackSequence": {
      "tickSeconds": 0.5,
      "maxHits": 9,
      "telegraphSeconds": 1.42,
      "recoverySeconds": 1.7,
      "maxPlayerHpPercentPerCombo": 35
    },
    "visualEffect": "VFX_BOSS_070_PHASE_AURA",
    "soundEffect": "SFX_BOSS_070_ROAR_HIT"
  }
];

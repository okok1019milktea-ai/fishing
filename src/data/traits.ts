export interface TraitData {
  id: string;
  name: string;
  tier: string;
  rerollChancePercent: number;
  effects: Record<string, number | boolean>;
  requiredLevel: number;
  visualEffect: string;
  soundEffect: string;
}

export const TRAITS: TraitData[] = [
  {
    "id": "TRAIT-01",
    "name": "Vermilion Bird",
    "tier": "S",
    "rerollChancePercent": 0.1,
    "effects": {
      "cooldownReduction": 0.5,
      "damageBonus": 0.3,
      "oncePerBattleCooldownReset": true
    },
    "requiredLevel": 140,
    "visualEffect": "VFX_TRAIT_01_AURA",
    "soundEffect": "SFX_TRAIT_01_ROLL"
  },
  {
    "id": "TRAIT-02",
    "name": "White Tiger",
    "tier": "S",
    "rerollChancePercent": 0.1,
    "effects": {
      "critChanceBonus": 0.5,
      "critDamageBonus": 1,
      "critStackPerCast": 0.05,
      "critStackMax": 0.3
    },
    "requiredLevel": 140,
    "visualEffect": "VFX_TRAIT_02_AURA",
    "soundEffect": "SFX_TRAIT_02_ROLL"
  },
  {
    "id": "TRAIT-03",
    "name": "Black Tortoise",
    "tier": "S",
    "rerollChancePercent": 0.1,
    "effects": {
      "maxHpBonus": 0.15,
      "damageBonus": 0.3,
      "skillsCauseStun": true,
      "lowHpInvulnerabilitySeconds": 20,
      "triggerBelowHpPercent": 20
    },
    "requiredLevel": 140,
    "visualEffect": "VFX_TRAIT_03_AURA",
    "soundEffect": "SFX_TRAIT_03_ROLL"
  },
  {
    "id": "TRAIT-04",
    "name": "Azure Dragon",
    "tier": "A",
    "rerollChancePercent": 0.975,
    "effects": {
      "rodPowerBonus": 0.18,
      "waterDamageBonus": 0.25
    },
    "requiredLevel": 80,
    "visualEffect": "VFX_TRAIT_04_AURA",
    "soundEffect": "SFX_TRAIT_04_ROLL"
  },
  {
    "id": "TRAIT-05",
    "name": "Assassin",
    "tier": "A",
    "rerollChancePercent": 0.975,
    "effects": {
      "critChanceBonus": 0.18,
      "bossDamageBonus": 0.12
    },
    "requiredLevel": 80,
    "visualEffect": "VFX_TRAIT_05_AURA",
    "soundEffect": "SFX_TRAIT_05_ROLL"
  },
  {
    "id": "TRAIT-06",
    "name": "Chrono",
    "tier": "A",
    "rerollChancePercent": 0.975,
    "effects": {
      "cooldownReduction": 0.18,
      "dodgeCooldownReduction": 0.1
    },
    "requiredLevel": 80,
    "visualEffect": "VFX_TRAIT_06_AURA",
    "soundEffect": "SFX_TRAIT_06_ROLL"
  },
  {
    "id": "TRAIT-07",
    "name": "Executioner",
    "tier": "A",
    "rerollChancePercent": 0.975,
    "effects": {
      "damageBonusAgainstLowHp": 0.3,
      "thresholdTargetHpPercent": 30
    },
    "requiredLevel": 80,
    "visualEffect": "VFX_TRAIT_07_AURA",
    "soundEffect": "SFX_TRAIT_07_ROLL"
  },
  {
    "id": "TRAIT-08",
    "name": "Precision",
    "tier": "B",
    "rerollChancePercent": 5.333333,
    "effects": {
      "critChanceBonus": 0.1,
      "perfectHookWindowBonus": 0.12
    },
    "requiredLevel": 35,
    "visualEffect": "VFX_TRAIT_08_AURA",
    "soundEffect": "SFX_TRAIT_08_ROLL"
  },
  {
    "id": "TRAIT-09",
    "name": "Rabid",
    "tier": "B",
    "rerollChancePercent": 5.333333,
    "effects": {
      "damageBonus": 0.16,
      "comboDurationBonus": 0.25
    },
    "requiredLevel": 35,
    "visualEffect": "VFX_TRAIT_09_AURA",
    "soundEffect": "SFX_TRAIT_09_ROLL"
  },
  {
    "id": "TRAIT-10",
    "name": "Berserk",
    "tier": "B",
    "rerollChancePercent": 5.333333,
    "effects": {
      "damageBonus": 0.22,
      "defensePenalty": 0.08
    },
    "requiredLevel": 35,
    "visualEffect": "VFX_TRAIT_10_AURA",
    "soundEffect": "SFX_TRAIT_10_ROLL"
  },
  {
    "id": "TRAIT-11",
    "name": "Sharp",
    "tier": "C",
    "rerollChancePercent": 26.6,
    "effects": {
      "critDamageBonus": 0.2
    },
    "requiredLevel": 0,
    "visualEffect": "VFX_TRAIT_11_AURA",
    "soundEffect": "SFX_TRAIT_11_ROLL"
  },
  {
    "id": "TRAIT-12",
    "name": "Swift",
    "tier": "C",
    "rerollChancePercent": 26.6,
    "effects": {
      "reelRateBonus": 0.12
    },
    "requiredLevel": 0,
    "visualEffect": "VFX_TRAIT_12_AURA",
    "soundEffect": "SFX_TRAIT_12_ROLL"
  },
  {
    "id": "TRAIT-13",
    "name": "Powerful",
    "tier": "C",
    "rerollChancePercent": 26.6,
    "effects": {
      "rodPowerBonus": 0.1
    },
    "requiredLevel": 0,
    "visualEffect": "VFX_TRAIT_13_AURA",
    "soundEffect": "SFX_TRAIT_13_ROLL"
  }
];

export interface QuestObjective {
  event: string;
  targetCount: number;
  targetName?: string;
  [key: string]: unknown;
}

export interface QuestReward {
  cash?: number;
  exp?: number;
  tickets?: number;
  crystals?: number;
  traitRerolls?: number;
  materials?: Record<string, number>;
  [key: string]: unknown;
}

export interface QuestData {
  id: string;
  name: string;
  type: string;
  giverNpc: string;
  requiredLevel: number;
  requiredRodPower: number;
  objective: QuestObjective;
  prerequisiteQuestId: string | null;
  reward: QuestReward;
  resetPolicy: string;
  dialogueKey: string;
}

export const QUESTS: QuestData[] = [
  {
    "id": "QUEST-001",
    "name": "First Cast",
    "type": "Main",
    "giverNpc": "Sage EU (bến dịch chuyển)",
    "requiredLevel": 3,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_001"
    },
    "prerequisiteQuestId": null,
    "reward": {
      "cash": 115,
      "experience": 175,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_001"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.001"
  },
  {
    "id": "QUEST-002",
    "name": "First Catch",
    "type": "Main",
    "giverNpc": "Sage EU (bến dịch chuyển)",
    "requiredLevel": 6,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_002"
    },
    "prerequisiteQuestId": "QUEST-001",
    "reward": {
      "cash": 130,
      "experience": 200,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_002"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.002"
  },
  {
    "id": "QUEST-003",
    "name": "Sell Your Catch",
    "type": "Main",
    "giverNpc": "Sage EU (bến dịch chuyển)",
    "requiredLevel": 9,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_003"
    },
    "prerequisiteQuestId": "QUEST-002",
    "reward": {
      "cash": 145,
      "experience": 225,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_003"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.003"
  },
  {
    "id": "QUEST-004",
    "name": "Meet Sage EU",
    "type": "Main",
    "giverNpc": "Sage EU",
    "requiredLevel": 1,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_004"
    },
    "prerequisiteQuestId": "QUEST-003",
    "reward": {
      "cash": 160,
      "experience": 250,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_004"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.004"
  },
  {
    "id": "QUEST-005",
    "name": "Equip a Better Rod",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 3,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_005"
    },
    "prerequisiteQuestId": "QUEST-004",
    "reward": {
      "cash": 175,
      "experience": 275,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_005"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.005"
  },
  {
    "id": "QUEST-006",
    "name": "Visit Bamboo Isle",
    "type": "Main",
    "giverNpc": "Sage EU (bến dịch chuyển)",
    "requiredLevel": 6,
    "requiredRodPower": 0,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_006"
    },
    "prerequisiteQuestId": "QUEST-005",
    "reward": {
      "cash": 190,
      "experience": 300,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_006"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.006"
  },
  {
    "id": "QUEST-007",
    "name": "Catch a Jiaolong Dragonfish",
    "type": "Side",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 21,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_007"
    },
    "prerequisiteQuestId": "QUEST-006",
    "reward": {
      "cash": 305,
      "experience": 475,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_007"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.007"
  },
  {
    "id": "QUEST-008",
    "name": "Craft Bamboo Grub",
    "type": "Side",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 12,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_008"
    },
    "prerequisiteQuestId": "QUEST-007",
    "reward": {
      "cash": 320,
      "experience": 500,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_008"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.008"
  },
  {
    "id": "QUEST-009",
    "name": "Defeat Azure Carp Warden",
    "type": "Side",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 15,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_009"
    },
    "prerequisiteQuestId": "QUEST-008",
    "reward": {
      "cash": 335,
      "experience": 525,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_009"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.009"
  },
  {
    "id": "QUEST-010",
    "name": "Visit Fallout Isle",
    "type": "Main",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 18,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_010"
    },
    "prerequisiteQuestId": "QUEST-009",
    "reward": {
      "cash": 350,
      "experience": 550,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_010"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.010"
  },
  {
    "id": "QUEST-011",
    "name": "Collect Fallout Alloy",
    "type": "Side",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 21,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_011"
    },
    "prerequisiteQuestId": "QUEST-010",
    "reward": {
      "cash": 365,
      "experience": 575,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_011"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.011"
  },
  {
    "id": "QUEST-012",
    "name": "Catch Chainbound Shark",
    "type": "Side",
    "giverNpc": "Jade Fisher (mồi tre)",
    "requiredLevel": 12,
    "requiredRodPower": 17,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_012"
    },
    "prerequisiteQuestId": "QUEST-011",
    "reward": {
      "cash": 380,
      "experience": 600,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_012"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.012"
  },
  {
    "id": "QUEST-013",
    "name": "Defeat Chainbound Shark",
    "type": "Side",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 27,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_013"
    },
    "prerequisiteQuestId": "QUEST-012",
    "reward": {
      "cash": 495,
      "experience": 775,
      "crystals": 0,
      "tickets": 1,
      "materialId": "QUEST_MAT_013"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.013"
  },
  {
    "id": "QUEST-014",
    "name": "Reach Rod Power 35",
    "type": "Side",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 30,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_014"
    },
    "prerequisiteQuestId": "QUEST-013",
    "reward": {
      "cash": 510,
      "experience": 800,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_014"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.014"
  },
  {
    "id": "QUEST-015",
    "name": "Enter Sovereign Isle",
    "type": "Main",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 33,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_015"
    },
    "prerequisiteQuestId": "QUEST-014",
    "reward": {
      "cash": 525,
      "experience": 825,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_015"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.015"
  },
  {
    "id": "QUEST-016",
    "name": "Defeat Trueform Jiaolongfish",
    "type": "Side",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 24,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_016"
    },
    "prerequisiteQuestId": "QUEST-015",
    "reward": {
      "cash": 540,
      "experience": 850,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_016"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.016"
  },
  {
    "id": "QUEST-017",
    "name": "Defeat Adult Jiaolong Dragonfish",
    "type": "Side",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 27,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_017"
    },
    "prerequisiteQuestId": "QUEST-016",
    "reward": {
      "cash": 555,
      "experience": 875,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_017"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.017"
  },
  {
    "id": "QUEST-018",
    "name": "Defeat Elder Jiaolong Dragonfish",
    "type": "Side",
    "giverNpc": "Warden K (lọc độc)",
    "requiredLevel": 30,
    "requiredRodPower": 28,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_018"
    },
    "prerequisiteQuestId": "QUEST-017",
    "reward": {
      "cash": 570,
      "experience": 900,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_018"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.018"
  },
  {
    "id": "QUEST-019",
    "name": "Defeat Elder Chainbound Shark",
    "type": "Side",
    "giverNpc": "Admiral Wei (chuỗi thử thách)",
    "requiredLevel": 45,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_019"
    },
    "prerequisiteQuestId": "QUEST-018",
    "reward": {
      "cash": 685,
      "experience": 1075,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_019"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.019"
  },
  {
    "id": "QUEST-020",
    "name": "Upgrade a Rod Five Times",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 36,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_020"
    },
    "prerequisiteQuestId": "QUEST-019",
    "reward": {
      "cash": 700,
      "experience": 1100,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_020"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.020"
  },
  {
    "id": "QUEST-021",
    "name": "Visit Perch Isle",
    "type": "Main",
    "giverNpc": "Admiral Wei (chuỗi thử thách)",
    "requiredLevel": 39,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_021"
    },
    "prerequisiteQuestId": "QUEST-020",
    "reward": {
      "cash": 715,
      "experience": 1125,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_021"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.021"
  },
  {
    "id": "QUEST-022",
    "name": "Catch Elder Perch I",
    "type": "Side",
    "giverNpc": "Admiral Wei (chuỗi thử thách)",
    "requiredLevel": 42,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_022"
    },
    "prerequisiteQuestId": "QUEST-021",
    "reward": {
      "cash": 730,
      "experience": 1150,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_022"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.022"
  },
  {
    "id": "QUEST-023",
    "name": "Catch Elder Perch II",
    "type": "Side",
    "giverNpc": "Admiral Wei (chuỗi thử thách)",
    "requiredLevel": 45,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_023"
    },
    "prerequisiteQuestId": "QUEST-022",
    "reward": {
      "cash": 745,
      "experience": 1175,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_023"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.023"
  },
  {
    "id": "QUEST-024",
    "name": "Catch Elder Perch III",
    "type": "Side",
    "giverNpc": "Admiral Wei (chuỗi thử thách)",
    "requiredLevel": 36,
    "requiredRodPower": 35,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_024"
    },
    "prerequisiteQuestId": "QUEST-023",
    "reward": {
      "cash": 760,
      "experience": 1200,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_024"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.024"
  },
  {
    "id": "QUEST-025",
    "name": "Catch Elder Perch IV",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 51,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_025"
    },
    "prerequisiteQuestId": "QUEST-024",
    "reward": {
      "cash": 875,
      "experience": 1375,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_025"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.025"
  },
  {
    "id": "QUEST-026",
    "name": "Catch Elder Perch V",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 54,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_026"
    },
    "prerequisiteQuestId": "QUEST-025",
    "reward": {
      "cash": 890,
      "experience": 1400,
      "crystals": 0,
      "tickets": 1,
      "materialId": "QUEST_MAT_026"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.026"
  },
  {
    "id": "QUEST-027",
    "name": "Catch Elder Perch VI",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 57,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_027"
    },
    "prerequisiteQuestId": "QUEST-026",
    "reward": {
      "cash": 905,
      "experience": 1425,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_027"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.027"
  },
  {
    "id": "QUEST-028",
    "name": "Catch Elder Perch VII",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 48,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_028"
    },
    "prerequisiteQuestId": "QUEST-027",
    "reward": {
      "cash": 920,
      "experience": 1450,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_028"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.028"
  },
  {
    "id": "QUEST-029",
    "name": "Catch Ascended Perch",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 51,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_029"
    },
    "prerequisiteQuestId": "QUEST-028",
    "reward": {
      "cash": 935,
      "experience": 1475,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_029"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.029"
  },
  {
    "id": "QUEST-030",
    "name": "Defeat Trueform Perch",
    "type": "Side",
    "giverNpc": "Perch Scholar (nghiên cứu bảy cấp Perch)",
    "requiredLevel": 54,
    "requiredRodPower": 45,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_030"
    },
    "prerequisiteQuestId": "QUEST-029",
    "reward": {
      "cash": 950,
      "experience": 1500,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_030"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.030"
  },
  {
    "id": "QUEST-031",
    "name": "Visit Frost Isle",
    "type": "Main",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 69,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_031"
    },
    "prerequisiteQuestId": "QUEST-030",
    "reward": {
      "cash": 1065,
      "experience": 1675,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_031"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.031"
  },
  {
    "id": "QUEST-032",
    "name": "Meet Ha Dieu De",
    "type": "Side",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 60,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_032"
    },
    "prerequisiteQuestId": "QUEST-031",
    "reward": {
      "cash": 1080,
      "experience": 1700,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_032"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.032"
  },
  {
    "id": "QUEST-033",
    "name": "Catch Fleshripper Fish",
    "type": "Side",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 63,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_033"
    },
    "prerequisiteQuestId": "QUEST-032",
    "reward": {
      "cash": 1095,
      "experience": 1725,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_033"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.033"
  },
  {
    "id": "QUEST-034",
    "name": "Catch Primordial Kunfish",
    "type": "Side",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 66,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_034"
    },
    "prerequisiteQuestId": "QUEST-033",
    "reward": {
      "cash": 1110,
      "experience": 1750,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_034"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.034"
  },
  {
    "id": "QUEST-035",
    "name": "Defeat Frostbite Trench Maw",
    "type": "Side",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 69,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_035"
    },
    "prerequisiteQuestId": "QUEST-034",
    "reward": {
      "cash": 1125,
      "experience": 1775,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_035"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.035"
  },
  {
    "id": "QUEST-036",
    "name": "Craft Frost Pearl Bait",
    "type": "Side",
    "giverNpc": "Ha Dieu De (nhiệm vụ chính)",
    "requiredLevel": 60,
    "requiredRodPower": 55,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_036"
    },
    "prerequisiteQuestId": "QUEST-035",
    "reward": {
      "cash": 1140,
      "experience": 1800,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_036"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.036"
  },
  {
    "id": "QUEST-037",
    "name": "Visit Coconut Isle",
    "type": "Main",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 75,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_037"
    },
    "prerequisiteQuestId": "QUEST-036",
    "reward": {
      "cash": 1255,
      "experience": 1975,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_037"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.037"
  },
  {
    "id": "QUEST-038",
    "name": "Catch Armored Battlefish",
    "type": "Side",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 78,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_038"
    },
    "prerequisiteQuestId": "QUEST-037",
    "reward": {
      "cash": 1270,
      "experience": 2000,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_038"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.038"
  },
  {
    "id": "QUEST-039",
    "name": "Catch Phantom Battlefish",
    "type": "Side",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 81,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_039"
    },
    "prerequisiteQuestId": "QUEST-038",
    "reward": {
      "cash": 1285,
      "experience": 2025,
      "crystals": 0,
      "tickets": 1,
      "materialId": "QUEST_MAT_039"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.039"
  },
  {
    "id": "QUEST-040",
    "name": "Catch Mutated Koi Whale",
    "type": "Side",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 72,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_040"
    },
    "prerequisiteQuestId": "QUEST-039",
    "reward": {
      "cash": 1300,
      "experience": 2050,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_040"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.040"
  },
  {
    "id": "QUEST-041",
    "name": "Defeat Mutated Koi Whale",
    "type": "Side",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 75,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_041"
    },
    "prerequisiteQuestId": "QUEST-040",
    "reward": {
      "cash": 1315,
      "experience": 2075,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_041"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.041"
  },
  {
    "id": "QUEST-042",
    "name": "Visit Amber Isle",
    "type": "Main",
    "giverNpc": "Captain Coco (đổi vỏ)",
    "requiredLevel": 78,
    "requiredRodPower": 65,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_042"
    },
    "prerequisiteQuestId": "QUEST-041",
    "reward": {
      "cash": 1330,
      "experience": 2100,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_042"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.042"
  },
  {
    "id": "QUEST-043",
    "name": "Register Ten Amber Species",
    "type": "Side",
    "giverNpc": "Amber Biologist (sổ cá)",
    "requiredLevel": 93,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_043"
    },
    "prerequisiteQuestId": "QUEST-042",
    "reward": {
      "cash": 1445,
      "experience": 2275,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_043"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.043"
  },
  {
    "id": "QUEST-044",
    "name": "Catch Toxic Chromatic Koi",
    "type": "Side",
    "giverNpc": "Amber Biologist (sổ cá)",
    "requiredLevel": 84,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_044"
    },
    "prerequisiteQuestId": "QUEST-043",
    "reward": {
      "cash": 1460,
      "experience": 2300,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_044"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.044"
  },
  {
    "id": "QUEST-045",
    "name": "Defeat Amber Abyss Guardian",
    "type": "Side",
    "giverNpc": "Amber Biologist (sổ cá)",
    "requiredLevel": 87,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_045"
    },
    "prerequisiteQuestId": "QUEST-044",
    "reward": {
      "cash": 1475,
      "experience": 2325,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_045"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.045"
  },
  {
    "id": "QUEST-046",
    "name": "Socket Your First Orb",
    "type": "Side",
    "giverNpc": "Amber Biologist (sổ cá)",
    "requiredLevel": 90,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_046"
    },
    "prerequisiteQuestId": "QUEST-045",
    "reward": {
      "cash": 1490,
      "experience": 2350,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_046"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.046"
  },
  {
    "id": "QUEST-047",
    "name": "Learn Five Skills",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 93,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_047"
    },
    "prerequisiteQuestId": "QUEST-046",
    "reward": {
      "cash": 1505,
      "experience": 2375,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_047"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.047"
  },
  {
    "id": "QUEST-048",
    "name": "Unlock Skill Slot Two",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 84,
    "requiredRodPower": 75,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_048"
    },
    "prerequisiteQuestId": "QUEST-047",
    "reward": {
      "cash": 1520,
      "experience": 2400,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_048"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.048"
  },
  {
    "id": "QUEST-049",
    "name": "Perform a Three-Skill Combo",
    "type": "Side",
    "giverNpc": "Astral Monk (tu luyện)",
    "requiredLevel": 99,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_049"
    },
    "prerequisiteQuestId": "QUEST-048",
    "reward": {
      "cash": 1635,
      "experience": 2575,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_049"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.049"
  },
  {
    "id": "QUEST-050",
    "name": "Complete a Gacha Roll",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 102,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_050"
    },
    "prerequisiteQuestId": "QUEST-049",
    "reward": {
      "cash": 1650,
      "experience": 2600,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_050"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.050"
  },
  {
    "id": "QUEST-051",
    "name": "Reach Level 50",
    "type": "Side",
    "giverNpc": "Sage EU",
    "requiredLevel": 105,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_051"
    },
    "prerequisiteQuestId": "QUEST-050",
    "reward": {
      "cash": 1665,
      "experience": 2625,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_051"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.051"
  },
  {
    "id": "QUEST-052",
    "name": "Reach Rod Power 90",
    "type": "Side",
    "giverNpc": "Astral Monk (tu luyện)",
    "requiredLevel": 96,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_052"
    },
    "prerequisiteQuestId": "QUEST-051",
    "reward": {
      "cash": 1680,
      "experience": 2650,
      "crystals": 0,
      "tickets": 1,
      "materialId": "QUEST_MAT_052"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.052"
  },
  {
    "id": "QUEST-053",
    "name": "Visit Celestial Isle",
    "type": "Main",
    "giverNpc": "Astral Monk (tu luyện)",
    "requiredLevel": 99,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_053"
    },
    "prerequisiteQuestId": "QUEST-052",
    "reward": {
      "cash": 1695,
      "experience": 2675,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_053"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.053"
  },
  {
    "id": "QUEST-054",
    "name": "Catch Cloudveil Ray",
    "type": "Side",
    "giverNpc": "Astral Monk (tu luyện)",
    "requiredLevel": 102,
    "requiredRodPower": 90,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_054"
    },
    "prerequisiteQuestId": "QUEST-053",
    "reward": {
      "cash": 1710,
      "experience": 2700,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_054"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.054"
  },
  {
    "id": "QUEST-055",
    "name": "Defeat Celestial Leviathan",
    "type": "Side",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 117,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_055"
    },
    "prerequisiteQuestId": "QUEST-054",
    "reward": {
      "cash": 1825,
      "experience": 2875,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_055"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.055"
  },
  {
    "id": "QUEST-056",
    "name": "Visit Abyssal Void Isle",
    "type": "Main",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 108,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_056"
    },
    "prerequisiteQuestId": "QUEST-055",
    "reward": {
      "cash": 1840,
      "experience": 2900,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_056"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.056"
  },
  {
    "id": "QUEST-057",
    "name": "Survive a Void Pattern",
    "type": "Side",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 111,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_057"
    },
    "prerequisiteQuestId": "QUEST-056",
    "reward": {
      "cash": 1855,
      "experience": 2925,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_057"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.057"
  },
  {
    "id": "QUEST-058",
    "name": "Defeat Void Maw Sovereign",
    "type": "Side",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 114,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_058"
    },
    "prerequisiteQuestId": "QUEST-057",
    "reward": {
      "cash": 1870,
      "experience": 2950,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_058"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.058"
  },
  {
    "id": "QUEST-059",
    "name": "Visit Dragon Palace Isle",
    "type": "Main",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 117,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_059"
    },
    "prerequisiteQuestId": "QUEST-058",
    "reward": {
      "cash": 1885,
      "experience": 2975,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_059"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.059"
  },
  {
    "id": "QUEST-060",
    "name": "Catch Pearlcrest Dragonfish",
    "type": "Side",
    "giverNpc": "Void Diver (kháng áp)",
    "requiredLevel": 108,
    "requiredRodPower": 110,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_060"
    },
    "prerequisiteQuestId": "QUEST-059",
    "reward": {
      "cash": 1900,
      "experience": 3000,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_060"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.060"
  },
  {
    "id": "QUEST-061",
    "name": "Defeat Dragon Emperor of Tides",
    "type": "Side",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 123,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_061"
    },
    "prerequisiteQuestId": "QUEST-060",
    "reward": {
      "cash": 2015,
      "experience": 3175,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_061"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.061"
  },
  {
    "id": "QUEST-062",
    "name": "Visit Vermilion Sanctuary",
    "type": "Side",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 126,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_062"
    },
    "prerequisiteQuestId": "QUEST-061",
    "reward": {
      "cash": 2030,
      "experience": 3200,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_062"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.062"
  },
  {
    "id": "QUEST-063",
    "name": "Catch Vermilion Birdblood",
    "type": "Main",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 129,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_063"
    },
    "prerequisiteQuestId": "QUEST-062",
    "reward": {
      "cash": 2045,
      "experience": 3225,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_063"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.063"
  },
  {
    "id": "QUEST-064",
    "name": "Defeat Ashen Phoenix Sovereign",
    "type": "Side",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 120,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_064"
    },
    "prerequisiteQuestId": "QUEST-063",
    "reward": {
      "cash": 2060,
      "experience": 3250,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_064"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.064"
  },
  {
    "id": "QUEST-065",
    "name": "Reach Rod Power 200",
    "type": "Side",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 123,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_065"
    },
    "prerequisiteQuestId": "QUEST-064",
    "reward": {
      "cash": 2075,
      "experience": 3275,
      "crystals": 0,
      "tickets": 1,
      "materialId": "QUEST_MAT_065"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.065"
  },
  {
    "id": "QUEST-066",
    "name": "Visit Primordial Ocean",
    "type": "Main",
    "giverNpc": "Dragon Envoy (phái nhiệm vụ)",
    "requiredLevel": 126,
    "requiredRodPower": 135,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_066"
    },
    "prerequisiteQuestId": "QUEST-065",
    "reward": {
      "cash": 2090,
      "experience": 3300,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_066"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.066"
  },
  {
    "id": "QUEST-067",
    "name": "Defeat Primordial Ocean Heart",
    "type": "Side",
    "giverNpc": "Vermilion Oracle (nghi lễ)",
    "requiredLevel": 141,
    "requiredRodPower": 165,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 3,
      "targetReference": "QUEST_TARGET_067"
    },
    "prerequisiteQuestId": "QUEST-066",
    "reward": {
      "cash": 2205,
      "experience": 3475,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_067"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.067"
  },
  {
    "id": "QUEST-068",
    "name": "Record a Ten Million Kilogram Catch",
    "type": "Social",
    "giverNpc": "Vermilion Oracle (nghi lễ)",
    "requiredLevel": 132,
    "requiredRodPower": 165,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 4,
      "targetReference": "QUEST_TARGET_068"
    },
    "prerequisiteQuestId": "QUEST-067",
    "reward": {
      "cash": 2220,
      "experience": 3500,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_068"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.068"
  },
  {
    "id": "QUEST-069",
    "name": "Join a Guild",
    "type": "Social",
    "giverNpc": "Vermilion Oracle (nghi lễ)",
    "requiredLevel": 135,
    "requiredRodPower": 165,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 5,
      "targetReference": "QUEST_TARGET_069"
    },
    "prerequisiteQuestId": "QUEST-068",
    "reward": {
      "cash": 2235,
      "experience": 3525,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_069"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.069"
  },
  {
    "id": "QUEST-070",
    "name": "Complete a Guild Contract",
    "type": "Social",
    "giverNpc": "Vermilion Oracle (nghi lễ)",
    "requiredLevel": 138,
    "requiredRodPower": 165,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 1,
      "targetReference": "QUEST_TARGET_070"
    },
    "prerequisiteQuestId": "QUEST-069",
    "reward": {
      "cash": 2250,
      "experience": 3550,
      "crystals": 1,
      "tickets": 0,
      "materialId": "QUEST_MAT_070"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.070"
  },
  {
    "id": "QUEST-071",
    "name": "Trade a Material Safely",
    "type": "Social",
    "giverNpc": "Vermilion Oracle (nghi lễ)",
    "requiredLevel": 141,
    "requiredRodPower": 165,
    "objective": {
      "event": "catch_species_or_defeat_boss_or_reach_target",
      "targetCount": 2,
      "targetReference": "QUEST_TARGET_071"
    },
    "prerequisiteQuestId": "QUEST-070",
    "reward": {
      "cash": 2265,
      "experience": 3575,
      "crystals": 0,
      "tickets": 0,
      "materialId": "QUEST_MAT_071"
    },
    "resetPolicy": "Never",
    "dialogueKey": "dialogue.quest.071"
  }
];

export interface GiftcodeReward {
  rod?: string;
  cash?: number;
  tickets?: number;
  crystals?: number;
  traitRerolls?: number;
  baitCraftBundle?: number;
  requiredRollCount?: number;
  [key: string]: unknown;
}

export interface GiftcodeData {
  id: string;
  code: string;
  status: string;
  requiredLevel: number;
  requiredRollCount: number;
  requiredLevelOptions?: number[];
  reward: GiftcodeReward;
  redeemLimitPerAccount: number;
  caseSensitive: boolean;
  expiresAt: string | null;
  messageKey: string;
}

export const GIFTCODES: GiftcodeData[] = [
  {
    "id": "CODE-A-01",
    "code": "HWF",
    "status": "ActiveSeedData",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      0
    ],
    "reward": {
      "rod": "Golden Starwing Rod"
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-02",
    "code": "SON",
    "status": "ActiveSeedData",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      0
    ],
    "reward": {
      "cash": 67
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-03",
    "code": "Riku",
    "status": "ActiveSeedData",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      0
    ],
    "reward": {
      "tickets": 1,
      "cash": 100,
      "crystals": 1,
      "traitRerolls": 1
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-04",
    "code": "Welcome",
    "status": "ActiveSeedData",
    "requiredLevel": 20,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      20
    ],
    "reward": {
      "cash": 500
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-05",
    "code": "SONic",
    "status": "ActiveSeedData",
    "requiredLevel": 20,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      20
    ],
    "reward": {
      "tickets": 2
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-06",
    "code": "Balancegugugaga",
    "status": "ActiveSeedData",
    "requiredLevel": 20,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      20
    ],
    "reward": {
      "cash": 2000
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-07",
    "code": "85MVisits",
    "status": "ActiveSeedData",
    "requiredLevel": 100,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      100
    ],
    "reward": {
      "crystals": 5
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-08",
    "code": "WeeklyUPD5",
    "status": "ActiveSeedData",
    "requiredLevel": 100,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      100
    ],
    "reward": {
      "tickets": 3
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-09",
    "code": "WeeklyUPD4",
    "status": "ActiveSeedData",
    "requiredLevel": 100,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      100
    ],
    "reward": {
      "cash": 5000
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-10",
    "code": "WhiteTiger",
    "status": "ActiveSeedData",
    "requiredLevel": 200,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      200
    ],
    "reward": {
      "traitRerolls": 5
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-11",
    "code": "SmallGift",
    "status": "ActiveSeedData",
    "requiredLevel": 200,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      200
    ],
    "reward": {
      "crystals": 10
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-12",
    "code": "Xmas",
    "status": "ActiveSeedData",
    "requiredLevel": 200,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      200,
      500
    ],
    "reward": {
      "crystals": 10
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-13",
    "code": "90KLikes",
    "status": "ActiveSeedData",
    "requiredLevel": 200,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      200
    ],
    "reward": {
      "tickets": 5
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-14",
    "code": "80MVisits",
    "status": "ActiveSeedData",
    "requiredLevel": 200,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      200
    ],
    "reward": {
      "cash": 20000
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-15",
    "code": "Baits",
    "status": "ActiveSeedData",
    "requiredLevel": 500,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      500
    ],
    "reward": {
      "baitCraftBundle": 1
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-16",
    "code": "WaitForPEAK2",
    "status": "ActiveSeedData",
    "requiredLevel": 500,
    "requiredRollCount": 0,
    "requiredLevelOptions": [
      500
    ],
    "reward": {
      "tickets": 10
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-A-17",
    "code": "AXO",
    "status": "ActiveSeedData",
    "requiredLevel": 0,
    "requiredRollCount": 1000,
    "requiredLevelOptions": [
      0
    ],
    "reward": {
      "traitRerolls": 300,
      "requiredRollCount": 1000
    },
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": null,
    "messageKey": "redeem.success"
  },
  {
    "id": "CODE-E-01",
    "code": "Golden",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-02",
    "code": "BUGBUGBUG",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-03",
    "code": "20MVisits",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-04",
    "code": "ORB",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-05",
    "code": "LunarNewYear",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-06",
    "code": "April Fools",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  },
  {
    "id": "CODE-E-07",
    "code": "Halloween",
    "status": "Expired",
    "requiredLevel": 0,
    "requiredRollCount": 0,
    "reward": {},
    "redeemLimitPerAccount": 1,
    "caseSensitive": true,
    "expiresAt": "2000-01-01T00:00:00Z",
    "messageKey": "redeem.expired"
  }
];

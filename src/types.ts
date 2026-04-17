export type PlantStatus = 'empty' | 'planted' | 'growing' | 'ready';
export type PlotType = 'locked' | 'field';

export interface FarmPlot {
  id: string;
  type: PlotType;
  plantStatus: PlantStatus;
  lastStatusChangeAt: number | null;
}

export interface PlayerState {
  coins: number;
  harvested: number;
}

export type FarmState = FarmPlot[];

export interface PastureUpgrade {
  toLevel: number;
  cost: number;
}

export interface PastureData {
  id: string;
  name: string;
  emoji: string;
  purchaseCost: number;
  maxLevel: number;
  upgrades: PastureUpgrade[];
  rentByLevel: number[];
}

export interface Pasture {
  id: string;
  isPurchased: boolean;
  currentLevel: number;
  lastRentTickAt: number | null;
}

export type PasturesState = Pasture[];

export const PASTURES_DATA: PastureData[] = [
  {
    id: 'pasture-1',
    name: 'Луговина',
    emoji: '🌿',
    purchaseCost: 250,
    maxLevel: 5,
    upgrades: [
      { toLevel: 2, cost: 180 },
      { toLevel: 3, cost: 260 },
      { toLevel: 4, cost: 380 },
      { toLevel: 5, cost: 550 },
    ],
    rentByLevel: [0, 20, 28, 38, 50, 65],
  },
  {
    id: 'pasture-2',
    name: 'Зелёный склон',
    emoji: '🌳',
    purchaseCost: 600,
    maxLevel: 6,
    upgrades: [
      { toLevel: 2, cost: 420 },
      { toLevel: 3, cost: 620 },
      { toLevel: 4, cost: 900 },
      { toLevel: 5, cost: 1300 },
      { toLevel: 6, cost: 1900 },
    ],
    rentByLevel: [0, 55, 72, 95, 125, 160, 200],
  },
  {
    id: 'pasture-3',
    name: 'Речная пойма',
    emoji: '🌾',
    purchaseCost: 1400,
    maxLevel: 7,
    upgrades: [
      { toLevel: 2, cost: 950 },
      { toLevel: 3, cost: 1400 },
      { toLevel: 4, cost: 2100 },
      { toLevel: 5, cost: 3100 },
      { toLevel: 6, cost: 4700 },
      { toLevel: 7, cost: 7000 },
    ],
    rentByLevel: [0, 140, 180, 235, 300, 380, 470, 580],
  },
  {
    id: 'pasture-4',
    name: 'Горное плато',
    emoji: '🏔️',
    purchaseCost: 3200,
    maxLevel: 8,
    upgrades: [
      { toLevel: 2, cost: 2200 },
      { toLevel: 3, cost: 3200 },
      { toLevel: 4, cost: 4800 },
      { toLevel: 5, cost: 7200 },
      { toLevel: 6, cost: 10800 },
      { toLevel: 7, cost: 16200 },
      { toLevel: 8, cost: 24000 },
    ],
    rentByLevel: [0, 320, 410, 520, 660, 830, 1030, 1270, 1560],
  },
];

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

export const INITIAL_COINS = 100;
export const INITIAL_GRID_SIZE = 36;
export const INITIAL_UNLOCKED_CELLS = 6;
export const LOCKED_CELL_COST = 50;
export const HARVEST_REWARD = 25;
export const BASE_GROWTH_TIME = 10000;
export const INITIAL_SPEED_MULTIPLIER = 1;

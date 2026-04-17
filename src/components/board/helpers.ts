import type { FarmState, PlantStatus, PasturesState, PastureData } from "../../types";
import { PASTURES_DATA } from "../../types";
import { INITIAL_GRID_SIZE, INITIAL_UNLOCKED_CELLS, GAME_HOUR_DURATION, STORAGE_KEY } from "./constants";

export const createInitialFarm = (gridSize: number = INITIAL_GRID_SIZE, unlockedCells: number = INITIAL_UNLOCKED_CELLS): FarmState => {
  return Array.from({ length: gridSize }, (_, i) => ({
    id: `plot-${i}`,
    type: (i < unlockedCells ? 'field' : 'locked') as 'locked' | 'field',
    plantStatus: 'empty' as PlantStatus,
    lastStatusChangeAt: null as number | null,
  }));
};

export const createInitialPastures = (): PasturesState => {
  return PASTURES_DATA.map((data: PastureData) => ({
    id: data.id,
    isPurchased: false,
    currentLevel: 1,
    lastRentTickAt: null as number | null,
  }));
};

export const getNextPlantStatus = (current: PlantStatus): PlantStatus => {
  const stages: PlantStatus[] = ['empty', 'planted', 'growing', 'ready'];
  const currentIndex = stages.indexOf(current);
  return stages[Math.min(currentIndex + 1, stages.length - 1)];
};

export const getGrowthTime = (speedMultiplier: number, baseTime: number): number => {
  return baseTime / speedMultiplier;
};

export const getPastureData = (pastureId: string): PastureData | undefined =>
  PASTURES_DATA.find((p: PastureData) => p.id === pastureId);

export const calculateMissedRent = (
  lastTick: number,
  currentLevel: number,
  rentByLevel: number[]
): number => {
  const elapsed = Date.now() - lastTick;
  const periodsMissed = Math.floor(elapsed / GAME_HOUR_DURATION);
  return periodsMissed * rentByLevel[currentLevel];
};

export interface SavedGameState {
  farm: FarmState;
  player: { coins: number; harvested: number };
  speedMultiplier: number;
  pastures: PasturesState;
  lastSavedAt: number;
}

export const saveGameState = (state: Omit<SavedGameState, 'lastSavedAt'>): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastSavedAt: Date.now() }));
  } catch (e) {
    console.warn('Failed to save game state:', e);
  }
};

export const loadGameState = (): SavedGameState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved) as SavedGameState;
  } catch (e) {
    console.warn('Failed to load game state:', e);
    return null;
  }
};

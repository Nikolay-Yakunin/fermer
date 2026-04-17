import { useState, useCallback, useEffect } from "react";
import { 
  type FarmPlot, 
  type FarmState, 
  type PlayerState, 
  type PlantStatus,
  INITIAL_COINS,
  INITIAL_GRID_SIZE,
  INITIAL_UNLOCKED_CELLS,
  INITIAL_SPEED_MULTIPLIER,
  LOCKED_CELL_COST,
  HARVEST_REWARD,
  BASE_GROWTH_TIME
} from "../../types";

const createInitialFarm = (gridSize: number, unlockedCells: number): FarmState => {
  const plots: FarmPlot[] = [];
  
  for (let i = 0; i < gridSize; i++) {
    plots.push({
      id: `plot-${i}`,
      type: i < unlockedCells ? 'field' : 'locked',
      plantStatus: 'empty',
      lastStatusChangeAt: null
    });
  }
  
  return plots;
};

const getNextPlantStatus = (current: PlantStatus): PlantStatus => {
  switch (current) {
    case 'empty': return 'planted';
    case 'planted': return 'growing';
    case 'growing': return 'ready';
    default: return 'empty';
  }
};

const getGrowthTime = (speedMultiplier: number): number => {
  return BASE_GROWTH_TIME / speedMultiplier;
};

export const useGameState = () => {
  const [farm, setFarm] = useState<FarmState>(() => 
    createInitialFarm(INITIAL_GRID_SIZE, INITIAL_UNLOCKED_CELLS)
  );
  const [player, setPlayer] = useState<PlayerState>({
    coins: INITIAL_COINS,
    harvested: 0
  });
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(INITIAL_SPEED_MULTIPLIER);

  useEffect(() => {
    const tick = () => {
      const growthTime = getGrowthTime(speedMultiplier);
      const now = Date.now();

      setFarm(prevFarm => {
        let hasChanges = false;
        const newFarm = prevFarm.map(plot => {
          if (plot.type === 'locked' || plot.plantStatus === 'empty' || plot.plantStatus === 'ready' || plot.lastStatusChangeAt === null) {
            return plot;
          }

          const elapsed = now - plot.lastStatusChangeAt;
          if (elapsed >= growthTime) {
            hasChanges = true;
            return {
              ...plot,
              plantStatus: getNextPlantStatus(plot.plantStatus),
              lastStatusChangeAt: now
            };
          }
          return plot;
        });

        return hasChanges ? newFarm : prevFarm;
      });
    };

    const intervalId = setInterval(tick, 100);
    return () => clearInterval(intervalId);
  }, [speedMultiplier]);

  const buyPlot = useCallback((plotId: string): boolean => {
    if (player.coins < LOCKED_CELL_COST) return false;

    setFarm(prevFarm => {
      const plotIndex = prevFarm.findIndex(p => p.id === plotId);
      if (plotIndex === -1) return prevFarm;

      const plot = prevFarm[plotIndex];
      if (plot.type !== 'locked') return prevFarm;

      const newFarm = [...prevFarm];
      newFarm[plotIndex] = { ...plot, type: 'field' };
      return newFarm;
    });

    setPlayer(prev => ({ ...prev, coins: prev.coins - LOCKED_CELL_COST }));
    return true;
  }, [player.coins]);

  const plantCrop = useCallback((plotId: string) => {
    setFarm(prevFarm => {
      const plotIndex = prevFarm.findIndex(p => p.id === plotId);
      if (plotIndex === -1) return prevFarm;

      const plot = prevFarm[plotIndex];
      if (plot.type !== 'field' || plot.plantStatus !== 'empty') return prevFarm;

      const newFarm = [...prevFarm];
      newFarm[plotIndex] = { 
        ...plot, 
        plantStatus: 'planted' as PlantStatus,
        lastStatusChangeAt: Date.now()
      };
      return newFarm;
    });
  }, []);

  const harvestCrop = useCallback((plotId: string) => {
    setFarm(prevFarm => {
      const plotIndex = prevFarm.findIndex(p => p.id === plotId);
      if (plotIndex === -1) return prevFarm;

      const plot = prevFarm[plotIndex];
      if (plot.plantStatus !== 'ready') return prevFarm;

      const newFarm = [...prevFarm];
      newFarm[plotIndex] = { 
        ...plot, 
        plantStatus: 'empty' as PlantStatus,
        lastStatusChangeAt: null
      };
      return newFarm;
    });

    setPlayer(prev => ({ 
      ...prev, 
      coins: prev.coins + HARVEST_REWARD,
      harvested: prev.harvested + 1
    }));
  }, []);

  const changeSpeed = useCallback((delta: number) => {
    setSpeedMultiplier(prev => Math.max(0.5, Math.min(4, prev + delta)));
  }, []);

  return { farm, player, speedMultiplier, buyPlot, plantCrop, harvestCrop, changeSpeed };
};

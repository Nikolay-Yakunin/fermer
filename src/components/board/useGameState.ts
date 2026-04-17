import { useState, useCallback } from "react";
import type { FarmState, PlayerState, PlantStatus, PasturesState } from "../../types";
import {
  INITIAL_COINS,
  LOCKED_CELL_COST,
  HARVEST_REWARD,
  INITIAL_SPEED_MULTIPLIER,
} from "./constants";
import {
  createInitialFarm,
  createInitialPastures,
  getPastureData,
  loadGameState,
} from "./helpers";
import {
  useTabVisibility,
  usePlantGrowth,
  usePastureRent,
  useGamePersistence,
} from "./hooks";

const getInitialFarm = (): FarmState => {
  const saved = loadGameState();
  return saved?.farm ?? createInitialFarm();
};

const getInitialPlayer = (): PlayerState => {
  const saved = loadGameState();
  return saved?.player ?? { coins: INITIAL_COINS, harvested: 0 };
};

const getInitialSpeedMultiplier = (): number => {
  const saved = loadGameState();
  return saved?.speedMultiplier ?? INITIAL_SPEED_MULTIPLIER;
};

const getInitialPastures = (): PasturesState => {
  const saved = loadGameState();
  return saved?.pastures ?? createInitialPastures();
};

export const useGameState = () => {
  const [farm, setFarm] = useState<FarmState>(getInitialFarm);
  const [player, setPlayer] = useState<PlayerState>(getInitialPlayer);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(getInitialSpeedMultiplier);
  const [pastures, setPastures] = useState<PasturesState>(getInitialPastures);

  const isTabFocusedRef = useTabVisibility();

  usePlantGrowth({ setFarm, speedMultiplier, isTabFocusedRef });
  usePastureRent({ setPastures, setPlayer, isTabFocusedRef });
  useGamePersistence({ farm, player, speedMultiplier, pastures });

  const buyPlot = useCallback((plotId: string): boolean => {
    let success = false;

    setFarm(prevFarm => {
      const plot = prevFarm.find(p => p.id === plotId);
      if (!plot || plot.type !== 'locked' || player.coins < LOCKED_CELL_COST) {
        return prevFarm;
      }

      success = true;
      return prevFarm.map(p => p.id === plotId ? { ...p, type: 'field' as const } : p);
    });

    if (success) {
      setPlayer(prev => ({ ...prev, coins: prev.coins - LOCKED_CELL_COST }));
    }

    return success;
  }, [player.coins]);

  const plantCrop = useCallback((plotId: string): void => {
    setFarm(prevFarm => {
      const plot = prevFarm.find(p => p.id === plotId);
      if (!plot || plot.type !== 'field' || plot.plantStatus !== 'empty') {
        return prevFarm;
      }

      return prevFarm.map(p =>
        p.id === plotId
          ? { ...p, plantStatus: 'planted' as PlantStatus, lastStatusChangeAt: Date.now() }
          : p
      );
    });
  }, []);

  const harvestCrop = useCallback((plotId: string): void => {
    setFarm(prevFarm => {
      const plot = prevFarm.find(p => p.id === plotId);
      if (!plot || plot.plantStatus !== 'ready') {
        return prevFarm;
      }

      setPlayer(prev => ({
        ...prev,
        coins: prev.coins + HARVEST_REWARD,
        harvested: prev.harvested + 1
      }));

      return prevFarm.map(p =>
        p.id === plotId
          ? { ...p, plantStatus: 'empty' as PlantStatus, lastStatusChangeAt: null }
          : p
      );
    });
  }, []);

  const changeSpeed = useCallback((delta: number): void => {
    setSpeedMultiplier(prev => Math.max(0.5, Math.min(4, prev + delta)));
  }, []);

  const buyPasture = useCallback((pastureId: string): boolean => {
    const data = getPastureData(pastureId);
    if (!data || player.coins < data.purchaseCost) return false;

    let success = false;

    setPastures(prevPastures => {
      const pasture = prevPastures.find(p => p.id === pastureId);
      if (!pasture || pasture.isPurchased) return prevPastures;

      success = true;
      return prevPastures.map(p =>
        p.id === pastureId
          ? { ...p, isPurchased: true, lastRentTickAt: Date.now() }
          : p
      );
    });

    if (success) {
      setPlayer(prev => ({ ...prev, coins: prev.coins - data.purchaseCost }));
    }

    return success;
  }, [player.coins]);

  const upgradePasture = useCallback((pastureId: string): boolean => {
    const data = getPastureData(pastureId);
    if (!data) return false;

    let success = false;

    setPastures(prevPastures => {
      const pasture = prevPastures.find(p => p.id === pastureId);
      if (!pasture || !pasture.isPurchased) return prevPastures;

      const upgrade = data.upgrades.find(u => u.toLevel === pasture.currentLevel + 1);
      if (!upgrade || player.coins < upgrade.cost) return prevPastures;

      success = true;
      setPlayer(prev => ({ ...prev, coins: prev.coins - upgrade.cost }));

      return prevPastures.map(p =>
        p.id === pastureId
          ? { ...p, currentLevel: p.currentLevel + 1 }
          : p
      );
    });

    return success;
  }, [player.coins]);

  return {
    farm,
    player,
    speedMultiplier,
    pastures,
    buyPlot,
    plantCrop,
    harvestCrop,
    changeSpeed,
    buyPasture,
    upgradePasture,
  };
};

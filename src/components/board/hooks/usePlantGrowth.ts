import { useEffect, type RefObject } from "react";
import type { FarmState } from "../../../types";
import { getGrowthTime, getNextPlantStatus } from "../helpers";
import { BASE_GROWTH_TIME } from "../constants";

interface UsePlantGrowthOptions {
  setFarm: (farm: FarmState | ((prev: FarmState) => FarmState)) => void;
  speedMultiplier: number;
  isTabFocusedRef: RefObject<boolean>;
}

export const usePlantGrowth = ({
  setFarm,
  speedMultiplier,
  isTabFocusedRef,
}: UsePlantGrowthOptions) => {
  useEffect(() => {
    if (!isTabFocusedRef.current) return;

    const tick = () => {
      const growthTime = getGrowthTime(speedMultiplier, BASE_GROWTH_TIME);
      const now = Date.now();

      setFarm(prevFarm => {
        let hasChanges = false;
        const newFarm = prevFarm.map(plot => {
          if (
            plot.type === 'locked' ||
            plot.plantStatus === 'empty' ||
            plot.plantStatus === 'ready' ||
            plot.lastStatusChangeAt === null
          ) {
            return plot;
          }

          const elapsed = now - plot.lastStatusChangeAt;
          if (elapsed >= growthTime) {
            hasChanges = true;
            return {
              ...plot,
              plantStatus: getNextPlantStatus(plot.plantStatus),
              lastStatusChangeAt: now,
            };
          }
          return plot;
        });

        return hasChanges ? newFarm : prevFarm;
      });
    };

    const intervalId = setInterval(tick, 100);
    return () => clearInterval(intervalId);
  }, [speedMultiplier, setFarm, isTabFocusedRef]);
};

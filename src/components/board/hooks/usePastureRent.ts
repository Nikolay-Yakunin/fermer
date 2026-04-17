import { useEffect, type RefObject } from "react";
import type { PasturesState, PlayerState } from "../../../types";
import { getPastureData } from "../helpers";
import { GAME_HOUR_DURATION } from "../constants";

interface UsePastureRentOptions {
  setPastures: (pastures: PasturesState | ((prev: PasturesState) => PasturesState)) => void;
  setPlayer: (player: PlayerState | ((prev: PlayerState) => PlayerState)) => void;
  isTabFocusedRef: RefObject<boolean>;
}

export const usePastureRent = ({
  setPastures,
  setPlayer,
  isTabFocusedRef,
}: UsePastureRentOptions) => {
  useEffect(() => {
    if (!isTabFocusedRef.current) return;

    const tick = () => {
      const now = Date.now();

      setPastures(prevPastures => {
        let hasChanges = false;
        let totalRent = 0;
        const newPastures = prevPastures.map(pasture => {
          if (!pasture.isPurchased || pasture.lastRentTickAt === null) return pasture;

          const data = getPastureData(pasture.id);
          if (!data) return pasture;

          const elapsed = now - pasture.lastRentTickAt;
          if (elapsed >= GAME_HOUR_DURATION) {
            hasChanges = true;
            totalRent += data.rentByLevel[pasture.currentLevel];
            return { ...pasture, lastRentTickAt: now };
          }
          return pasture;
        });

        if (totalRent > 0) {
          setPlayer(prev => ({ ...prev, coins: prev.coins + totalRent }));
        }

        return hasChanges ? newPastures : prevPastures;
      });
    };

    const intervalId = setInterval(tick, 1000);
    return () => clearInterval(intervalId);
  }, [setPastures, setPlayer, isTabFocusedRef]);
};

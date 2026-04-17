import { useEffect } from "react";
import type { FarmState, PlayerState, PasturesState } from "../../../types";
import { saveGameState } from "../helpers";

interface UseGamePersistenceOptions {
  farm: FarmState;
  player: PlayerState;
  speedMultiplier: number;
  pastures: PasturesState;
}

export const useGamePersistence = ({
  farm,
  player,
  speedMultiplier,
  pastures,
}: UseGamePersistenceOptions) => {
  useEffect(() => {
    saveGameState({ farm, player, speedMultiplier, pastures });
  }, [farm, player, speedMultiplier, pastures]);
};

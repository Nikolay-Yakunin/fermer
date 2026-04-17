import { useCallback } from "react";
import { useGameState } from "./useGameState";
import { Cell } from "./Cell";
import { Pastures } from "./Pastures";
import type { FarmPlot } from "../../types";
import { LOCKED_CELL_COST, HARVEST_REWARD } from "./constants";

const handlePlotClick = (
  plot: FarmPlot,
  onBuy: (id: string) => boolean,
  onPlant: (id: string) => void,
  onHarvest: (id: string) => void
) => {
  if (plot.type === 'locked') {
    onBuy(plot.id);
    return;
  }

  if (plot.plantStatus === 'empty') {
    onPlant(plot.id);
    return;
  }

  if (plot.plantStatus === 'ready') {
    onHarvest(plot.id);
  }
};

export const Board = () => {
  const { 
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
  } = useGameState();

  const onCellClick = useCallback((plot: FarmPlot) => {
    handlePlotClick(plot, buyPlot, plantCrop, harvestCrop);
  }, [buyPlot, plantCrop, harvestCrop]);

  const growthTime = (10000 / speedMultiplier / 1000).toFixed(1);

  return (
    <div className="min-h-screen flex flex-col items-center p-8">
      <h1 className="text-5xl font-bold text-white mb-8 drop-shadow-lg">
        🌾 Весёлый фермер
      </h1>
      
      <div className="flex flex-wrap gap-4 mb-8 justify-center">
        <div className="bg-green-800/50 px-6 py-3 rounded-xl border-2 border-green-600/50 backdrop-blur text-white text-xl">
          💰 Монеты: <span className="text-yellow-300 font-bold">{player.coins}</span>
        </div>
        <div className="bg-green-800/50 px-6 py-3 rounded-xl border-2 border-green-600/50 backdrop-blur text-white text-xl">
          🌾 Собрано: <span className="text-amber-300 font-bold">{player.harvested}</span>
        </div>
        <div className="bg-green-800/50 px-4 py-3 rounded-xl border-2 border-green-600/50 backdrop-blur text-white flex items-center gap-2 text-xl">
          ⏱️ Скорость:
          <button 
            onClick={() => changeSpeed(-0.5)}
            className="bg-green-700 hover:bg-green-600 w-8 h-8 rounded-lg font-bold transition-colors flex items-center justify-center"
          >
            -
          </button>
          <span className="text-cyan-300 font-bold min-w-[3.5rem] text-center">{speedMultiplier}x</span>
          <button 
            onClick={() => changeSpeed(0.5)}
            className="bg-green-700 hover:bg-green-600 w-8 h-8 rounded-lg font-bold transition-colors flex items-center justify-center"
          >
            +
          </button>
          <span className="text-gray-300 text-sm">({growthTime}с)</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-6 justify-center items-start">
        <div className="flex flex-col items-center">
          <div 
            className="grid gap-2 p-4 bg-green-900/40 rounded-2xl border-4 border-green-800/50 backdrop-blur grid-cols-6"
          >
            {farm.map(plot => (
              <Cell
                key={plot.id}
                plot={plot}
                onClick={() => onCellClick(plot)}
              />
            ))}
          </div>

          <div className="mt-6 bg-green-800/40 p-4 rounded-xl border-2 border-green-600/50 text-white backdrop-blur max-w-md">
            <p className="text-lg font-semibold mb-3">💡 Кликните на участок:</p>
            <ul className="text-left space-y-2">
              <li className="flex items-center gap-2">
                <span className="text-gray-400">🔒</span> заблокированный — купить ({LOCKED_CELL_COST} монет)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-400">🌱</span> пустой — посадить
              </li>
              <li className="flex items-center gap-2">
                <span className="text-yellow-400">🌾</span> готовое — собрать ({HARVEST_REWARD} монет)
              </li>
            </ul>
          </div>
        </div>

        <Pastures 
          pastures={pastures}
          playerCoins={player.coins}
          onBuy={buyPasture}
          onUpgrade={upgradePasture}
        />
      </div>
    </div>
  );
};

export default Board;

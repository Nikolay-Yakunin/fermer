import type { PasturesState } from "../../types";
import { PASTURES_DATA } from "../../types";

interface PasturesProps {
  pastures: PasturesState;
  playerCoins: number;
  onBuy: (id: string) => boolean;
  onUpgrade: (id: string) => boolean;
}

export const Pastures = ({ pastures, playerCoins, onBuy, onUpgrade }: PasturesProps) => {
  return (
    <div className="bg-green-800/50 p-4 rounded-xl border-2 border-green-600/50 backdrop-blur">
      <h3 className="text-xl font-bold text-white mb-4 text-center">🏞️ Пастбища</h3>
      <div className="space-y-3">
        {PASTURES_DATA.map((data, index) => {
          const pasture = pastures.find(p => p.id === data.id);
          if (!pasture) return null;

          const currentRent = data.rentByLevel[pasture.currentLevel];
          const nextUpgrade = data.upgrades.find(u => u.toLevel === pasture.currentLevel + 1);
          const canBuy = !pasture.isPurchased && playerCoins >= data.purchaseCost;
          const canUpgrade = pasture.isPurchased && nextUpgrade && playerCoins >= nextUpgrade.cost;
          const isMaxLevel = pasture.currentLevel >= data.maxLevel;

          return (
            <div 
              key={data.id}
              className={`p-3 rounded-lg ${pasture.isPurchased ? 'bg-green-700/50' : 'bg-gray-700/50'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{data.emoji}</span>
                  <div>
                    <div className="text-white font-semibold">{index + 1}. {data.name}</div>
                    {pasture.isPurchased && (
                      <div className="text-green-300 text-sm">
                        Уровень {pasture.currentLevel}/{data.maxLevel}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {pasture.isPurchased ? (
                <>
                  <div className="text-yellow-300 text-sm mb-2">
                    💰 Рента: {currentRent}/час
                  </div>
                  {!isMaxLevel && nextUpgrade && (
                    <button
                      onClick={() => onUpgrade(data.id)}
                      disabled={!canUpgrade}
                      className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        canUpgrade
                          ? 'bg-amber-600 hover:bg-amber-500 text-white'
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      ⬆️ Улучшить ({nextUpgrade.cost} 💰)
                    </button>
                  )}
                  {isMaxLevel && (
                    <div className="text-center text-green-400 text-sm font-medium py-2">
                      ✨ Максимальный уровень!
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => onBuy(data.id)}
                  disabled={!canBuy}
                  className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    canBuy
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  🛒 Купить ({data.purchaseCost} 💰)
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Pastures;

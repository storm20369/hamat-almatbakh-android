import React, { useState } from 'react';
import { ArrowRight, Check, Coins, Sparkles, UtensilsCrossed } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';
import { PlayerSaveData, RestaurantId, UpgradeConfig } from '../types/game';
import { soundFX } from '../utils/sound';

interface UpgradeShopProps {
  restaurantId: RestaurantId;
  saveData: PlayerSaveData;
  onBuyUpgrade: (restaurantId: RestaurantId, upgradeId: string, cost: number) => void;
  onBack: () => void;
}

export const UpgradeShop: React.FC<UpgradeShopProps> = ({
  restaurantId,
  saveData,
  onBuyUpgrade,
  onBack,
}) => {
  const [tab, setTab] = useState<'kitchen' | 'interior'>('kitchen');
  const restaurant = RESTAURANTS[restaurantId];
  const progress = saveData.restaurants[restaurantId];

  const filtered = restaurant.upgrades.filter((u) => u.category === tab);

  const getNextCost = (u: UpgradeConfig, currentLv: number) =>
    u.baseCost + currentLv * u.costStep;

  return (
    <div className="min-h-screen bg-[#1A120E] text-[#FAF5EE]">
      <header className="border-b border-white/10 bg-[#231712] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onBack();
              }}
              className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-bold hover:bg-white/10 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>رجوع</span>
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                متجر التطوير — {restaurant.name}
              </h1>
              <p className="text-xs text-stone-400">
                طوّر معدات المطبخ والديكور لتحقيق 3 نجوم بسهولة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-black/40 px-4 py-2 font-display text-base font-bold tabular-nums text-amber-300">
            <Coins className="h-5 w-5 text-amber-400" />
            <span>{saveData.coins}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {/* Category Switch */}
        <div className="mb-6 flex w-fit items-center gap-1 rounded-xl bg-[#251A14] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('kitchen')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition cursor-pointer ${
              tab === 'kitchen'
                ? 'bg-amber-500 text-[#1A120E]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>أدوات المطبخ</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('interior')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition cursor-pointer ${
              tab === 'interior'
                ? 'bg-amber-500 text-[#1A120E]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>الديكور والأجواء</span>
          </button>
        </div>

        {/* Upgrade Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((upgrade) => {
            const currentLv = progress?.upgrades[upgrade.id] ?? 0;
            const isMax = currentLv >= upgrade.maxLevel;
            const cost = getNextCost(upgrade, currentLv);
            const canAfford = saveData.coins >= cost;

            return (
              <div
                key={upgrade.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#251A14] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {upgrade.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-amber-400">
                        {upgrade.effectLabel} · المستوى {currentLv} / {upgrade.maxLevel}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-stone-300">{upgrade.description}</p>
                </div>

                {/* Level Progress Bars */}
                <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: upgrade.maxLevel }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-8 rounded-full ${
                          i < currentLv ? 'bg-emerald-400' : 'bg-stone-700'
                        }`}
                      />
                    ))}
                  </div>

                  {isMax ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-300">
                      <Check className="h-4 w-4" />
                      مكتمل
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        soundFX.playServeCoin();
                        onBuyUpgrade(restaurantId, upgrade.id, cost);
                      }}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold tabular-nums transition ${
                        canAfford
                          ? 'bg-amber-500 text-[#1A120E] hover:bg-amber-400 cursor-pointer'
                          : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="h-4 w-4" />
                      <span>تطوير ({cost})</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

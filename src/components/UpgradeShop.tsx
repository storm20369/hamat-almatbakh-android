import React, { useState } from 'react';
import { ArrowRight, Bot, Check, Coins, LogOut, Sparkles, UserCheck, UtensilsCrossed } from 'lucide-react';
import { RESTAURANTS, WORKER_CONFIGS } from '../data/restaurants';
import { PlayerSaveData, RestaurantId, UpgradeConfig, WorkerId } from '../types/game';
import { soundFX } from '../utils/sound';
import { useViewportLayout } from './LandscapeShell';

interface UpgradeShopProps {
  restaurantId: RestaurantId;
  saveData: PlayerSaveData;
  onBuyUpgrade: (restaurantId: RestaurantId, upgradeId: string, cost: number) => void;
  onHireWorker: (restaurantId: RestaurantId, workerId: WorkerId, cost: number) => void;
  onBack: () => void;
  onExitToLobby: () => void;
}

export const UpgradeShop: React.FC<UpgradeShopProps> = ({
  restaurantId,
  saveData,
  onBuyUpgrade,
  onHireWorker,
  onBack,
  onExitToLobby,
}) => {
  const [tab, setTab] = useState<'kitchen' | 'interior' | 'workers'>('workers');
  const restaurant = RESTAURANTS[restaurantId];
  const progress = saveData.restaurants[restaurantId];
  const workers = progress?.workers ?? { chef_helper: 1, fast_waiter: 0, prep_assistant: 0 };
  const { logicalWidth } = useViewportLayout();
  const isWide = logicalWidth >= 600;

  const filtered = restaurant.upgrades.filter((u) => u.category === tab);

  const getNextCost = (u: UpgradeConfig, currentLv: number) =>
    u.baseCost + currentLv * u.costStep;

  return (
    <div className="min-h-full bg-[#1A120E] text-[#FAF5EE]">
      <header className="border-b border-white/10 bg-[#231712] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onBack();
              }}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-bold hover:bg-white/10 cursor-pointer"
              title="رجوع"
            >
              <ArrowRight className="h-4 w-4" />
              <span>رجوع</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onExitToLobby();
              }}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 text-sm font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              title="خروج للرئيسية"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                التطوير والطاقم — {restaurant.name}
              </h1>
              <p className="text-xs text-stone-400">
                عيّن عمالاً للعمل معك وطوّر أدوات المطبخ والديكور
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
        {/* Category Tabs */}
        <div className="mb-6 flex flex-wrap w-fit items-center gap-1 rounded-xl bg-[#251A14] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('workers')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition cursor-pointer ${
              tab === 'workers'
                ? 'bg-emerald-500 text-[#091A12]'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            <span>العمال المساعدون</span>
          </button>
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

        {/* Workers Tab */}
        {tab === 'workers' ? (
          <div className={`grid gap-4 ${isWide ? 'grid-cols-3' : 'grid-cols-1'}`}>
            {WORKER_CONFIGS.map((w) => {
              const lv = workers[w.id] ?? 0;
              const isMax = lv >= w.maxLevel;
              const cost = w.baseCost + lv * w.costStep;
              const canAfford = saveData.coins >= cost;

              return (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-[#251A14] p-5"
                >
                  <div>
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                      <Bot className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{w.name}</h3>
                    <p className="mt-0.5 text-xs font-bold text-emerald-400">
                      {w.role} · {lv === 0 ? 'غير مُعيّن' : `المستوى ${lv} / ${w.maxLevel}`}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-stone-300">{w.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: w.maxLevel }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2.5 w-6 rounded-full ${
                            i < lv ? 'bg-emerald-400' : 'bg-stone-700'
                          }`}
                        />
                      ))}
                    </div>

                    {isMax ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-300">
                        <Check className="h-4 w-4" />
                        أقصى سرعة
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          soundFX.playServeCoin();
                          onHireWorker(restaurantId, w.id, cost);
                        }}
                        className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold tabular-nums transition ${
                          canAfford
                            ? 'bg-emerald-500 text-[#091A12] hover:bg-emerald-400 cursor-pointer'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <Coins className="h-4 w-4" />
                        <span>{lv === 0 ? `تعيين (${cost})` : `ترقية (${cost})`}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={`grid gap-4 ${isWide ? 'grid-cols-2' : 'grid-cols-1'}`}>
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
        )}
      </main>
    </div>
  );
};

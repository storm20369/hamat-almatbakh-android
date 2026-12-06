import React from 'react';
import { ArrowRight, Coins, Lock, LogOut, Play, Star, Wrench } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';
import { ActiveLevelSession, PlayerSaveData, RestaurantId } from '../types/game';
import { soundFX } from '../utils/sound';
import { getRestaurantStars } from '../utils/storage';
import { useViewportLayout } from './LandscapeShell';

interface LevelMapProps {
  restaurantId: RestaurantId;
  saveData: PlayerSaveData;
  activeSession: ActiveLevelSession | null;
  onResumeSession: () => void;
  onSelectLevel: (levelNumber: number) => void;
  onOpenUpgrades: () => void;
  onBack: () => void;
}

export const LevelMap: React.FC<LevelMapProps> = ({
  restaurantId,
  saveData,
  activeSession,
  onResumeSession,
  onSelectLevel,
  onOpenUpgrades,
  onBack,
}) => {
  const restaurant = RESTAURANTS[restaurantId];
  const progress = saveData.restaurants[restaurantId];
  const starsEarned = getRestaurantStars(saveData, restaurantId);
  const { logicalWidth } = useViewportLayout();
  const isWide = logicalWidth >= 600;

  const isLevelUnlocked = (lvNum: number) => {
    if (lvNum === 1) return true;
    return (progress?.levelStars[lvNum - 1] ?? 0) >= 1;
  };

  const nextLevel =
    restaurant.levels.find(
      (l) => isLevelUnlocked(l.levelNumber) && (progress?.levelStars[l.levelNumber] ?? 0) === 0
    )?.levelNumber ?? 1;

  const hasSavedHere = activeSession?.restaurantId === restaurantId;

  return (
    <div className="min-h-full bg-[#1A120E] text-[#FAF5EE]">
      <div className="relative h-40 w-full overflow-hidden border-b border-white/10 sm:h-52">
        <img
          src={restaurant.backdropUrl}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A120E] via-[#1A120E]/65 to-black/45" />

        <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-between p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onBack();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-sm font-bold text-white backdrop-blur-xs hover:bg-black/65 cursor-pointer"
                title="رجوع"
              >
                <ArrowRight className="h-4 w-4" />
                <span>رجوع</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onBack();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-950/55 px-3 py-2 text-sm font-bold text-rose-200 backdrop-blur-xs hover:bg-rose-900/70 cursor-pointer"
                title="خروج للرئيسية"
              >
                <LogOut className="h-4 w-4" />
                <span>خروج</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-xl bg-black/50 px-3.5 py-2 text-sm font-bold tabular-nums text-amber-300 backdrop-blur-xs">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{starsEarned} / 60</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-black/50 px-3.5 py-2 text-sm font-bold tabular-nums text-amber-300 backdrop-blur-xs">
                <Coins className="h-4 w-4 text-amber-400" />
                <span>{saveData.coins}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-amber-400">{restaurant.subtitle}</p>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {restaurant.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onOpenUpgrades();
                }}
                className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-[#251A14]/90 px-4 py-2 text-sm font-bold text-amber-200 hover:bg-[#33241C] cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                <span>تطوير المطبخ</span>
              </button>

              {hasSavedHere && activeSession ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onResumeSession();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-sm font-bold text-[#091A12] shadow-lg hover:bg-emerald-400 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>استئناف المرحلة {activeSession.levelNumber}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onSelectLevel(nextLevel);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-[#1A120E] shadow-lg hover:bg-amber-400 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>العب المرحلة {nextLevel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">اختر المرحلة</h2>
          <span className="text-xs text-stone-400">
            حقق هدف العملات قبل انتهاء الوقت لفتح المرحلة التالية
          </span>
        </div>

        <div className={`grid gap-3 ${isWide ? 'grid-cols-5' : 'grid-cols-3'}`}>
          {restaurant.levels.map((lv) => {
            const unlocked = isLevelUnlocked(lv.levelNumber);
            const stars = progress?.levelStars[lv.levelNumber] ?? 0;
            const highScore = progress?.levelHighScores[lv.levelNumber] ?? 0;
            const isSavedLevel = hasSavedHere && activeSession?.levelNumber === lv.levelNumber;

            return (
              <button
                key={lv.levelNumber}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  soundFX.playClick();
                  if (isSavedLevel) {
                    onResumeSession();
                  } else {
                    onSelectLevel(lv.levelNumber);
                  }
                }}
                className={`group relative flex flex-col items-center justify-between rounded-2xl border p-4 text-center transition ${
                  isSavedLevel
                    ? 'border-emerald-400 bg-emerald-950/35 hover:-translate-y-0.5 cursor-pointer'
                    : unlocked
                      ? 'border-white/15 bg-[#251A14] hover:border-amber-500/60 hover:-translate-y-0.5 cursor-pointer'
                      : 'border-white/5 bg-[#1F1612]/60 opacity-55 cursor-not-allowed'
                }`}
              >
                <span className="text-xs text-stone-400">
                  {isSavedLevel ? 'قيد اللعب' : 'المرحلة'}
                </span>

                <div className="my-2 flex h-12 w-12 items-center justify-center rounded-xl bg-black/35 font-display text-2xl font-extrabold text-white">
                  {unlocked ? lv.levelNumber : <Lock className="h-5 w-5 text-stone-500" />}
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= stars
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-stone-800 text-stone-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-2 text-[11px] font-medium tabular-nums text-stone-400">
                  الهدف: {lv.targetCoins}
                  {highScore > 0 && ` · أعلى: ${highScore}`}
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};

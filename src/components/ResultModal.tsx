import React from 'react';
import { ArrowLeft, Coins, Gem, Map, RotateCcw, Star, Trophy, Wrench } from 'lucide-react';
import { LevelResult } from '../types/game';
import { RESTAURANTS } from '../data/restaurants';

interface ResultModalProps {
  result: LevelResult;
  hasNextLevel: boolean;
  onReplay: () => void;
  onNextLevel: () => void;
  onOpenUpgrades: () => void;
  onBackToMap: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  result,
  hasNextLevel,
  onReplay,
  onNextLevel,
  onOpenUpgrades,
  onBackToMap,
}) => {
  const restaurant = RESTAURANTS[result.restaurantId];
  const levelConfig = restaurant.levels[result.levelNumber - 1];
  const totalEarned = result.coinsEarned + result.tipsEarned;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-xs">
      <div className="my-auto w-full max-w-md max-h-[94%] overflow-y-auto rounded-3xl border border-amber-500/30 bg-[#251A14] p-4 sm:p-6 text-center text-[#FAF5EE] shadow-2xl">
        {/* Status Header */}
        <div
          className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl ${
            result.won ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}
        >
          <Trophy className="h-9 w-9" />
        </div>

        <h2 className="font-display text-2xl font-extrabold text-white">
          {result.won ? 'أحسنت يا شيف! مرحلة ناجحة' : 'انتهى الوقت! حاول مرة أخرى'}
        </h2>
        <p className="mt-1 text-sm text-stone-300">
          {restaurant.name} · المرحلة {result.levelNumber}
        </p>

        {/* Stars Display */}
        <div className="my-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-11 w-11 transition-transform ${
                s <= result.stars
                  ? 'fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                  : 'fill-stone-800 text-stone-700'
              }`}
            />
          ))}
        </div>

        {/* Score Breakdown */}
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-stone-300">مبيعات الأطباق</span>
            <span className="inline-flex items-center gap-1 font-bold tabular-nums text-amber-300">
              <Coins className="h-4 w-4" /> {result.coinsEarned}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-300">البقشيش والكومبو</span>
            <span className="font-bold tabular-nums text-emerald-300">+{result.tipsEarned}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="font-bold text-white">المجموع (الهدف: {levelConfig.targetCoins})</span>
            <span className="font-display text-lg font-extrabold tabular-nums text-amber-400">
              {totalEarned}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
            <span>الزبائن المخدومون: {result.customersServed}/{result.totalCustomers}</span>
            <span>أفضل كومبو: ×{result.maxCombo}</span>
          </div>
          {result.gemsAwarded > 0 && (
            <div className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-sky-500/20 py-1.5 text-xs font-bold text-sky-300">
              <Gem className="h-4 w-4" />
              <span>مكافأة جواهر جديدة: +{result.gemsAwarded}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {result.won && hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 font-bold text-[#091A12] hover:bg-emerald-400 cursor-pointer"
            >
              <span>المرحلة التالية</span>
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" />
              <span>إعادة المرحلة</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenUpgrades}
            className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/15 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
          >
            <Wrench className="h-4 w-4" />
            <span>تطوير المطبخ</span>
          </button>

          <button
            type="button"
            onClick={onBackToMap}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-bold text-white hover:bg-white/10 cursor-pointer"
          >
            <Map className="h-4 w-4" />
            <span>خريطة المراحل</span>
          </button>
        </div>
      </div>
    </div>
  );
};

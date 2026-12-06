import React, { useState } from 'react';
import {
  ChefHat,
  Clock,
  Coins,
  FileArchive,
  Gem,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  Volume2,
  VolumeX,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { RESTAURANTS, RESTAURANT_ORDER } from '../data/restaurants';
import { ActiveLevelSession, PlayerSaveData, RestaurantId } from '../types/game';
import { soundFX } from '../utils/sound';
import { getRestaurantStars, getTotalStars } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { downloadAndroidProjectZip } from '../utils/downloadZip';
import { useViewportLayout } from './LandscapeShell';

interface LobbyViewProps {
  saveData: PlayerSaveData;
  activeSession: ActiveLevelSession | null;
  onResumeSession: () => void;
  onDiscardSession: () => void;
  onContinueCareer: () => void;
  onOpenRestaurant: (id: RestaurantId) => void;
  onOpenUpgrades: (id: RestaurantId) => void;
  onUnlockRestaurant: (id: RestaurantId, cost: number) => void;
  onToggleSound: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  saveData,
  activeSession,
  onResumeSession,
  onDiscardSession,
  onContinueCareer,
  onOpenRestaurant,
  onOpenUpgrades,
  onUnlockRestaurant,
  onToggleSound,
}) => {
  const totalStars = getTotalStars(saveData);
  const isOnline = useOnlineStatus();
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const { logicalWidth, isCompactLandscape, forceLandscape, toggleLandscape } = useViewportLayout();
  const isWide = logicalWidth >= 600;
  const hasPlayedBefore = totalStars > 0 || saveData.totalCustomersServed > 0;
  const lastRestId = saveData.lastRestaurantId ?? 'burger';
  const lastRest = RESTAURANTS[lastRestId];

  const handleExitApp = () => {
    soundFX.playClick();
    const nav = navigator as Navigator & { app?: { exitApp?: () => void } };
    if (nav.app?.exitApp) {
      nav.app.exitApp();
      return;
    }
    setShowExitConfirm(true);
  };

  return (
    <div className="min-h-full bg-[#1A120E] text-[#FAF5EE]">
      {/* Clean 3-Zone Top Bar */}
      <header
        className={`border-b border-white/10 bg-[#231712] ${
          isCompactLandscape ? 'px-3 py-2' : 'px-4 py-3.5 sm:px-8'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <ChefHat className="h-5 w-5 text-amber-400 sm:h-6 sm:w-6" />
            <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-xl">
              حمى المطبخ
            </span>
          </div>

          {isWide && (
            <div className="flex items-center gap-4 text-xs sm:text-sm font-bold tabular-nums text-stone-200">
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {totalStars} / 180
              </span>
              <span className="text-white/20">/</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Coins className="h-4 w-4 text-amber-400" />
                {saveData.coins}
              </span>
              <span className="text-white/20">/</span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Gem className="h-4 w-4 text-sky-400" />
                {saveData.gems}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {logicalWidth < 960 && (
              <button
                type="button"
                onClick={toggleLandscape}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs font-bold text-stone-200 hover:bg-white/15 cursor-pointer whitespace-nowrap"
                title="تبديل وضع العرض"
              >
                <RotateCw className="h-3.5 w-3.5 text-amber-400" />
                <span>{forceLandscape ? 'عمودي' : 'أفقي'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSound}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
              aria-label={saveData.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {saveData.soundEnabled ? <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" /> : <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={handleExitApp}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/30 cursor-pointer"
              title="خروج من اللعبة"
              aria-label="خروج من اللعبة"
            >
              <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Active Mid-Level Resume Banner */}
      {activeSession && (
        <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/35 p-4 sm:px-6">
            <div>
              <div className="font-display text-base font-bold text-emerald-300 sm:text-lg">
                تقدم محفوظ قيد اللعب · {RESTAURANTS[activeSession.restaurantId].name} — المرحلة{' '}
                {activeSession.levelNumber}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-xs font-bold tabular-nums text-stone-200">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-400" />
                  الوقت المتبقي: {Math.ceil(activeSession.timeLeft)}ث
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Coins className="h-3.5 w-3.5" />
                  المجموع الحالي: {activeSession.coinsEarned + activeSession.tipsEarned}
                </span>
                <span>
                  الزبائن المخدومون: {activeSession.customersServed}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onResumeSession();
                }}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#091A12] shadow-md hover:bg-emerald-400 active:scale-95 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>استئناف اللعب</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playTrash();
                  onDiscardSession();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-bold text-stone-300 hover:bg-white/10 cursor-pointer"
                title="تجاهل الجلسة المحفوظة"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>تجاهل</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className={`mx-auto max-w-6xl px-4 sm:px-8 ${isCompactLandscape ? 'pt-3 pb-4' : 'pt-6 pb-8'}`}>
        <div
          className={`grid items-center gap-4 rounded-3xl border border-white/10 bg-[#251A14] ${
            isWide ? 'grid-cols-12' : 'grid-cols-1'
          } ${isCompactLandscape ? 'p-4' : 'p-6 lg:p-8'}`}
        >
          <div className={`flex flex-col justify-between gap-3 ${isWide ? 'col-span-8' : ''}`}>
            <div>
              <p className="text-xs font-bold text-amber-400">
                لعبة طبخ وإدارة وقت · 3 مطاعم · 60 مرحلة · طاقم عمال مساعدين · مشروبات وأصناف متعددة
              </p>
              <h1
                className={`mt-1.5 font-display font-extrabold leading-tight text-white [text-wrap:balance] ${
                  isCompactLandscape ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                أشعل الموقد وقدّم أشهى الأطباق قبل نفاد صبر الزبائن
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone-300 sm:text-sm">
                ابدأ بمطعم البرغر الذهبي، واجمع النجوم والعملات الذهبية لفتح مقهى باريس وشواية الشام. طوّر الشوايات والأفران وزِد صبر الزبائن لتصل إلى لقب الشيف الأسطوري.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeSession ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onResumeSession();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#091A12] shadow-lg transition hover:bg-emerald-400 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>استئناف المرحلة {activeSession.levelNumber}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onContinueCareer();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-[#1A120E] shadow-lg transition hover:bg-amber-400 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {hasPlayedBefore
                      ? `متابعة اللعب (${lastRest.name})`
                      : 'ابدأ اللعب الآن'}
                  </span>
                </button>
              )}

              <PWAInstallButton />

              <button
                type="button"
                onClick={async () => {
                  soundFX.playClick();
                  const ok = await downloadAndroidProjectZip();
                  if (!ok) {
                    window.open('/kitchen-fever-android-project.zip', '_blank', 'noopener');
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-bold text-stone-200 transition hover:bg-white/15 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileArchive className="h-4 w-4 text-amber-400" />
                <span>تحميل ملفات APK (ZIP)</span>
              </button>
            </div>

            {!isWide && (
              <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-3 text-xs font-bold tabular-nums text-stone-300">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {totalStars} نجمة
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Coins className="h-4 w-4" />
                  {saveData.coins} عملة
                </span>
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Gem className="h-4 w-4" />
                  {saveData.gems} جوهرة
                </span>
              </div>
            )}
          </div>

          <div className={`flex items-center justify-center ${isWide ? 'col-span-4' : ''}`}>
            <div
              className={`relative overflow-hidden rounded-2xl border-2 border-amber-500/35 bg-[#1A120E] shadow-xl ${
                isCompactLandscape ? 'h-32 w-32 sm:h-40 sm:w-40' : 'h-48 w-48 sm:h-60 sm:w-60'
              }`}
            >
              <img
                src="/src/assets/images/chef_mascot_portrait_1796571326110.jpg"
                alt="الشيف الرئيسي"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Restaurants Selection */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-white sm:text-2xl">
            خريطة المطاعم
          </h2>
          <div className="flex items-center gap-3 text-xs text-stone-400 tabular-nums">
            <span>الزبائن المخدومون: {saveData.totalCustomersServed}</span>
            <span>·</span>
            <span>أفضل كومبو: ×{saveData.bestCombo}</span>
          </div>
        </div>

        <div className={`grid gap-4 ${isWide ? 'grid-cols-3' : 'grid-cols-1'}`}>
          {RESTAURANT_ORDER.map((restId) => {
            const rest = RESTAURANTS[restId];
            const progress = saveData.restaurants[restId];
            const isUnlocked = progress?.unlocked;
            const stars = getRestaurantStars(saveData, restId);
            const canUnlockByStars = totalStars >= rest.unlockStars;
            const canUnlockByCoins = saveData.coins >= rest.unlockCoins;

            return (
              <div
                key={restId}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#251A14]"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={rest.backdropUrl}
                    alt={rest.name}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition duration-300 ${
                      isUnlocked ? 'hover:scale-105' : 'grayscale brightness-50'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#251A14] via-transparent to-black/30" />

                  {!isUnlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-4 text-center">
                      <Lock className="mb-2 h-8 w-8 text-amber-400" />
                      <span className="text-xs font-bold text-white">
                        يُفتح بـ {rest.unlockStars} نجمة أو {rest.unlockCoins} عملة
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-400">
                      <span>{rest.subtitle}</span>
                      <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {stars} / 60
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {rest.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone-300">
                      {rest.description}
                    </p>
                  </div>

                  {isUnlocked ? (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          onOpenRestaurant(restId);
                        }}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>دخول المطعم</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          onOpenUpgrades(restId);
                        }}
                        className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2.5 text-amber-200 hover:bg-white/15 cursor-pointer"
                        title="تطوير المطبخ"
                        aria-label={`تطوير ${rest.name}`}
                      >
                        <Wrench className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 pt-2">
                      {canUnlockByStars ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playLevelWin();
                            onUnlockRestaurant(restId, 0);
                          }}
                          className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-[#091A12] hover:bg-emerald-400 cursor-pointer"
                        >
                          افتح مجاناً (اكتملت النجوم!)
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canUnlockByCoins}
                          onClick={() => {
                            soundFX.playLevelWin();
                            onUnlockRestaurant(restId, rest.unlockCoins);
                          }}
                          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold tabular-nums ${
                            canUnlockByCoins
                              ? 'bg-amber-500 text-[#1A120E] hover:bg-amber-400 cursor-pointer'
                              : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="h-4 w-4" />
                          <span>فتح الآن بـ {rest.unlockCoins} عملة</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#251A14] p-5">
          <h3 className="font-display text-base font-bold text-white">طريقة اللعب السريعة</h3>
          <div className="mt-3 grid grid-cols-1 gap-4 text-sm text-stone-300 sm:grid-cols-3">
            <div>
              <strong className="text-amber-300">1. اطبخ وجهّز:</strong> اضغط على اللحم أو العجين لوضعه على الشواية أو الفرن، وجهّز الخبز في الأطباق.
            </div>
            <div>
              <strong className="text-amber-300">2. أضف النكهات:</strong> بعد نضج الطعام انقله للطبق وأضف الجبنة أو الخس أو الكريمة حسب طلب الزبون.
            </div>
            <div>
              <strong className="text-amber-300">3. قدّم بسرعة:</strong> اضغط على الطبق الجاهز أو المشروب أو الزبون مباشرة لتحقيق الكومبو ومضاعفة البقشيش!
            </div>
          </div>
        </div>
      </section>

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#1A120E] shadow-lg">
          <WifiOff className="h-4 w-4" />
          <span>وضع عدم الاتصال — اللعب مستمر محلياً</span>
        </div>
      )}

      {showExitConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#251A14] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
              <LogOut className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-white">تم حفظ تقدمك بأمان</h2>
            <p className="mt-1.5 text-sm text-stone-300">
              يمكنك إغلاق نافذة اللعبة الآن أو العودة لمتابعة اللعب في أي وقت.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowExitConfirm(false);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>العودة للعبة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

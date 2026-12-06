import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Coins,
  Flame,
  LogOut,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CUSTOMER_PROFILES, RESTAURANTS, TOPPING_LABELS, WORKER_CONFIGS } from '../data/restaurants';
import {
  ActiveLevelSession,
  ApplianceSlot,
  Customer,
  DishOrderSpec,
  FloatingScore,
  LevelConfig,
  LevelResult,
  OrderItemType,
  PlatedDish,
  PlayerSaveData,
  RestaurantId,
  ToppingId,
  WorkerId,
} from '../types/game';
import { soundFX } from '../utils/sound';
import { CustomerSprite } from './CustomerSprite';
import { FoodVisual, PlatedDishVisual } from './FoodVisuals';
import { useViewportLayout } from './LandscapeShell';

interface KitchenGameProps {
  restaurantId: RestaurantId;
  level: LevelConfig;
  saveData: PlayerSaveData;
  initialSession?: ActiveLevelSession | null;
  onToggleSound: () => void;
  onSaveSession: (session: ActiveLevelSession) => void;
  onFinishLevel: (result: LevelResult) => void;
  onRestartLevel: () => void;
  onExit: () => void;
  onExitToLobby: () => void;
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function sameToppings(a: ToppingId[], b: ToppingId[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

function plateToOrderType(plate: PlatedDish): OrderItemType | null {
  if (!plate.hasMainCooked) return null;
  switch (plate.baseType) {
    case 'burger':
      return 'burger_dish';
    case 'hotdog':
      return 'hotdog_dish';
    case 'croissant':
      return 'croissant_dish';
    case 'cupcake':
      return 'cupcake_dish';
    case 'waffle':
      return 'waffle_dish';
    case 'shawarma':
      return 'shawarma_dish';
    case 'kebab':
      return 'kebab_dish';
    case 'tawook':
      return 'tawook_dish';
    default:
      return null;
  }
}

export const KitchenGame: React.FC<KitchenGameProps> = ({
  restaurantId,
  level,
  saveData,
  initialSession,
  onToggleSound,
  onSaveSession,
  onFinishLevel,
  onRestartLevel,
  onExit,
  onExitToLobby,
}) => {
  const restaurant = RESTAURANTS[restaurantId];
  const { isCompactLandscape, requestNativeLandscape } = useViewportLayout();
  const upgrades = saveData.restaurants[restaurantId]?.upgrades ?? {};
  const workers = saveData.restaurants[restaurantId]?.workers ?? {
    chef_helper: 1,
    fast_waiter: 0,
    prep_assistant: 0,
  };

  const specs = useMemo(() => {
    const qualityLv = upgrades.ingredients_quality ?? 0;
    const patienceLv = upgrades.seating_comfort ?? 0;
    const tipLv = upgrades.diner_music ?? 0;
    const plateLv = upgrades.plates_counter ?? 0;

    const plateCount = 2 + plateLv;
    const priceBonus = qualityLv * 5;
    const extraPatience = patienceLv * 3.0;
    const tipMultiplier = 1 + tipLv * 0.25;

    if (restaurantId === 'burger') {
      const grillLv = upgrades.grill_speed ?? 0;
      const fryerLv = upgrades.fryer_pro ?? 0;
      const sodaLv = upgrades.soda_dispenser ?? 0;
      return {
        plateCount,
        priceBonus,
        extraPatience,
        tipMultiplier,
        mainSlots: grillLv === 0 ? 2 : grillLv === 1 ? 3 : 4,
        mainCookTime: Math.max(1.7, 4.0 - grillLv * 0.7),
        mainBurnTime: 7.0 + grillLv * 1.1,
        sideSlots: fryerLv >= 1 ? 2 : 1,
        sideCookTime: Math.max(1.8, 4.3 - fryerLv * 0.75),
        drinkSlots: 1 + Math.min(2, sodaLv),
        drinkCookTime: Math.max(1.4, 3.2 - sodaLv * 0.55),
        extraDrinkSlots: 1 + Math.min(1, sodaLv),
        extraDrinkCookTime: Math.max(1.6, 3.6 - sodaLv * 0.6),
        thirdDrinkSlots: 0,
        thirdDrinkCookTime: 0,
      };
    }

    if (restaurantId === 'bakery') {
      const ovenLv = upgrades.oven_pro ?? 0;
      const coffeeLv = upgrades.espresso_pro ?? 0;
      const juiceLv = upgrades.juicer_pro ?? 0;
      return {
        plateCount,
        priceBonus,
        extraPatience,
        tipMultiplier,
        mainSlots: ovenLv === 0 ? 2 : ovenLv === 1 ? 3 : 4,
        mainCookTime: Math.max(1.8, 4.2 - ovenLv * 0.7),
        mainBurnTime: 7.0 + ovenLv * 1.1,
        sideSlots: 0,
        sideCookTime: 0,
        drinkSlots: 1 + Math.min(2, coffeeLv),
        drinkCookTime: Math.max(1.4, 3.2 - coffeeLv * 0.55),
        extraDrinkSlots: juiceLv >= 1 ? 2 : 1,
        extraDrinkCookTime: Math.max(1.6, 3.8 - juiceLv * 0.65),
        thirdDrinkSlots: 1 + Math.min(1, coffeeLv),
        thirdDrinkCookTime: Math.max(1.6, 3.5 - coffeeLv * 0.55),
      };
    }

    const kebabLv = upgrades.charcoal_grill ?? 0;
    const shawarmaLv = upgrades.rotisserie_pro ?? 0;
    const teaLv = upgrades.tea_samovar ?? 0;
    return {
      plateCount,
      priceBonus,
      extraPatience,
      tipMultiplier,
      mainSlots: kebabLv === 0 ? 2 : kebabLv === 1 ? 3 : 4,
      mainCookTime: Math.max(1.9, 4.3 - kebabLv * 0.7),
      mainBurnTime: 7.0 + kebabLv * 1.1,
      sideSlots: shawarmaLv >= 1 ? 2 : 1,
      sideCookTime: Math.max(1.7, 3.9 - shawarmaLv * 0.7),
      drinkSlots: 1 + Math.min(2, teaLv),
      drinkCookTime: Math.max(1.3, 3.0 - teaLv * 0.5),
      extraDrinkSlots: 1 + Math.min(1, teaLv),
      extraDrinkCookTime: Math.max(1.5, 3.4 - teaLv * 0.55),
      thirdDrinkSlots: 1 + Math.min(1, teaLv),
      thirdDrinkCookTime: Math.max(1.6, 3.6 - teaLv * 0.55),
    };
  }, [restaurantId, upgrades]);

  const unlocked = useMemo(() => new Set(level.unlockedItems), [level.unlockedItems]);

  const createCustomerOrder = useCallback((): DishOrderSpec[] => {
    const orders: DishOrderSpec[] = [];
    const count = Math.min(
      level.maxOrderItems,
      1 + (Math.random() < 0.72 ? 1 : 0) + (level.levelNumber >= 3 && Math.random() < 0.45 ? 1 : 0)
    );

    const makeBurger = (): DishOrderSpec => {
      const tops: ToppingId[] = [];
      if (unlocked.has('cheese') && Math.random() < 0.65) tops.push('cheese');
      if (unlocked.has('lettuce') && Math.random() < 0.55) tops.push('lettuce');
      if (unlocked.has('tomato') && Math.random() < 0.45) tops.push('tomato');
      if (unlocked.has('mustard') && Math.random() < 0.35) tops.push('mustard');
      return {
        id: uid(),
        itemType: 'burger_dish',
        toppings: tops,
        label: 'برغر',
        price: 26 + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    const makeHotdog = (): DishOrderSpec => {
      const tops: ToppingId[] = [];
      if (unlocked.has('cheese') && Math.random() < 0.55) tops.push('cheese');
      if (unlocked.has('mustard') && Math.random() < 0.75) tops.push('mustard');
      return {
        id: uid(),
        itemType: 'hotdog_dish',
        toppings: tops,
        label: 'هوت دوج',
        price: 28 + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    const makeBakeryDish = (): DishOrderSpec => {
      const pool: ('croissant_dish' | 'cupcake_dish' | 'waffle_dish')[] = ['croissant_dish'];
      if (unlocked.has('cupcake')) pool.push('cupcake_dish');
      if (unlocked.has('waffle')) pool.push('waffle_dish');
      const chosen = pool[Math.floor(Math.random() * pool.length)];

      const tops: ToppingId[] = [];
      if (unlocked.has('cream') && Math.random() < 0.6) tops.push('cream');
      if (unlocked.has('strawberry') && Math.random() < 0.5) tops.push('strawberry');
      if (unlocked.has('chocolate') && Math.random() < 0.45) tops.push('chocolate');
      if (unlocked.has('pistachio') && Math.random() < 0.4) tops.push('pistachio');
      return {
        id: uid(),
        itemType: chosen,
        toppings: tops,
        label: chosen === 'waffle_dish' ? 'وافل' : chosen === 'cupcake_dish' ? 'كب كيك' : 'كرواسون',
        price: (chosen === 'waffle_dish' ? 32 : chosen === 'cupcake_dish' ? 28 : 25) + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    const makeGrillDish = (): DishOrderSpec => {
      const pool: ('shawarma_dish' | 'kebab_dish' | 'tawook_dish')[] = ['shawarma_dish'];
      if (unlocked.has('kebab')) pool.push('kebab_dish');
      if (unlocked.has('tawook')) pool.push('tawook_dish');
      const chosen = pool[Math.floor(Math.random() * pool.length)];

      const tops: ToppingId[] = [];
      if (unlocked.has('garlic') && Math.random() < 0.65) tops.push('garlic');
      if (unlocked.has('pickles') && Math.random() < 0.5) tops.push('pickles');
      if (unlocked.has('grilled_tomato') && Math.random() < 0.45) tops.push('grilled_tomato');
      if (unlocked.has('tahini') && Math.random() < 0.4) tops.push('tahini');
      return {
        id: uid(),
        itemType: chosen,
        toppings: tops,
        label: chosen === 'tawook_dish' ? 'شيش طاووق' : chosen === 'kebab_dish' ? 'كباب مشوي' : 'شاورما',
        price: (chosen === 'kebab_dish' ? 35 : chosen === 'tawook_dish' ? 34 : 30) + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    for (let i = 0; i < count; i++) {
      if (restaurantId === 'burger') {
        const pool: (() => DishOrderSpec)[] = [makeBurger, makeBurger];
        if (unlocked.has('hotdog')) pool.push(makeHotdog);
        if (unlocked.has('cola')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'cola',
            toppings: [],
            label: 'كولا',
            price: 12 + Math.floor(specs.priceBonus * 0.5),
            delivered: false,
          }));
        }
        if (unlocked.has('milkshake')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'milkshake',
            toppings: [],
            label: 'ميلك شيك',
            price: 18 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        if (unlocked.has('fries')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'fries',
            toppings: [],
            label: 'بطاطس',
            price: 16 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        if (unlocked.has('nuggets')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'nuggets',
            toppings: [],
            label: 'ناجتس',
            price: 20 + Math.floor(specs.priceBonus * 0.7),
            delivered: false,
          }));
        }
        orders.push(pool[Math.floor(Math.random() * pool.length)]());
      } else if (restaurantId === 'bakery') {
        const pool: (() => DishOrderSpec)[] = [makeBakeryDish, makeBakeryDish];
        if (unlocked.has('coffee')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'coffee',
            toppings: [],
            label: 'قهوة إسبريسو',
            price: 15 + Math.floor(specs.priceBonus * 0.5),
            delivered: false,
          }));
        }
        if (unlocked.has('orange_juice')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'orange_juice',
            toppings: [],
            label: 'عصير برتقال',
            price: 18 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        if (unlocked.has('hot_chocolate')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'hot_chocolate',
            toppings: [],
            label: 'شوكولاتة ساخنة',
            price: 20 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        orders.push(pool[Math.floor(Math.random() * pool.length)]());
      } else {
        const pool: (() => DishOrderSpec)[] = [makeGrillDish, makeGrillDish];
        if (unlocked.has('hummus')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'hummus',
            toppings: [],
            label: 'حمص بالطحينة',
            price: 20 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        if (unlocked.has('mint_tea')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'mint_tea',
            toppings: [],
            label: 'شاي بالنعناع',
            price: 14 + Math.floor(specs.priceBonus * 0.5),
            delivered: false,
          }));
        }
        if (unlocked.has('ayran')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'ayran',
            toppings: [],
            label: 'لبن عيران',
            price: 16 + Math.floor(specs.priceBonus * 0.5),
            delivered: false,
          }));
        }
        if (unlocked.has('pomegranate')) {
          pool.push(() => ({
            id: uid(),
            itemType: 'pomegranate',
            toppings: [],
            label: 'عصير رمان',
            price: 19 + Math.floor(specs.priceBonus * 0.6),
            delivered: false,
          }));
        }
        orders.push(pool[Math.floor(Math.random() * pool.length)]());
      }
    }

    return orders;
  }, [level.levelNumber, level.maxOrderItems, restaurantId, specs.priceBonus, unlocked]);

  const makeCustomer = useCallback(
    (slotIndex: number): Customer => {
      const avatarId = Math.floor(Math.random() * CUSTOMER_PROFILES.length);
      const profile = CUSTOMER_PROFILES[avatarId];
      const maxPatience = level.patienceSec + specs.extraPatience;
      return {
        id: uid(),
        slotIndex,
        avatarId,
        name: profile.name,
        orders: createCustomerOrder(),
        maxPatience,
        patience: maxPatience,
        mood: 'happy',
        arrivedAt: Date.now(),
      };
    },
    [createCustomerOrder, level.patienceSec, specs.extraPatience]
  );

  // State
  const [paused, setPaused] = useState(false);
  const [workersActive, setWorkersActive] = useState(true);
  const [workerActionText, setWorkerActionText] = useState<Record<WorkerId, string>>({
    chef_helper: 'يراقب الشواية',
    fast_waiter: 'تنتظر الطلبات الجاهزة',
    prep_assistant: 'يجهز الأطباق والإضافات',
  });

  const [timeLeft, setTimeLeft] = useState(initialSession?.timeLeft ?? level.durationSec);
  const [coinsEarned, setCoinsEarned] = useState(initialSession?.coinsEarned ?? 0);
  const [tipsEarned, setTipsEarned] = useState(initialSession?.tipsEarned ?? 0);
  const [customersServed, setCustomersServed] = useState(initialSession?.customersServed ?? 0);
  const needsFallbackCustomer =
    Boolean(initialSession) &&
    (initialSession?.customers.length ?? 0) === 0 &&
    (initialSession?.customersSpawned ?? 0) < level.customerCount;

  const [customersSpawned, setCustomersSpawned] = useState(() =>
    initialSession
      ? initialSession.customersSpawned + (needsFallbackCustomer ? 1 : 0)
      : 1
  );
  const [burntCount, setBurntCount] = useState(initialSession?.burntCount ?? 0);
  const [combo, setCombo] = useState(initialSession?.combo ?? 0);
  const [maxCombo, setMaxCombo] = useState(initialSession?.maxCombo ?? 0);
  const lastServeTimeRef = useRef<number>(0);

  const [customers, setCustomers] = useState<Customer[]>(() => {
    if (initialSession) {
      return initialSession.customers.length > 0
        ? initialSession.customers
        : needsFallbackCustomer
          ? [makeCustomer(0)]
          : [];
    }
    return [makeCustomer(0)];
  });
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);

  const [mainSlots, setMainSlots] = useState<ApplianceSlot[]>(() =>
    initialSession
      ? initialSession.mainSlots
      : Array.from({ length: specs.mainSlots }, (_, idx) => ({
          id: `main-${idx}`,
          status: 'empty',
          foodKey: null,
          progress: 0,
          burnProgress: 0,
          cookTime: specs.mainCookTime,
          burnTime: specs.mainBurnTime,
        }))
  );

  const [sideSlots, setSideSlots] = useState<ApplianceSlot[]>(() =>
    initialSession
      ? initialSession.sideSlots
      : Array.from({ length: specs.sideSlots }, (_, idx) => ({
          id: `side-${idx}`,
          status: 'empty',
          foodKey: null,
          progress: 0,
          burnProgress: 0,
          cookTime: specs.sideCookTime,
          burnTime: 0,
        }))
  );

  const defaultDrink1 =
    restaurantId === 'burger' ? 'cola' : restaurantId === 'bakery' ? 'coffee' : 'mint_tea';
  const defaultDrink2 =
    restaurantId === 'burger' ? 'milkshake' : restaurantId === 'bakery' ? 'orange_juice' : 'ayran';
  const defaultDrink3 = restaurantId === 'bakery' ? 'hot_chocolate' : 'pomegranate';

  const [drinkSlots, setDrinkSlots] = useState<ApplianceSlot[]>(() =>
    initialSession
      ? initialSession.drinkSlots
      : Array.from({ length: specs.drinkSlots }, (_, idx) => ({
          id: `drink-${idx}`,
          status: 'cooking',
          foodKey: defaultDrink1,
          progress: 0.4,
          burnProgress: 0,
          cookTime: specs.drinkCookTime,
          burnTime: 0,
        }))
  );

  const [extraDrinkSlots, setExtraDrinkSlots] = useState<ApplianceSlot[]>(() =>
    initialSession
      ? initialSession.extraDrinkSlots
      : Array.from({ length: specs.extraDrinkSlots }, (_, idx) => ({
          id: `edrink-${idx}`,
          status: 'cooking',
          foodKey: defaultDrink2,
          progress: 0.25,
          burnProgress: 0,
          cookTime: specs.extraDrinkCookTime,
          burnTime: 0,
        }))
  );

  const [thirdDrinkSlots, setThirdDrinkSlots] = useState<ApplianceSlot[]>(() =>
    initialSession?.thirdDrinkSlots
      ? initialSession.thirdDrinkSlots
      : Array.from({ length: specs.thirdDrinkSlots }, (_, idx) => ({
          id: `tdrink-${idx}`,
          status: 'cooking',
          foodKey: defaultDrink3,
          progress: 0.2,
          burnProgress: 0,
          cookTime: specs.thirdDrinkCookTime,
          burnTime: 0,
        }))
  );

  const [plates, setPlates] = useState<PlatedDish[]>(() =>
    initialSession
      ? initialSession.plates
      : Array.from({ length: specs.plateCount }, (_, idx) => ({
          id: `plate-${idx}`,
          baseType: null,
          hasMainCooked: false,
          toppings: [],
        }))
  );

  // Synchronous refs for tick, AI workers, and saving
  const customersRef = useRef<Customer[]>(customers);
  customersRef.current = customers;
  const customersSpawnedRef = useRef<number>(customersSpawned);
  customersSpawnedRef.current = customersSpawned;
  const mainSlotsRef = useRef<ApplianceSlot[]>(mainSlots);
  mainSlotsRef.current = mainSlots;
  const sideSlotsRef = useRef<ApplianceSlot[]>(sideSlots);
  sideSlotsRef.current = sideSlots;
  const drinkSlotsRef = useRef<ApplianceSlot[]>(drinkSlots);
  drinkSlotsRef.current = drinkSlots;
  const extraDrinkSlotsRef = useRef<ApplianceSlot[]>(extraDrinkSlots);
  extraDrinkSlotsRef.current = extraDrinkSlots;
  const thirdDrinkSlotsRef = useRef<ApplianceSlot[]>(thirdDrinkSlots);
  thirdDrinkSlotsRef.current = thirdDrinkSlots;
  const platesRef = useRef<PlatedDish[]>(plates);
  platesRef.current = plates;
  const comboRef = useRef<number>(combo);
  comboRef.current = combo;

  const spawnTimerRef = useRef<number>(initialSession ? 2.2 : 1.7);
  const finishedRef = useRef(false);
  const warnBeepRef = useRef<Record<string, boolean>>({});

  // Worker timers
  const workerTimersRef = useRef<Record<WorkerId, number>>({
    chef_helper: 1.5,
    fast_waiter: 2.0,
    prep_assistant: 1.8,
  });

  const sessionSnapshotRef = useRef<ActiveLevelSession | null>(null);
  sessionSnapshotRef.current = {
    restaurantId,
    levelNumber: level.levelNumber,
    timeLeft,
    coinsEarned,
    tipsEarned,
    customersServed,
    customersSpawned,
    burntCount,
    combo,
    maxCombo,
    customers,
    mainSlots,
    sideSlots,
    drinkSlots,
    extraDrinkSlots,
    thirdDrinkSlots,
    plates,
    savedAt: Date.now(),
  };

  const persistCurrentSession = useCallback(() => {
    if (finishedRef.current || !sessionSnapshotRef.current) return;
    if (sessionSnapshotRef.current.timeLeft <= 0) return;
    onSaveSession({ ...sessionSnapshotRef.current, savedAt: Date.now() });
  }, [onSaveSession]);

  useEffect(() => {
    const saveTimer = setInterval(() => {
      if (!paused && !finishedRef.current) persistCurrentSession();
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') persistCurrentSession();
    };
    const handleBeforeUnload = () => persistCurrentSession();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      clearInterval(saveTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [paused, persistCurrentSession]);

  const pushFloat = useCallback(
    (
      text: string,
      tone: FloatingScore['tone'],
      xPercent = 50,
      yPercent = 28,
      subtext?: string
    ) => {
      const id = uid();
      setFloatingScores((prev) => [...prev, { id, text, subtext, tone, xPercent, yPercent }]);
      setTimeout(() => {
        setFloatingScores((prev) => prev.filter((f) => f.id !== id));
      }, 950);
    },
    []
  );

  const tryDeliverOrderItem = useCallback(
    (
      itemType: OrderItemType,
      toppings: ToppingId[],
      preferredCustomerId?: string,
      byWorkerName?: string
    ): boolean => {
      const sorted = [...customersRef.current].sort((a, b) => {
        if (preferredCustomerId) {
          if (a.id === preferredCustomerId) return -1;
          if (b.id === preferredCustomerId) return 1;
        }
        return a.patience - b.patience;
      });

      for (const customer of sorted) {
        const matchIdx = customer.orders.findIndex(
          (o) => !o.delivered && o.itemType === itemType && sameToppings(o.toppings, toppings)
        );
        if (matchIdx === -1) continue;

        const matchedOrder = customer.orders[matchIdx];
        const now = Date.now();
        const isCombo = now - lastServeTimeRef.current <= 3200;
        lastServeTimeRef.current = now;

        const nextCombo = isCombo ? comboRef.current + 1 : 1;
        comboRef.current = nextCombo;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));

        const comboBonus = nextCombo >= 3 ? Math.min(20, nextCombo * 4) : 0;
        const patienceRatio = customer.patience / customer.maxPatience;
        const tip = Math.round(
          (patienceRatio > 0.6 ? 7 : patienceRatio > 0.35 ? 3 : 0) * specs.tipMultiplier + comboBonus
        );

        setCoinsEarned((c) => c + matchedOrder.price);
        if (tip > 0) setTipsEarned((t) => t + tip);

        if (byWorkerName) {
          soundFX.playServeCoin();
          pushFloat(
            `+${matchedOrder.price + tip}`,
            'worker',
            20 + customer.slotIndex * 20,
            20,
            byWorkerName
          );
        } else if (nextCombo >= 3) {
          soundFX.playCombo();
          pushFloat(
            `+${matchedOrder.price + tip}`,
            'combo',
            20 + customer.slotIndex * 20,
            18,
            `كومبو ×${nextCombo}!`
          );
        } else {
          soundFX.playServeCoin();
          pushFloat(
            `+${matchedOrder.price}${tip > 0 ? ` (+${tip})` : ''}`,
            tip > 0 ? 'tip' : 'coin',
            20 + customer.slotIndex * 20,
            20
          );
        }

        const updatedOrders = customer.orders.map((o, idx) =>
          idx === matchIdx ? { ...o, delivered: true } : o
        );
        const customerCompleted = updatedOrders.every((o) => o.delivered);

        if (customerCompleted) {
          setCustomersServed((s) => s + 1);
          const filtered = customersRef.current.filter((c) => c.id !== customer.id);
          customersRef.current = filtered;
          setCustomers(filtered);
        } else {
          const updatedList = customersRef.current.map((c) =>
            c.id === customer.id
              ? { ...c, orders: updatedOrders, patience: Math.min(c.maxPatience, c.patience + 3.5) }
              : c
          );
          customersRef.current = updatedList;
          setCustomers(updatedList);
        }

        return true;
      }

      return false;
    },
    [pushFloat, specs.tipMultiplier]
  );

  // Main 100ms game tick + AI Workers loop
  useEffect(() => {
    if (paused || finishedRef.current) return;

    const interval = setInterval(() => {
      const dt = 0.1;

      setTimeLeft((prev) => Math.max(0, prev - dt));

      // Update main cookers
      const nextMain = mainSlotsRef.current.map((slot) => {
        if (slot.status === 'cooking') {
          const nextP = slot.progress + dt / slot.cookTime;
          if (nextP >= 1) {
            soundFX.playFoodReady();
            warnBeepRef.current[slot.id] = false;
            return { ...slot, status: 'ready' as const, progress: 1, burnProgress: 0 };
          }
          return { ...slot, progress: nextP };
        }
        if (slot.status === 'ready' && slot.burnTime > 0) {
          const nextB = slot.burnProgress + dt / slot.burnTime;
          if (nextB >= 0.72 && !warnBeepRef.current[slot.id]) {
            warnBeepRef.current[slot.id] = true;
            soundFX.playBurnWarning();
          }
          if (nextB >= 1) {
            soundFX.playBurnt();
            setBurntCount((b) => b + 1);
            return { ...slot, status: 'burnt' as const, burnProgress: 1 };
          }
          return { ...slot, burnProgress: nextB };
        }
        return slot;
      });
      mainSlotsRef.current = nextMain;

      // Update side cookers
      const nextSide = sideSlotsRef.current.map((slot) => {
        if (slot.status === 'cooking') {
          const nextP = slot.progress + dt / slot.cookTime;
          if (nextP >= 1) {
            soundFX.playFoodReady();
            return { ...slot, status: 'ready' as const, progress: 1 };
          }
          return { ...slot, progress: nextP };
        }
        return slot;
      });
      sideSlotsRef.current = nextSide;

      // Update drinks
      const nextD1 = drinkSlotsRef.current.map((slot) => {
        if (slot.status === 'empty') {
          return { ...slot, status: 'cooking' as const, foodKey: defaultDrink1, progress: 0 };
        }
        if (slot.status === 'cooking') {
          const nextP = slot.progress + dt / slot.cookTime;
          if (nextP >= 1) return { ...slot, status: 'ready' as const, progress: 1 };
          return { ...slot, progress: nextP };
        }
        return slot;
      });
      drinkSlotsRef.current = nextD1;

      const drink2Unlocked =
        (restaurantId === 'burger' && unlocked.has('milkshake')) ||
        (restaurantId === 'bakery' && unlocked.has('orange_juice')) ||
        (restaurantId === 'grill' && unlocked.has('ayran'));

      let nextD2 = extraDrinkSlotsRef.current;
      if (specs.extraDrinkSlots > 0 && drink2Unlocked) {
        nextD2 = extraDrinkSlotsRef.current.map((slot) => {
          if (slot.status === 'empty') {
            return { ...slot, status: 'cooking' as const, foodKey: defaultDrink2, progress: 0 };
          }
          if (slot.status === 'cooking') {
            const nextP = slot.progress + dt / slot.cookTime;
            if (nextP >= 1) return { ...slot, status: 'ready' as const, progress: 1 };
            return { ...slot, progress: nextP };
          }
          return slot;
        });
        extraDrinkSlotsRef.current = nextD2;
      }

      const drink3Unlocked =
        (restaurantId === 'bakery' && unlocked.has('hot_chocolate')) ||
        (restaurantId === 'grill' && unlocked.has('pomegranate'));

      let nextD3 = thirdDrinkSlotsRef.current;
      if (specs.thirdDrinkSlots > 0 && drink3Unlocked) {
        nextD3 = thirdDrinkSlotsRef.current.map((slot) => {
          if (slot.status === 'empty') {
            return { ...slot, status: 'cooking' as const, foodKey: defaultDrink3, progress: 0 };
          }
          if (slot.status === 'cooking') {
            const nextP = slot.progress + dt / slot.cookTime;
            if (nextP >= 1) return { ...slot, status: 'ready' as const, progress: 1 };
            return { ...slot, progress: nextP };
          }
          return slot;
        });
        thirdDrinkSlotsRef.current = nextD3;
      }

      // Customer patience + spawn
      const nextCustomers: Customer[] = [];
      for (const c of customersRef.current) {
        const nextPatience = c.patience - dt;
        if (nextPatience <= 0) {
          comboRef.current = 0;
          setCombo(0);
          pushFloat('غادر زبون!', 'burn', 20 + c.slotIndex * 20, 22);
          continue;
        }
        const ratio = nextPatience / c.maxPatience;
        const mood: Customer['mood'] =
          ratio > 0.55 ? 'happy' : ratio > 0.25 ? 'waiting' : 'impatient';
        nextCustomers.push({ ...c, patience: nextPatience, mood });
      }

      if (nextCustomers.length === 0 && customersSpawnedRef.current < level.customerCount) {
        spawnTimerRef.current = Math.min(spawnTimerRef.current, 0.9);
      }

      spawnTimerRef.current -= dt;
      if (spawnTimerRef.current <= 0 && customersSpawnedRef.current < level.customerCount) {
        const usedSlots = new Set(nextCustomers.map((c) => c.slotIndex));
        const freeSlot = [0, 1, 2, 3].find((s) => !usedSlots.has(s));
        if (freeSlot !== undefined) {
          customersSpawnedRef.current += 1;
          setCustomersSpawned(customersSpawnedRef.current);
          nextCustomers.push(makeCustomer(freeSlot));
          spawnTimerRef.current =
            nextCustomers.length < 2
              ? Math.min(2.6, level.spawnIntervalSec)
              : level.spawnIntervalSec;
        } else {
          spawnTimerRef.current = 0.8;
        }
      }
      customersRef.current = nextCustomers;

      // --- AI WORKERS WORKING ALONGSIDE PLAYER ---
      let nextPlates = platesRef.current;

      if (workersActive) {
        // 1. Chef Helper (سليم)
        const chefLv = workers.chef_helper ?? 0;
        if (chefLv > 0) {
          workerTimersRef.current.chef_helper -= dt;
          if (workerTimersRef.current.chef_helper <= 0) {
            workerTimersRef.current.chef_helper = chefLv === 1 ? 2.5 : chefLv === 2 ? 1.6 : 0.95;
            let didChefWork = false;

            // Rescue burnt items
            const burntIdx = mainSlotsRef.current.findIndex((s) => s.status === 'burnt');
            if (burntIdx !== -1) {
              mainSlotsRef.current = mainSlotsRef.current.map((s, idx) =>
                idx === burntIdx
                  ? { ...s, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 }
                  : s
              );
              setWorkerActionText((p) => ({ ...p, chef_helper: 'نظّف الشواية' }));
              didChefWork = true;
            }

            // Move ready main item to matching plate
            if (!didChefWork) {
              const readySlots = mainSlotsRef.current
                .map((s, idx) => ({ s, idx }))
                .filter(({ s }) => s.status === 'ready')
                .sort((a, b) => b.s.burnProgress - a.s.burnProgress);

              for (const { s, idx } of readySlots) {
                if (restaurantId === 'burger') {
                  const neededBase = s.foodKey === 'hotdog' ? 'hotdog_bun' : 'empty_bun';
                  const targetPlateIdx = nextPlates.findIndex((p) => p.baseType === neededBase);
                  if (targetPlateIdx !== -1) {
                    const nextBase = s.foodKey === 'hotdog' ? 'hotdog' : 'burger';
                    nextPlates = nextPlates.map((p, pi) =>
                      pi === targetPlateIdx ? { ...p, baseType: nextBase, hasMainCooked: true } : p
                    );
                    mainSlotsRef.current = mainSlotsRef.current.map((ms, mi) =>
                      mi === idx
                        ? { ...ms, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 }
                        : ms
                    );
                    setWorkerActionText((p) => ({ ...p, chef_helper: 'نقل الطعام للطبق' }));
                    didChefWork = true;
                    break;
                  }
                } else if (restaurantId === 'bakery') {
                  const emptyIdx = nextPlates.findIndex((p) => p.baseType === null);
                  if (emptyIdx !== -1) {
                    const nextBase =
                      s.foodKey === 'cupcake'
                        ? 'cupcake'
                        : s.foodKey === 'waffle'
                          ? 'waffle'
                          : 'croissant';
                    nextPlates = nextPlates.map((p, pi) =>
                      pi === emptyIdx
                        ? { ...p, baseType: nextBase, hasMainCooked: true, toppings: [] }
                        : p
                    );
                    mainSlotsRef.current = mainSlotsRef.current.map((ms, mi) =>
                      mi === idx
                        ? { ...ms, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 }
                        : ms
                    );
                    setWorkerActionText((p) => ({ ...p, chef_helper: 'أخرج المخبوزات' }));
                    didChefWork = true;
                    break;
                  }
                } else {
                  const emptyIdx = nextPlates.findIndex((p) => p.baseType === null);
                  if (emptyIdx !== -1) {
                    const nextBase = s.foodKey === 'tawook' ? 'tawook' : 'kebab';
                    nextPlates = nextPlates.map((p, pi) =>
                      pi === emptyIdx
                        ? { ...p, baseType: nextBase, hasMainCooked: true, toppings: [] }
                        : p
                    );
                    mainSlotsRef.current = mainSlotsRef.current.map((ms, mi) =>
                      mi === idx
                        ? { ...ms, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 }
                        : ms
                    );
                    setWorkerActionText((p) => ({ ...p, chef_helper: 'جهّز المشاوي' }));
                    didChefWork = true;
                    break;
                  }
                }
              }
            }

            // Lv 2+: Auto-cook needed raw main food on empty grill/oven slot
            if (!didChefWork && chefLv >= 2) {
              const emptyMainIdx = mainSlotsRef.current.findIndex((s) => s.status === 'empty');
              if (emptyMainIdx !== -1) {
                const desiredFoodKey = (() => {
                  for (const c of customersRef.current) {
                    for (const o of c.orders) {
                      if (o.delivered) continue;
                      if (o.itemType === 'burger_dish') return 'patty';
                      if (o.itemType === 'hotdog_dish') return 'hotdog';
                      if (o.itemType === 'croissant_dish') return 'croissant';
                      if (o.itemType === 'cupcake_dish') return 'cupcake';
                      if (o.itemType === 'waffle_dish') return 'waffle';
                      if (o.itemType === 'kebab_dish') return 'kebab';
                      if (o.itemType === 'tawook_dish') return 'tawook';
                    }
                  }
                  return null;
                })();

                if (desiredFoodKey) {
                  mainSlotsRef.current = mainSlotsRef.current.map((ms, mi) =>
                    mi === emptyMainIdx
                      ? { ...ms, status: 'cooking', foodKey: desiredFoodKey, progress: 0, burnProgress: 0 }
                      : ms
                  );
                  setWorkerActionText((p) => ({ ...p, chef_helper: 'بدأ الشواء تلقائياً' }));
                }
              }
            }
          }
        }

        // 2. Prep Assistant (زياد)
        const prepLv = workers.prep_assistant ?? 0;
        if (prepLv > 0) {
          workerTimersRef.current.prep_assistant -= dt;
          if (workerTimersRef.current.prep_assistant <= 0) {
            workerTimersRef.current.prep_assistant = prepLv === 1 ? 2.6 : prepLv === 2 ? 1.7 : 1.0;
            let didPrep = false;

            // Add missing topping to a plated dish matching a customer's order
            for (let pi = 0; pi < nextPlates.length; pi++) {
              const plate = nextPlates[pi];
              const oType = plateToOrderType(plate);
              if (!oType) continue;
              const matchingOrder = customersRef.current
                .flatMap((c) => c.orders)
                .find(
                  (o) =>
                    !o.delivered &&
                    o.itemType === oType &&
                    plate.toppings.every((t) => o.toppings.includes(t)) &&
                    o.toppings.length > plate.toppings.length
                );
              if (matchingOrder) {
                const nextTop = matchingOrder.toppings.find((t) => !plate.toppings.includes(t));
                if (nextTop) {
                  nextPlates = nextPlates.map((p, idx) =>
                    idx === pi ? { ...p, toppings: [...p.toppings, nextTop] } : p
                  );
                  setWorkerActionText((p) => ({
                    ...p,
                    prep_assistant: `أضاف ${TOPPING_LABELS[nextTop]}`,
                  }));
                  didPrep = true;
                  break;
                }
              }
            }

            // Place empty bun / hotdog_bun / pita if needed on empty plate
            if (!didPrep && (restaurantId === 'burger' || restaurantId === 'grill')) {
              const emptyPlateIdx = nextPlates.findIndex((p) => p.baseType === null);
              if (emptyPlateIdx !== -1) {
                const wantedBase: PlatedDish['baseType'] =
                  restaurantId === 'burger'
                    ? customersRef.current.some((c) =>
                        c.orders.some((o) => !o.delivered && o.itemType === 'hotdog_dish')
                      ) &&
                      !nextPlates.some((p) => p.baseType === 'hotdog_bun')
                      ? 'hotdog_bun'
                      : customersRef.current.some((c) =>
                            c.orders.some((o) => !o.delivered && o.itemType === 'burger_dish')
                          )
                        ? 'empty_bun'
                        : null
                    : customersRef.current.some((c) =>
                          c.orders.some((o) => !o.delivered && o.itemType === 'shawarma_dish')
                        )
                      ? 'pita'
                      : null;

                if (wantedBase) {
                  nextPlates = nextPlates.map((p, idx) =>
                    idx === emptyPlateIdx
                      ? { ...p, baseType: wantedBase, hasMainCooked: false, toppings: [] }
                      : p
                  );
                  setWorkerActionText((p) => ({ ...p, prep_assistant: 'جهّز الخبز على الطبق' }));
                }
              }
            }
          }
        }

        // 3. Fast Waiter (ياسمين)
        const waiterLv = workers.fast_waiter ?? 0;
        if (waiterLv > 0) {
          workerTimersRef.current.fast_waiter -= dt;
          if (workerTimersRef.current.fast_waiter <= 0) {
            workerTimersRef.current.fast_waiter = waiterLv === 1 ? 3.0 : waiterLv === 2 ? 1.9 : 1.1;
            let servedOne = false;

            // Check completed plates
            for (let pi = 0; pi < nextPlates.length; pi++) {
              const plate = nextPlates[pi];
              const oType = plateToOrderType(plate);
              if (!oType) continue;
              if (tryDeliverOrderItem(oType, plate.toppings, undefined, 'ياسمين')) {
                nextPlates = nextPlates.map((p, idx) =>
                  idx === pi ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
                );
                setWorkerActionText((p) => ({ ...p, fast_waiter: 'قدّمت طبقاً جاهزاً' }));
                servedOne = true;
                break;
              }
            }

            // Check side dishes (fries / nuggets / hummus)
            if (!servedOne) {
              const readySideIdx = sideSlotsRef.current.findIndex(
                (s) => s.status === 'ready' && s.foodKey && s.foodKey !== 'shawarma_meat'
              );
              if (readySideIdx !== -1) {
                const foodKey = sideSlotsRef.current[readySideIdx].foodKey as OrderItemType;
                if (tryDeliverOrderItem(foodKey, [], undefined, 'ياسمين')) {
                  sideSlotsRef.current = sideSlotsRef.current.map((s, idx) =>
                    idx === readySideIdx ? { ...s, status: 'empty', foodKey: null, progress: 0 } : s
                  );
                  setWorkerActionText((p) => ({ ...p, fast_waiter: 'قدّمت طبقاً جانبياً' }));
                  servedOne = true;
                }
              }
            }

            // Check drinks 1, 2, 3
            if (!servedOne) {
              const r1 = drinkSlotsRef.current.findIndex((s) => s.status === 'ready' && s.foodKey);
              if (
                r1 !== -1 &&
                tryDeliverOrderItem(
                  drinkSlotsRef.current[r1].foodKey as OrderItemType,
                  [],
                  undefined,
                  'ياسمين'
                )
              ) {
                drinkSlotsRef.current = drinkSlotsRef.current.map((s, idx) =>
                  idx === r1 ? { ...s, status: 'empty', progress: 0 } : s
                );
                setWorkerActionText((p) => ({ ...p, fast_waiter: 'قدّمت مشروباً' }));
                servedOne = true;
              }
            }
            if (!servedOne) {
              const r2 = extraDrinkSlotsRef.current.findIndex((s) => s.status === 'ready' && s.foodKey);
              if (
                r2 !== -1 &&
                tryDeliverOrderItem(
                  extraDrinkSlotsRef.current[r2].foodKey as OrderItemType,
                  [],
                  undefined,
                  'ياسمين'
                )
              ) {
                extraDrinkSlotsRef.current = extraDrinkSlotsRef.current.map((s, idx) =>
                  idx === r2 ? { ...s, status: 'empty', progress: 0 } : s
                );
                setWorkerActionText((p) => ({ ...p, fast_waiter: 'قدّمت مشروباً' }));
                servedOne = true;
              }
            }
            if (!servedOne) {
              const r3 = thirdDrinkSlotsRef.current.findIndex((s) => s.status === 'ready' && s.foodKey);
              if (
                r3 !== -1 &&
                tryDeliverOrderItem(
                  thirdDrinkSlotsRef.current[r3].foodKey as OrderItemType,
                  [],
                  undefined,
                  'ياسمين'
                )
              ) {
                thirdDrinkSlotsRef.current = thirdDrinkSlotsRef.current.map((s, idx) =>
                  idx === r3 ? { ...s, status: 'empty', progress: 0 } : s
                );
                setWorkerActionText((p) => ({ ...p, fast_waiter: 'قدّمت مشروباً' }));
              }
            }
          }
        }
      }

      platesRef.current = nextPlates;

      // Commit synced state updates
      setMainSlots(mainSlotsRef.current);
      setSideSlots(sideSlotsRef.current);
      setDrinkSlots(drinkSlotsRef.current);
      setExtraDrinkSlots(extraDrinkSlotsRef.current);
      setThirdDrinkSlots(thirdDrinkSlotsRef.current);
      setPlates(platesRef.current);
      setCustomers(customersRef.current);
    }, 100);

    return () => clearInterval(interval);
  }, [
    paused,
    workersActive,
    workers,
    level,
    specs,
    unlocked,
    restaurantId,
    defaultDrink1,
    defaultDrink2,
    defaultDrink3,
    makeCustomer,
    pushFloat,
    tryDeliverOrderItem,
  ]);

  // End-of-level detection
  useEffect(() => {
    if (finishedRef.current) return;
    const allDone = customersSpawned >= level.customerCount && customers.length === 0;
    const outOfTime = timeLeft <= 0;

    if (allDone || outOfTime) {
      finishedRef.current = true;
      const totalEarned = coinsEarned + tipsEarned;
      const won = totalEarned >= level.targetCoins;
      let stars = 0;
      if (won) {
        stars = 1;
        if (totalEarned >= level.twoStarCoins) stars = 2;
        if (totalEarned >= level.threeStarCoins) stars = 3;
      }

      if (won) soundFX.playLevelWin();
      else soundFX.playLevelLose();

      const prevStars = saveData.restaurants[restaurantId]?.levelStars[level.levelNumber] ?? 0;
      const gemsAwarded = won && stars === 3 && prevStars < 3 ? 5 : won && prevStars === 0 ? 2 : 0;

      setTimeout(() => {
        onFinishLevel({
          restaurantId,
          levelNumber: level.levelNumber,
          won,
          coinsEarned,
          tipsEarned,
          stars,
          customersServed,
          totalCustomers: level.customerCount,
          maxCombo,
          burntCount,
          gemsAwarded,
        });
      }, 450);
    }
  }, [
    timeLeft,
    customersSpawned,
    customers.length,
    coinsEarned,
    tipsEarned,
    customersServed,
    maxCombo,
    burntCount,
    level,
    restaurantId,
    saveData,
    onFinishLevel,
  ]);

  // --- PLAYER ACTIONS ---

  const handleStartMainCook = (foodKey: string) => {
    const emptyIdx = mainSlotsRef.current.findIndex((s) => s.status === 'empty');
    if (emptyIdx === -1) return;
    soundFX.playCookStart();
    const updated = mainSlotsRef.current.map((s, idx) =>
      idx === emptyIdx ? { ...s, status: 'cooking' as const, foodKey, progress: 0, burnProgress: 0 } : s
    );
    mainSlotsRef.current = updated;
    setMainSlots(updated);
  };

  const handleStartSideCook = (foodKey: string) => {
    const emptyIdx = sideSlotsRef.current.findIndex((s) => s.status === 'empty');
    if (emptyIdx === -1) return;
    soundFX.playCookStart();
    const updated = sideSlotsRef.current.map((s, idx) =>
      idx === emptyIdx ? { ...s, status: 'cooking' as const, foodKey, progress: 0, burnProgress: 0 } : s
    );
    sideSlotsRef.current = updated;
    setSideSlots(updated);
  };

  const handleAddBase = (baseType: 'empty_bun' | 'hotdog_bun' | 'pita') => {
    const emptyIdx = platesRef.current.findIndex((p) => p.baseType === null);
    if (emptyIdx === -1) return;
    soundFX.playPlateAdd();
    const updated = platesRef.current.map((p, idx) =>
      idx === emptyIdx ? { ...p, baseType, hasMainCooked: false, toppings: [] } : p
    );
    platesRef.current = updated;
    setPlates(updated);
  };

  const handleMainSlotClick = (slotId: string) => {
    const slot = mainSlotsRef.current.find((s) => s.id === slotId);
    if (!slot) return;

    if (slot.status === 'burnt') {
      soundFX.playTrash();
      const updated = mainSlotsRef.current.map((s) =>
        s.id === slotId ? { ...s, status: 'empty' as const, foodKey: null, progress: 0, burnProgress: 0 } : s
      );
      mainSlotsRef.current = updated;
      setMainSlots(updated);
      return;
    }

    if (slot.status !== 'ready') return;

    if (restaurantId === 'burger') {
      const targetBase = slot.foodKey === 'hotdog' ? 'hotdog_bun' : 'empty_bun';
      const bunPlateIdx = platesRef.current.findIndex((p) => p.baseType === targetBase);
      if (bunPlateIdx === -1) return;
      soundFX.playPlateAdd();
      const nextBase = slot.foodKey === 'hotdog' ? 'hotdog' : 'burger';
      const updatedPlates = platesRef.current.map((p, idx) =>
        idx === bunPlateIdx ? { ...p, baseType: nextBase as PlatedDish['baseType'], hasMainCooked: true } : p
      );
      platesRef.current = updatedPlates;
      setPlates(updatedPlates);
    } else if (restaurantId === 'bakery') {
      const emptyPlateIdx = platesRef.current.findIndex((p) => p.baseType === null);
      if (emptyPlateIdx === -1) return;
      soundFX.playPlateAdd();
      const baseType =
        slot.foodKey === 'cupcake'
          ? 'cupcake'
          : slot.foodKey === 'waffle'
            ? 'waffle'
            : 'croissant';
      const updatedPlates = platesRef.current.map((p, idx) =>
        idx === emptyPlateIdx
          ? { ...p, baseType: baseType as PlatedDish['baseType'], hasMainCooked: true, toppings: [] }
          : p
      );
      platesRef.current = updatedPlates;
      setPlates(updatedPlates);
    } else {
      const emptyPlateIdx = platesRef.current.findIndex((p) => p.baseType === null);
      if (emptyPlateIdx === -1) return;
      soundFX.playPlateAdd();
      const baseType = slot.foodKey === 'tawook' ? 'tawook' : 'kebab';
      const updatedPlates = platesRef.current.map((p, idx) =>
        idx === emptyPlateIdx
          ? { ...p, baseType: baseType as PlatedDish['baseType'], hasMainCooked: true, toppings: [] }
          : p
      );
      platesRef.current = updatedPlates;
      setPlates(updatedPlates);
    }

    const updatedMain = mainSlotsRef.current.map((s) =>
      s.id === slotId ? { ...s, status: 'empty' as const, foodKey: null, progress: 0, burnProgress: 0 } : s
    );
    mainSlotsRef.current = updatedMain;
    setMainSlots(updatedMain);
  };

  const handleSideSlotClick = (slotId: string) => {
    const slot = sideSlotsRef.current.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'ready' || !slot.foodKey) return;

    if (slot.foodKey === 'shawarma_meat') {
      const pitaIdx = platesRef.current.findIndex((p) => p.baseType === 'pita');
      if (pitaIdx === -1) return;
      soundFX.playPlateAdd();
      const updatedPlates = platesRef.current.map((p, idx) =>
        idx === pitaIdx ? { ...p, baseType: 'shawarma' as const, hasMainCooked: true } : p
      );
      platesRef.current = updatedPlates;
      setPlates(updatedPlates);
      const updatedSide = sideSlotsRef.current.map((s) =>
        s.id === slotId ? { ...s, status: 'empty' as const, foodKey: null, progress: 0 } : s
      );
      sideSlotsRef.current = updatedSide;
      setSideSlots(updatedSide);
      return;
    }

    // fries, nuggets, hummus deliver straight to matching customer
    if (tryDeliverOrderItem(slot.foodKey as OrderItemType, [])) {
      const updatedSide = sideSlotsRef.current.map((s) =>
        s.id === slotId ? { ...s, status: 'empty' as const, foodKey: null, progress: 0 } : s
      );
      sideSlotsRef.current = updatedSide;
      setSideSlots(updatedSide);
    }
  };

  const handleDrinkSlotClick = (slotId: string, tier: 1 | 2 | 3) => {
    const refObj =
      tier === 1 ? drinkSlotsRef : tier === 2 ? extraDrinkSlotsRef : thirdDrinkSlotsRef;
    const setter =
      tier === 1 ? setDrinkSlots : tier === 2 ? setExtraDrinkSlots : setThirdDrinkSlots;
    const slot = refObj.current.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'ready' || !slot.foodKey) return;

    if (tryDeliverOrderItem(slot.foodKey as OrderItemType, [])) {
      const updated = refObj.current.map((s) =>
        s.id === slotId ? { ...s, status: 'empty' as const, progress: 0 } : s
      );
      refObj.current = updated;
      setter(updated);
    }
  };

  const handleAddTopping = (topping: ToppingId) => {
    const eligibleIndices = platesRef.current
      .map((p, idx) => ({ p, idx }))
      .filter(({ p }) => p.hasMainCooked && !p.toppings.includes(topping));

    if (eligibleIndices.length === 0) return;

    let chosenIdx = eligibleIndices[0].idx;
    for (const { p, idx } of eligibleIndices) {
      const oType = plateToOrderType(p);
      if (!oType) continue;
      const desiredTops = [...p.toppings, topping];
      const matchesCustomer = customersRef.current.some((c) =>
        c.orders.some(
          (o) =>
            !o.delivered &&
            o.itemType === oType &&
            desiredTops.every((t) => o.toppings.includes(t))
        )
      );
      if (matchesCustomer) {
        chosenIdx = idx;
        break;
      }
    }

    soundFX.playPlateAdd();
    const updated = platesRef.current.map((p, idx) =>
      idx === chosenIdx ? { ...p, toppings: [...p.toppings, topping] } : p
    );
    platesRef.current = updated;
    setPlates(updated);
  };

  const handlePlateClick = (plateId: string) => {
    const plate = platesRef.current.find((p) => p.id === plateId);
    if (!plate || !plate.hasMainCooked) return;
    const oType = plateToOrderType(plate);
    if (!oType) return;

    if (tryDeliverOrderItem(oType, plate.toppings)) {
      const updated = platesRef.current.map((p) =>
        p.id === plateId ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
      );
      platesRef.current = updated;
      setPlates(updated);
    }
  };

  const handleClearPlate = (e: React.MouseEvent, plateId: string) => {
    e.stopPropagation();
    soundFX.playTrash();
    const updated = platesRef.current.map((p) =>
      p.id === plateId ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
    );
    platesRef.current = updated;
    setPlates(updated);
  };

  const handleCustomerClick = (customerId: string) => {
    for (const plate of platesRef.current) {
      const oType = plateToOrderType(plate);
      if (!oType) continue;
      if (tryDeliverOrderItem(oType, plate.toppings, customerId)) {
        const updated = platesRef.current.map((p) =>
          p.id === plate.id ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
        );
        platesRef.current = updated;
        setPlates(updated);
        return;
      }
    }

    const readySide = sideSlotsRef.current.find(
      (s) => s.status === 'ready' && s.foodKey && s.foodKey !== 'shawarma_meat'
    );
    if (readySide && tryDeliverOrderItem(readySide.foodKey as OrderItemType, [], customerId)) {
      const updated = sideSlotsRef.current.map((s) =>
        s.id === readySide.id ? { ...s, status: 'empty' as const, foodKey: null, progress: 0 } : s
      );
      sideSlotsRef.current = updated;
      setSideSlots(updated);
      return;
    }

    for (const [refObj, setter] of [
      [drinkSlotsRef, setDrinkSlots],
      [extraDrinkSlotsRef, setExtraDrinkSlots],
      [thirdDrinkSlotsRef, setThirdDrinkSlots],
    ] as const) {
      const readyD = refObj.current.find((s) => s.status === 'ready' && s.foodKey);
      if (readyD && tryDeliverOrderItem(readyD.foodKey as OrderItemType, [], customerId)) {
        const updated = refObj.current.map((s) =>
          s.id === readyD.id ? { ...s, status: 'empty' as const, progress: 0 } : s
        );
        refObj.current = updated;
        setter(updated);
        return;
      }
    }
  };

  const customerCanReceive = (customer: Customer): boolean => {
    return customer.orders.some((o) => {
      if (o.delivered) return false;
      if (
        plates.some(
          (p) => plateToOrderType(p) === o.itemType && sameToppings(p.toppings, o.toppings)
        )
      ) {
        return true;
      }
      if (sideSlots.some((s) => s.status === 'ready' && s.foodKey === o.itemType)) return true;
      if (drinkSlots.some((s) => s.status === 'ready' && s.foodKey === o.itemType)) return true;
      if (extraDrinkSlots.some((s) => s.status === 'ready' && s.foodKey === o.itemType)) return true;
      if (thirdDrinkSlots.some((s) => s.status === 'ready' && s.foodKey === o.itemType)) return true;
      return false;
    });
  };

  const activeWorkerList = WORKER_CONFIGS.filter((w) => (workers[w.id] ?? 0) > 0);
  const totalCurrent = coinsEarned + tipsEarned;
  const progressPct = Math.min(100, (totalCurrent / level.threeStarCoins) * 100);
  const targetMarkerPct = Math.min(96, (level.targetCoins / level.threeStarCoins) * 100);

  const showDrink2 =
    (restaurantId === 'burger' && unlocked.has('milkshake')) ||
    (restaurantId === 'bakery' && unlocked.has('orange_juice')) ||
    (restaurantId === 'grill' && unlocked.has('ayran'));

  const showDrink3 =
    (restaurantId === 'bakery' && unlocked.has('hot_chocolate')) ||
    (restaurantId === 'grill' && unlocked.has('pomegranate'));

  const btnPad = isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs';
  const foodBtnIconSize = isCompactLandscape ? 17 : 22;
  const mainSlotSizeClass = isCompactLandscape ? 'h-11 w-11' : 'h-14 w-14 sm:h-16 sm:w-16';
  const mainSlotIconSize = isCompactLandscape ? 30 : 42;
  const drinkSlotSizeClass = isCompactLandscape ? 'h-11 w-10' : 'h-14 w-12 sm:h-16 sm:w-13';
  const drinkSlotIconSize = isCompactLandscape ? 28 : 36;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#1A120E] select-none">
      {/* Top HUD */}
      <header
        className={`z-30 shrink-0 flex items-center justify-between gap-2 border-b border-white/10 bg-[#231712]/95 ${
          isCompactLandscape ? 'px-2.5 py-1' : 'px-3 py-2 sm:px-5'
        }`}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              persistCurrentSession();
              onExit();
            }}
            className={`flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer ${
              isCompactLandscape ? 'h-8 w-8' : 'h-10 w-10'
            }`}
            title="رجوع لخريطة المراحل"
            aria-label="رجوع"
          >
            <ArrowRight className={isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5'} />
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              persistCurrentSession();
              onExitToLobby();
            }}
            className={`flex items-center justify-center rounded-xl bg-rose-500/20 text-rose-200 hover:bg-rose-500/35 cursor-pointer ${
              isCompactLandscape ? 'h-8 w-8' : 'h-10 w-10'
            }`}
            title="خروج للرئيسية (مع الحفظ)"
            aria-label="خروج"
          >
            <LogOut className={isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5'} />
          </button>
          <button
            type="button"
            onClick={() => {
              persistCurrentSession();
              setPaused(true);
            }}
            className={`flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer ${
              isCompactLandscape ? 'h-8 w-8' : 'h-10 w-10'
            }`}
            title="إيقاف مؤقت"
            aria-label="إيقاف مؤقت"
          >
            <Pause className={isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5'} />
          </button>
          <div className="whitespace-nowrap">
            <div
              className={`font-display font-bold text-white ${
                isCompactLandscape ? 'text-xs' : 'text-sm sm:text-base'
              }`}
            >
              {restaurant.name} · م{level.levelNumber}
            </div>
            <div className="text-[11px] text-amber-200/80 tabular-nums">
              الزبائن: {customersServed} / {level.customerCount}
            </div>
          </div>
        </div>

        {/* Progress Bar (always visible in landscape) */}
        <div className="flex flex-1 max-w-xs sm:max-w-md flex-col gap-0.5">
          <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-300 whitespace-nowrap">
              <Coins className="h-3.5 w-3.5" />
              {totalCurrent} / {level.targetCoins}
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 text-emerald-300 whitespace-nowrap">
                <Sparkles className="h-3 w-3" />
                كومبو ×{combo}
              </span>
            )}
          </div>
          <div
            className={`relative w-full overflow-hidden rounded-full bg-black/50 ring-1 ring-white/15 ${
              isCompactLandscape ? 'h-2' : 'h-2.5 sm:h-3'
            }`}
          >
            <div
              className={`h-full transition-all duration-200 ${
                totalCurrent >= level.targetCoins ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white"
              style={{ right: `${100 - targetMarkerPct}%` }}
              title="هدف المرحلة"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className={`flex items-center gap-1 rounded-xl font-display font-bold tabular-nums ${
              isCompactLandscape ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm sm:text-base'
            } ${
              timeLeft <= 12 ? 'bg-rose-600 text-white animate-sizzle' : 'bg-black/35 text-amber-100'
            }`}
          >
            <Timer className={isCompactLandscape ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            <span>{Math.ceil(timeLeft)}ث</span>
          </div>

          <button
            type="button"
            onClick={() => void requestNativeLandscape()}
            className={`flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer ${
              isCompactLandscape ? 'h-8 w-8' : 'h-10 w-10'
            }`}
            title="ملء الشاشة بالعرض"
            aria-label="ملء الشاشة بالعرض"
          >
            <Maximize2 className={isCompactLandscape ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer ${
              isCompactLandscape ? 'h-8 w-8' : 'h-10 w-10'
            }`}
            aria-label={saveData.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {saveData.soundEnabled ? (
              <Volume2 className={isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5'} />
            ) : (
              <VolumeX className={isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5'} />
            )}
          </button>
        </div>
      </header>

      {/* Upper Area: Restaurant Backdrop + Visible Customers Behind Wooden Counter */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <img
          src={restaurant.backdropUrl}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A120E]/90 via-[#1A120E]/15 to-black/30" />

        {/* Floating Coins & Combos */}
        <div className="pointer-events-none absolute inset-0 z-30">
          {floatingScores.map((f) => (
            <div
              key={f.id}
              className={`animate-float-up absolute font-display font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
                isCompactLandscape ? 'text-sm' : 'text-lg'
              } ${
                f.tone === 'combo'
                  ? 'text-emerald-300'
                  : f.tone === 'worker'
                    ? 'text-sky-300'
                    : f.tone === 'burn'
                      ? 'text-rose-400'
                      : 'text-amber-300'
              }`}
              style={{ left: `${f.xPercent}%`, top: `${f.yPercent}%` }}
            >
              <div>{f.text}</div>
              {f.subtext && <div className="text-[11px] text-white">{f.subtext}</div>}
            </div>
          ))}
        </div>

        {/* 4 Customer Counter Slots */}
        <div
          className={`relative z-20 mx-auto grid h-full max-w-6xl grid-cols-4 items-end gap-1.5 px-2 sm:gap-4 sm:px-6 ${
            isCompactLandscape ? 'pb-2' : 'pb-3'
          }`}
        >
          {[0, 1, 2, 3].map((slotIndex) => {
            const customer = customers.find((c) => c.slotIndex === slotIndex);
            return (
              <div key={slotIndex} className="flex h-full items-end justify-center min-w-0">
                {customer && (
                  <CustomerSprite
                    customer={customer}
                    onServeClick={handleCustomerClick}
                    canReceiveAnything={customerCanReceive(customer)}
                    compact={isCompactLandscape}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Wooden Restaurant Service Counter Ledge */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 border-t-2 border-amber-300/45 bg-gradient-to-b from-[#8D552E] via-[#693A1B] to-[#3B1E0D] shadow-lg ${
            isCompactLandscape ? 'h-2.5' : 'h-3.5'
          }`}
        />
      </div>

      {/* Active AI Workers Bar */}
      <div
        className={`z-20 shrink-0 border-t border-b border-amber-500/20 bg-[#211611] ${
          isCompactLandscape ? 'px-2.5 py-0.5' : 'px-3 py-1 sm:px-5'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 whitespace-nowrap text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-amber-300">
              <UserCheck className="h-3.5 w-3.5" />
              العمال:
            </span>
            {activeWorkerList.map((w) => (
              <span
                key={w.id}
                className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 font-bold ${
                  workersActive
                    ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200'
                    : 'border-white/10 bg-white/5 text-stone-400'
                }`}
              >
                <Bot className="h-3 w-3" />
                <span>
                  {w.name.split(' ')[0]} (م{workers[w.id]})
                </span>
                {!isCompactLandscape && (
                  <span className="hidden text-[10px] font-normal text-stone-300 md:inline">
                    · {workerActionText[w.id]}
                  </span>
                )}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setWorkersActive((v) => !v)}
            className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
              workersActive
                ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
            }`}
          >
            {workersActive ? 'العمال: يعملون' : 'العمال: متوقفون'}
          </button>
        </div>
      </div>

      {/* Lower Interactive Kitchen Workspace — ALWAYS Horizontal 12-Col Grid */}
      <div
        className={`z-20 shrink-0 bg-[#2A1D17] ${
          isCompactLandscape ? 'px-2 py-1.5' : 'px-3 py-2 sm:px-5 sm:py-2.5'
        }`}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-12 gap-1.5 sm:gap-2.5">
          {/* Column 1: Main Cookers & Side Cookers */}
          <div
            className={`col-span-5 flex flex-col rounded-2xl border border-white/10 bg-[#1F1510] ${
              isCompactLandscape ? 'gap-1 p-1.5' : 'gap-2 p-2.5'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1">
              {!isCompactLandscape && (
                <span className="text-xs font-bold text-amber-200/90">
                  {restaurantId === 'burger'
                    ? 'الشواية والقلاية'
                    : restaurantId === 'bakery'
                      ? 'فرن المخبوزات'
                      : 'منقل الفحم والشاورما'}
                </span>
              )}

              <div className="flex flex-wrap items-center gap-1">
                {restaurantId === 'burger' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartMainCook('patty')}
                      className={`flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-950/60 font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer ${btnPad}`}
                    >
                      <FoodVisual type="raw_patty" size={foodBtnIconSize} />
                      <span>لحم</span>
                    </button>
                    {unlocked.has('hotdog') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('hotdog')}
                        className={`flex items-center gap-1 rounded-xl border border-orange-500/40 bg-orange-950/60 font-bold text-orange-100 hover:bg-orange-900/70 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="raw_hotdog" size={foodBtnIconSize} />
                        <span>هوت دوج</span>
                      </button>
                    )}
                    {unlocked.has('fries') && (
                      <button
                        type="button"
                        onClick={() => handleStartSideCook('fries')}
                        className={`flex items-center gap-1 rounded-xl border border-yellow-500/40 bg-yellow-950/50 font-bold text-yellow-100 hover:bg-yellow-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="fries" size={foodBtnIconSize} />
                        <span>بطاطس</span>
                      </button>
                    )}
                    {unlocked.has('nuggets') && (
                      <button
                        type="button"
                        onClick={() => handleStartSideCook('nuggets')}
                        className={`flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-950/50 font-bold text-amber-100 hover:bg-amber-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="nuggets" size={foodBtnIconSize} />
                        <span>ناجتس</span>
                      </button>
                    )}
                  </>
                )}

                {restaurantId === 'bakery' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartMainCook('croissant')}
                      className={`flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-950/60 font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer ${btnPad}`}
                    >
                      <FoodVisual type="raw_croissant" size={foodBtnIconSize} />
                      <span>كرواسون</span>
                    </button>
                    {unlocked.has('cupcake') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('cupcake')}
                        className={`flex items-center gap-1 rounded-xl border border-pink-400/40 bg-pink-950/50 font-bold text-pink-100 hover:bg-pink-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="raw_cupcake" size={foodBtnIconSize} />
                        <span>كب كيك</span>
                      </button>
                    )}
                    {unlocked.has('waffle') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('waffle')}
                        className={`flex items-center gap-1 rounded-xl border border-yellow-500/40 bg-yellow-950/50 font-bold text-yellow-100 hover:bg-yellow-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="raw_waffle" size={foodBtnIconSize} />
                        <span>وافل</span>
                      </button>
                    )}
                  </>
                )}

                {restaurantId === 'grill' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartSideCook('shawarma_meat')}
                      className={`flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-950/60 font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer ${btnPad}`}
                    >
                      <FoodVisual type="shawarma_meat" size={foodBtnIconSize} />
                      <span>شاورما</span>
                    </button>
                    {unlocked.has('kebab') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('kebab')}
                        className={`flex items-center gap-1 rounded-xl border border-red-400/40 bg-red-950/50 font-bold text-red-100 hover:bg-red-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="raw_kebab" size={foodBtnIconSize} />
                        <span>كباب</span>
                      </button>
                    )}
                    {unlocked.has('tawook') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('tawook')}
                        className={`flex items-center gap-1 rounded-xl border border-orange-400/40 bg-orange-950/50 font-bold text-orange-100 hover:bg-orange-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="raw_tawook" size={foodBtnIconSize} />
                        <span>طاووق</span>
                      </button>
                    )}
                    {unlocked.has('hummus') && (
                      <button
                        type="button"
                        onClick={() => handleStartSideCook('hummus')}
                        className={`flex items-center gap-1 rounded-xl border border-yellow-500/40 bg-yellow-950/50 font-bold text-yellow-100 hover:bg-yellow-900/60 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="hummus" size={foodBtnIconSize} />
                        <span>حمص</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {mainSlots.map((slot) => {
                const isBurningSoon = slot.status === 'ready' && slot.burnProgress >= 0.65;
                const visualKey =
                  slot.status === 'empty'
                    ? null
                    : slot.status === 'burnt'
                      ? (`burnt_${slot.foodKey}` as 'burnt_patty')
                      : slot.status === 'ready'
                        ? (`cooked_${slot.foodKey}` as 'cooked_patty')
                        : (`raw_${slot.foodKey}` as 'raw_patty');

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleMainSlotClick(slot.id)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${mainSlotSizeClass} ${
                      slot.status === 'empty'
                        ? 'border-stone-700 bg-stone-900/80'
                        : slot.status === 'burnt'
                          ? 'border-rose-600 bg-zinc-900 hover:bg-rose-950'
                          : slot.status === 'ready'
                            ? isBurningSoon
                              ? 'border-rose-500 bg-amber-900/50 animate-sizzle'
                              : 'border-emerald-400 bg-emerald-950/40 hover:scale-105'
                            : 'border-amber-600/60 bg-amber-950/40'
                    }`}
                  >
                    {visualKey && <FoodVisual type={visualKey} size={mainSlotIconSize} />}
                    {slot.status === 'cooking' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className="h-full bg-amber-400 transition-all duration-100"
                          style={{ width: `${slot.progress * 100}%` }}
                        />
                      </div>
                    )}
                    {slot.status === 'ready' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className={`h-full transition-all duration-100 ${
                            isBurningSoon ? 'bg-rose-500' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${(1 - slot.burnProgress) * 100}%` }}
                        />
                      </div>
                    )}
                    {slot.status === 'burnt' && (
                      <span className="absolute -top-2 right-0.5 flex items-center gap-0.5 rounded bg-rose-600 px-1 text-[8px] font-bold text-white">
                        <Trash2 className="h-2.5 w-2.5" /> ارمِ
                      </span>
                    )}
                    {isBurningSoon && (
                      <Flame className="absolute -top-2 left-0.5 h-3.5 w-3.5 text-rose-500 animate-bounce" />
                    )}
                  </button>
                );
              })}

              {((restaurantId === 'burger' && (unlocked.has('fries') || unlocked.has('nuggets'))) ||
                restaurantId === 'grill') &&
                sideSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleSideSlotClick(slot.id)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${mainSlotSizeClass} ${
                      slot.status === 'empty'
                        ? 'border-stone-700 bg-stone-900/60'
                        : slot.status === 'ready'
                          ? 'border-emerald-400 bg-emerald-950/40 hover:scale-105'
                          : 'border-amber-500/60 bg-amber-950/30'
                    }`}
                  >
                    {slot.status !== 'empty' && slot.foodKey && (
                      <FoodVisual
                        type={slot.foodKey as OrderItemType | 'shawarma_meat'}
                        size={mainSlotIconSize}
                      />
                    )}
                    {slot.status === 'cooking' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className="h-full bg-amber-400 transition-all duration-100"
                          style={{ width: `${slot.progress * 100}%` }}
                        />
                      </div>
                    )}
                    {slot.status === 'ready' && (
                      <span className="absolute -top-2 rounded bg-emerald-500 px-1 text-[8px] font-bold text-[#0F172A]">
                        جاهز
                      </span>
                    )}
                  </button>
                ))}
            </div>
          </div>

          {/* Column 2: Plates + Bases + Toppings */}
          <div
            className={`col-span-4 flex flex-col rounded-2xl border border-white/10 bg-[#1F1510] ${
              isCompactLandscape ? 'gap-1 p-1.5' : 'gap-2 p-2.5'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1">
              {!isCompactLandscape && (
                <span className="text-xs font-bold text-amber-200/90">أطباق التجهيز والإضافات</span>
              )}

              <div className="flex flex-wrap items-center gap-1">
                {restaurantId === 'burger' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddBase('empty_bun')}
                      className={`flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 font-bold text-amber-100 hover:bg-amber-500/30 active:scale-95 cursor-pointer ${btnPad}`}
                    >
                      <FoodVisual type="bun" size={foodBtnIconSize} />
                      <span>خبز</span>
                    </button>
                    {unlocked.has('hotdog') && (
                      <button
                        type="button"
                        onClick={() => handleAddBase('hotdog_bun')}
                        className={`flex items-center gap-1 rounded-xl border border-orange-400/50 bg-orange-500/20 font-bold text-orange-100 hover:bg-orange-500/30 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type="hotdog_bun" size={foodBtnIconSize} />
                        <span>هوت دوج</span>
                      </button>
                    )}
                    {(['cheese', 'lettuce', 'tomato', 'mustard'] as ToppingId[])
                      .filter((t) => unlocked.has(t))
                      .map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleAddTopping(t)}
                          className={`flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer ${btnPad}`}
                        >
                          <FoodVisual type={t} size={foodBtnIconSize - 2} />
                          <span>{TOPPING_LABELS[t]}</span>
                        </button>
                      ))}
                  </>
                )}

                {restaurantId === 'bakery' &&
                  (['cream', 'strawberry', 'chocolate', 'pistachio'] as ToppingId[])
                    .filter((t) => unlocked.has(t))
                    .map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleAddTopping(t)}
                        className={`flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer ${btnPad}`}
                      >
                        <FoodVisual type={t} size={foodBtnIconSize - 2} />
                        <span>{TOPPING_LABELS[t]}</span>
                      </button>
                    ))}

                {restaurantId === 'grill' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddBase('pita')}
                      className={`flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 font-bold text-amber-100 hover:bg-amber-500/30 active:scale-95 cursor-pointer ${btnPad}`}
                    >
                      <FoodVisual type="pita" size={foodBtnIconSize} />
                      <span>خبز عربي</span>
                    </button>
                    {(['garlic', 'pickles', 'grilled_tomato', 'tahini'] as ToppingId[])
                      .filter((t) => unlocked.has(t))
                      .map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleAddTopping(t)}
                          className={`flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer ${btnPad}`}
                        >
                          <FoodVisual type={t} size={foodBtnIconSize - 2} />
                          <span>{TOPPING_LABELS[t]}</span>
                        </button>
                      ))}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {plates.map((plate) => (
                <div
                  key={plate.id}
                  onClick={() => handlePlateClick(plate.id)}
                  className={`relative flex flex-1 items-center justify-center rounded-xl border-2 transition ${
                    isCompactLandscape ? 'h-11 min-w-[44px]' : 'h-14 sm:h-16 min-w-[58px]'
                  } ${
                    plate.hasMainCooked
                      ? 'border-amber-400 bg-amber-950/35 hover:scale-105 cursor-pointer'
                      : plate.baseType
                        ? 'border-amber-600/50 bg-stone-900/90'
                        : 'border-stone-700 bg-stone-900/50'
                  }`}
                >
                  <PlatedDishVisual plate={plate} size={isCompactLandscape ? 34 : 46} />
                  {plate.baseType && (
                    <button
                      type="button"
                      onClick={(e) => handleClearPlate(e, plate.id)}
                      className="absolute -top-1.5 -left-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-500 cursor-pointer"
                      aria-label="إفراغ الطبق"
                      title="رمي في السلة"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {plate.hasMainCooked && (
                    <span className="absolute -bottom-1.5 rounded bg-amber-400 px-1 text-[8px] font-bold text-[#1A120E]">
                      قدّم
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: Drinks Station (up to 3 distinct drink types!) */}
          <div
            className={`col-span-3 flex flex-col rounded-2xl border border-white/10 bg-[#1F1510] ${
              isCompactLandscape ? 'gap-1 p-1.5' : 'gap-2 p-2.5'
            }`}
          >
            {!isCompactLandscape && (
              <span className="text-xs font-bold text-amber-200/90">ركن المشروبات</span>
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              {drinkSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handleDrinkSlotClick(slot.id, 1)}
                  className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${drinkSlotSizeClass} ${
                    slot.status === 'ready'
                      ? 'border-sky-400 bg-sky-950/40 hover:scale-105'
                      : 'border-stone-700 bg-stone-900/70'
                  }`}
                >
                  <FoodVisual
                    type={defaultDrink1}
                    size={drinkSlotIconSize}
                    className={slot.status === 'ready' ? 'opacity-100' : 'opacity-40'}
                  />
                  {slot.status === 'cooking' && (
                    <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                      <div
                        className="h-full bg-sky-400 transition-all duration-100"
                        style={{ width: `${slot.progress * 100}%` }}
                      />
                    </div>
                  )}
                </button>
              ))}

              {showDrink2 &&
                extraDrinkSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleDrinkSlotClick(slot.id, 2)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${drinkSlotSizeClass} ${
                      slot.status === 'ready'
                        ? 'border-pink-400 bg-pink-950/35 hover:scale-105'
                        : 'border-stone-700 bg-stone-900/70'
                    }`}
                  >
                    <FoodVisual
                      type={defaultDrink2}
                      size={drinkSlotIconSize}
                      className={slot.status === 'ready' ? 'opacity-100' : 'opacity-40'}
                    />
                    {slot.status === 'cooking' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className="h-full bg-pink-400 transition-all duration-100"
                          style={{ width: `${slot.progress * 100}%` }}
                        />
                      </div>
                    )}
                  </button>
                ))}

              {showDrink3 &&
                thirdDrinkSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleDrinkSlotClick(slot.id, 3)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${drinkSlotSizeClass} ${
                      slot.status === 'ready'
                        ? 'border-rose-400 bg-rose-950/35 hover:scale-105'
                        : 'border-stone-700 bg-stone-900/70'
                    }`}
                  >
                    <FoodVisual
                      type={defaultDrink3}
                      size={drinkSlotIconSize}
                      className={slot.status === 'ready' ? 'opacity-100' : 'opacity-40'}
                    />
                    {slot.status === 'cooking' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className="h-full bg-rose-400 transition-all duration-100"
                          style={{ width: `${slot.progress * 100}%` }}
                        />
                      </div>
                    )}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pause Modal */}
      {paused && (
        <div className="absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-xs">
          <div className="my-auto w-full max-w-sm max-h-[92%] overflow-y-auto rounded-2xl border border-amber-500/30 bg-[#251A14] p-5 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">استراحة سريعة</h2>
            <p className="mt-1 text-xs text-stone-300 sm:text-sm">
              {restaurant.name} — المرحلة {level.levelNumber}
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
              >
                <Play className="h-5 w-5" />
                استئناف اللعب
              </button>
              <button
                type="button"
                onClick={() => {
                  persistCurrentSession();
                  onExit();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 py-2.5 font-bold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Save className="h-5 w-5" />
                حفظ التقدم والرجوع للمراحل
              </button>
              <button
                type="button"
                onClick={() => {
                  persistCurrentSession();
                  onExitToLobby();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 py-2.5 font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              >
                <LogOut className="h-5 w-5" />
                خروج للشاشة الرئيسية
              </button>
              <button
                type="button"
                onClick={() => onRestartLevel()}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 font-bold text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" />
                إعادة المرحلة من البداية
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

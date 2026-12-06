import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CUSTOMER_PROFILES, RESTAURANTS, TOPPING_LABELS } from '../data/restaurants';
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
} from '../types/game';
import { soundFX } from '../utils/sound';
import { CustomerSprite } from './CustomerSprite';
import { FoodVisual, PlatedDishVisual } from './FoodVisuals';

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
    case 'croissant':
      return 'croissant_dish';
    case 'cupcake':
      return 'cupcake_dish';
    case 'shawarma':
      return 'shawarma_dish';
    case 'kebab':
      return 'kebab_dish';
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
}) => {
  const restaurant = RESTAURANTS[restaurantId];
  const upgrades = saveData.restaurants[restaurantId]?.upgrades ?? {};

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
        sideCookTime: Math.max(1.8, 4.4 - fryerLv * 0.75),
        drinkSlots: 1 + Math.min(2, sodaLv),
        drinkCookTime: Math.max(1.4, 3.3 - sodaLv * 0.55),
        extraDrinkSlots: 0,
        extraDrinkCookTime: 0,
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
      extraDrinkSlots: 0,
      extraDrinkCookTime: 0,
    };
  }, [restaurantId, upgrades]);

  const unlocked = useMemo(() => new Set(level.unlockedItems), [level.unlockedItems]);

  const createCustomerOrder = useCallback((): DishOrderSpec[] => {
    const orders: DishOrderSpec[] = [];
    const count = Math.min(
      level.maxOrderItems,
      1 + (Math.random() < 0.72 ? 1 : 0) + (level.levelNumber >= 3 && Math.random() < 0.42 ? 1 : 0)
    );

    const makeBurger = (): DishOrderSpec => {
      const tops: ToppingId[] = [];
      if (unlocked.has('cheese') && Math.random() < 0.65) tops.push('cheese');
      if (unlocked.has('lettuce') && Math.random() < 0.55) tops.push('lettuce');
      if (unlocked.has('tomato') && Math.random() < 0.45) tops.push('tomato');
      return {
        id: uid(),
        itemType: 'burger_dish',
        toppings: tops,
        label: 'برغر',
        price: 26 + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    const makeBakeryDish = (): DishOrderSpec => {
      const isCupcake = unlocked.has('cupcake') && Math.random() < 0.48;
      const tops: ToppingId[] = [];
      if (unlocked.has('cream') && Math.random() < 0.6) tops.push('cream');
      if (unlocked.has('strawberry') && Math.random() < 0.5) tops.push('strawberry');
      if (unlocked.has('chocolate') && Math.random() < 0.45) tops.push('chocolate');
      return {
        id: uid(),
        itemType: isCupcake ? 'cupcake_dish' : 'croissant_dish',
        toppings: tops,
        label: isCupcake ? 'كب كيك' : 'كرواسون',
        price: (isCupcake ? 28 : 25) + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    const makeGrillDish = (): DishOrderSpec => {
      const isKebab = unlocked.has('kebab') && Math.random() < 0.48;
      const tops: ToppingId[] = [];
      if (unlocked.has('garlic') && Math.random() < 0.65) tops.push('garlic');
      if (unlocked.has('pickles') && Math.random() < 0.5) tops.push('pickles');
      if (unlocked.has('grilled_tomato') && Math.random() < 0.45) tops.push('grilled_tomato');
      return {
        id: uid(),
        itemType: isKebab ? 'kebab_dish' : 'shawarma_dish',
        toppings: tops,
        label: isKebab ? 'كباب مشوي' : 'شاورما',
        price: (isKebab ? 34 : 30) + tops.length * 6 + specs.priceBonus,
        delivered: false,
      };
    };

    for (let i = 0; i < count; i++) {
      if (restaurantId === 'burger') {
        const pool: (() => DishOrderSpec)[] = [makeBurger, makeBurger];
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
        orders.push(pool[Math.floor(Math.random() * pool.length)]());
      } else {
        const pool: (() => DishOrderSpec)[] = [makeGrillDish, makeGrillDish];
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

  // Initial state (restored from initialSession if resuming)
  const [paused, setPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(initialSession?.timeLeft ?? level.durationSec);
  const [coinsEarned, setCoinsEarned] = useState(initialSession?.coinsEarned ?? 0);
  const [tipsEarned, setTipsEarned] = useState(initialSession?.tipsEarned ?? 0);
  const [customersServed, setCustomersServed] = useState(initialSession?.customersServed ?? 0);
  const [customersSpawned, setCustomersSpawned] = useState(
    initialSession ? initialSession.customersSpawned : 1
  );
  const [burntCount, setBurntCount] = useState(initialSession?.burntCount ?? 0);
  const [combo, setCombo] = useState(initialSession?.combo ?? 0);
  const [maxCombo, setMaxCombo] = useState(initialSession?.maxCombo ?? 0);
  const lastServeTimeRef = useRef<number>(0);

  const [customers, setCustomers] = useState<Customer[]>(() =>
    initialSession ? initialSession.customers : [makeCustomer(0)]
  );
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

  const [drinkSlots, setDrinkSlots] = useState<ApplianceSlot[]>(() =>
    initialSession
      ? initialSession.drinkSlots
      : Array.from({ length: specs.drinkSlots }, (_, idx) => ({
          id: `drink-${idx}`,
          status: 'cooking',
          foodKey: restaurantId === 'burger' ? 'cola' : restaurantId === 'bakery' ? 'coffee' : 'mint_tea',
          progress: 0.35,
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
          foodKey: 'orange_juice',
          progress: 0.25,
          burnProgress: 0,
          cookTime: specs.extraDrinkCookTime,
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

  // Synchronous refs so tick & save never read stale closures or batched state
  const customersRef = useRef<Customer[]>(customers);
  customersRef.current = customers;

  const customersSpawnedRef = useRef<number>(customersSpawned);
  customersSpawnedRef.current = customersSpawned;

  const spawnTimerRef = useRef<number>(initialSession ? 2.2 : 1.8);
  const finishedRef = useRef(false);
  const warnBeepRef = useRef<Record<string, boolean>>({});

  // Snapshot ref for reliable auto-saving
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
    plates,
    savedAt: Date.now(),
  };

  const persistCurrentSession = useCallback(() => {
    if (finishedRef.current || !sessionSnapshotRef.current) return;
    if (sessionSnapshotRef.current.timeLeft <= 0) return;
    onSaveSession({ ...sessionSnapshotRef.current, savedAt: Date.now() });
  }, [onSaveSession]);

  // Save periodically (every 1s) & on tab hide / page unload
  useEffect(() => {
    const saveTimer = setInterval(() => {
      if (!paused && !finishedRef.current) {
        persistCurrentSession();
      }
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrentSession();
      }
    };
    const handleBeforeUnload = () => {
      persistCurrentSession();
    };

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

  // Main 100ms game tick
  useEffect(() => {
    if (paused || finishedRef.current) return;

    const interval = setInterval(() => {
      const dt = 0.1;

      setTimeLeft((prev) => Math.max(0, prev - dt));

      // Update main cookers
      setMainSlots((prev) =>
        prev.map((slot) => {
          if (slot.status === 'cooking') {
            const nextP = slot.progress + dt / slot.cookTime;
            if (nextP >= 1) {
              soundFX.playFoodReady();
              warnBeepRef.current[slot.id] = false;
              return { ...slot, status: 'ready', progress: 1, burnProgress: 0 };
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
              return { ...slot, status: 'burnt', burnProgress: 1 };
            }
            return { ...slot, burnProgress: nextB };
          }
          return slot;
        })
      );

      // Update side cookers
      setSideSlots((prev) =>
        prev.map((slot) => {
          if (slot.status === 'cooking') {
            const nextP = slot.progress + dt / slot.cookTime;
            if (nextP >= 1) {
              soundFX.playFoodReady();
              return { ...slot, status: 'ready', progress: 1 };
            }
            return { ...slot, progress: nextP };
          }
          return slot;
        })
      );

      // Auto-refill drinks
      setDrinkSlots((prev) =>
        prev.map((slot) => {
          if (slot.status === 'empty') {
            return {
              ...slot,
              status: 'cooking',
              foodKey:
                restaurantId === 'burger'
                  ? 'cola'
                  : restaurantId === 'bakery'
                    ? 'coffee'
                    : 'mint_tea',
              progress: 0,
            };
          }
          if (slot.status === 'cooking') {
            const nextP = slot.progress + dt / slot.cookTime;
            if (nextP >= 1) {
              return { ...slot, status: 'ready', progress: 1 };
            }
            return { ...slot, progress: nextP };
          }
          return slot;
        })
      );

      if (specs.extraDrinkSlots > 0 && unlocked.has('orange_juice')) {
        setExtraDrinkSlots((prev) =>
          prev.map((slot) => {
            if (slot.status === 'empty') {
              return { ...slot, status: 'cooking', foodKey: 'orange_juice', progress: 0 };
            }
            if (slot.status === 'cooking') {
              const nextP = slot.progress + dt / slot.cookTime;
              if (nextP >= 1) {
                return { ...slot, status: 'ready', progress: 1 };
              }
              return { ...slot, progress: nextP };
            }
            return slot;
          })
        );
      }

      // Customer patience + synchronous spawn
      const nextCustomers: Customer[] = [];
      for (const c of customersRef.current) {
        const nextPatience = c.patience - dt;
        if (nextPatience <= 0) {
          setCombo(0);
          pushFloat('غادر زبون!', 'burn', 20 + c.slotIndex * 20, 22);
          continue;
        }
        const ratio = nextPatience / c.maxPatience;
        const mood: Customer['mood'] =
          ratio > 0.55 ? 'happy' : ratio > 0.25 ? 'waiting' : 'impatient';
        nextCustomers.push({ ...c, patience: nextPatience, mood });
      }

      // Keep counter lively: if counter is empty and more customers remain, bring next one quickly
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
      setCustomers(nextCustomers);
    }, 100);

    return () => clearInterval(interval);
  }, [paused, level, specs, unlocked, restaurantId, makeCustomer, pushFloat]);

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

      if (won) {
        soundFX.playLevelWin();
      } else {
        soundFX.playLevelLose();
      }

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

  const tryDeliverOrderItem = (
    itemType: OrderItemType,
    toppings: ToppingId[],
    preferredCustomerId?: string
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

      const nextCombo = isCombo ? combo + 1 : 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));

      const comboBonus = nextCombo >= 3 ? Math.min(20, nextCombo * 4) : 0;
      const patienceRatio = customer.patience / customer.maxPatience;
      const tip = Math.round(
        (patienceRatio > 0.6 ? 7 : patienceRatio > 0.35 ? 3 : 0) * specs.tipMultiplier + comboBonus
      );

      setCoinsEarned((c) => c + matchedOrder.price);
      if (tip > 0) setTipsEarned((t) => t + tip);

      if (nextCombo >= 3) {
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
  };

  // --- STATION ACTIONS ---

  const handleStartMainCook = (foodKey: string) => {
    const emptyIdx = mainSlots.findIndex((s) => s.status === 'empty');
    if (emptyIdx === -1) return;
    soundFX.playCookStart();
    setMainSlots((prev) =>
      prev.map((s, idx) =>
        idx === emptyIdx
          ? { ...s, status: 'cooking', foodKey, progress: 0, burnProgress: 0 }
          : s
      )
    );
  };

  const handleStartSideCook = (foodKey: string) => {
    const emptyIdx = sideSlots.findIndex((s) => s.status === 'empty');
    if (emptyIdx === -1) return;
    soundFX.playCookStart();
    setSideSlots((prev) =>
      prev.map((s, idx) =>
        idx === emptyIdx
          ? { ...s, status: 'cooking', foodKey, progress: 0, burnProgress: 0 }
          : s
      )
    );
  };

  const handleAddBase = (baseType: 'empty_bun' | 'pita') => {
    const emptyIdx = plates.findIndex((p) => p.baseType === null);
    if (emptyIdx === -1) return;
    soundFX.playPlateAdd();
    setPlates((prev) =>
      prev.map((p, idx) =>
        idx === emptyIdx ? { ...p, baseType, hasMainCooked: false, toppings: [] } : p
      )
    );
  };

  const handleMainSlotClick = (slotId: string) => {
    const slot = mainSlots.find((s) => s.id === slotId);
    if (!slot) return;

    if (slot.status === 'burnt') {
      soundFX.playTrash();
      setMainSlots((prev) =>
        prev.map((s) =>
          s.id === slotId ? { ...s, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 } : s
        )
      );
      return;
    }

    if (slot.status !== 'ready') return;

    if (restaurantId === 'burger') {
      const bunPlateIdx = plates.findIndex((p) => p.baseType === 'empty_bun');
      if (bunPlateIdx === -1) return;
      soundFX.playPlateAdd();
      setPlates((prev) =>
        prev.map((p, idx) =>
          idx === bunPlateIdx ? { ...p, baseType: 'burger', hasMainCooked: true } : p
        )
      );
    } else if (restaurantId === 'bakery') {
      const emptyPlateIdx = plates.findIndex((p) => p.baseType === null);
      if (emptyPlateIdx === -1) return;
      soundFX.playPlateAdd();
      const baseType = slot.foodKey === 'cupcake' ? 'cupcake' : 'croissant';
      setPlates((prev) =>
        prev.map((p, idx) =>
          idx === emptyPlateIdx ? { ...p, baseType, hasMainCooked: true, toppings: [] } : p
        )
      );
    } else {
      const emptyPlateIdx = plates.findIndex((p) => p.baseType === null);
      if (emptyPlateIdx === -1) return;
      soundFX.playPlateAdd();
      setPlates((prev) =>
        prev.map((p, idx) =>
          idx === emptyPlateIdx ? { ...p, baseType: 'kebab', hasMainCooked: true, toppings: [] } : p
        )
      );
    }

    setMainSlots((prev) =>
      prev.map((s) =>
        s.id === slotId ? { ...s, status: 'empty', foodKey: null, progress: 0, burnProgress: 0 } : s
      )
    );
  };

  const handleSideSlotClick = (slotId: string) => {
    const slot = sideSlots.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'ready') return;

    if (restaurantId === 'burger') {
      const delivered = tryDeliverOrderItem('fries', []);
      if (delivered) {
        setSideSlots((prev) =>
          prev.map((s) =>
            s.id === slotId ? { ...s, status: 'empty', foodKey: null, progress: 0 } : s
          )
        );
      }
    } else if (restaurantId === 'grill') {
      const pitaIdx = plates.findIndex((p) => p.baseType === 'pita');
      if (pitaIdx === -1) return;
      soundFX.playPlateAdd();
      setPlates((prev) =>
        prev.map((p, idx) =>
          idx === pitaIdx ? { ...p, baseType: 'shawarma', hasMainCooked: true } : p
        )
      );
      setSideSlots((prev) =>
        prev.map((s) =>
          s.id === slotId ? { ...s, status: 'empty', foodKey: null, progress: 0 } : s
        )
      );
    }
  };

  const handleDrinkSlotClick = (slotId: string, isExtra = false) => {
    const list = isExtra ? extraDrinkSlots : drinkSlots;
    const setter = isExtra ? setExtraDrinkSlots : setDrinkSlots;
    const slot = list.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'ready' || !slot.foodKey) return;

    const itemType = slot.foodKey as OrderItemType;
    const delivered = tryDeliverOrderItem(itemType, []);
    if (delivered) {
      setter((prev) =>
        prev.map((s) => (s.id === slotId ? { ...s, status: 'empty', progress: 0 } : s))
      );
    }
  };

  const handleAddTopping = (topping: ToppingId) => {
    const eligibleIndices = plates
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
    setPlates((prev) =>
      prev.map((p, idx) =>
        idx === chosenIdx ? { ...p, toppings: [...p.toppings, topping] } : p
      )
    );
  };

  const handlePlateClick = (plateId: string) => {
    const plate = plates.find((p) => p.id === plateId);
    if (!plate || !plate.hasMainCooked) return;
    const oType = plateToOrderType(plate);
    if (!oType) return;

    const delivered = tryDeliverOrderItem(oType, plate.toppings);
    if (delivered) {
      setPlates((prev) =>
        prev.map((p) =>
          p.id === plateId ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
        )
      );
    }
  };

  const handleClearPlate = (e: React.MouseEvent, plateId: string) => {
    e.stopPropagation();
    soundFX.playTrash();
    setPlates((prev) =>
      prev.map((p) =>
        p.id === plateId ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
      )
    );
  };

  const handleCustomerClick = (customerId: string) => {
    for (const plate of plates) {
      const oType = plateToOrderType(plate);
      if (!oType) continue;
      if (tryDeliverOrderItem(oType, plate.toppings, customerId)) {
        setPlates((prev) =>
          prev.map((p) =>
            p.id === plate.id ? { ...p, baseType: null, hasMainCooked: false, toppings: [] } : p
          )
        );
        return;
      }
    }
    if (restaurantId === 'burger') {
      const readyFry = sideSlots.find((s) => s.status === 'ready');
      if (readyFry && tryDeliverOrderItem('fries', [], customerId)) {
        setSideSlots((prev) =>
          prev.map((s) =>
            s.id === readyFry.id ? { ...s, status: 'empty', foodKey: null, progress: 0 } : s
          )
        );
        return;
      }
    }
    const readyDrink = drinkSlots.find((s) => s.status === 'ready' && s.foodKey);
    if (readyDrink && tryDeliverOrderItem(readyDrink.foodKey as OrderItemType, [], customerId)) {
      setDrinkSlots((prev) =>
        prev.map((s) => (s.id === readyDrink.id ? { ...s, status: 'empty', progress: 0 } : s))
      );
      return;
    }
    const readyExtraDrink = extraDrinkSlots.find((s) => s.status === 'ready' && s.foodKey);
    if (readyExtraDrink && tryDeliverOrderItem('orange_juice', [], customerId)) {
      setExtraDrinkSlots((prev) =>
        prev.map((s) => (s.id === readyExtraDrink.id ? { ...s, status: 'empty', progress: 0 } : s))
      );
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
      if (o.itemType === 'fries' && sideSlots.some((s) => s.status === 'ready')) return true;
      if (drinkSlots.some((s) => s.status === 'ready' && s.foodKey === o.itemType)) return true;
      if (o.itemType === 'orange_juice' && extraDrinkSlots.some((s) => s.status === 'ready')) {
        return true;
      }
      return false;
    });
  };

  const totalCurrent = coinsEarned + tipsEarned;
  const progressPct = Math.min(100, (totalCurrent / level.threeStarCoins) * 100);
  const targetMarkerPct = Math.min(96, (level.targetCoins / level.threeStarCoins) * 100);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#1A120E] select-none">
      {/* Top HUD */}
      <header className="z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#231712]/95 px-3 py-2 sm:px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              persistCurrentSession();
              setPaused(true);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label="إيقاف مؤقت"
          >
            <Pause className="h-5 w-5" />
          </button>
          <div>
            <div className="font-display text-sm font-bold text-white sm:text-base">
              {restaurant.name} · المرحلة {level.levelNumber}
            </div>
            <div className="text-xs text-amber-200/80 tabular-nums">
              الزبائن: {customersServed} / {level.customerCount}
            </div>
          </div>
        </div>

        <div className="hidden flex-1 max-w-md flex-col gap-1 sm:flex">
          <div className="flex items-center justify-between text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              {totalCurrent} / {level.targetCoins} هدف النجاح
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                كومبو ×{combo}
              </span>
            )}
          </div>
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-black/50 ring-1 ring-white/15">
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

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl bg-black/35 px-3 py-1.5 font-display text-base font-bold tabular-nums text-white sm:hidden">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>
              {totalCurrent}/{level.targetCoins}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-base font-bold tabular-nums ${
              timeLeft <= 12 ? 'bg-rose-600 text-white animate-sizzle' : 'bg-black/35 text-amber-100'
            }`}
          >
            <Timer className="h-4 w-4" />
            <span>{Math.ceil(timeLeft)}ث</span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label={saveData.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {saveData.soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Upper Area: Restaurant Backdrop + Customer Counter */}
      <div className="relative flex-1 min-h-[210px] overflow-hidden">
        <img
          src={restaurant.backdropUrl}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A120E] via-[#1A120E]/20 to-black/35" />

        <div className="pointer-events-none absolute inset-0 z-30">
          {floatingScores.map((f) => (
            <div
              key={f.id}
              className={`animate-float-up absolute font-display text-lg font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
                f.tone === 'combo'
                  ? 'text-emerald-300'
                  : f.tone === 'burn'
                    ? 'text-rose-400'
                    : 'text-amber-300'
              }`}
              style={{ left: `${f.xPercent}%`, top: `${f.yPercent}%` }}
            >
              <div>{f.text}</div>
              {f.subtext && <div className="text-xs text-white">{f.subtext}</div>}
            </div>
          ))}
        </div>

        <div className="relative z-20 mx-auto grid h-full max-w-6xl grid-cols-4 items-end gap-1.5 px-1.5 pb-1 sm:gap-4 sm:px-6">
          {[0, 1, 2, 3].map((slotIndex) => {
            const customer = customers.find((c) => c.slotIndex === slotIndex);
            return (
              <div key={slotIndex} className="flex h-full items-end justify-center">
                {customer && (
                  <CustomerSprite
                    customer={customer}
                    onServeClick={handleCustomerClick}
                    canReceiveAnything={customerCanReceive(customer)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-3 w-full bg-gradient-to-b from-[#D99B52] to-[#8C5828] shadow-md" />

      {/* Lower Interactive Kitchen Workspace */}
      <div className="z-20 bg-[#2A1D17] px-2 py-2.5 sm:px-5 sm:py-3.5">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-2.5 lg:grid-cols-12">
          {/* Cookers */}
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#1F1510] p-2.5 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-200/90">
                {restaurantId === 'burger'
                  ? 'الشواية والقلاية'
                  : restaurantId === 'bakery'
                    ? 'فرن المخبوزات'
                    : 'منقل الفحم والشاورما'}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {restaurantId === 'burger' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartMainCook('patty')}
                      className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/60 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer"
                    >
                      <FoodVisual type="raw_patty" size={28} />
                      <span>اشوِ لحم</span>
                    </button>
                    {unlocked.has('fries') && (
                      <button
                        type="button"
                        onClick={() => handleStartSideCook('fries')}
                        className="flex items-center gap-1.5 rounded-xl border border-yellow-500/40 bg-yellow-950/50 px-2.5 py-1.5 text-xs font-bold text-yellow-100 hover:bg-yellow-900/60 active:scale-95 cursor-pointer"
                      >
                        <FoodVisual type="fries" size={28} />
                        <span>اقلِ بطاطس</span>
                      </button>
                    )}
                  </>
                )}

                {restaurantId === 'bakery' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartMainCook('croissant')}
                      className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/60 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer"
                    >
                      <FoodVisual type="raw_croissant" size={28} />
                      <span>اخبز كرواسون</span>
                    </button>
                    {unlocked.has('cupcake') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('cupcake')}
                        className="flex items-center gap-1.5 rounded-xl border border-pink-400/40 bg-pink-950/50 px-2.5 py-1.5 text-xs font-bold text-pink-100 hover:bg-pink-900/60 active:scale-95 cursor-pointer"
                      >
                        <FoodVisual type="raw_cupcake" size={28} />
                        <span>اخبز كب كيك</span>
                      </button>
                    )}
                  </>
                )}

                {restaurantId === 'grill' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartSideCook('shawarma_meat')}
                      className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/60 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-900/70 active:scale-95 cursor-pointer"
                    >
                      <FoodVisual type="shawarma_meat" size={28} />
                      <span>قطّع شاورما</span>
                    </button>
                    {unlocked.has('kebab') && (
                      <button
                        type="button"
                        onClick={() => handleStartMainCook('kebab')}
                        className="flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-950/50 px-2.5 py-1.5 text-xs font-bold text-red-100 hover:bg-red-900/60 active:scale-95 cursor-pointer"
                      >
                        <FoodVisual type="raw_kebab" size={28} />
                        <span>اشوِ كباب</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                    className={`relative flex h-16 w-16 flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${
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
                    {visualKey && <FoodVisual type={visualKey} size={44} />}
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
                      <span className="absolute -top-2 right-1 flex items-center gap-0.5 rounded bg-rose-600 px-1 text-[9px] font-bold text-white">
                        <Trash2 className="h-2.5 w-2.5" /> ارمِ
                      </span>
                    )}
                    {isBurningSoon && (
                      <Flame className="absolute -top-2 left-1 h-4 w-4 text-rose-500 animate-bounce" />
                    )}
                  </button>
                );
              })}

              {((restaurantId === 'burger' && unlocked.has('fries')) || restaurantId === 'grill') &&
                sideSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleSideSlotClick(slot.id)}
                    className={`relative flex h-16 w-16 flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${
                      slot.status === 'empty'
                        ? 'border-stone-700 bg-stone-900/60'
                        : slot.status === 'ready'
                          ? 'border-emerald-400 bg-emerald-950/40 hover:scale-105'
                          : 'border-amber-500/60 bg-amber-950/30'
                    }`}
                  >
                    {slot.status !== 'empty' && (
                      <FoodVisual
                        type={restaurantId === 'burger' ? 'fries' : 'shawarma_meat'}
                        size={42}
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
                      <span className="absolute -top-2 rounded bg-emerald-500 px-1.5 text-[9px] font-bold text-[#0F172A]">
                        جاهز
                      </span>
                    )}
                  </button>
                ))}
            </div>
          </div>

          {/* Plates + Toppings */}
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#1F1510] p-2.5 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-200/90">أطباق التجهيز والإضافات</span>

              <div className="flex flex-wrap items-center gap-1.5">
                {restaurantId === 'burger' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddBase('empty_bun')}
                      className="flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 hover:bg-amber-500/30 active:scale-95 cursor-pointer"
                    >
                      <FoodVisual type="bun" size={24} />
                      <span>خبز</span>
                    </button>
                    {(['cheese', 'lettuce', 'tomato'] as ToppingId[])
                      .filter((t) => unlocked.has(t))
                      .map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleAddTopping(t)}
                          className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer"
                        >
                          <FoodVisual type={t} size={22} />
                          <span>{TOPPING_LABELS[t]}</span>
                        </button>
                      ))}
                  </>
                )}

                {restaurantId === 'bakery' &&
                  (['cream', 'strawberry', 'chocolate'] as ToppingId[])
                    .filter((t) => unlocked.has(t))
                    .map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleAddTopping(t)}
                        className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer"
                      >
                        <FoodVisual type={t} size={22} />
                        <span>{TOPPING_LABELS[t]}</span>
                      </button>
                    ))}

                {restaurantId === 'grill' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddBase('pita')}
                      className="flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 hover:bg-amber-500/30 active:scale-95 cursor-pointer"
                    >
                      <FoodVisual type="pita" size={24} />
                      <span>خبز عربي</span>
                    </button>
                    {(['garlic', 'pickles', 'grilled_tomato'] as ToppingId[])
                      .filter((t) => unlocked.has(t))
                      .map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleAddTopping(t)}
                          className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20 active:scale-95 cursor-pointer"
                        >
                          <FoodVisual type={t} size={22} />
                          <span>{TOPPING_LABELS[t]}</span>
                        </button>
                      ))}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {plates.map((plate) => (
                <div
                  key={plate.id}
                  onClick={() => handlePlateClick(plate.id)}
                  className={`relative flex h-16 min-w-[74px] flex-1 items-center justify-center rounded-xl border-2 transition ${
                    plate.hasMainCooked
                      ? 'border-amber-400 bg-amber-950/35 hover:scale-105 cursor-pointer'
                      : plate.baseType
                        ? 'border-amber-600/50 bg-stone-900/90'
                        : 'border-stone-700 bg-stone-900/50'
                  }`}
                >
                  <PlatedDishVisual plate={plate} size={50} />
                  {plate.baseType && (
                    <button
                      type="button"
                      onClick={(e) => handleClearPlate(e, plate.id)}
                      className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-500 cursor-pointer"
                      aria-label="إفراغ الطبق"
                      title="رمي في السلة"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {plate.hasMainCooked && (
                    <span className="absolute -bottom-1.5 rounded bg-amber-400 px-1.5 text-[9px] font-bold text-[#1A120E]">
                      قدّم
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Drinks */}
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#1F1510] p-2.5 lg:col-span-2">
            <span className="text-xs font-bold text-amber-200/90">
              {restaurantId === 'burger'
                ? 'المشروبات الباردة'
                : restaurantId === 'bakery'
                  ? 'القهوة والعصائر'
                  : 'الشاي بالنعناع'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {drinkSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handleDrinkSlotClick(slot.id, false)}
                  className={`relative flex h-16 w-14 flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${
                    slot.status === 'ready'
                      ? 'border-sky-400 bg-sky-950/40 hover:scale-105'
                      : 'border-stone-700 bg-stone-900/70'
                  }`}
                >
                  <FoodVisual
                    type={
                      restaurantId === 'burger'
                        ? 'cola'
                        : restaurantId === 'bakery'
                          ? 'coffee'
                          : 'mint_tea'
                    }
                    size={40}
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

              {restaurantId === 'bakery' &&
                unlocked.has('orange_juice') &&
                extraDrinkSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleDrinkSlotClick(slot.id, true)}
                    className={`relative flex h-16 w-14 flex-col items-center justify-center rounded-xl border-2 transition cursor-pointer ${
                      slot.status === 'ready'
                        ? 'border-orange-400 bg-orange-950/40 hover:scale-105'
                        : 'border-stone-700 bg-stone-900/70'
                    }`}
                  >
                    <FoodVisual
                      type="orange_juice"
                      size={40}
                      className={slot.status === 'ready' ? 'opacity-100' : 'opacity-40'}
                    />
                    {slot.status === 'cooking' && (
                      <div className="absolute bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                        <div
                          className="h-full bg-orange-400 transition-all duration-100"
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

      {/* Pause Modal with Save & Exit / Resume / Restart */}
      {paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#251A14] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">استراحة سريعة</h2>
            <p className="mt-1 text-sm text-stone-300">
              {restaurant.name} — المرحلة {level.levelNumber}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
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
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 py-3 font-bold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Save className="h-5 w-5" />
                حفظ التقدم والخروج
              </button>
              <button
                type="button"
                onClick={() => {
                  onRestartLevel();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 font-bold text-white hover:bg-white/10 cursor-pointer"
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

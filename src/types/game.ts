export type RestaurantId = 'burger' | 'bakery' | 'grill';

export type GameScreen = 'LOBBY' | 'MAP' | 'UPGRADES' | 'PLAYING' | 'RESULT';

export type OrderItemType =
  | 'burger_dish'
  | 'hotdog_dish'
  | 'fries'
  | 'nuggets'
  | 'cola'
  | 'milkshake'
  | 'croissant_dish'
  | 'cupcake_dish'
  | 'waffle_dish'
  | 'coffee'
  | 'orange_juice'
  | 'hot_chocolate'
  | 'shawarma_dish'
  | 'kebab_dish'
  | 'tawook_dish'
  | 'hummus'
  | 'mint_tea'
  | 'ayran'
  | 'pomegranate';

export type ToppingId =
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'mustard'
  | 'cream'
  | 'strawberry'
  | 'chocolate'
  | 'pistachio'
  | 'garlic'
  | 'pickles'
  | 'grilled_tomato'
  | 'tahini';

export type WorkerId = 'chef_helper' | 'fast_waiter' | 'prep_assistant';

export interface WorkerConfig {
  id: WorkerId;
  name: string;
  role: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  effectLabel: string;
}

export interface DishOrderSpec {
  id: string;
  itemType: OrderItemType;
  toppings: ToppingId[];
  label: string;
  price: number;
  delivered: boolean;
}

export interface Customer {
  id: string;
  slotIndex: number;
  avatarId: number;
  name: string;
  orders: DishOrderSpec[];
  maxPatience: number;
  patience: number;
  mood: 'happy' | 'waiting' | 'impatient';
  arrivedAt: number;
}

export type ApplianceSlotStatus = 'empty' | 'cooking' | 'ready' | 'burnt';

export interface ApplianceSlot {
  id: string;
  status: ApplianceSlotStatus;
  foodKey: string | null;
  progress: number;
  burnProgress: number;
  cookTime: number;
  burnTime: number;
}

export interface PlatedDish {
  id: string;
  baseType:
    | 'empty_bun'
    | 'hotdog_bun'
    | 'burger'
    | 'hotdog'
    | 'croissant'
    | 'cupcake'
    | 'waffle'
    | 'pita'
    | 'shawarma'
    | 'kebab'
    | 'tawook'
    | null;
  hasMainCooked: boolean;
  toppings: ToppingId[];
  isBurnt?: boolean;
}

export interface UpgradeConfig {
  id: string;
  category: 'kitchen' | 'interior';
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  effectLabel: string;
}

export interface LevelConfig {
  levelNumber: number;
  targetCoins: number;
  threeStarCoins: number;
  twoStarCoins: number;
  customerCount: number;
  durationSec: number;
  spawnIntervalSec: number;
  patienceSec: number;
  unlockedItems: string[];
  maxOrderItems: number;
}

export interface RestaurantConfig {
  id: RestaurantId;
  name: string;
  subtitle: string;
  description: string;
  backdropUrl: string;
  accentColor: string;
  unlockStars: number;
  unlockCoins: number;
  levels: LevelConfig[];
  upgrades: UpgradeConfig[];
}

export interface RestaurantProgress {
  unlocked: boolean;
  levelStars: Record<number, number>;
  levelHighScores: Record<number, number>;
  upgrades: Record<string, number>;
  workers?: Record<WorkerId, number>;
}

export interface PlayerSaveData {
  coins: number;
  gems: number;
  soundEnabled: boolean;
  restaurants: Record<RestaurantId, RestaurantProgress>;
  totalCustomersServed: number;
  bestCombo: number;
  lastRestaurantId?: RestaurantId;
  lastLevelNumber?: number;
}

export interface ActiveLevelSession {
  restaurantId: RestaurantId;
  levelNumber: number;
  timeLeft: number;
  coinsEarned: number;
  tipsEarned: number;
  customersServed: number;
  customersSpawned: number;
  burntCount: number;
  combo: number;
  maxCombo: number;
  customers: Customer[];
  mainSlots: ApplianceSlot[];
  sideSlots: ApplianceSlot[];
  drinkSlots: ApplianceSlot[];
  extraDrinkSlots: ApplianceSlot[];
  thirdDrinkSlots?: ApplianceSlot[];
  plates: PlatedDish[];
  savedAt: number;
}

export interface FloatingScore {
  id: string;
  text: string;
  subtext?: string;
  xPercent: number;
  yPercent: number;
  tone: 'coin' | 'tip' | 'combo' | 'burn' | 'worker';
}

export interface LevelResult {
  restaurantId: RestaurantId;
  levelNumber: number;
  won: boolean;
  coinsEarned: number;
  tipsEarned: number;
  stars: number;
  customersServed: number;
  totalCustomers: number;
  maxCombo: number;
  burntCount: number;
  gemsAwarded: number;
}

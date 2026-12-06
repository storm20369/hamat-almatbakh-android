export type RestaurantId = 'burger' | 'bakery' | 'grill';

export type GameScreen = 'LOBBY' | 'MAP' | 'UPGRADES' | 'PLAYING' | 'RESULT';

export type ItemCategory = 'cookable_main' | 'side_cooker' | 'drink' | 'bun_base' | 'topping';

export type OrderItemType =
  | 'burger_dish'
  | 'fries'
  | 'cola'
  | 'croissant_dish'
  | 'cupcake_dish'
  | 'coffee'
  | 'orange_juice'
  | 'shawarma_dish'
  | 'kebab_dish'
  | 'mint_tea';

export type ToppingId =
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'cream'
  | 'strawberry'
  | 'chocolate'
  | 'garlic'
  | 'pickles'
  | 'grilled_tomato';

export interface DishOrderSpec {
  id: string;
  itemType: OrderItemType;
  /** Optional toppings required on plated dishes */
  toppings: ToppingId[];
  /** Display name in Arabic */
  label: string;
  /** Coin value */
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
  /** Food key inside this slot (e.g., 'patty', 'fries', 'cola', 'croissant', 'cupcake', 'kebab', 'shawarma') */
  foodKey: string | null;
  progress: number; // 0 to 1 for cooking
  burnProgress: number; // 0 to 1 after ready (if burnable)
  cookTime: number;
  burnTime: number; // 0 means cannot burn
}

export interface PlatedDish {
  id: string;
  /** Base dish type once bun/pastry/bread + cooked protein is placed */
  baseType: 'empty_bun' | 'burger' | 'croissant' | 'cupcake' | 'pita' | 'shawarma' | 'kebab' | null;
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
  gemCostAtMax?: number;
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
  levelStars: Record<number, number>; // levelNumber -> 0..3
  levelHighScores: Record<number, number>;
  upgrades: Record<string, number>; // upgradeId -> 0..maxLevel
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
  plates: PlatedDish[];
  savedAt: number;
}

export interface FloatingScore {
  id: string;
  text: string;
  subtext?: string;
  xPercent: number;
  yPercent: number;
  tone: 'coin' | 'tip' | 'combo' | 'burn';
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

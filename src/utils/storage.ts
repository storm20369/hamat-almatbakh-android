import { ActiveLevelSession, PlayerSaveData, RestaurantId } from '../types/game';

const STORAGE_KEY = 'kitchen_fever_ar_save_v1';
const ACTIVE_SESSION_KEY = 'kitchen_fever_ar_active_session_v1';

export const DEFAULT_SAVE_DATA: PlayerSaveData = {
  coins: 180,
  gems: 15,
  soundEnabled: true,
  totalCustomersServed: 0,
  bestCombo: 0,
  lastRestaurantId: 'burger',
  lastLevelNumber: 1,
  restaurants: {
    burger: {
      unlocked: true,
      levelStars: {},
      levelHighScores: {},
      upgrades: {},
      workers: { chef_helper: 1, fast_waiter: 0, prep_assistant: 0 },
    },
    bakery: {
      unlocked: false,
      levelStars: {},
      levelHighScores: {},
      upgrades: {},
      workers: { chef_helper: 1, fast_waiter: 0, prep_assistant: 0 },
    },
    grill: {
      unlocked: false,
      levelStars: {},
      levelHighScores: {},
      upgrades: {},
      workers: { chef_helper: 1, fast_waiter: 0, prep_assistant: 0 },
    },
  },
};

export function loadSaveData(): PlayerSaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE_DATA);
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    return {
      ...DEFAULT_SAVE_DATA,
      ...parsed,
      restaurants: {
        burger: {
          ...DEFAULT_SAVE_DATA.restaurants.burger,
          ...parsed.restaurants?.burger,
          workers: {
            ...DEFAULT_SAVE_DATA.restaurants.burger.workers!,
            ...parsed.restaurants?.burger?.workers,
          },
        },
        bakery: {
          ...DEFAULT_SAVE_DATA.restaurants.bakery,
          ...parsed.restaurants?.bakery,
          workers: {
            ...DEFAULT_SAVE_DATA.restaurants.bakery.workers!,
            ...parsed.restaurants?.bakery?.workers,
          },
        },
        grill: {
          ...DEFAULT_SAVE_DATA.restaurants.grill,
          ...parsed.restaurants?.grill,
          workers: {
            ...DEFAULT_SAVE_DATA.restaurants.grill.workers!,
            ...parsed.restaurants?.grill?.workers,
          },
        },
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE_DATA);
  }
}

export function writeSaveData(data: PlayerSaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveSession(): ActiveLevelSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveLevelSession;
    if (!parsed || !parsed.restaurantId || !parsed.levelNumber || parsed.timeLeft <= 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeActiveSession(session: ActiveLevelSession): void {
  try {
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearActiveSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function getTotalStars(data: PlayerSaveData): number {
  return (['burger', 'bakery', 'grill'] as RestaurantId[]).reduce((sum, restId) => {
    const starsMap = data.restaurants[restId]?.levelStars ?? {};
    return sum + Object.values(starsMap).reduce((a, b) => a + b, 0);
  }, 0);
}

export function getRestaurantStars(data: PlayerSaveData, restId: RestaurantId): number {
  const starsMap = data.restaurants[restId]?.levelStars ?? {};
  return Object.values(starsMap).reduce((a, b) => a + b, 0);
}

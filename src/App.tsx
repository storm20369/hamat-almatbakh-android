import { useCallback, useEffect, useState } from 'react';
import { RESTAURANTS } from './data/restaurants';
import { KitchenGame } from './components/KitchenGame';
import { LevelMap } from './components/LevelMap';
import { LobbyView } from './components/LobbyView';
import { ResultModal } from './components/ResultModal';
import { UpgradeShop } from './components/UpgradeShop';
import {
  ActiveLevelSession,
  GameScreen,
  LevelResult,
  PlayerSaveData,
  RestaurantId,
} from './types/game';
import { soundFX } from './utils/sound';
import {
  clearActiveSession,
  getTotalStars,
  loadActiveSession,
  loadSaveData,
  writeActiveSession,
  writeSaveData,
} from './utils/storage';

export default function App() {
  const [saveData, setSaveData] = useState<PlayerSaveData>(() => {
    const loaded = loadSaveData();
    soundFX.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [activeSession, setActiveSession] = useState<ActiveLevelSession | null>(() =>
    loadActiveSession()
  );
  const [resumingSession, setResumingSession] = useState<ActiveLevelSession | null>(null);

  const [screen, setScreen] = useState<GameScreen>('LOBBY');
  const [activeRestaurant, setActiveRestaurant] = useState<RestaurantId>(
    saveData.lastRestaurantId ?? 'burger'
  );
  const [activeLevel, setActiveLevel] = useState<number>(saveData.lastLevelNumber ?? 1);
  const [gameKey, setGameKey] = useState<number>(0);
  const [lastResult, setLastResult] = useState<LevelResult | null>(null);

  useEffect(() => {
    writeSaveData(saveData);
  }, [saveData]);

  // Auto-unlock restaurants if player reached required stars
  useEffect(() => {
    const totalStars = getTotalStars(saveData);
    const needsBakery =
      !saveData.restaurants.bakery.unlocked && totalStars >= RESTAURANTS.bakery.unlockStars;
    const needsGrill =
      !saveData.restaurants.grill.unlocked && totalStars >= RESTAURANTS.grill.unlockStars;
    if (needsBakery || needsGrill) {
      setSaveData((prev) => ({
        ...prev,
        restaurants: {
          ...prev.restaurants,
          bakery: {
            ...prev.restaurants.bakery,
            unlocked: prev.restaurants.bakery.unlocked || needsBakery,
          },
          grill: {
            ...prev.restaurants.grill,
            unlocked: prev.restaurants.grill.unlocked || needsGrill,
          },
        },
      }));
    }
  }, [saveData]);

  const handleToggleSound = () => {
    setSaveData((prev) => {
      const next = !prev.soundEnabled;
      soundFX.setEnabled(next);
      if (next) soundFX.playClick();
      return { ...prev, soundEnabled: next };
    });
  };

  const handleUnlockRestaurant = (restId: RestaurantId, cost: number) => {
    setSaveData((prev) => {
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        restaurants: {
          ...prev.restaurants,
          [restId]: {
            ...prev.restaurants[restId],
            unlocked: true,
          },
        },
      };
    });
  };

  const handleBuyUpgrade = (restId: RestaurantId, upgradeId: string, cost: number) => {
    setSaveData((prev) => {
      if (prev.coins < cost) return prev;
      const currLv = prev.restaurants[restId].upgrades[upgradeId] ?? 0;
      return {
        ...prev,
        coins: prev.coins - cost,
        restaurants: {
          ...prev.restaurants,
          [restId]: {
            ...prev.restaurants[restId],
            upgrades: {
              ...prev.restaurants[restId].upgrades,
              [upgradeId]: currLv + 1,
            },
          },
        },
      };
    });
  };

  const handleSaveSession = useCallback((session: ActiveLevelSession) => {
    writeActiveSession(session);
    setActiveSession(session);
  }, []);

  const handleDiscardSession = useCallback(() => {
    clearActiveSession();
    setActiveSession(null);
    setResumingSession(null);
  }, []);

  const handleFinishLevel = useCallback((result: LevelResult) => {
    clearActiveSession();
    setActiveSession(null);
    setResumingSession(null);
    setLastResult(result);

    const earned = result.coinsEarned + result.tipsEarned;

    setSaveData((prev) => {
      const prevRest = prev.restaurants[result.restaurantId];
      const prevStars = prevRest.levelStars[result.levelNumber] ?? 0;
      const prevHigh = prevRest.levelHighScores[result.levelNumber] ?? 0;
      const nextLv =
        result.won && result.levelNumber < RESTAURANTS[result.restaurantId].levels.length
          ? result.levelNumber + 1
          : result.levelNumber;

      return {
        ...prev,
        coins: prev.coins + earned,
        gems: prev.gems + result.gemsAwarded,
        totalCustomersServed: prev.totalCustomersServed + result.customersServed,
        bestCombo: Math.max(prev.bestCombo, result.maxCombo),
        lastRestaurantId: result.restaurantId,
        lastLevelNumber: nextLv,
        restaurants: {
          ...prev.restaurants,
          [result.restaurantId]: {
            ...prevRest,
            levelStars: {
              ...prevRest.levelStars,
              [result.levelNumber]: Math.max(prevStars, result.stars),
            },
            levelHighScores: {
              ...prevRest.levelHighScores,
              [result.levelNumber]: Math.max(prevHigh, earned),
            },
          },
        },
      };
    });

    setScreen('RESULT');
  }, []);

  const startLevel = (restId: RestaurantId, levelNumber: number) => {
    clearActiveSession();
    setActiveSession(null);
    setResumingSession(null);
    setActiveRestaurant(restId);
    setActiveLevel(levelNumber);
    setSaveData((prev) => ({
      ...prev,
      lastRestaurantId: restId,
      lastLevelNumber: levelNumber,
    }));
    setLastResult(null);
    setGameKey((k) => k + 1);
    setScreen('PLAYING');
  };

  const handleResumeSession = () => {
    if (!activeSession) return;
    setActiveRestaurant(activeSession.restaurantId);
    setActiveLevel(activeSession.levelNumber);
    setResumingSession(activeSession);
    setLastResult(null);
    setGameKey((k) => k + 1);
    setScreen('PLAYING');
  };

  const handleContinueCareer = () => {
    const restId = saveData.lastRestaurantId ?? 'burger';
    const progress = saveData.restaurants[restId];
    const nextUnplayed =
      RESTAURANTS[restId].levels.find((l) => (progress?.levelStars[l.levelNumber] ?? 0) === 0)
        ?.levelNumber ?? saveData.lastLevelNumber ?? 1;
    startLevel(restId, nextUnplayed);
  };

  if (screen === 'PLAYING' || screen === 'RESULT') {
    const levelCfg = RESTAURANTS[activeRestaurant].levels[activeLevel - 1];
    return (
      <>
        <KitchenGame
          key={`${activeRestaurant}-${activeLevel}-${gameKey}`}
          restaurantId={activeRestaurant}
          level={levelCfg}
          saveData={saveData}
          initialSession={resumingSession}
          onToggleSound={handleToggleSound}
          onSaveSession={handleSaveSession}
          onFinishLevel={handleFinishLevel}
          onRestartLevel={() => startLevel(activeRestaurant, activeLevel)}
          onExit={() => setScreen('MAP')}
        />
        {screen === 'RESULT' && lastResult && (
          <ResultModal
            result={lastResult}
            hasNextLevel={activeLevel < RESTAURANTS[activeRestaurant].levels.length}
            onReplay={() => startLevel(activeRestaurant, activeLevel)}
            onNextLevel={() => startLevel(activeRestaurant, activeLevel + 1)}
            onOpenUpgrades={() => {
              setLastResult(null);
              setScreen('UPGRADES');
            }}
            onBackToMap={() => {
              setLastResult(null);
              setScreen('MAP');
            }}
          />
        )}
      </>
    );
  }

  if (screen === 'UPGRADES') {
    return (
      <UpgradeShop
        restaurantId={activeRestaurant}
        saveData={saveData}
        onBuyUpgrade={handleBuyUpgrade}
        onBack={() => setScreen('MAP')}
      />
    );
  }

  if (screen === 'MAP') {
    return (
      <LevelMap
        restaurantId={activeRestaurant}
        saveData={saveData}
        activeSession={activeSession}
        onResumeSession={handleResumeSession}
        onSelectLevel={(lv) => startLevel(activeRestaurant, lv)}
        onOpenUpgrades={() => setScreen('UPGRADES')}
        onBack={() => setScreen('LOBBY')}
      />
    );
  }

  return (
    <LobbyView
      saveData={saveData}
      activeSession={activeSession}
      onResumeSession={handleResumeSession}
      onDiscardSession={handleDiscardSession}
      onContinueCareer={handleContinueCareer}
      onOpenRestaurant={(id) => {
        setActiveRestaurant(id);
        setScreen('MAP');
      }}
      onOpenUpgrades={(id) => {
        setActiveRestaurant(id);
        setScreen('UPGRADES');
      }}
      onUnlockRestaurant={handleUnlockRestaurant}
      onToggleSound={handleToggleSound}
    />
  );
}

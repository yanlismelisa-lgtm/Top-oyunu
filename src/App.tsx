import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Play,
  Star,
  Lock,
  Unlock,
  Hammer,
  Palette,
  Volume2,
  VolumeX,
  Music,
  Trash2,
  Shield,
  Zap,
  ArrowDown,
  Flame,
  Magnet,
  Crown,
  BookOpen,
  Disc,
  Map,
  KeyRound,
  PackageOpen,
  Coins,
  Tv,
  ArrowLeft,
  Sparkles,
  ScrollText,
  Users,
  ShieldCheck,
  Globe,
  Film,
} from 'lucide-react';
import { sound } from './game/audio';
import { ACCESSORIES, BALL_SKINS, CHARACTER_TYPES, WheelSlice } from './game/catalog';
import { LANGUAGE_OPTIONS, t, UI_THEMES } from './game/i18n';
import { BUILTIN_LEVELS, WORLD_CHAPTERS } from './game/levels';
import { STORY_IMAGES, STORY_SCENES_I18N, StoryMilestoneId } from './game/storyScenes';
import {
  getSpendableStars,
  loadSaveData,
  persistSaveData,
  recordLevelWin,
} from './game/storage';
import {
  AccessoryDef,
  AccessoryId,
  BallSkin,
  CharacterType,
  CharacterTypeDef,
  Language,
  LevelData,
  SaveData,
  SkinId,
  UiTheme,
} from './game/types';
import { AdModal } from './components/AdModal';
import { CharacterPreview } from './components/CharacterPreview';
import { GameCanvas } from './components/GameCanvas';
import { LevelEditor } from './components/LevelEditor';
import { OfflineIndicator, PWAInstallButton, StorePrivacyModal } from './components/PWAInstall';
import { KIT_COPY, PlayStoreKitModal } from './components/PlayStoreKitModal';
import { ShopModal } from './components/ShopModal';
import { StoryModal } from './components/StoryModal';
import { AnimatedModal, ScreenCurtain } from './components/TransitionShell';
import { WheelModal } from './components/WheelModal';

type Screen = 'HOME' | 'LEVELS' | 'PLAYING' | 'EDITOR';
type TransitionPhase = 'enter-forward' | 'exit-forward' | 'enter-back' | 'exit-back' | 'game-enter' | 'game-exit';

const SCREEN_DEPTH: Record<Screen, number> = {
  HOME: 0,
  LEVELS: 1,
  EDITOR: 2,
  PLAYING: 3,
};

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<Screen>('HOME');
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('enter-forward');
  const [curtainKey, setCurtainKey] = useState(0);
  const [curtainActive, setCurtainActive] = useState(false);
  const navTimerRef = useRef<number | null>(null);
  const curtainTimerRef = useRef<number | null>(null);
  const [activeLevel, setActiveLevel] = useState<LevelData>(BUILTIN_LEVELS[0]);
  const [selectedWorldIndex, setSelectedWorldIndex] = useState<number>(1);
  const [editorTarget, setEditorTarget] = useState<LevelData | undefined>(undefined);

  const [showShop, setShowShop] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [showStory, setShowStory] = useState(false);
  const [storyChapterIdx, setStoryChapterIdx] = useState(0);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showStoreKit, setShowStoreKit] = useState(false);

  const [adRequest, setAdRequest] = useState<{
    title: string;
    rewardLabel: string;
    mode: 'progress' | 'wheel';
  } | null>(null);
  const wheelSpinCallbackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
      if (curtainTimerRef.current !== null) window.clearTimeout(curtainTimerRef.current);
    };
  }, []);

  const navigateTo = useCallback(
    (target: Screen, onBeforeEnter?: () => void) => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }

      if (target === screen) {
        onBeforeEnter?.();
        return;
      }

      const involvesGame = target === 'PLAYING' || screen === 'PLAYING';
      const isForward = SCREEN_DEPTH[target] >= SCREEN_DEPTH[screen];
      const exitPhase: TransitionPhase = involvesGame
        ? 'game-exit'
        : isForward
          ? 'exit-forward'
          : 'exit-back';
      const enterPhase: TransitionPhase = involvesGame
        ? 'game-enter'
        : isForward
          ? 'enter-forward'
          : 'enter-back';
      const exitMs = involvesGame ? 230 : 210;

      setTransitionPhase(exitPhase);

      if (involvesGame) {
        setCurtainKey((k) => k + 1);
        setCurtainActive(true);
        if (curtainTimerRef.current !== null) window.clearTimeout(curtainTimerRef.current);
        curtainTimerRef.current = window.setTimeout(() => {
          setCurtainActive(false);
        }, 480);
      }

      navTimerRef.current = window.setTimeout(() => {
        onBeforeEnter?.();
        setScreen(target);
        setTransitionPhase(enterPhase);
        window.scrollTo({ top: 0 });
        navTimerRef.current = null;
      }, exitMs);
    },
    [screen]
  );

  const transitionClass =
    transitionPhase === 'enter-forward'
      ? 'page-transition-enter-forward'
      : transitionPhase === 'exit-forward'
        ? 'page-transition-exit-forward'
        : transitionPhase === 'enter-back'
          ? 'page-transition-enter-back'
          : transitionPhase === 'exit-back'
            ? 'page-transition-exit-back'
            : transitionPhase === 'game-enter'
              ? 'page-transition-game-enter'
              : 'page-transition-game-exit';

  const dict = t(saveData.language);
  const theme = UI_THEMES[saveData.uiTheme];
  const activeLangDir = LANGUAGE_OPTIONS.find((l) => l.code === saveData.language)?.dir ?? 'ltr';

  const spendableStars = getSpendableStars(saveData);
  const activeSkin = BALL_SKINS.find((s) => s.id === saveData.selectedSkin) ?? BALL_SKINS[0];
  const activeCharType =
    CHARACTER_TYPES.find((c) => c.id === saveData.selectedCharType) ?? CHARACTER_TYPES[0];
  const activeAccessory =
    ACCESSORIES.find((a) => a.id === saveData.selectedAccessory) ?? ACCESSORIES[0];

  const skinLabel = dict.catalogNames.skins[activeSkin.id]?.name ?? activeSkin.name;
  const charLabel = dict.catalogNames.charTypes[activeCharType.id]?.name ?? activeCharType.name;
  const accLabel = dict.catalogNames.accessories[activeAccessory.id]?.name ?? activeAccessory.name;

  // Sync audio & start menu soundtrack on first user interaction
  useEffect(() => {
    sound.muted = saveData.muted;
    sound.syncMusicMute(saveData.musicMuted);
    sound.setSfxVolume(saveData.sfxVolume);
    sound.setMusicVolume(saveData.musicVolume);
  }, [saveData.muted, saveData.musicMuted, saveData.sfxVolume, saveData.musicVolume]);

  useEffect(() => {
    const unlockAudio = () => {
      if (screen !== 'PLAYING' && !saveData.musicMuted) {
        sound.setMusicTrack('menu');
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [screen, saveData.musicMuted]);

  const handleStartLevel = (level: LevelData) => {
    navigateTo('PLAYING', () => setActiveLevel(level));
  };

  const handleChangeLanguage = useCallback((lang: Language) => {
    setSaveData((prev) => {
      const next = { ...prev, language: lang };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleChangeTheme = useCallback((uiTheme: UiTheme) => {
    setSaveData((prev) => {
      const next = { ...prev, uiTheme };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setSaveData((prev) => {
      const next = { ...prev, muted: !prev.muted };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleMusicMute = useCallback(() => {
    setSaveData((prev) => {
      const next = { ...prev, musicMuted: !prev.musicMuted };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleChangeSfxVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setSaveData((prev) => {
      const next = {
        ...prev,
        sfxVolume: clamped,
        muted: clamped === 0,
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleChangeMusicVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setSaveData((prev) => {
      const next = {
        ...prev,
        musicVolume: clamped,
        musicMuted: clamped === 0,
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleToggleAllUnlocked = () => {
    setSaveData((prev) => {
      const next = { ...prev, allUnlocked: !prev.allUnlocked };
      persistSaveData(next);
      return next;
    });
  };

  const handleLevelComplete = useCallback(
    (result: {
      stars: number;
      coins: number;
      keys: number;
      chests: number;
      clues: number;
      kidsRescued: number;
      time: number;
      score: number;
    }) => {
      setSaveData((prev) =>
        recordLevelWin(
          prev,
          activeLevel,
          result.stars,
          result.coins,
          result.keys,
          result.chests,
          result.clues,
          result.kidsRescued,
          result.time,
          result.score
        )
      );
    },
    [activeLevel]
  );

  const activeIndex = BUILTIN_LEVELS.findIndex((l) => l.id === activeLevel.id);
  const hasNextLevel = activeIndex >= 0 && activeIndex + 1 < BUILTIN_LEVELS.length;

  const handleNextLevel = useCallback(() => {
    setActiveLevel((curr) => {
      const idx = BUILTIN_LEVELS.findIndex((l) => l.id === curr.id);
      if (idx >= 0 && idx + 1 < BUILTIN_LEVELS.length) {
        return BUILTIN_LEVELS[idx + 1];
      }
      navigateTo('LEVELS');
      return curr;
    });
  }, [navigateTo]);

  const handleHeartsDepleted = useCallback(() => {
    const refillAt = Date.now() + 15000;
    setSaveData((prev) => {
      if (prev.heartRefillAt && prev.heartRefillAt > Date.now()) {
        return prev;
      }
      const next: SaveData = { ...prev, heartRefillAt: refillAt };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleHeartsRefilled = useCallback((viaAd: boolean) => {
    setSaveData((prev) => {
      const nextAds = viaAd ? prev.adsWatched + 1 : prev.adsWatched;
      const unlockedSkins = [...prev.unlockedSkins];
      const unlockedCharTypes = [...prev.unlockedCharTypes];
      const unlockedAccessories = [...prev.unlockedAccessories];

      if (viaAd) {
        BALL_SKINS.forEach((s) => {
          if (s.requiredAds && nextAds >= s.requiredAds && !unlockedSkins.includes(s.id)) {
            unlockedSkins.push(s.id);
          }
        });
        CHARACTER_TYPES.forEach((c) => {
          if (c.requiredAds && nextAds >= c.requiredAds && !unlockedCharTypes.includes(c.id)) {
            unlockedCharTypes.push(c.id);
          }
        });
        ACCESSORIES.forEach((a) => {
          if (a.requiredAds && nextAds >= a.requiredAds && !unlockedAccessories.includes(a.id)) {
            unlockedAccessories.push(a.id);
          }
        });
      }

      const next: SaveData = {
        ...prev,
        adsWatched: nextAds,
        heartRefillAt: null,
        unlockedSkins,
        unlockedCharTypes,
        unlockedAccessories,
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  // Shop Actions
  const handleSelectSkin = (skinId: SkinId) => {
    setSaveData((prev) => {
      const next = { ...prev, selectedSkin: skinId };
      persistSaveData(next);
      return next;
    });
  };

  const handleBuySkin = (skin: BallSkin, method: 'stars' | 'coins') => {
    setSaveData((prev) => {
      if (prev.unlockedSkins.includes(skin.id)) return prev;
      if (method === 'stars') {
        if (getSpendableStars(prev) < skin.costStars) return prev;
        const next: SaveData = {
          ...prev,
          spentStars: prev.spentStars + skin.costStars,
          unlockedSkins: [...prev.unlockedSkins, skin.id],
          selectedSkin: skin.id,
        };
        persistSaveData(next);
        return next;
      }
      if (prev.coins < skin.costCoins) return prev;
      const next: SaveData = {
        ...prev,
        coins: prev.coins - skin.costCoins,
        unlockedSkins: [...prev.unlockedSkins, skin.id],
        selectedSkin: skin.id,
      };
      persistSaveData(next);
      return next;
    });
  };

  const handleSelectCharType = (id: CharacterType) => {
    setSaveData((prev) => {
      const next = { ...prev, selectedCharType: id };
      persistSaveData(next);
      return next;
    });
  };

  const handleBuyCharType = (charDef: CharacterTypeDef, method: 'stars' | 'coins') => {
    setSaveData((prev) => {
      if (prev.unlockedCharTypes.includes(charDef.id)) return prev;
      if (method === 'stars') {
        if (getSpendableStars(prev) < charDef.costStars) return prev;
        const next: SaveData = {
          ...prev,
          spentStars: prev.spentStars + charDef.costStars,
          unlockedCharTypes: [...prev.unlockedCharTypes, charDef.id],
          selectedCharType: charDef.id,
        };
        persistSaveData(next);
        return next;
      }
      if (prev.coins < charDef.costCoins) return prev;
      const next: SaveData = {
        ...prev,
        coins: prev.coins - charDef.costCoins,
        unlockedCharTypes: [...prev.unlockedCharTypes, charDef.id],
        selectedCharType: charDef.id,
      };
      persistSaveData(next);
      return next;
    });
  };

  const handleSelectAccessory = (id: AccessoryId) => {
    setSaveData((prev) => {
      const next = { ...prev, selectedAccessory: id };
      persistSaveData(next);
      return next;
    });
  };

  const handleBuyAccessory = (acc: AccessoryDef, method: 'stars' | 'coins') => {
    setSaveData((prev) => {
      if (prev.unlockedAccessories.includes(acc.id)) return prev;
      if (method === 'stars') {
        if (getSpendableStars(prev) < acc.costStars) return prev;
        const next: SaveData = {
          ...prev,
          spentStars: prev.spentStars + acc.costStars,
          unlockedAccessories: [...prev.unlockedAccessories, acc.id],
          selectedAccessory: acc.id,
        };
        persistSaveData(next);
        return next;
      }
      if (prev.coins < acc.costCoins) return prev;
      const next: SaveData = {
        ...prev,
        coins: prev.coins - acc.costCoins,
        unlockedAccessories: [...prev.unlockedAccessories, acc.id],
        selectedAccessory: acc.id,
      };
      persistSaveData(next);
      return next;
    });
  };

  // Rewarded Ad Handlers
  const handleWatchAdForProgress = (label: string) => {
    wheelSpinCallbackRef.current = null;
    setAdRequest({
      title: label,
      rewardLabel: dict.adModal.adProgressReward,
      mode: 'progress',
    });
  };

  const handleWatchAdForSpin = (triggerFreeSpin: () => void) => {
    wheelSpinCallbackRef.current = triggerFreeSpin;
    setAdRequest({
      title: dict.adModal.adWheelTitle,
      rewardLabel: dict.adModal.adWheelReward,
      mode: 'wheel',
    });
  };

  const handleCompleteAd = () => {
    const mode = adRequest?.mode;
    const spinCb = wheelSpinCallbackRef.current;
    wheelSpinCallbackRef.current = null;
    setAdRequest(null);

    setSaveData((prev) => {
      const nextAds = prev.adsWatched + 1;
      const unlockedSkins = [...prev.unlockedSkins];
      BALL_SKINS.forEach((s) => {
        if (s.requiredAds && nextAds >= s.requiredAds && !unlockedSkins.includes(s.id)) {
          unlockedSkins.push(s.id);
        }
      });

      const unlockedCharTypes = [...prev.unlockedCharTypes];
      CHARACTER_TYPES.forEach((c) => {
        if (c.requiredAds && nextAds >= c.requiredAds && !unlockedCharTypes.includes(c.id)) {
          unlockedCharTypes.push(c.id);
        }
      });

      const unlockedAccessories = [...prev.unlockedAccessories];
      ACCESSORIES.forEach((a) => {
        if (a.requiredAds && nextAds >= a.requiredAds && !unlockedAccessories.includes(a.id)) {
          unlockedAccessories.push(a.id);
        }
      });

      const next: SaveData = {
        ...prev,
        adsWatched: nextAds,
        coins: prev.coins + (mode === 'progress' ? 15 : 0),
        unlockedSkins,
        unlockedCharTypes,
        unlockedAccessories,
      };
      persistSaveData(next);
      return next;
    });

    if (mode === 'wheel' && spinCb) {
      spinCb();
    }
  };

  // Prize Wheel Handlers
  const handleSpinWithKey = () => {
    setSaveData((prev) => {
      if (prev.keys < 1) return prev;
      const next = { ...prev, keys: prev.keys - 1 };
      persistSaveData(next);
      return next;
    });
  };

  const handleClaimWheelSlice = (slice: WheelSlice): { summary: string } => {
    const sliceTitle = dict.catalogNames.wheelSlices[slice.id] ?? slice.label;
    let summaryText = sliceTitle;

    setSaveData((prev) => {
      const next = { ...prev };

      if (slice.rewardType === 'coins') {
        const amt = slice.amount ?? 40;
        next.coins += amt;
        summaryText = `+${amt} ${dict.home.coins}`;
      } else if (slice.rewardType === 'stars') {
        const amt = slice.amount ?? 4;
        next.bonusStars += amt;
        summaryText = `+${amt} ${dict.home.stars}`;
      } else if (slice.rewardType === 'skin' && slice.rewardId) {
        const id = slice.rewardId as SkinId;
        if (next.unlockedSkins.includes(id)) {
          next.coins += 30;
          next.bonusStars += 2;
          summaryText = `${sliceTitle} (+30 / +2★)`;
        } else {
          next.unlockedSkins = [...next.unlockedSkins, id];
          next.selectedSkin = id;
          summaryText = sliceTitle;
        }
      } else if (slice.rewardType === 'accessory' && slice.rewardId) {
        const id = slice.rewardId as AccessoryId;
        if (next.unlockedAccessories.includes(id)) {
          next.coins += 30;
          next.bonusStars += 2;
          summaryText = `${sliceTitle} (+30 / +2★)`;
        } else {
          next.unlockedAccessories = [...next.unlockedAccessories, id];
          next.selectedAccessory = id;
          summaryText = sliceTitle;
        }
      } else if (slice.rewardType === 'charType' && slice.rewardId) {
        const id = slice.rewardId as CharacterType;
        if (next.unlockedCharTypes.includes(id)) {
          next.coins += 30;
          next.bonusStars += 2;
          summaryText = `${sliceTitle} (+30 / +2★)`;
        } else {
          next.unlockedCharTypes = [...next.unlockedCharTypes, id];
          next.selectedCharType = id;
          summaryText = sliceTitle;
        }
      }

      persistSaveData(next);
      return next;
    });

    return { summary: summaryText };
  };

  // Custom Level Handlers
  const handleSaveCustomLevel = (lvl: LevelData) => {
    setSaveData((prev) => {
      const idx = prev.customLevels.findIndex((c) => c.id === lvl.id);
      const customLevels = [...prev.customLevels];
      if (idx >= 0) {
        customLevels[idx] = lvl;
      } else {
        customLevels.push(lvl);
      }
      const next = { ...prev, customLevels };
      persistSaveData(next);
      return next;
    });
  };

  const handleDeleteCustomLevel = (id: string) => {
    setSaveData((prev) => {
      const next = {
        ...prev,
        customLevels: prev.customLevels.filter((c) => c.id !== id),
      };
      persistSaveData(next);
      return next;
    });
  };

  if (screen === 'PLAYING') {
    return (
      <>
        <div className={transitionClass}>
          <GameCanvas
            level={activeLevel}
            skinId={saveData.selectedSkin}
            charType={saveData.selectedCharType}
            accessoryId={saveData.selectedAccessory}
            language={saveData.language}
            uiTheme={saveData.uiTheme}
            muted={saveData.muted}
            musicMuted={saveData.musicMuted}
            sfxVolume={saveData.sfxVolume}
            musicVolume={saveData.musicVolume}
            hasNextLevel={hasNextLevel}
            heartRefillAt={saveData.heartRefillAt ?? null}
            onHeartsDepleted={handleHeartsDepleted}
            onHeartsRefilled={handleHeartsRefilled}
            onChangeLanguage={handleChangeLanguage}
            onChangeTheme={handleChangeTheme}
            onToggleMute={handleToggleMute}
            onToggleMusicMute={handleToggleMusicMute}
            onChangeSfxVolume={handleChangeSfxVolume}
            onChangeMusicVolume={handleChangeMusicVolume}
            onLevelComplete={handleLevelComplete}
            onNextLevel={handleNextLevel}
            onExit={() => navigateTo('LEVELS')}
          />
        </div>
        <ScreenCurtain active={curtainActive} triggerKey={curtainKey} />
      </>
    );
  }

  if (screen === 'EDITOR') {
    return (
      <>
        <div className={transitionClass}>
          <LevelEditor
            language={saveData.language}
            uiTheme={saveData.uiTheme}
            initialLevel={editorTarget}
            onSaveLevel={handleSaveCustomLevel}
            onPlayTest={(lvl) => {
              navigateTo('PLAYING', () => setActiveLevel(lvl));
            }}
            onBack={() => navigateTo('HOME')}
          />
        </div>
        <OfflineIndicator language={saveData.language} />
        <ScreenCurtain active={curtainActive} triggerKey={curtainKey} />
      </>
    );
  }

  const resumeLevel =
    BUILTIN_LEVELS.find((l) => {
      const prog = saveData.levelProgress[l.id];
      return prog?.unlocked && !prog?.completed;
    }) ?? BUILTIN_LEVELS[0];

  const activeChapter = WORLD_CHAPTERS.find((w) => w.index === selectedWorldIndex) ?? WORLD_CHAPTERS[0];
  const activeChapterStory =
    dict.story.chapters.find((c) => c.worldIndex === selectedWorldIndex) ?? dict.story.chapters[0];
  const worldLevels = BUILTIN_LEVELS.filter((l) => l.worldIndex === selectedWorldIndex);

  return (
    <div
      dir={activeLangDir}
      className={`min-h-screen ${theme.pageBg} text-slate-100 transition-colors duration-300`}
    >
      {/* Main Menu Header */}
      <header className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-900">
        <button
          onClick={() => navigateTo('HOME')}
          className="text-left whitespace-nowrap shrink-0"
        >
          <span className="text-xl font-extrabold tracking-tight text-white font-display">
            {dict.gameTitle}
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-400">
          <button
            onClick={() => navigateTo('HOME')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              screen === 'HOME' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            {dict.nav.home}
          </button>
          <button
            onClick={() => navigateTo('LEVELS')}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              screen === 'LEVELS' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            {dict.nav.levels}
          </button>
          <button
            onClick={() => setShowShop(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.shop}
          </button>
          <button
            onClick={() => setShowWheel(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            {dict.nav.wheel}
            {saveData.keys > 0 && (
              <span className="text-amber-400 font-mono-tabular font-bold">({saveData.keys})</span>
            )}
          </button>
          <button
            onClick={() => setShowStory(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.story}
          </button>
          <button
            onClick={() => navigateTo('EDITOR', () => setEditorTarget(undefined))}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.editor}
          </button>
        </nav>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <label className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 cursor-pointer hover:border-slate-700 transition-colors">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={saveData.language}
              aria-label={dict.langLabel}
              onChange={(e) => handleChangeLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-slate-100 focus:outline-none cursor-pointer pr-1"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-slate-900 text-slate-100">
                  {opt.short} · {opt.label}
                </option>
              ))}
            </select>
          </label>

          {/* Theme Swatch Switcher */}
          <div
            className="hidden sm:flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2"
            title={dict.themeLabel}
          >
            {(Object.keys(UI_THEMES) as UiTheme[]).map((tid) => (
              <button
                key={tid}
                onClick={() => handleChangeTheme(tid)}
                aria-label={dict.themes[tid]}
                title={dict.themes[tid]}
                className={`w-4 h-4 rounded-full border-2 transition-transform ${
                  saveData.uiTheme === tid ? 'border-white scale-115' : 'border-slate-700 hover:scale-105'
                }`}
                style={{ backgroundColor: UI_THEMES[tid].swatch }}
              />
            ))}
          </div>

          <button
            onClick={handleToggleMusicMute}
            aria-label={dict.hud.musicVolume}
            className={`p-2.5 rounded-xl border border-slate-800 transition-colors ${
              saveData.musicMuted
                ? 'bg-slate-900 text-slate-500 hover:bg-slate-800'
                : 'bg-slate-900 text-emerald-400 hover:bg-slate-800'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            onClick={handleToggleMute}
            aria-label={dict.hud.sfxVolume}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
          >
            {saveData.muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <PWAInstallButton language={saveData.language} theme={theme} />
          <button
            onClick={() => handleStartLevel(resumeLevel)}
            className={`px-4 py-2.5 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors`}
          >
            {dict.nav.playNow}
          </button>
        </div>
      </header>

      {/* HOME SCREEN */}
      {screen === 'HOME' && (
        <div key="home-screen" className={transitionClass}>
          <section className="max-w-6xl mx-auto px-6 pt-10 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-sm font-medium text-amber-300 mb-3 tabular-nums font-mono-tabular">
                  {dict.home.statsLine(
                    spendableStars,
                    saveData.coins,
                    saveData.keys,
                    saveData.cluesFound ?? 0,
                    saveData.rescuedKids ?? 0
                  )}
                </p>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08] font-display text-balance">
                  {dict.home.heroTitle}
                </h1>
                <p className="mt-4 text-base text-slate-400 max-w-xl leading-relaxed">
                  {dict.home.heroDesc}
                </p>

                {/* Main Menu Grid */}
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                  <button
                    onClick={() => handleStartLevel(resumeLevel)}
                    className={`sm:col-span-2 px-6 py-3.5 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-bold text-white flex items-center justify-center gap-2.5 transition-colors shadow-lg`}
                  >
                    <Play className="w-4 h-4 fill-white" />
                    {dict.home.startBtn(resumeLevel.index, dict.biomes[resumeLevel.biome])}
                  </button>

                  <button
                    onClick={() => navigateTo('LEVELS')}
                    className={`px-4 py-3 rounded-xl ${theme.cardBg} hover:bg-slate-800 border text-sm font-semibold text-slate-100 flex items-center gap-2.5 card-lift`}
                  >
                    <Map className={`w-4 h-4 ${theme.accentText} shrink-0`} />
                    {dict.home.mapBtn}
                  </button>

                  <button
                    onClick={() => setShowShop(true)}
                    className={`px-4 py-3 rounded-xl ${theme.cardBg} hover:bg-slate-800 border text-sm font-semibold text-slate-100 flex items-center gap-2.5 transition-colors`}
                  >
                    <Palette className="w-4 h-4 text-cyan-400 shrink-0" />
                    {dict.home.shopBtn}
                  </button>

                  <button
                    onClick={() => setShowWheel(true)}
                    className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-sm font-semibold text-amber-200 flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Disc className="w-4 h-4 text-amber-400 shrink-0" />
                      {dict.home.wheelBtn}
                    </span>
                    <span className="text-xs font-mono-tabular text-amber-400">
                      {dict.home.keysCount(saveData.keys)}
                    </span>
                  </button>

                  <button
                    onClick={() => setShowStory(true)}
                    className={`px-4 py-3 rounded-xl ${theme.cardBg} hover:bg-slate-800 border text-sm font-semibold text-slate-100 flex items-center gap-2.5 transition-colors`}
                  >
                    <BookOpen className="w-4 h-4 text-rose-400 shrink-0" />
                    {dict.home.storyBtn}
                  </button>

                  <button
                    onClick={() => handleWatchAdForProgress(dict.adModal.adProgressTitle)}
                    className="px-4 py-3 rounded-xl bg-sky-950/50 hover:bg-sky-900/50 border border-sky-700/40 text-sm font-semibold text-sky-200 flex items-center gap-2.5 transition-colors"
                  >
                    <Tv className="w-4 h-4 text-sky-400 shrink-0" />
                    {dict.home.adBtn}
                  </button>

                  <button
                    onClick={() => navigateTo('EDITOR', () => setEditorTarget(undefined))}
                    className={`px-4 py-3 rounded-xl ${theme.cardBg} hover:bg-slate-800 border text-sm font-semibold text-slate-100 flex items-center gap-2.5 card-lift`}
                  >
                    <Hammer className="w-4 h-4 text-amber-400 shrink-0" />
                    {dict.home.editorBtn}
                  </button>

                  <button
                    onClick={() => setShowStoreKit(true)}
                    className="sm:col-span-2 px-4 py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-sm font-semibold text-amber-200 flex items-center justify-center gap-2.5 transition-colors"
                  >
                    <Film className="w-4 h-4 text-amber-400 shrink-0" />
                    {(KIT_COPY[saveData.language] ?? KIT_COPY.en).buttonLabel}
                  </button>
                </div>
              </div>

              {/* Farmer Hero Showcase Card */}
              <div className="lg:col-span-5">
                <div
                  className={`h-full min-h-[340px] rounded-2xl border bg-gradient-to-b ${theme.showcaseBg} p-6 flex flex-col justify-between relative overflow-hidden`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{dict.home.activeHero}</span>
                    <button
                      onClick={() => setShowShop(true)}
                      className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {dict.home.customize}
                    </button>
                  </div>

                  <div className="my-4 flex flex-col items-center justify-center">
                    <div className="w-40 h-40 rounded-full bg-slate-950/50 border border-slate-800/80 flex items-center justify-center shadow-inner">
                      <CharacterPreview
                        skinId={saveData.selectedSkin}
                        charType={saveData.selectedCharType}
                        accessoryId={saveData.selectedAccessory}
                        size={136}
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white font-display mt-4">{charLabel}</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      {skinLabel} · {accLabel}
                    </p>
                  </div>

                  <div className="grid grid-cols-5 gap-2 pt-4 border-t border-slate-800/80 text-center text-[11px] tabular-nums">
                    <div>
                      <div className="text-slate-400 truncate">{dict.home.stars}</div>
                      <div className="text-sm font-bold text-amber-300 font-mono-tabular mt-0.5 flex items-center justify-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {spendableStars}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 truncate">{dict.home.coins}</div>
                      <div className="text-sm font-bold text-amber-200 font-mono-tabular mt-0.5 flex items-center justify-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-400" />
                        {saveData.coins}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 truncate">{dict.home.keys}</div>
                      <div className="text-sm font-bold text-emerald-300 font-mono-tabular mt-0.5 flex items-center justify-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                        {saveData.keys}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 truncate">{dict.home.cluesFound}</div>
                      <div className="text-sm font-bold text-amber-200 font-mono-tabular mt-0.5 flex items-center justify-center gap-1">
                        <ScrollText className="w-3.5 h-3.5 text-amber-400" />
                        {saveData.cluesFound ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 truncate">{dict.home.kidsRescued}</div>
                      <div className="text-sm font-bold text-rose-300 font-mono-tabular mt-0.5 flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5 text-rose-400" />
                        {saveData.rescuedKids ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Illustrated Story Arc: Beginning, Middle, Ending */}
          {(() => {
            const storyBundle = STORY_SCENES_I18N[saveData.language] ?? STORY_SCENES_I18N.en;
            const storyPanels: Array<{ id: StoryMilestoneId; chapterIdx: number }> = [
              { id: 'beginning', chapterIdx: 0 },
              { id: 'middle', chapterIdx: 2 },
              { id: 'ending', chapterIdx: 4 },
            ];
            return (
              <section className="max-w-6xl mx-auto px-6 py-10 border-t border-slate-900">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white font-display">
                    {storyBundle.sectionTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {storyBundle.sectionSub}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {storyPanels.map(({ id, chapterIdx }) => {
                    const scene = storyBundle.scenes[id];
                    return (
                      <button
                        key={id}
                        onClick={() => {
                          setStoryChapterIdx(chapterIdx);
                          setShowStory(true);
                        }}
                        className={`group text-left rounded-2xl border ${theme.cardBg} hover:border-amber-500/50 overflow-hidden transition-all flex flex-col`}
                      >
                        <div className="aspect-video w-full overflow-hidden bg-slate-950 relative">
                          <img
                            src={STORY_IMAGES[id]}
                            alt={scene.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-950/85 border border-amber-400/40 text-[10px] font-bold tracking-wide text-amber-300">
                            {scene.badge}
                          </span>
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <h3 className="text-sm font-bold text-white">{scene.title}</h3>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed line-clamp-3">
                            {scene.caption}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Feature & Power-ups Strip */}
          <section className="max-w-6xl mx-auto px-6 py-10 border-t border-slate-900">
            <h2 className="text-2xl font-bold text-white font-display mb-6">
              {dict.home.featuresTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div className={`p-5 rounded-xl border ${theme.cardBg} flex items-start gap-3.5`}>
                <PackageOpen className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white">{dict.home.chestsTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.chestsDesc}</p>
                </div>
              </div>
              <div className={`p-5 rounded-xl border ${theme.cardBg} flex items-start gap-3.5`}>
                <ScrollText className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white">{dict.home.cluesFeatureTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.cluesFeatureDesc}</p>
                </div>
              </div>
              <div className={`p-5 rounded-xl border ${theme.cardBg} flex items-start gap-3.5`}>
                <Users className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white">{dict.home.rescueFeatureTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.rescueFeatureDesc}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/40">
                <Shield className="w-5 h-5 text-sky-400 mb-2.5" />
                <h3 className="text-sm font-semibold text-white">{dict.home.powers.shieldTitle}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.powers.shieldDesc}</p>
              </div>
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/40">
                <Magnet className="w-5 h-5 text-purple-400 mb-2.5" />
                <h3 className="text-sm font-semibold text-white">{dict.home.powers.magnetTitle}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.powers.magnetDesc}</p>
              </div>
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/40">
                <Zap className="w-5 h-5 text-emerald-400 mb-2.5" />
                <h3 className="text-sm font-semibold text-white">{dict.home.powers.speedTitle}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.powers.speedDesc}</p>
              </div>
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/40">
                <Flame className="w-5 h-5 text-orange-400 mb-2.5" />
                <h3 className="text-sm font-semibold text-white">{dict.home.powers.fireTitle}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dict.home.powers.fireDesc}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-slate-800/70 bg-slate-900/30 flex items-start gap-3">
                <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <strong className="text-white">{dict.home.controls.dashTitle}</strong> {dict.home.controls.dashDesc}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/70 bg-slate-900/30 flex items-start gap-3">
                <ArrowDown className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <strong className="text-white">{dict.home.controls.slamTitle}</strong> {dict.home.controls.slamDesc}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/70 bg-slate-900/30 flex items-start gap-3">
                <Shield className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <strong className="text-white">{dict.home.controls.ironTitle}</strong> {dict.home.controls.ironDesc}
                </div>
              </div>
            </div>
          </section>

          {/* Enemy Abilities Guide */}
          <section className="max-w-6xl mx-auto px-6 pb-12 pt-8 border-t border-slate-900">
            <h2 className="text-xl font-bold text-white font-display mb-4">{dict.home.enemiesTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {dict.home.enemies.map((en) => (
                <div key={en.name} className="p-4 rounded-xl border border-slate-800 bg-slate-900/40">
                  <div className={`font-bold ${en.color}`}>{en.name}</div>
                  <p className="text-slate-400 mt-1">{en.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 40-LEVEL WORLD MAP SCREEN */}
      {screen === 'LEVELS' && (
        <section key="levels-screen" className={`max-w-6xl mx-auto px-6 py-10 ${transitionClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigateTo('HOME')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 card-lift"
              >
                <ArrowLeft className="w-4 h-4" />
                {dict.levelsScreen.backHome}
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white font-display">{dict.levelsScreen.title}</h1>
                <p className="text-xs text-slate-400 mt-0.5">{dict.levelsScreen.subtitle}</p>
              </div>
            </div>
            <button
              onClick={handleToggleAllUnlocked}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                saveData.allUnlocked
                  ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300'
              }`}
            >
              {saveData.allUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {saveData.allUnlocked ? dict.levelsScreen.allOpen : dict.levelsScreen.openAll}
            </button>
          </div>

          {/* World Chapter Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
            {WORLD_CHAPTERS.map((ch) => {
              const active = ch.index === selectedWorldIndex;
              const chStory = dict.story.chapters.find((c) => c.worldIndex === ch.index);
              return (
                <button
                  key={ch.index}
                  onClick={() => setSelectedWorldIndex(ch.index)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    active
                      ? `${theme.accentBg} border-transparent text-white`
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className={`text-[11px] font-mono-tabular ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    {chStory?.range ?? ch.rangeLabel}
                  </div>
                  <div className="text-xs font-bold mt-0.5 truncate">{dict.biomes[ch.biome]}</div>
                </button>
              );
            })}
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-sm text-slate-300">
              <span className="font-bold text-white">{dict.biomes[activeChapter.biome]}</span>
              <span className="text-slate-600 mx-2" aria-hidden="true">·</span>
              <span className="text-slate-400">{activeChapterStory?.clueHint ?? activeChapter.description}</span>
            </div>
          </div>

          {/* Levels Grid for Selected World */}
          <div key={`world-grid-${selectedWorldIndex}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 tab-content-enter">
            {worldLevels.map((lvl, idx) => {
              const prog = saveData.levelProgress[lvl.id];
              const unlocked = Boolean(saveData.allUnlocked || prog?.unlocked);
              const stars = prog?.stars ?? 0;
              const isBoss = Boolean(lvl.boss);

              return (
                <button
                  key={lvl.id}
                  onClick={() => unlocked && handleStartLevel(lvl)}
                  disabled={!unlocked}
                  style={{ '--stagger-delay': `${Math.min(idx * 45, 270)}ms` } as React.CSSProperties}
                  className={`text-left p-5 rounded-xl border flex flex-col justify-between stagger-card-enter card-lift ${
                    unlocked
                      ? isBoss
                        ? 'bg-slate-900/95 border-amber-500/40 hover:border-amber-400 cursor-pointer'
                        : 'bg-slate-900/80 border-slate-800 hover:border-amber-400/50 hover:bg-slate-900 cursor-pointer'
                      : 'bg-slate-900/30 border-slate-900 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        {isBoss && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                        {dict.levelsScreen.levelLabel} {lvl.index} · {dict.biomes[lvl.biome]}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mt-2 font-display">
                      {dict.biomes[lvl.biome]} {lvl.index} {isBoss ? '(Boss)' : ''}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{isBoss ? lvl.boss?.name : dict.biomes[lvl.biome]}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800/70 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono-tabular">
                      {prog?.bestTime ? dict.levelsScreen.bestTime(prog.bestTime.toFixed(1)) : dict.levelsScreen.notCompleted}
                    </span>
                    {unlocked ? (
                      <span className={`${theme.accentText} font-semibold flex items-center gap-1`}>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {dict.levelsScreen.play}
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        {dict.levelsScreen.locked}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom Levels Section */}
          <div className="mt-12">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-white font-display">{dict.levelsScreen.customTitle}</h2>
                <p className="text-sm text-slate-400 mt-0.5">{dict.levelsScreen.customSub}</p>
              </div>
              <button
                onClick={() => navigateTo('EDITOR', () => setEditorTarget(undefined))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap transition-colors"
              >
                {dict.levelsScreen.createLevel}
              </button>
            </div>

            {saveData.customLevels.length === 0 ? (
              <div className="p-8 rounded-xl border border-slate-800/80 bg-slate-900/40 text-center">
                <p className="text-sm text-slate-400">{dict.levelsScreen.noCustom}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {saveData.customLevels.map((cl) => (
                  <div
                    key={cl.id}
                    className="p-5 rounded-xl border border-slate-800 bg-slate-900/70 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-400">
                        {dict.levelsScreen.customTag} · {dict.biomes[cl.biome]}
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1.5 font-display">{cl.name}</h3>
                    </div>
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        onClick={() => handleStartLevel(cl)}
                        className={`flex-1 py-2 px-3 rounded-lg ${theme.accentBg} ${theme.accentHover} text-xs font-semibold text-white transition-colors`}
                      >
                        {dict.levelsScreen.play}
                      </button>
                      <button
                        onClick={() => navigateTo('EDITOR', () => setEditorTarget(cl))}
                        className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                      >
                        {dict.levelsScreen.edit}
                      </button>
                      <button
                        onClick={() => handleDeleteCustomLevel(cl.id)}
                        aria-label="Delete"
                        className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Modals with Smooth Enter & Exit Animations */}
      <AnimatedModal open={showShop}>
        <ShopModal
          saveData={saveData}
          onSelectSkin={handleSelectSkin}
          onBuySkin={handleBuySkin}
          onSelectCharType={handleSelectCharType}
          onBuyCharType={handleBuyCharType}
          onSelectAccessory={handleSelectAccessory}
          onBuyAccessory={handleBuyAccessory}
          onWatchAd={handleWatchAdForProgress}
          onOpenWheel={() => setShowWheel(true)}
          onClose={() => setShowShop(false)}
        />
      </AnimatedModal>

      <AnimatedModal open={showWheel}>
        <WheelModal
          saveData={saveData}
          onSpinWithKey={handleSpinWithKey}
          onWatchAdForSpin={handleWatchAdForSpin}
          onClaimSlice={handleClaimWheelSlice}
          onClose={() => setShowWheel(false)}
        />
      </AnimatedModal>

      <AnimatedModal open={showStory}>
        <StoryModal
          saveData={saveData}
          initialChapterIndex={storyChapterIdx}
          onPlayWorld={(wIdx) => {
            setSelectedWorldIndex(wIdx);
            navigateTo('LEVELS');
          }}
          onClose={() => setShowStory(false)}
        />
      </AnimatedModal>

      <AnimatedModal open={Boolean(adRequest)}>
        {adRequest && (
          <AdModal
            language={saveData.language}
            title={adRequest.title}
            rewardLabel={adRequest.rewardLabel}
            onComplete={handleCompleteAd}
            onCancel={() => {
              wheelSpinCallbackRef.current = null;
              setAdRequest(null);
            }}
          />
        )}
      </AnimatedModal>

      <AnimatedModal open={showPrivacy}>
        <StorePrivacyModal
          language={saveData.language}
          theme={theme}
          onClose={() => setShowPrivacy(false)}
        />
      </AnimatedModal>

      <AnimatedModal open={showStoreKit}>
        <PlayStoreKitModal
          language={saveData.language}
          uiTheme={saveData.uiTheme}
          skinId={saveData.selectedSkin}
          charType={saveData.selectedCharType}
          accessoryId={saveData.selectedAccessory}
          onClose={() => setShowStoreKit(false)}
        />
      </AnimatedModal>

      <ScreenCurtain active={curtainActive} triggerKey={curtainKey} />

      <footer className="max-w-6xl mx-auto px-6 py-6 border-t border-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{dict.storeFooter.storeReadyTag}</span>
        </div>
        <button
          onClick={() => setShowPrivacy(true)}
          className="text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
        >
          {dict.storeFooter.privacyBtn}
        </button>
      </footer>

      <OfflineIndicator language={saveData.language} />
    </div>
  );
}


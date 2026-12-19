import { BUILTIN_LEVELS } from './levels';
import { AccessoryId, LevelData, SaveData } from './types';

const STORAGE_KEY = 'kure_destani_save_v2';

export function getDefaultSaveData(): SaveData {
  const levelProgress: SaveData['levelProgress'] = {};
  BUILTIN_LEVELS.forEach((lvl, i) => {
    levelProgress[lvl.id] = {
      unlocked: i === 0,
      completed: false,
      stars: 0,
      bestTime: null,
      bestScore: 0,
    };
  });

  return {
    coins: 0,
    bonusStars: 0,
    spentStars: 0,
    keys: 1, // Starter 1 key so player can try the Prize Wheel right away!
    adsWatched: 0,
    selectedSkin: 'classic',
    unlockedSkins: ['classic'],
    selectedCharType: 'classic',
    unlockedCharTypes: ['classic'],
    selectedAccessory: 'straw_hat',
    unlockedAccessories: ['none', 'straw_hat'],
    levelProgress,
    customLevels: [],
    muted: false,
    musicMuted: false,
    sfxVolume: 0.8,
    musicVolume: 0.65,
    allUnlocked: false,
    language: 'tr',
    uiTheme: 'emerald',
    cluesFound: 0,
    rescuedKids: 0,
    heartRefillAt: null,
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const def = getDefaultSaveData();

    const mergedProgress = { ...def.levelProgress, ...(parsed.levelProgress ?? {}) };
    if (mergedProgress[BUILTIN_LEVELS[0].id]) {
      mergedProgress[BUILTIN_LEVELS[0].id].unlocked = true;
    }

    const rawAccs: AccessoryId[] = Array.isArray(parsed.unlockedAccessories)
      ? (parsed.unlockedAccessories as AccessoryId[])
      : ['none', 'straw_hat'];
    const unlockedAccessories: AccessoryId[] = rawAccs.includes('straw_hat')
      ? rawAccs
      : ['none', 'straw_hat', ...rawAccs.filter((a) => a !== 'none')];

    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : 0,
      bonusStars: typeof parsed.bonusStars === 'number' ? parsed.bonusStars : 0,
      spentStars: typeof parsed.spentStars === 'number' ? parsed.spentStars : 0,
      keys: typeof parsed.keys === 'number' ? parsed.keys : 1,
      adsWatched: typeof parsed.adsWatched === 'number' ? parsed.adsWatched : 0,
      selectedSkin: parsed.selectedSkin ?? 'classic',
      unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : ['classic'],
      selectedCharType: parsed.selectedCharType ?? 'classic',
      unlockedCharTypes: Array.isArray(parsed.unlockedCharTypes)
        ? parsed.unlockedCharTypes
        : ['classic'],
      selectedAccessory: parsed.selectedAccessory ?? 'straw_hat',
      unlockedAccessories,
      levelProgress: mergedProgress,
      customLevels: Array.isArray(parsed.customLevels) ? parsed.customLevels : [],
      muted: Boolean(parsed.muted),
      musicMuted: Boolean(parsed.musicMuted),
      sfxVolume:
        typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : 0.8,
      musicVolume:
        typeof parsed.musicVolume === 'number' ? Math.max(0, Math.min(1, parsed.musicVolume)) : 0.65,
      allUnlocked: Boolean(parsed.allUnlocked),
      language:
        parsed.language === 'en' ||
        parsed.language === 'es' ||
        parsed.language === 'pt' ||
        parsed.language === 'fr' ||
        parsed.language === 'de' ||
        parsed.language === 'ru' ||
        parsed.language === 'ar' ||
        parsed.language === 'ja' ||
        parsed.language === 'zh'
          ? parsed.language
          : 'tr',
      uiTheme:
        parsed.uiTheme === 'amber' ||
        parsed.uiTheme === 'twilight' ||
        parsed.uiTheme === 'crimson'
          ? parsed.uiTheme
          : 'emerald',
      cluesFound: typeof parsed.cluesFound === 'number' ? parsed.cluesFound : 0,
      rescuedKids: typeof parsed.rescuedKids === 'number' ? parsed.rescuedKids : 0,
      heartRefillAt:
        typeof parsed.heartRefillAt === 'number' && parsed.heartRefillAt > Date.now()
          ? parsed.heartRefillAt
          : null,
    };
  } catch {
    return getDefaultSaveData();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTotalStars(data: SaveData): number {
  const levelStars = Object.values(data.levelProgress).reduce((sum, p) => sum + (p.stars || 0), 0);
  return levelStars + (data.bonusStars || 0);
}

export function getSpendableStars(data: SaveData): number {
  return Math.max(0, getTotalStars(data) - (data.spentStars || 0));
}

export function recordLevelWin(
  data: SaveData,
  level: LevelData,
  stars: number,
  coinsEarned: number,
  keysEarned: number,
  chestsOpened: number,
  cluesCollected: number,
  kidsRescued: number,
  timeSeconds: number,
  score: number
): SaveData {
  const next: SaveData = {
    ...data,
    coins: data.coins + coinsEarned,
    keys: data.keys + keysEarned,
    bonusStars: data.bonusStars + chestsOpened, // each secret chest grants +1 bonus star!
    cluesFound: (data.cluesFound ?? 0) + cluesCollected,
    rescuedKids: (data.rescuedKids ?? 0) + kidsRescued,
    heartRefillAt: null,
    levelProgress: { ...data.levelProgress },
  };

  const prev = next.levelProgress[level.id] ?? {
    unlocked: true,
    completed: false,
    stars: 0,
    bestTime: null,
    bestScore: 0,
  };

  next.levelProgress[level.id] = {
    unlocked: true,
    completed: true,
    stars: Math.max(prev.stars, stars),
    bestTime: prev.bestTime === null ? timeSeconds : Math.min(prev.bestTime, timeSeconds),
    bestScore: Math.max(prev.bestScore, score),
  };

  const idx = BUILTIN_LEVELS.findIndex((l) => l.id === level.id);
  if (idx >= 0 && idx + 1 < BUILTIN_LEVELS.length) {
    const nextLvlId = BUILTIN_LEVELS[idx + 1].id;
    const prevNext = next.levelProgress[nextLvlId] ?? {
      unlocked: true,
      completed: false,
      stars: 0,
      bestTime: null,
      bestScore: 0,
    };
    next.levelProgress[nextLvlId] = { ...prevNext, unlocked: true };
  }

  persistSaveData(next);
  return next;
}

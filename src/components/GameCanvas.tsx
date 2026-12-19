import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Zap,
  Shield,
  Trophy,
  Star,
  Heart,
  KeyRound,
  PackageOpen,
  Clock,
  Minus,
  Plus,
  ScrollText,
  Sparkles,
  Tv,
  Timer,
  Video,
  Square,
  BookOpen,
} from 'lucide-react';
import { MusicTrack, sound } from '../game/audio';
import { LANGUAGE_OPTIONS, t, UI_THEMES } from '../game/i18n';
import { createWorldFromLevel, reviveWorld, stepWorld } from '../game/physics';
import { renderWorld } from '../game/renderer';
import {
  hasSeenStoryScene,
  markStorySceneSeen,
  STORY_IMAGES,
  STORY_SCENES_I18N,
  StoryMilestoneId,
} from '../game/storyScenes';
import { AdModal } from './AdModal';
import { AnimatedModal } from './TransitionShell';
import {
  AccessoryId,
  Biome,
  CharacterType,
  GameWorld,
  InputState,
  Language,
  LevelData,
  PowerUpKind,
  SkinId,
  UiTheme,
} from '../game/types';

interface GameCanvasProps {
  level: LevelData;
  skinId: SkinId;
  charType: CharacterType;
  accessoryId: AccessoryId;
  language: Language;
  uiTheme: UiTheme;
  muted: boolean;
  musicMuted: boolean;
  sfxVolume: number;
  musicVolume: number;
  hasNextLevel: boolean;
  heartRefillAt: number | null;
  onHeartsDepleted: () => void;
  onHeartsRefilled: (viaAd: boolean) => void;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (theme: UiTheme) => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
  onChangeSfxVolume: (vol: number) => void;
  onChangeMusicVolume: (vol: number) => void;
  onLevelComplete: (result: {
    stars: number;
    coins: number;
    keys: number;
    chests: number;
    clues: number;
    kidsRescued: number;
    time: number;
    score: number;
  }) => void;
  onNextLevel: () => void;
  onExit: () => void;
}

interface HudSnapshot {
  health: number;
  maxHealth: number;
  coins: number;
  stars: number;
  totalStars: number;
  keys: number;
  chests: number;
  clues: number;
  kidsRescued: number;
  score: number;
  time: number;
  form: 'normal' | 'heavy';
  dashCooldown: number;
  status: 'playing' | 'paused' | 'won' | 'lost';
  bossName: string | null;
  bossHp: number | null;
  bossMaxHp: number | null;
  powerUps: Record<PowerUpKind, number>;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function biomeToTrack(biome: Biome, hasActiveBoss: boolean): MusicTrack {
  if (hasActiveBoss) return 'boss';
  if (biome === 'canyon') return 'meadow';
  return biome;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  skinId,
  charType,
  accessoryId,
  language,
  uiTheme,
  muted,
  musicMuted,
  sfxVolume,
  musicVolume,
  hasNextLevel,
  heartRefillAt,
  onHeartsDepleted,
  onHeartsRefilled,
  onChangeLanguage,
  onChangeTheme,
  onToggleMute,
  onToggleMusicMute,
  onChangeSfxVolume,
  onChangeMusicVolume,
  onLevelComplete,
  onNextLevel,
  onExit,
}) => {
  const dict = t(language);
  const theme = UI_THEMES[uiTheme];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<GameWorld>(createWorldFromLevel(level));
  const winReportedRef = useRef(false);
  const lostReportedRef = useRef(false);
  const languageRef = useRef<Language>(language);
  const prevStatusRef = useRef<'playing' | 'paused' | 'won' | 'lost'>('playing');
  const heartRefillAtRef = useRef<number | null>(heartRefillAt);
  const onHeartsDepletedRef = useRef(onHeartsDepleted);

  const [showRefillAd, setShowRefillAd] = useState(false);
  const [waitRemainingMs, setWaitRemainingMs] = useState<number>(() =>
    heartRefillAt && heartRefillAt > Date.now() ? heartRefillAt - Date.now() : 0
  );
  const [autoNextSecs, setAutoNextSecs] = useState<number | null>(null);
  const [activeCutscene, setActiveCutscene] = useState<StoryMilestoneId | null>(null);
  const activeCutsceneRef = useRef<StoryMilestoneId | null>(null);

  useEffect(() => {
    activeCutsceneRef.current = activeCutscene;
  }, [activeCutscene]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    heartRefillAtRef.current = heartRefillAt;
    if (heartRefillAt && heartRefillAt > Date.now()) {
      setWaitRemainingMs(heartRefillAt - Date.now());
    } else {
      setWaitRemainingMs(0);
    }
  }, [heartRefillAt]);

  useEffect(() => {
    onHeartsDepletedRef.current = onHeartsDepleted;
  }, [onHeartsDepleted]);

  const keysRef = useRef<{
    left: boolean;
    right: boolean;
    jumpHeld: boolean;
    jumpPressed: boolean;
    downPressed: boolean;
    dashPressed: boolean;
    toggleFormPressed: boolean;
  }>({
    left: false,
    right: false,
    jumpHeld: false,
    jumpPressed: false,
    downPressed: false,
    dashPressed: false,
    toggleFormPressed: false,
  });

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    health: 3,
    maxHealth: 3,
    coins: 0,
    stars: 0,
    totalStars: worldRef.current.totalStars,
    keys: 0,
    chests: 0,
    clues: 0,
    kidsRescued: 0,
    score: 0,
    time: 0,
    form: 'normal',
    dashCooldown: 0,
    status: 'playing',
    bossName: worldRef.current.boss ? worldRef.current.boss.name : null,
    bossHp: worldRef.current.boss ? worldRef.current.boss.hp : null,
    bossMaxHp: worldRef.current.boss ? worldRef.current.boss.maxHp : null,
    powerUps: { shield: 0, magnet: 0, speed: 0, fire: 0 },
  }));

  const [showTouchControls, setShowTouchControls] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900
      : false
  );

  const [isRecordingGameplay, setIsRecordingGameplay] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  const toggleLiveRecord = useCallback(() => {
    if (isRecordingGameplay) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingGameplay(false);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      return;
    }
    const stream = canvas.captureStream(30);
    const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 })
      : new MediaRecorder(stream);

    recordedChunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };
    recorder.onstop = () => {
      if (recordedChunksRef.current.length === 0) return;
      const blob = new Blob(recordedChunksRef.current, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmer-bounce-gameplay-level-${level.index}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };

    mediaRecorderRef.current = recorder;
    recorder.start(200);
    setIsRecordingGameplay(true);
  }, [isRecordingGameplay, level.index]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const resetLevel = useCallback(() => {
    const newWorld = createWorldFromLevel(level);
    const activeCooldown =
      heartRefillAtRef.current !== null && heartRefillAtRef.current > Date.now();
    if (activeCooldown) {
      newWorld.player.health = 0;
      newWorld.status = 'lost';
      lostReportedRef.current = true;
    } else {
      lostReportedRef.current = false;
    }
    worldRef.current = newWorld;
    prevStatusRef.current = newWorld.status;
    winReportedRef.current = false;
    setAutoNextSecs(null);
    setShowRefillAd(false);
    keysRef.current.jumpPressed = false;
    keysRef.current.downPressed = false;
    keysRef.current.dashPressed = false;
    keysRef.current.toggleFormPressed = false;
    sound.setMusicTrack(biomeToTrack(level.biome, Boolean(level.boss)));
    setHud({
      health: newWorld.player.health,
      maxHealth: newWorld.player.maxHealth,
      coins: 0,
      stars: 0,
      totalStars: newWorld.totalStars,
      keys: 0,
      chests: 0,
      clues: 0,
      kidsRescued: 0,
      score: 0,
      time: 0,
      form: 'normal',
      dashCooldown: 0,
      status: newWorld.status,
      bossName: newWorld.boss ? newWorld.boss.name : null,
      bossHp: newWorld.boss ? newWorld.boss.hp : null,
      bossMaxHp: newWorld.boss ? newWorld.boss.maxHp : null,
      powerUps: { shield: 0, magnet: 0, speed: 0, fire: 0 },
    });
  }, [level]);

  useEffect(() => {
    resetLevel();
    const cooldownActive =
      heartRefillAtRef.current !== null && heartRefillAtRef.current > Date.now();
    if (!cooldownActive) {
      if (level.index === 1 && !hasSeenStoryScene('beginning')) {
        setActiveCutscene('beginning');
      } else if (level.index === 21 && !hasSeenStoryScene('middle')) {
        setActiveCutscene('middle');
      } else {
        setActiveCutscene(null);
      }
    } else {
      setActiveCutscene(null);
    }
    return () => {
      sound.setMusicTrack('menu');
    };
  }, [resetLevel, level.index]);

  const dismissCutscene = useCallback(() => {
    if (activeCutsceneRef.current) {
      markStorySceneSeen(activeCutsceneRef.current);
      setActiveCutscene(null);
    }
  }, []);

  // Direct auto-transition to next level when a stage finishes
  useEffect(() => {
    if (hud.status !== 'won' || !hasNextLevel) {
      setAutoNextSecs(null);
      return;
    }
    const durationMs = 1350;
    const start = performance.now();
    setAutoNextSecs(durationMs / 1000);

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const rem = Math.max(0, (durationMs - elapsed) / 1000);
      setAutoNextSecs(rem);
    }, 80);

    const timeoutId = window.setTimeout(() => {
      clearInterval(intervalId);
      onNextLevel();
    }, durationMs);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [hud.status, hasNextLevel, onNextLevel]);

  // Live countdown when waiting to refill all 3 hearts
  useEffect(() => {
    if (hud.status !== 'lost' || !heartRefillAt) {
      return;
    }
    const tick = () => {
      const rem = Math.max(0, heartRefillAt - Date.now());
      setWaitRemainingMs(rem);
      if (rem <= 0) {
        sound.powerUp();
        onHeartsRefilled(false);
      }
    };
    tick();
    const id = window.setInterval(tick, 150);
    return () => clearInterval(id);
  }, [hud.status, heartRefillAt, onHeartsRefilled]);

  const handleContinueAfterRefill = useCallback(() => {
    const world = worldRef.current;
    reviveWorld(world, languageRef.current);
    lostReportedRef.current = false;
    prevStatusRef.current = 'playing';
    onHeartsRefilled(false);
    setHud((prev) => ({
      ...prev,
      health: world.player.health,
      status: 'playing',
    }));
  }, [onHeartsRefilled]);

  const handleAdRefillComplete = useCallback(() => {
    setShowRefillAd(false);
    const world = worldRef.current;
    reviveWorld(world, languageRef.current);
    lostReportedRef.current = false;
    prevStatusRef.current = 'playing';
    onHeartsRefilled(true);
    setHud((prev) => ({
      ...prev,
      health: world.player.health,
      status: 'playing',
    }));
  }, [onHeartsRefilled]);

  const togglePause = useCallback(() => {
    const w = worldRef.current;
    if (w.status === 'playing') {
      w.status = 'paused';
    } else if (w.status === 'paused') {
      w.status = 'playing';
    }
    setHud((prev) => ({ ...prev, status: w.status }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (activeCutsceneRef.current) {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
          dismissCutscene();
        }
        return;
      }

      const k = keysRef.current;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') k.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') k.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        k.jumpHeld = true;
        k.jumpPressed = true;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') k.downPressed = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') k.dashPressed = true;
      if (e.code === 'KeyE' || e.code === 'KeyQ') k.toggleFormPressed = true;
      if (e.code === 'KeyR' && !showRefillAd && worldRef.current.status !== 'won') resetLevel();
      if ((e.code === 'Escape' || e.code === 'KeyP') && !showRefillAd) togglePause();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = keysRef.current;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') k.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') k.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') k.jumpHeld = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [resetLevel, togglePause, showRefillAd]);

  useEffect(() => {
    sound.muted = muted;
  }, [muted]);

  useEffect(() => {
    sound.syncMusicMute(musicMuted);
  }, [musicMuted]);

  useEffect(() => {
    sound.setSfxVolume(sfxVolume);
  }, [sfxVolume]);

  useEffect(() => {
    sound.setMusicVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const world = worldRef.current;
      const k = keysRef.current;

      const input: InputState = {
        left: k.left,
        right: k.right,
        jumpHeld: k.jumpHeld,
        jumpPressed: k.jumpPressed,
        downPressed: k.downPressed,
        dashPressed: k.dashPressed,
        toggleFormPressed: k.toggleFormPressed,
      };

      k.jumpPressed = false;
      k.downPressed = false;
      k.dashPressed = false;
      k.toggleFormPressed = false;

      if (world.status === 'playing' && !activeCutsceneRef.current) {
        stepWorld(world, input, dt, languageRef.current);
      }

      if (world.status === 'lost' && !lostReportedRef.current) {
        lostReportedRef.current = true;
        onHeartsDepletedRef.current();
      }

      if (world.status === 'won' && !winReportedRef.current) {
        winReportedRef.current = true;
        onLevelComplete({
          stars: world.starsCollected,
          coins: world.coinsCollected,
          keys: world.keysCollected,
          chests: world.chestsOpened,
          clues: world.cluesCollected,
          kidsRescued: world.kidsRescued,
          time: world.time,
          score: world.score,
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderWorld(ctx, world, canvas.width, canvas.height, skinId, charType, accessoryId);
        }
      }

      hudTimer += dt;
      if (hudTimer >= 0.06 || world.status !== prevStatusRef.current) {
        hudTimer = 0;
        prevStatusRef.current = world.status;
        setHud({
          health: world.player.health,
          maxHealth: world.player.maxHealth,
          coins: world.coinsCollected,
          stars: world.starsCollected,
          totalStars: world.totalStars,
          keys: world.keysCollected,
          chests: world.chestsOpened,
          clues: world.cluesCollected,
          kidsRescued: world.kidsRescued,
          score: world.score,
          time: world.time,
          form: world.player.form,
          dashCooldown: world.player.dashCooldown,
          status: world.status,
          bossName: world.boss && world.boss.active ? world.boss.name : null,
          bossHp: world.boss && world.boss.active ? world.boss.hp : null,
          bossMaxHp: world.boss && world.boss.active ? world.boss.maxHp : null,
          powerUps: { ...world.player.powerUps },
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [skinId, charType, accessoryId, onLevelComplete]);

  const allPowers: Array<{ key: PowerUpKind; label: string; color: string; secs: number }> = [
    { key: 'shield', label: dict.hud.powerLabels.shield, color: 'text-sky-400', secs: hud.powerUps.shield },
    { key: 'magnet', label: dict.hud.powerLabels.magnet, color: 'text-purple-400', secs: hud.powerUps.magnet },
    { key: 'speed', label: dict.hud.powerLabels.speed, color: 'text-emerald-400', secs: hud.powerUps.speed },
    { key: 'fire', label: dict.hud.powerLabels.fire, color: 'text-orange-400', secs: hud.powerUps.fire },
  ];
  const activePowerLabels = allPowers.filter((p) => p.secs > 0);

  return (
    <div className={`min-h-screen ${theme.pageBg} text-slate-100 flex flex-col`}>
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 border-b border-slate-800 bg-slate-900/95">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={onExit}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {dict.hud.menu}
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-white truncate font-display">
              {level.index <= 40 ? `${dict.hud.levelWord} ${level.index}/40 · ` : ''}
              {dict.biomes[level.biome]} {level.boss ? '(Boss)' : ''}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium tabular-nums">
          <div className="flex items-center gap-1 text-rose-400">
            {Array.from({ length: hud.maxHealth }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${idx < hud.health ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`}
              />
            ))}
          </div>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5 text-amber-300">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-mono-tabular">{hud.stars}/{hud.totalStars}</span>
          </div>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <div className="text-amber-200 font-mono-tabular">{dict.hud.coins}: {hud.coins}</div>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <div className="text-emerald-300 font-mono-tabular">{dict.hud.score}: {hud.score}</div>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <div className="text-slate-200 font-mono-tabular flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {formatTime(hud.time)}
          </div>
          {hud.clues > 0 && (
            <>
              <span className="text-slate-700" aria-hidden="true">·</span>
              <div className="flex items-center gap-1 text-amber-200 font-mono-tabular">
                <ScrollText className="w-3.5 h-3.5 text-amber-400" />
                {hud.clues}
              </div>
            </>
          )}
          {hud.keys > 0 && (
            <>
              <span className="text-slate-700" aria-hidden="true">·</span>
              <div className="flex items-center gap-1 text-amber-400 font-mono-tabular">
                <KeyRound className="w-3.5 h-3.5" />
                {hud.keys}
              </div>
            </>
          )}
          {hud.chests > 0 && (
            <>
              <span className="hidden sm:inline text-slate-700" aria-hidden="true">·</span>
              <div className="hidden sm:flex items-center gap-1 text-emerald-300 font-mono-tabular">
                <PackageOpen className="w-3.5 h-3.5" />
                {hud.chests}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              keysRef.current.toggleFormPressed = true;
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              hud.form === 'heavy'
                ? 'bg-slate-200 text-slate-900'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            {hud.form === 'heavy' ? dict.hud.ironMode : dict.hud.normalMode}
          </button>

          <button
            onClick={toggleLiveRecord}
            aria-label={isRecordingGameplay ? 'Stop Recording' : 'Record Gameplay'}
            title={isRecordingGameplay ? 'REC · Stop & Save (.webm)' : 'REC · Gameplay Video (.webm)'}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              isRecordingGameplay
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            {isRecordingGameplay ? (
              <>
                <Square className="w-3 h-3 fill-white" />
                REC
              </>
            ) : (
              <>
                <Video className="w-3.5 h-3.5 text-rose-400" />
                REC
              </>
            )}
          </button>

          <button
            onClick={() => setShowTouchControls((v) => !v)}
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 whitespace-nowrap shrink-0 transition-colors"
          >
            {showTouchControls ? dict.hud.hideTouch : dict.hud.showTouch}
          </button>

          <button
            onClick={onToggleMusicMute}
            aria-label={dict.hud.musicVolume}
            className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
              musicMuted
                ? 'bg-slate-800/70 text-slate-500 hover:bg-slate-700'
                : 'bg-slate-800 text-emerald-400 hover:bg-slate-700'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleMute}
            aria-label={dict.hud.sfxVolume}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={resetLevel}
            aria-label={dict.hud.restart}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={togglePause}
            aria-label={dict.hud.pauseBtn}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            {hud.status === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-1 sm:p-2 relative">
        <div className="relative w-full max-w-[1420px] aspect-[16/9] max-h-[calc(100vh-118px)] rounded-xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900">
          <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full block" />

          {/* On-Screen Score & Timer Overlay */}
          <div className="absolute top-3 left-3 bg-slate-950/75 backdrop-blur-sm border border-slate-700/80 rounded-xl px-3.5 py-1.5 flex items-center gap-3 text-xs sm:text-sm font-semibold tabular-nums pointer-events-none shadow-lg">
            <span className="flex items-center gap-1.5 text-sky-300 font-mono-tabular">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {formatTime(hud.time)}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5 text-emerald-300 font-mono-tabular">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              {dict.hud.score}: {hud.score}
            </span>
          </div>

          {/* On-Screen Pause Button */}
          {hud.status === 'playing' && (
            <button
              onClick={togglePause}
              aria-label={dict.hud.pauseBtn}
              className="absolute top-3 right-3 bg-slate-950/80 hover:bg-slate-900 backdrop-blur-sm border border-slate-700/80 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 shadow-lg transition-colors"
            >
              <Pause className="w-3.5 h-3.5 text-amber-400" />
              {dict.hud.pauseBtn}
            </button>
          )}

          {hud.bossHp !== null && hud.bossMaxHp !== null && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/85 border border-slate-700 rounded-lg px-4 py-2 flex items-center gap-3 pointer-events-none">
              <span className="text-xs font-bold text-amber-400 whitespace-nowrap">
                {hud.bossName ?? 'Bölüm Boss'}
              </span>
              <div className="w-36 sm:w-48 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-150"
                  style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
                />
              </div>
              <span className="text-xs font-mono-tabular text-slate-300">
                {hud.bossHp}/{hud.bossMaxHp}
              </span>
            </div>
          )}

          {hud.status === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overlay-backdrop-in">
              <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl max-h-[92%] overflow-y-auto overlay-panel-in">
                <h2 className="text-2xl font-bold text-white font-display">{dict.hud.pauseTitle}</h2>
                <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
                  {dict.biomes[level.biome]} · {dict.hud.time}: {formatTime(hud.time)} · {dict.hud.score}: {hud.score}
                </p>

                {/* Volume, Language & Theme Controls */}
                <div className="mt-4 p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4 text-left">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        {muted || sfxVolume === 0 ? (
                          <VolumeX className="w-4 h-4 text-slate-500" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-sky-400" />
                        )}
                        {dict.hud.sfxVolume}
                      </span>
                      <span className="font-mono-tabular text-slate-300">
                        {muted ? dict.hud.muted : `${Math.round(sfxVolume * 100)}%`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onChangeSfxVolume(Math.max(0, +(sfxVolume - 0.1).toFixed(2)))}
                        aria-label="-"
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={muted ? 0 : Math.round(sfxVolume * 100)}
                        onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                      <button
                        onClick={() => onChangeSfxVolume(Math.min(1, +(sfxVolume + 0.1).toFixed(2)))}
                        aria-label="+"
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        <Music
                          className={`w-4 h-4 ${
                            musicMuted || musicVolume === 0 ? 'text-slate-500' : 'text-emerald-400'
                          }`}
                        />
                        {dict.hud.musicVolume}
                      </span>
                      <span className="font-mono-tabular text-slate-300">
                        {musicMuted ? dict.hud.muted : `${Math.round(musicVolume * 100)}%`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          onChangeMusicVolume(Math.max(0, +(musicVolume - 0.1).toFixed(2)))
                        }
                        aria-label="-"
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={musicMuted ? 0 : Math.round(musicVolume * 100)}
                        onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                      <button
                        onClick={() =>
                          onChangeMusicVolume(Math.min(1, +(musicVolume + 0.1).toFixed(2)))
                        }
                        aria-label="+"
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Language & Theme quick selectors */}
                  <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={language}
                      aria-label={dict.langLabel}
                      onChange={(e) => onChangeLanguage(e.target.value as Language)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-100 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code} className="bg-slate-900 text-slate-100">
                          {opt.short} · {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1.5">
                      {(Object.keys(UI_THEMES) as UiTheme[]).map((tid) => (
                        <button
                          key={tid}
                          onClick={() => onChangeTheme(tid)}
                          aria-label={dict.themes[tid]}
                          title={dict.themes[tid]}
                          className={`w-5 h-5 rounded-full border-2 transition-transform ${
                            uiTheme === tid ? 'border-white scale-110' : 'border-slate-700'
                          }`}
                          style={{ backgroundColor: UI_THEMES[tid].swatch }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={togglePause}
                    className={`w-full py-2.5 px-4 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-semibold text-white transition-colors`}
                  >
                    {dict.hud.resume}
                  </button>
                  <button
                    onClick={resetLevel}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 transition-colors"
                  >
                    {dict.hud.restart}
                  </button>
                  <button
                    onClick={onExit}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-sm font-medium text-slate-400 transition-colors"
                  >
                    {dict.hud.backMenu}
                  </button>
                </div>
              </div>
            </div>
          )}

          {hud.status === 'won' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overlay-backdrop-in">
              <div
                className={`w-full ${
                  level.index === 40 ? 'max-w-lg' : 'max-w-md'
                } max-h-[92%] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl overlay-panel-in`}
              >
                {level.index === 40 ? (
                  <div className="mb-4 rounded-xl overflow-hidden border border-emerald-500/40 bg-slate-950 text-left shadow-lg">
                    <div className="aspect-video w-full overflow-hidden relative">
                      <img
                        src={STORY_IMAGES.ending}
                        alt={(STORY_SCENES_I18N[language] ?? STORY_SCENES_I18N.en).scenes.ending.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-950/80 border border-amber-400/40 text-[10px] font-bold tracking-wide text-amber-300">
                        {(STORY_SCENES_I18N[language] ?? STORY_SCENES_I18N.en).scenes.ending.badge}
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-950/35 border-t border-emerald-500/20">
                      <div className="text-sm font-bold text-white">
                        {(STORY_SCENES_I18N[language] ?? STORY_SCENES_I18N.en).scenes.ending.title}
                      </div>
                      <p className="text-xs text-emerald-100/90 mt-1 leading-relaxed">
                        {(STORY_SCENES_I18N[language] ?? STORY_SCENES_I18N.en).scenes.ending.caption}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                    <Trophy className="w-7 h-7" />
                  </div>
                )}
                <h2 className="text-2xl font-bold text-white font-display">
                  {level.index === 40 ? dict.hud.finalWinTitle : dict.hud.winTitle}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {dict.biomes[level.biome]} {level.index <= 40 ? `· ${level.index}` : ''}
                </p>

                {level.index === 40 && (
                  <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-200 flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    {dict.hud.finalWinBanner}
                  </div>
                )}

                <div className="flex items-center justify-center gap-3 my-4">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-9 h-9 ${
                        s <= hud.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 px-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs tabular-nums mb-4">
                  <div>
                    <div className="text-slate-400">{dict.hud.score}</div>
                    <div className="text-base font-bold text-white font-mono-tabular mt-0.5">{hud.score}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">{dict.hud.time}</div>
                    <div className="text-base font-bold text-white font-mono-tabular mt-0.5">{formatTime(hud.time)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">{dict.hud.coins}</div>
                    <div className="text-base font-bold text-amber-400 font-mono-tabular mt-0.5">+{hud.coins}</div>
                  </div>
                </div>

                {(hud.keys > 0 || hud.chests > 0 || hud.clues > 0 || hud.kidsRescued > 0) && (
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-amber-300 font-semibold mb-5">
                    {hud.kidsRescued > 0 && (
                      <span className="flex items-center gap-1 text-emerald-300">
                        <Sparkles className="w-3.5 h-3.5" />
                        {dict.hud.kidsFreedBadge(hud.kidsRescued)}
                      </span>
                    )}
                    {hud.clues > 0 && (
                      <span className="flex items-center gap-1 text-amber-200">
                        <ScrollText className="w-3.5 h-3.5 text-amber-400" />
                        {dict.hud.clueCollectedBadge}
                      </span>
                    )}
                    {hud.keys > 0 && (
                      <span className="flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5" />
                        {dict.hud.bossKeyBadge(hud.keys)}
                      </span>
                    )}
                    {hud.chests > 0 && (
                      <span className="flex items-center gap-1 text-emerald-300">
                        <PackageOpen className="w-3.5 h-3.5" />
                        {dict.hud.chestBadge(hud.chests)}
                      </span>
                    )}
                  </div>
                )}

                {hasNextLevel && autoNextSecs !== null && (
                  <div className="mb-4 space-y-1.5">
                    <div className="text-xs font-semibold text-emerald-300 font-mono-tabular">
                      {dict.hud.nextLevelAuto(autoNextSecs.toFixed(1))}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-75"
                        style={{ width: `${Math.min(100, Math.max(0, ((1.35 - autoNextSecs) / 1.35) * 100))}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  {!hasNextLevel && (
                    <button
                      onClick={resetLevel}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 whitespace-nowrap transition-colors"
                    >
                      {dict.hud.replay}
                    </button>
                  )}
                  {hasNextLevel ? (
                    <button
                      onClick={onNextLevel}
                      className={`flex-1 py-2.5 px-4 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-semibold text-white whitespace-nowrap transition-colors`}
                    >
                      {dict.hud.nextLevel}
                    </button>
                  ) : (
                    <button
                      onClick={onExit}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white whitespace-nowrap transition-colors"
                    >
                      {dict.hud.backMenu}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {hud.status === 'lost' && (() => {
            const totalWaitMs = 15000;
            const stillWaiting = waitRemainingMs > 0;
            const waitSeconds = Math.ceil(waitRemainingMs / 1000);
            const heartsReady = stillWaiting
              ? Math.min(2, Math.max(0, Math.floor((totalWaitMs - waitRemainingMs) / 5000)))
              : 3;
            const progressPct = stillWaiting
              ? Math.min(100, Math.max(0, ((totalWaitMs - waitRemainingMs) / totalWaitMs) * 100))
              : 100;

            return (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overlay-backdrop-in">
                <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl overlay-panel-in">
                  <div className="flex items-center justify-center gap-2.5 mb-3">
                    {[1, 2, 3].map((hIdx) => {
                      const filled = hIdx <= heartsReady;
                      return (
                        <Heart
                          key={hIdx}
                          className={`w-8 h-8 transition-all duration-300 ${
                            filled
                              ? 'fill-rose-500 text-rose-500 scale-110 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]'
                              : 'text-slate-700'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <h2 className="text-2xl font-bold text-rose-400 font-display">{dict.hud.lostTitle}</h2>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {stillWaiting ? dict.hud.lostHint : dict.hud.lostReadyMsg}
                  </p>

                  {/* Wait Progress Bar */}
                  <div className="mt-4 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold font-mono-tabular text-amber-300">
                      <Timer className="w-3.5 h-3.5 text-amber-400" />
                      {stillWaiting
                        ? dict.hud.lostWaitingMsg(heartsReady, waitSeconds)
                        : dict.hud.lostReadyMsg}
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-150 ${
                          stillWaiting ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    {stillWaiting ? (
                      <button
                        onClick={() => setShowRefillAd(true)}
                        className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors shadow-lg"
                      >
                        <Tv className="w-4 h-4" />
                        {dict.hud.refillWithAdBtn}
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={handleContinueAfterRefill}
                          className={`w-full py-3 px-4 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors shadow-lg`}
                        >
                          <Heart className="w-4 h-4 fill-white" />
                          {dict.hud.continueRefilledBtn}
                        </button>
                        <button
                          onClick={resetLevel}
                          className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 transition-colors"
                        >
                          {dict.hud.restartRefilledBtn}
                        </button>
                      </>
                    )}
                    <button
                      onClick={onExit}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-xs font-semibold text-slate-400 transition-colors"
                    >
                      {dict.hud.backMenu}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          <AnimatedModal open={showRefillAd}>
            <AdModal
              language={language}
              title={dict.hud.adRefillTitle}
              rewardLabel={dict.hud.adRefillReward}
              onComplete={handleAdRefillComplete}
              onCancel={() => setShowRefillAd(false)}
            />
          </AnimatedModal>

          {activeCutscene && (() => {
            const bundle = STORY_SCENES_I18N[language] ?? STORY_SCENES_I18N.en;
            const scene = bundle.scenes[activeCutscene];
            return (
              <div className="absolute inset-0 z-20 bg-slate-950/88 backdrop-blur-sm flex items-center justify-center p-4 overlay-backdrop-in">
                <div className="w-full max-w-xl max-h-[92%] overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden overlay-panel-in">
                  <div className="aspect-video w-full overflow-hidden relative bg-slate-950">
                    <img
                      src={STORY_IMAGES[activeCutscene]}
                      alt={scene.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-slate-950/85 border border-amber-400/40 text-[11px] font-bold tracking-wide text-amber-300">
                      {scene.badge}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-xl font-bold text-white font-display flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                      {scene.title}
                    </h3>
                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">{scene.caption}</p>
                    <div className="mt-5 flex justify-end">
                      <button
                        onClick={dismissCutscene}
                        className={`px-5 py-2.5 rounded-xl ${theme.accentBg} ${theme.accentHover} text-sm font-bold text-white flex items-center gap-2 transition-colors shadow-lg`}
                      >
                        <Play className="w-4 h-4 fill-white" />
                        {scene.cta}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Clean Controls, Biome Weakness Tip & Active Power-ups Strip Below Canvas */}
        <div className="w-full max-w-[1200px] mt-2.5 px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
            <span className="text-amber-300/90 font-medium truncate">
              {dict.hud.biomeHints[level.biome]}
            </span>
            <span className="hidden lg:inline text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-500 truncate">{dict.hud.controlsDefault}</span>
          </div>
          <div className="flex items-center gap-4 tabular-nums shrink-0 font-mono-tabular">
            {activePowerLabels.map((pw) => (
              <span key={pw.key} className={`${pw.color} font-semibold`}>
                {pw.label}: {pw.secs.toFixed(0)}s
              </span>
            ))}
            <span className={hud.dashCooldown <= 0 ? 'text-amber-400 font-medium' : 'text-slate-500'}>
              {hud.dashCooldown <= 0
                ? dict.hud.dashReady
                : dict.hud.dashWait(hud.dashCooldown.toFixed(1))}
            </span>
          </div>
        </div>

        {showTouchControls && hud.status === 'playing' && (
          <div className="w-full max-w-[1200px] mt-3 flex items-center justify-between gap-4 px-2 select-none touch-none">
            <div className="flex items-center gap-2.5">
              <button
                onPointerDown={() => {
                  keysRef.current.left = true;
                }}
                onPointerUp={() => {
                  keysRef.current.left = false;
                }}
                onPointerCancel={() => {
                  keysRef.current.left = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.left = false;
                }}
                aria-label="Left"
                className="w-14 h-14 rounded-2xl bg-slate-800 active:bg-rose-600 border border-slate-700 flex items-center justify-center text-white touch-none"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                onPointerDown={() => {
                  keysRef.current.right = true;
                }}
                onPointerUp={() => {
                  keysRef.current.right = false;
                }}
                onPointerCancel={() => {
                  keysRef.current.right = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.right = false;
                }}
                aria-label="Right"
                className="w-14 h-14 rounded-2xl bg-slate-800 active:bg-rose-600 border border-slate-700 flex items-center justify-center text-white touch-none"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onPointerDown={() => {
                  keysRef.current.toggleFormPressed = true;
                }}
                aria-label="Iron Mode"
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center touch-none transition-colors ${
                  hud.form === 'heavy'
                    ? 'bg-slate-600 border-slate-400 text-white'
                    : 'bg-slate-800 active:bg-slate-600 border-slate-700 text-slate-300'
                }`}
              >
                <Shield className="w-5 h-5" />
              </button>
              <button
                onPointerDown={() => {
                  keysRef.current.downPressed = true;
                }}
                aria-label="Slam"
                className="w-12 h-12 rounded-2xl bg-slate-800 active:bg-amber-600 border border-slate-700 flex items-center justify-center text-amber-300 touch-none"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                onPointerDown={() => {
                  keysRef.current.dashPressed = true;
                }}
                aria-label="Dash"
                className="w-12 h-12 rounded-2xl bg-slate-800 active:bg-orange-600 border border-slate-700 flex items-center justify-center text-orange-300 touch-none"
              >
                <Zap className="w-5 h-5" />
              </button>
              <button
                onPointerDown={() => {
                  keysRef.current.jumpPressed = true;
                  keysRef.current.jumpHeld = true;
                }}
                onPointerUp={() => {
                  keysRef.current.jumpHeld = false;
                }}
                onPointerCancel={() => {
                  keysRef.current.jumpHeld = false;
                }}
                aria-label="Jump"
                className="w-16 h-14 rounded-2xl bg-rose-600 active:bg-rose-500 border border-rose-500 flex items-center justify-center text-white font-semibold touch-none"
              >
                <ArrowUp className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

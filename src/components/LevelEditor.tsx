import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, Play, Save, Trash2 } from 'lucide-react';
import { t, UI_THEMES } from '../game/i18n';
import { Biome, Language, LevelData, UiTheme } from '../game/types';

type EditorTool =
  | 'solid'
  | 'cracked'
  | 'bounce'
  | 'crate'
  | 'spring'
  | 'spikes'
  | 'acid'
  | 'enemy_patrol'
  | 'enemy_pouncer'
  | 'enemy_armored'
  | 'enemy_shooter'
  | 'enemy_charger'
  | 'enemy_splitter'
  | 'enemy_freezer'
  | 'enemy_teleporter'
  | 'coin'
  | 'star'
  | 'checkpoint'
  | 'spawn'
  | 'goal'
  | 'eraser';

interface ToolDef {
  id: EditorTool;
  color: string;
}

const TOOLS: ToolDef[] = [
  { id: 'solid', color: '#22c55e' },
  { id: 'cracked', color: '#64748b' },
  { id: 'bounce', color: '#a855f7' },
  { id: 'crate', color: '#d97706' },
  { id: 'spring', color: '#38bdf8' },
  { id: 'spikes', color: '#cbd5e1' },
  { id: 'acid', color: '#4ade80' },
  { id: 'enemy_patrol', color: '#18181b' },
  { id: 'enemy_pouncer', color: '#be185d' },
  { id: 'enemy_armored', color: '#475569' },
  { id: 'enemy_shooter', color: '#b45309' },
  { id: 'enemy_charger', color: '#991b1b' },
  { id: 'enemy_splitter', color: '#15803d' },
  { id: 'enemy_freezer', color: '#0284c7' },
  { id: 'enemy_teleporter', color: '#6d28d9' },
  { id: 'coin', color: '#fbbf24' },
  { id: 'star', color: '#facc15' },
  { id: 'checkpoint', color: '#10b981' },
  { id: 'spawn', color: '#ef4444' },
  { id: 'goal', color: '#fde047' },
  { id: 'eraser', color: '#f43f5e' },
];

const GRID = 40;

function createStarterTemplate(lang: Language): LevelData {
  const dict = t(lang);
  return {
    id: `custom-${Date.now()}`,
    index: 99,
    worldIndex: 99,
    worldName: dict.editor.defaultWorld,
    name: dict.editor.defaultName,
    subtitle: dict.editor.defaultSub,
    biome: 'meadow',
    width: 2400,
    height: 840,
    spawn: { x: 100, y: 600 },
    goal: { x: 2180, y: 540, w: 64, h: 100 },
    platforms: [
      { id: 'p-start', x: 0, y: 640, w: 640, h: 200, kind: 'solid' },
      { id: 'p-mid', x: 760, y: 640, w: 600, h: 200, kind: 'solid' },
      { id: 'p-end', x: 1520, y: 640, w: 880, h: 200, kind: 'solid' },
    ],
    slopes: [],
    movingPlatforms: [],
    seesaws: [],
    crates: [{ id: 'c-1', x: 360, y: 590, w: 48, h: 48 }],
    springs: [{ id: 'sp-1', x: 560, y: 622, w: 48, h: 18, power: 780 }],
    switches: [],
    gates: [],
    hazards: [],
    pendulums: [],
    enemies: [
      { id: 'e-1', kind: 'patrol', x: 960, y: 602, w: 38, h: 38, minX: 800, maxX: 1280, baseY: 602 },
    ],
    collectibles: [
      { id: 'col-1', kind: 'star', x: 700, y: 480 },
      { id: 'col-2', kind: 'star', x: 1440, y: 480 },
      { id: 'col-3', kind: 'star', x: 1900, y: 560 },
    ],
    checkpoints: [{ id: 'cp-1', x: 1560, y: 640 }],
  };
}

interface LevelEditorProps {
  language: Language;
  uiTheme: UiTheme;
  initialLevel?: LevelData;
  onSaveLevel: (level: LevelData) => void;
  onPlayTest: (level: LevelData) => void;
  onBack: () => void;
}

export const LevelEditor: React.FC<LevelEditorProps> = ({
  language,
  uiTheme,
  initialLevel,
  onSaveLevel,
  onPlayTest,
  onBack,
}) => {
  const dict = t(language);
  const theme = UI_THEMES[uiTheme];
  const [level, setLevel] = useState<LevelData>(() => initialLevel ?? createStarterTemplate(language));
  const [tool, setTool] = useState<EditorTool>('solid');
  const [scrollX, setScrollX] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const placeAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const wx = (clientX - rect.left) * scaleX + scrollX;
    const wy = (clientY - rect.top) * scaleY;

    const gx = Math.floor(wx / GRID) * GRID;
    const gy = Math.floor(wy / GRID) * GRID;
    if (gx < 0 || gx >= level.width || gy < 0 || gy >= level.height) return;

    setLevel((prev) => {
      const next: LevelData = {
        ...prev,
        platforms: [...prev.platforms],
        crates: [...prev.crates],
        springs: [...prev.springs],
        hazards: [...prev.hazards],
        enemies: [...prev.enemies],
        collectibles: [...prev.collectibles],
        checkpoints: [...prev.checkpoints],
      };

      if (tool === 'eraser') {
        next.platforms = next.platforms.filter((p) => !(wx >= p.x && wx <= p.x + p.w && wy >= p.y && wy <= p.y + p.h));
        next.crates = next.crates.filter((c) => !(wx >= c.x && wx <= c.x + c.w && wy >= c.y && wy <= c.y + c.h));
        next.springs = next.springs.filter((s) => !(wx >= s.x && wx <= s.x + s.w && wy >= s.y - 12 && wy <= s.y + s.h));
        next.hazards = next.hazards.filter((h) => !(wx >= h.x && wx <= h.x + h.w && wy >= h.y && wy <= h.y + h.h));
        next.enemies = next.enemies.filter((e) => !(wx >= e.x && wx <= e.x + e.w && wy >= e.y && wy <= e.y + e.h));
        next.collectibles = next.collectibles.filter((c) => Math.hypot(wx - c.x, wy - c.y) > 24);
        next.checkpoints = next.checkpoints.filter((cp) => Math.abs(wx - cp.x) > 24 || Math.abs(wy - (cp.y - 30)) > 40);
        return next;
      }

      if (tool === 'solid' || tool === 'cracked' || tool === 'bounce') {
        const exists = next.platforms.some((p) => p.x === gx && p.y === gy && p.w === GRID && p.h === GRID);
        if (!exists) {
          next.platforms.push({
            id: `p-${Date.now()}-${Math.random()}`,
            x: gx,
            y: gy,
            w: GRID * 2,
            h: GRID,
            kind: tool,
          });
        }
      } else if (tool === 'crate') {
        next.crates.push({ id: `c-${Date.now()}`, x: gx, y: gy - 8, w: 48, h: 48 });
      } else if (tool === 'spring') {
        next.springs.push({ id: `sp-${Date.now()}`, x: gx, y: gy + 22, w: 48, h: 18, power: 800 });
      } else if (tool === 'spikes') {
        next.hazards.push({ id: `h-${Date.now()}`, x: gx, y: gy + 22, w: 80, h: 18, kind: 'spikes' });
      } else if (tool === 'acid') {
        next.hazards.push({ id: `ha-${Date.now()}`, x: gx, y: gy, w: 120, h: 80, kind: 'acid' });
      } else if (tool.startsWith('enemy_')) {
        const kindMap: Record<string, LevelData['enemies'][0]['kind']> = {
          enemy_patrol: 'patrol',
          enemy_pouncer: 'pouncer',
          enemy_armored: 'armored',
          enemy_shooter: 'shooter',
          enemy_charger: 'charger',
          enemy_splitter: 'splitter',
          enemy_freezer: 'freezer',
          enemy_teleporter: 'teleporter',
        };
        const kind = kindMap[tool] ?? 'patrol';
        const size = kind === 'splitter' ? 46 : kind === 'armored' || kind === 'charger' ? 42 : kind === 'pouncer' ? 40 : 38;
        next.enemies.push({
          id: `e-${Date.now()}`,
          kind,
          x: gx,
          y: gy + (GRID - size),
          w: size,
          h: size,
          minX: Math.max(0, gx - 160),
          maxX: Math.min(prev.width, gx + 200),
          baseY: gy + (GRID - size),
        });
      } else if (tool === 'coin' || tool === 'star') {
        next.collectibles.push({ id: `col-${Date.now()}`, kind: tool, x: gx + 20, y: gy + 20 });
      } else if (tool === 'checkpoint') {
        next.checkpoints.push({ id: `cp-${Date.now()}`, x: gx + 20, y: gy + GRID });
      } else if (tool === 'spawn') {
        next.spawn = { x: gx + 20, y: gy + 20 };
      } else if (tool === 'goal') {
        next.goal = { x: gx, y: gy - 60, w: 64, h: 100 };
      }

      return next;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle =
      level.biome === 'cave'
        ? '#0f172a'
        : level.biome === 'lava'
          ? '#450a0a'
          : level.biome === 'water'
            ? '#082f49'
            : level.biome === 'canyon'
              ? '#7c2d12'
              : level.biome === 'sky'
                ? '#1e3a8a'
                : '#0369a1';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-scrollX, 0);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= level.width; x += GRID) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, level.height);
      ctx.stroke();
    }
    for (let y = 0; y <= level.height; y += GRID) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(level.width, y);
      ctx.stroke();
    }

    // Hazards
    for (const hz of level.hazards) {
      ctx.fillStyle = hz.kind === 'acid' ? '#22c55e' : '#e2e8f0';
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
    }

    // Platforms
    for (const p of level.platforms) {
      ctx.fillStyle =
        p.kind === 'cracked' ? '#64748b' : p.kind === 'bounce' ? '#9333ea' : '#16a34a';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Crates & Springs
    for (const c of level.crates) {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(c.x, c.y, c.w, c.h);
    }
    for (const sp of level.springs) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sp.x, sp.y, sp.w, sp.h);
    }

    // Enemies
    const editorEnemyColor: Record<string, string> = {
      pouncer: '#be185d',
      armored: '#475569',
      shooter: '#b45309',
      charger: '#991b1b',
      splitter: '#15803d',
      freezer: '#0284c7',
      teleporter: '#6d28d9',
    };
    for (const e of level.enemies) {
      ctx.fillStyle = editorEnemyColor[e.kind] ?? '#09090b';
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.strokeStyle = e.kind === 'pouncer' ? '#f472b6' : '#ef4444';
      ctx.strokeRect(e.x, e.y, e.w, e.h);
    }

    // Collectibles
    for (const col of level.collectibles) {
      ctx.fillStyle = col.kind === 'star' ? '#fde047' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(col.x, col.y, col.kind === 'star' ? 14 : 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Checkpoints
    for (const cp of level.checkpoints) {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(cp.x - 3, cp.y - 60, 6, 60);
      ctx.fillRect(cp.x + 3, cp.y - 60, 24, 16);
    }

    // Spawn & Goal
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(level.spawn.x, level.spawn.y, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(level.goal.x, level.goal.y, level.goal.w, level.goal.h);

    ctx.restore();
  }, [level, scrollX]);

  const handleSave = () => {
    onSaveLevel(level);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className={`min-h-screen ${theme.pageBg} text-slate-100 flex flex-col`}>
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-slate-900/90">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {dict.editor.back}
          </button>
          <input
            type="text"
            value={level.name}
            onChange={(e) => setLevel((p) => ({ ...p, name: e.target.value }))}
            maxLength={32}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-sm font-semibold text-white focus:outline-none focus:border-rose-500"
            aria-label={dict.editor.nameLabel}
          />
          <select
            value={level.biome}
            onChange={(e) => setLevel((p) => ({ ...p, biome: e.target.value as Biome }))}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-rose-500"
            aria-label={dict.editor.themeLabel}
          >
            {(Object.keys(dict.biomes) as Biome[]).map((bKey) => (
              <option key={bKey} value={bKey}>
                {dict.biomes[bKey]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setLevel(createStarterTemplate(language))}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            {dict.editor.reset}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Save className="w-4 h-4" />
            {savedNotice ? dict.editor.saved : dict.editor.save}
          </button>
          <button
            onClick={() => {
              onSaveLevel(level);
              onPlayTest(level);
            }}
            className={`px-4 py-2 rounded-lg ${theme.accentBg} ${theme.accentHover} text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors`}
          >
            <Play className="w-4 h-4" />
            {dict.editor.testPlay}
          </button>
        </div>
      </header>

      <div className="px-5 py-2.5 border-b border-slate-800 bg-slate-900/50 flex items-center gap-1.5 overflow-x-auto">
        {TOOLS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTool(item.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors ${
              tool === item.id
                ? `${theme.accentBg} text-white`
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            {dict.editor.tools[item.id] ?? item.id}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-3">
        <div className="w-full max-w-6xl bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <canvas
            ref={canvasRef}
            width={1120}
            height={680}
            className="w-full h-auto cursor-crosshair block touch-none"
            onPointerDown={(e) => {
              isDrawingRef.current = true;
              placeAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              if (tool === 'solid' || tool === 'cracked' || tool === 'bounce' || tool === 'eraser') {
                placeAt(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false;
            }}
          />
        </div>

        <div className="w-full max-w-6xl flex items-center gap-4 px-2">
          <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
            {dict.editor.cameraScroll}
          </span>
          <input
            type="range"
            min={0}
            max={level.width - 1120}
            step={40}
            value={scrollX}
            onChange={(e) => setScrollX(Number(e.target.value))}
            className="w-full accent-rose-500"
          />
          <span className="text-xs text-slate-400 font-mono-tabular whitespace-nowrap">
            {scrollX}px / {level.width}px
          </span>
        </div>
      </div>
    </div>
  );
};

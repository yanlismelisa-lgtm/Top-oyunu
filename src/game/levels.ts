import {
  Biome,
  Checkpoint,
  Collectible,
  Crate,
  Crusher,
  Enemy,
  EnemyKind,
  FlameJet,
  Gate,
  Hazard,
  LevelData,
  MovingPlatform,
  Pendulum,
  Platform,
  Seesaw,
  Slope,
  Spring,
  SwitchPlate,
  WaterZone,
  WindZone,
} from './types';

export interface WorldChapter {
  index: number;
  name: string;
  rangeLabel: string;
  biome: Biome;
  description: string;
}

export const WORLD_CHAPTERS: WorldChapter[] = [
  {
    index: 1,
    name: 'Yaz Çayırları',
    rangeLabel: 'Bölüm 1–5',
    biome: 'meadow',
    description: 'Güneşli çimenlikler, rampalar, tahterevalliler ve Çayır Devi.',
  },
  {
    index: 2,
    name: 'Güneşli Kanyon',
    rangeLabel: 'Bölüm 6–9',
    biome: 'canyon',
    description: 'Kızıl kayalıklar, sarkaçlar, kutu bulmacaları ve zıplayan kareler.',
  },
  {
    index: 3,
    name: 'Yeraltı Madeni',
    rangeLabel: 'Bölüm 10–15',
    biome: 'cave',
    description: 'Karanlık tüneller, maden ezicileri, kazıcı kareler ve Maden Kralı.',
  },
  {
    index: 4,
    name: 'Gökyüzü Krallığı',
    rangeLabel: 'Bölüm 16–20',
    biome: 'sky',
    description: 'Rüzgar akımları, çöken bulut köprüleri, İHA kareler ve Bulut Lordu.',
  },
  {
    index: 5,
    name: 'Şelale Geçidi',
    rangeLabel: 'Bölüm 21–24',
    biome: 'meadow',
    description: 'Nehir vadileri, sığ su havuzları, zıplama jelleri ve hız parkurları.',
  },
  {
    index: 6,
    name: 'Su Dünyası',
    rangeLabel: 'Bölüm 25–30',
    biome: 'water',
    description: 'Derin yüzme parkurları, su altı mayınları, torpidolar ve Kraken Küpü.',
  },
  {
    index: 7,
    name: 'Volkan Yolu',
    rangeLabel: 'Bölüm 31–34',
    biome: 'canyon',
    description: 'Kızgın kayalıklar, maden ezicileri, ateş kareleri ve lazer kapıları.',
  },
  {
    index: 8,
    name: 'Lav Krallığı',
    rangeLabel: 'Bölüm 35–40',
    biome: 'lava',
    description: 'Lav havuzları, ateş gayzerleri, çöken bazaltlar ve Lav İmparatoru.',
  },
];

interface SegmentContext {
  x: number;
  floorY: number;
  platforms: Platform[];
  slopes: Slope[];
  movingPlatforms: Omit<MovingPlatform, 'x' | 'y' | 'vx' | 'vy' | 't'>[];
  seesaws: Omit<Seesaw, 'angle' | 'angularVel'>[];
  crates: Omit<Crate, 'vx' | 'vy' | 'isGrounded'>[];
  springs: Omit<Spring, 'compressTimer'>[];
  switches: Omit<SwitchPlate, 'pressed'>[];
  gates: Omit<Gate, 'openAmount'>[];
  hazards: Hazard[];
  waterZones: WaterZone[];
  windZones: WindZone[];
  crushers: Omit<Crusher, 'currentY'>[];
  flameJets: Omit<FlameJet, 'state'>[];
  pendulums: Omit<Pendulum, 'bobX' | 'bobY' | 'angle'>[];
  enemies: Omit<Enemy, 'vx' | 'vy' | 'alive' | 'jumpTimer' | 'squash' | 'facing'>[];
  collectibles: Omit<Collectible, 'collected' | 'bobOffset'>[];
  checkpoints: Omit<Checkpoint, 'activated'>[];
  uid: number;
}

function nextId(ctx: SegmentContext, prefix: string): string {
  ctx.uid += 1;
  return `${prefix}-${ctx.uid}`;
}

function pickPowerUp(seed: number): Collectible['kind'] {
  const list: Collectible['kind'][] = ['power_shield', 'power_magnet', 'power_speed', 'power_fire'];
  return list[seed % list.length];
}

function addChunkRampAndEnemy(ctx: SegmentContext, enemyKind: EnemyKind, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 620, h: 300, kind: 'solid' });
  ctx.slopes.push({ id: nextId(ctx, 'sl'), x: x + 90, y: y - 65, w: 120, h: 65, dir: 'up-right' });
  ctx.slopes.push({ id: nextId(ctx, 'sl'), x: x + 210, y: y - 65, w: 110, h: 65, dir: 'up-left' });

  const ew =
    enemyKind === 'splitter'
      ? 46
      : enemyKind === 'armored' || enemyKind === 'ember' || enemyKind === 'charger'
        ? 42
        : enemyKind === 'pouncer'
          ? 40
          : 38;
  const ey = enemyKind === 'drone' ? y - 130 : y - ew;
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: enemyKind,
    x: x + 440,
    y: ey,
    w: ew,
    h: ew,
    minX: x + 340,
    maxX: x + 600,
    baseY: ey,
  });

  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 160, y: y - 95 });
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 210, y: y - 115 });
  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 480, y: y - 140 });
  }
  ctx.x += 750; // 130px jumpable gap
}

function addChunkSeesawGap(ctx: SegmentContext, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 280, h: 300, kind: 'solid' });
  ctx.seesaws.push({
    id: nextId(ctx, 'ss'),
    pivotX: x + 455,
    pivotY: y - 10,
    width: 250,
    thickness: 20,
    maxAngle: 0.4,
  });
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 630, y, w: 300, h: 300, kind: 'solid' });
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 400, y: y - 65 });
  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 455, y: y - 135 });
  }
  ctx.x += 930;
}

function addChunkCrateSwitch(ctx: SegmentContext, gateKind: 'door' | 'laser', isMetal: boolean, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  const gateId = nextId(ctx, 'g');
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 720, h: 300, kind: 'solid' });
  ctx.crates.push({ id: nextId(ctx, 'cr'), x: x + 90, y: y - 54, w: 50, h: 50, isMetal });
  ctx.switches.push({ id: nextId(ctx, 'sw'), x: x + 310, y: y - 12, w: 66, h: 12, linkedGateId: gateId, latch: false });
  ctx.gates.push({ id: gateId, x: x + 560, y: y - 170, w: 24, h: 170, kind: gateKind });
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 280, y: y - 180, w: 240, h: 24, kind: 'oneway' });
  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 400, y: y - 235 });
  } else {
    ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 400, y: y - 230 });
  }
  ctx.x += 840;
}

function addChunkCrushers(ctx: SegmentContext, enemyKind: EnemyKind, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 760, h: 300, kind: 'solid' });
  // Ceiling beam supporting crushers
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 120, y: y - 260, w: 520, h: 36, kind: 'solid' });
  ctx.crushers.push({ id: nextId(ctx, 'cru'), x: x + 170, y: y - 224, w: 74, h: 74, travelY: 146, speed: 0.55, phase: 0 });
  ctx.crushers.push({ id: nextId(ctx, 'cru'), x: x + 390, y: y - 224, w: 74, h: 74, travelY: 146, speed: 0.55, phase: 0.5 });

  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 560, y: y - 110, w: 40, h: 110, kind: 'cracked' });
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: enemyKind,
    x: x + 290,
    y: y - 38,
    w: 38,
    h: 38,
    minX: x + 250,
    maxX: x + 380,
    baseY: y - 38,
  });

  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 580, y: y - 165 });
  }
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 320, y: y - 70 });
  ctx.x += 890;
}

function addChunkWindSky(ctx: SegmentContext, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 240, h: 300, kind: 'solid' });
  ctx.springs.push({ id: nextId(ctx, 'sp'), x: x + 170, y: y - 18, w: 48, h: 18, power: 780 });

  // Upward wind column
  ctx.windZones.push({ id: nextId(ctx, 'wz'), x: x + 260, y: y - 320, w: 180, h: 360, forceX: 120, forceY: -1280 });
  // Crumbling cloud ledges
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 460, y: y - 150, w: 140, h: 24, kind: 'crumbling' });
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 660, y: y - 190, w: 140, h: 24, kind: 'bounce' });
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: 'drone',
    x: x + 560,
    y: y - 270,
    w: 38,
    h: 38,
    minX: x + 450,
    maxX: x + 780,
    baseY: y - 270,
  });

  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 350, y: y - 260 });
  }
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 530, y: y - 200 });
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 860, y, w: 260, h: 300, kind: 'solid' });
  ctx.x += 1240;
}

function addChunkWaterSwim(ctx: SegmentContext, withStar: boolean, withSwitch: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  // Entry dock
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 220, h: 360, kind: 'solid' });
  // Underwater basin
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 220, y: y + 180, w: 740, h: 180, kind: 'solid' });
  ctx.waterZones.push({ id: nextId(ctx, 'wt'), x: x + 220, y: y - 20, w: 740, h: 200, currentX: 55 });

  // Sea mines & torpedo enemy
  ctx.hazards.push({ id: nextId(ctx, 'hz'), x: x + 410, y: y + 130, w: 36, h: 36, kind: 'mine' });
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: 'torpedo',
    x: x + 560,
    y: y + 55,
    w: 40,
    h: 32,
    minX: x + 450,
    maxX: x + 860,
    baseY: y + 55,
  });

  if (withSwitch) {
    const gId = nextId(ctx, 'wg');
    ctx.switches.push({ id: nextId(ctx, 'sw'), x: x + 650, y: y + 168, w: 68, h: 12, linkedGateId: gId, latch: true });
    ctx.gates.push({ id: gId, x: x + 900, y: y - 160, w: 24, h: 160, kind: 'door' });
  }

  // Exit dock
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 960, y, w: 260, h: 360, kind: 'solid' });
  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 580, y: y + 130 });
  }
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 360, y: y + 40 });
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 760, y: y + 40 });
  ctx.x += 1340;
}

function addChunkLavaGauntlet(ctx: SegmentContext, withStar: boolean, offsetPhase = 0) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 280, h: 300, kind: 'solid' });
  // Lava pit bridged by crumbling basalt & moving platform
  ctx.hazards.push({ id: nextId(ctx, 'hz'), x: x + 280, y: y + 120, w: 460, h: 180, kind: 'lava' });
  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 330, y: y + 10, w: 110, h: 24, kind: 'crumbling' });
  ctx.movingPlatforms.push({
    id: nextId(ctx, 'mp'),
    x1: x + 470,
    y1: y + 10,
    x2: x + 620,
    y2: y - 20,
    w: 110,
    h: 24,
    speed: 0.34,
    phase: offsetPhase,
  });

  ctx.platforms.push({ id: nextId(ctx, 'p'), x: x + 740, y, w: 420, h: 300, kind: 'solid' });
  ctx.flameJets.push({
    id: nextId(ctx, 'fj'),
    x: x + 840,
    y,
    w: 36,
    height: 150,
    period: 3.0,
    phase: offsetPhase,
    activeRatio: 0.4,
  });
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: 'ember',
    x: x + 980,
    y: y - 40,
    w: 40,
    h: 40,
    minX: x + 910,
    maxX: x + 1130,
    baseY: y - 40,
  });

  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 550, y: y - 110 });
  }
  ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 385, y: y - 45 });
  ctx.x += 1280;
}

function addChunkPendulumBridge(ctx: SegmentContext, hazardKind: 'spikes' | 'acid' | 'lava', enemyKind: EnemyKind, withStar: boolean) {
  const y = ctx.floorY;
  const x = ctx.x;
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 680, h: 300, kind: 'solid' });
  ctx.hazards.push({ id: nextId(ctx, 'hz'), x: x + 210, y: y - 18, w: 110, h: 18, kind: 'spikes' });
  ctx.pendulums.push({
    id: nextId(ctx, 'pen'),
    pivotX: x + 265,
    pivotY: y - 270,
    length: 195,
    maxAngle: 0.72,
    speed: 2.35,
    radius: 22,
  });
  if (hazardKind === 'acid' || hazardKind === 'lava') {
    ctx.hazards.push({ id: nextId(ctx, 'hz'), x: x + 680, y: y + 120, w: 130, h: 180, kind: hazardKind });
  }
  ctx.enemies.push({
    id: nextId(ctx, 'e'),
    kind: enemyKind,
    x: x + 460,
    y: y - 40,
    w: 40,
    h: 40,
    minX: x + 370,
    maxX: x + 640,
    baseY: y - 40,
  });
  if (withStar) {
    ctx.collectibles.push({ id: nextId(ctx, 's'), kind: 'star', x: x + 265, y: y - 160 });
  }
  ctx.x += 810;
}

interface BossSpec {
  name: string;
  themeColor: string;
  maxHp: number;
  spawnKind: EnemyKind;
}

const BOSS_SPECS: Record<number, BossSpec> = {
  5: { name: 'Çayır Devi Kare', themeColor: '#22c55e', maxHp: 5, spawnKind: 'patrol' },
  10: { name: 'Maden Kapısı Muhafızı', themeColor: '#f59e0b', maxHp: 6, spawnKind: 'armored' },
  15: { name: 'Yeraltı Elmas Kralı', themeColor: '#38bdf8', maxHp: 7, spawnKind: 'miner' },
  20: { name: 'Bulut Lordu', themeColor: '#e0f2fe', maxHp: 8, spawnKind: 'drone' },
  25: { name: 'Şelale Şövalyesi', themeColor: '#10b981', maxHp: 8, spawnKind: 'jumper' },
  30: { name: 'Derin Deniz Kraken Küpü', themeColor: '#06b6d4', maxHp: 9, spawnKind: 'torpedo' },
  35: { name: 'Volkan Baronu', themeColor: '#f97316', maxHp: 10, spawnKind: 'ember' },
  40: { name: 'Lav İmparatoru Küp', themeColor: '#ef4444', maxHp: 12, spawnKind: 'ember' },
};

function getWorldMeta(index: number): { worldIndex: number; worldName: string; biome: Biome } {
  if (index <= 5) return { worldIndex: 1, worldName: 'Yaz Çayırları', biome: 'meadow' };
  if (index <= 9) return { worldIndex: 2, worldName: 'Güneşli Kanyon', biome: 'canyon' };
  if (index <= 15) return { worldIndex: 3, worldName: 'Yeraltı Madeni', biome: 'cave' };
  if (index <= 20) return { worldIndex: 4, worldName: 'Gökyüzü Krallığı', biome: 'sky' };
  if (index <= 24) return { worldIndex: 5, worldName: 'Şelale Geçidi', biome: 'meadow' };
  if (index <= 30) return { worldIndex: 6, worldName: 'Su Dünyası', biome: 'water' };
  if (index <= 34) return { worldIndex: 7, worldName: 'Volkan Yolu', biome: 'canyon' };
  return { worldIndex: 8, worldName: 'Lav Krallığı', biome: 'lava' };
}

function addCheckpointAndSecret(ctx: SegmentContext, withSecret: boolean, bonusCoin = true) {
  const y = ctx.floorY;
  const x = ctx.x;
  // Wide safe resting island so checkpoint never sits near cliff edges, hazards, or enemies
  ctx.platforms.push({ id: nextId(ctx, 'p'), x, y, w: 240, h: 350, kind: 'solid' });
  ctx.checkpoints.push({ id: nextId(ctx, 'cp'), x: x + 120, y });

  if (withSecret) {
    // High hidden chest comfortably reachable from solid ground with double jump, zero overhead obstacles
    ctx.platforms.push({
      id: 'secret-ledge',
      x: x + 60,
      y: y - 168,
      w: 120,
      h: 22,
      kind: 'oneway',
    });
    ctx.collectibles.push({
      id: 'secret-chest',
      kind: 'chest',
      x: x + 120,
      y: y - 192,
    });
  } else if (bonusCoin) {
    ctx.collectibles.push({ id: nextId(ctx, 'c'), kind: 'coin', x: x + 120, y: y - 70 });
  }

  ctx.x += 350; // 110px clean jumpable gap
}

function buildBossLevel(index: number): LevelData {
  const meta = getWorldMeta(index);
  const spec = BOSS_SPECS[index];
  const floorY = 700;

  const platforms: Platform[] = [
    { id: 'bf', x: 0, y: floorY, w: 1950, h: 200, kind: 'solid' },
    { id: 'bw1', x: 350, y: 260, w: 32, h: 260, kind: 'solid' },
    { id: 'bp1', x: 470, y: 540, w: 190, h: 24, kind: 'bounce' },
    { id: 'bp2', x: 1290, y: 540, w: 190, h: 24, kind: 'bounce' },
    { id: 'bp3', x: 870, y: 420, w: 220, h: 24, kind: 'oneway' },
  ];

  const waterZones: WaterZone[] =
    meta.biome === 'water'
      ? [{ id: 'bwz', x: 400, y: 550, w: 1200, h: 150, currentX: 0 }]
      : [];

  const windZones: WindZone[] =
    meta.biome === 'sky'
      ? [{ id: 'bwind', x: 910, y: 220, w: 140, h: 190, forceX: 0, forceY: -860 }]
      : [];

  const flameJets: Omit<FlameJet, 'state'>[] =
    meta.biome === 'lava'
      ? [
          { id: 'bfj1', x: 740, y: floorY, w: 34, height: 140, period: 4.5, phase: 0, activeRatio: 0.3 },
          { id: 'bfj2', x: 1180, y: floorY, w: 34, height: 140, period: 4.5, phase: 2.2, activeRatio: 0.3 },
        ]
      : [];

  const bossPowerUp: Collectible['kind'] =
    index === 35 || index === 40
      ? 'power_fire'
      : index % 2 === 0
        ? 'power_fire'
        : 'power_shield';

  return {
    id: `level-${index}`,
    index,
    worldIndex: meta.worldIndex,
    worldName: meta.worldName,
    name: `${spec.name} (Boss)`,
    subtitle: `${meta.worldName} Final Savaşı`,
    biome: meta.biome,
    width: 1950,
    height: 900,
    spawn: { x: 110, y: 620 },
    goal: { x: 1790, y: 600, w: 68, h: 100 },
    tutorialHint: 'Boss duvara çarpıp sersemlediğinde kafasına Sert İniş (S/↓) yap! Ateş veya Kalkan güçlendirmesini al.',
    platforms,
    slopes: [],
    movingPlatforms: [],
    seesaws: [],
    crates: [],
    springs: [],
    switches: [],
    gates: [{ id: 'boss-gate', x: 1640, y: 320, w: 28, h: 380, kind: 'laser', defaultOpen: false }],
    hazards: [],
    waterZones,
    windZones,
    flameJets,
    pendulums: [],
    enemies: [],
    collectibles: [
      { id: 'bc1', kind: 'heart', x: 220, y: 640 },
      { id: 'bc2', kind: bossPowerUp, x: 300, y: 640 },
      { id: 'bc3', kind: 'star', x: 565, y: 450 },
      { id: 'bc4', kind: 'star', x: 980, y: 340 },
      { id: 'bc5', kind: 'star', x: 1385, y: 450 },
    ],
    checkpoints: [{ id: 'bcp', x: 290, y: floorY }],
    boss: {
      name: spec.name,
      themeColor: spec.themeColor,
      x: 1180,
      y: floorY - 92,
      arenaMinX: 400,
      arenaMaxX: 1620,
      floorY,
      maxHp: spec.maxHp,
      spawnKind: spec.spawnKind,
    },
  };
}

function buildStandardLevel(index: number): LevelData {
  const meta = getWorldMeta(index);
  const ctx: SegmentContext = {
    x: 420,
    floorY: 650,
    platforms: [{ id: 'start', x: 0, y: 650, w: 420, h: 350, kind: 'solid' }],
    slopes: [],
    movingPlatforms: [],
    seesaws: [],
    crates: [],
    springs: [],
    switches: [],
    gates: [],
    hazards: [],
    waterZones: [],
    windZones: [],
    crushers: [],
    flameJets: [],
    pendulums: [],
    enemies: [],
    collectibles: [
      { id: 'init-c1', kind: 'coin', x: 200, y: 600 },
      { id: 'init-pu', kind: pickPowerUp(index), x: 300, y: 600 },
    ],
    checkpoints: [],
    uid: 1,
  };

  const alt = index % 2 === 0;

  if (meta.biome === 'meadow') {
    const isWaterfall = index >= 21;
    if (isWaterfall) {
      if (alt) {
        addChunkWaterSwim(ctx, true, false);
        addChunkRampAndEnemy(ctx, 'freezer', true);
      } else {
        addChunkRampAndEnemy(ctx, 'pouncer', true);
        addChunkWaterSwim(ctx, true, false);
      }
      addCheckpointAndSecret(ctx, true);
      addChunkCrateSwitch(ctx, 'door', false, false);
      addChunkPendulumBridge(ctx, 'spikes', alt ? 'charger' : 'jumper', true);
    } else {
      if (alt) {
        addChunkSeesawGap(ctx, true);
        addChunkRampAndEnemy(ctx, index === 2 ? 'pouncer' : 'jumper', true);
      } else {
        addChunkRampAndEnemy(ctx, index === 1 ? 'patrol' : 'shooter', true);
        addChunkSeesawGap(ctx, true);
      }
      addCheckpointAndSecret(ctx, true);
      addChunkCrateSwitch(ctx, 'door', false, false);
      addChunkPendulumBridge(
        ctx,
        'spikes',
        index === 1 ? 'jumper' : index === 2 ? 'splitter' : index === 4 ? 'pouncer' : 'armored',
        true
      );
    }
  } else if (meta.biome === 'canyon') {
    const isVolcano = index >= 31;
    if (alt) {
      addChunkPendulumBridge(ctx, isVolcano ? 'lava' : 'spikes', isVolcano ? 'teleporter' : 'armored', true);
      addChunkRampAndEnemy(ctx, isVolcano ? 'charger' : 'shooter', true);
    } else {
      addChunkRampAndEnemy(ctx, isVolcano ? 'charger' : 'pouncer', true);
      addChunkPendulumBridge(ctx, isVolcano ? 'lava' : 'spikes', isVolcano ? 'teleporter' : 'armored', true);
    }
    addCheckpointAndSecret(ctx, true);
    addChunkCrushers(ctx, isVolcano ? 'ember' : 'splitter', false);
    addChunkCrateSwitch(ctx, 'laser', true, true);
  } else if (meta.biome === 'cave') {
    if (alt) {
      addChunkCrateSwitch(ctx, 'laser', true, true);
      addChunkCrushers(ctx, 'miner', true);
    } else {
      addChunkCrushers(ctx, 'teleporter', true);
      addChunkCrateSwitch(ctx, 'laser', true, true);
    }
    addCheckpointAndSecret(ctx, true);
    addChunkPendulumBridge(ctx, 'lava', alt ? 'charger' : 'armored', false);
    addChunkRampAndEnemy(ctx, index >= 13 ? 'pouncer' : 'miner', true);
  } else if (meta.biome === 'sky') {
    if (alt) {
      addChunkRampAndEnemy(ctx, 'freezer', false);
      addChunkWindSky(ctx, true);
    } else {
      addChunkWindSky(ctx, true);
      addChunkRampAndEnemy(ctx, 'pouncer', false);
    }
    addCheckpointAndSecret(ctx, true);
    addChunkWindSky(ctx, true);
    addChunkPendulumBridge(ctx, 'spikes', alt ? 'teleporter' : 'shooter', true);
  } else if (meta.biome === 'water') {
    if (alt) {
      addChunkWaterSwim(ctx, true, true);
      addChunkRampAndEnemy(ctx, 'freezer', true);
      addCheckpointAndSecret(ctx, true);
      addChunkWaterSwim(ctx, true, false);
    } else {
      addChunkWaterSwim(ctx, true, false);
      addCheckpointAndSecret(ctx, true);
      addChunkWaterSwim(ctx, true, true);
      addChunkRampAndEnemy(ctx, 'pouncer', true);
    }
  } else {
    // lava
    if (alt) {
      addChunkCrushers(ctx, 'charger', true);
      addChunkLavaGauntlet(ctx, true, 0.3);
      addCheckpointAndSecret(ctx, true);
      addChunkLavaGauntlet(ctx, true, 1.4);
    } else {
      addChunkLavaGauntlet(ctx, true, 0);
      addCheckpointAndSecret(ctx, true);
      addChunkCrushers(ctx, 'pouncer', true);
      addChunkLavaGauntlet(ctx, true, 1.2);
    }
  }

  // Final platform + clue scroll + heart + goal
  ctx.platforms.push({ id: 'end-plat', x: ctx.x, y: ctx.floorY, w: 460, h: 350, kind: 'solid' });
  ctx.collectibles.push({ id: 'level-clue', kind: 'clue', x: ctx.x + 70, y: ctx.floorY - 46 });
  ctx.collectibles.push({ id: 'end-heart', kind: 'heart', x: ctx.x + 150, y: ctx.floorY - 50 });

  const totalWidth = ctx.x + 460;

  const hints: Record<Biome, string> = {
    meadow: 'Yaz Çayırları: Rampalarda hızlan, kutuları it ve güçlendirmeleri topla!',
    canyon: 'Kanyon: Sarkaçlara ve ezicilere dikkat et. Demir Mod (E) ile zırhlıları ez!',
    cave: 'Yeraltı Madeni: Maden ezicilerinden kaç, çatlak duvarları Atılma (Shift) ile kır!',
    sky: 'Gökyüzü Krallığı: Rüzgar akımlarından yararlan, çöken bulutlarda hızlı ol!',
    water: 'Su Dünyası: Suda Space ile yüz! Dibe batmak ve anahtara basmak için Demir Mod (E) kullan.',
    lava: 'Lav Krallığı: Ateş gayzerlerini izle! Ateş Gücü (Turuncu küre) seni lavdan ve alevlerden korur.',
  };

  return {
    id: `level-${index}`,
    index,
    worldIndex: meta.worldIndex,
    worldName: meta.worldName,
    name: `${meta.worldName} ${index}`,
    subtitle: `Bölüm ${index} · ${meta.worldName}`,
    biome: meta.biome,
    width: totalWidth,
    height: 980,
    spawn: { x: 100, y: ctx.floorY - 60 },
    goal: { x: totalWidth - 150, y: ctx.floorY - 100, w: 64, h: 100 },
    tutorialHint: hints[meta.biome],
    platforms: ctx.platforms,
    slopes: ctx.slopes,
    movingPlatforms: ctx.movingPlatforms,
    seesaws: ctx.seesaws,
    crates: ctx.crates,
    springs: ctx.springs,
    switches: ctx.switches,
    gates: ctx.gates,
    hazards: ctx.hazards,
    waterZones: ctx.waterZones,
    windZones: ctx.windZones,
    crushers: ctx.crushers,
    flameJets: ctx.flameJets,
    pendulums: ctx.pendulums,
    enemies: ctx.enemies,
    collectibles: ctx.collectibles,
    checkpoints: ctx.checkpoints,
  };
}

export const BUILTIN_LEVELS: LevelData[] = Array.from({ length: 40 }, (_, i) => {
  const num = i + 1;
  if (BOSS_SPECS[num]) {
    return buildBossLevel(num);
  }
  return buildStandardLevel(num);
});

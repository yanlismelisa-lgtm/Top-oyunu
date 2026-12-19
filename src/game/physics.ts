import { sound } from './audio';
import { t } from './i18n';
import {
  Boss,
  Crate,
  Enemy,
  EnemyBehavior,
  GameWorld,
  InputState,
  Language,
  LevelData,
  MovingPlatform,
  PowerUpKind,
  Player,
  Seesaw,
  Slope,
} from './types';

const GRAVITY = 1550;
const BASE_ACCEL = 1850;
const AIR_ACCEL = 1350;
const MAX_SPEED_NORMAL = 365;
const MAX_SPEED_HEAVY = 295;
const JUMP_VEL_NORMAL = 595;
const JUMP_VEL_HEAVY = 495;
const DOUBLE_JUMP_VEL = 525;
const DASH_SPEED = 770;
const DASH_DURATION = 0.17;
const DASH_COOLDOWN = 0.95;
const GROUND_POUND_SPEED = 990;

export function createWorldFromLevel(level: LevelData): GameWorld {
  const player: Player = {
    x: level.spawn.x,
    y: level.spawn.y,
    vx: 0,
    vy: 0,
    radius: 20,
    rotation: 0,
    angularVel: 0,
    squashX: 1,
    squashY: 1,
    isGrounded: false,
    inWater: false,
    coyoteTime: 0,
    jumpBuffer: 0,
    jumpsLeft: 2,
    maxJumps: 2,
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: 1,
    isGroundPounding: false,
    form: 'normal',
    invulnTimer: 0,
    chillTimer: 0,
    health: 3,
    maxHealth: 3,
    checkpointX: level.spawn.x,
    checkpointY: level.spawn.y,
    facing: 1,
    blinkTimer: 2.5,
    trail: [],
    powerUps: {
      shield: 0,
      magnet: 0,
      speed: 0,
      fire: 0,
    },
  };

  const movingPlatforms: MovingPlatform[] = level.movingPlatforms.map((mp) => ({
    ...mp,
    x: mp.x1,
    y: mp.y1,
    vx: 0,
    vy: 0,
    t: mp.phase ?? 0,
  }));

  const seesaws: Seesaw[] = level.seesaws.map((s) => ({
    ...s,
    angle: 0,
    angularVel: 0,
  }));

  const crates: Crate[] = level.crates.map((c) => ({
    ...c,
    vx: 0,
    vy: 0,
    isGrounded: false,
  }));

  const springs = level.springs.map((sp) => ({
    ...sp,
    compressTimer: 0,
  }));

  const switches = level.switches.map((sw) => ({
    ...sw,
    pressed: false,
  }));

  const gates = level.gates.map((g) => ({
    ...g,
    openAmount: g.defaultOpen ? 1 : 0,
  }));

  const crushers = (level.crushers ?? []).map((cr) => ({
    ...cr,
    currentY: cr.y,
  }));

  const flameJets = (level.flameJets ?? []).map((fj) => ({
    ...fj,
    state: 'idle' as const,
  }));

  const pendulums = level.pendulums.map((p) => {
    const angle = Math.sin(p.phase ?? 0) * p.maxAngle;
    return {
      ...p,
      angle,
      bobX: p.pivotX + Math.sin(angle) * p.length,
      bobY: p.pivotY + Math.cos(angle) * p.length,
    };
  });

  const behaviorPool: EnemyBehavior[] = ['erratic', 'hopper', 'stalker', 'steady'];
  const enemies: Enemy[] = level.enemies.map((e, idx) => {
    const baseSpeed =
      e.kind === 'drone'
        ? 105
        : e.kind === 'miner'
          ? 118
          : e.kind === 'torpedo'
            ? 110
            : e.kind === 'pouncer'
              ? 82
              : e.kind === 'shooter' || e.kind === 'freezer' || e.kind === 'teleporter'
                ? 58
                : e.kind === 'charger'
                  ? 72
                  : e.kind === 'splitter'
                    ? 78
                    : 92;
    const maxHp =
      e.kind === 'armored' || e.kind === 'miner' || e.kind === 'freezer' ? 2 : 1;
    const behavior: EnemyBehavior =
      e.behavior ??
      (e.kind === 'drone' || e.kind === 'torpedo'
        ? 'steady'
        : behaviorPool[(level.index + idx) % behaviorPool.length]);
    return {
      ...e,
      vx: baseSpeed,
      vy: 0,
      alive: true,
      jumpTimer: 0.75 + (idx % 3) * 0.45,
      squash: 1,
      facing: 1,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      behavior,
      reverseTimer: 1.3 + (idx % 4) * 0.55,
      pauseTimer: 0,
      abilityTimer: 1.1 + (idx % 4) * 0.45,
      abilityState: 'idle',
    };
  });

  const collectibles = level.collectibles.map((col, idx) => ({
    ...col,
    collected: false,
    bobOffset: idx * 0.7,
  }));

  const checkpoints = level.checkpoints.map((cp) => ({
    ...cp,
    activated: false,
  }));

  let boss: Boss | null = null;
  if (level.boss) {
    boss = {
      active: true,
      name: level.boss.name,
      themeColor: level.boss.themeColor,
      x: level.boss.x,
      y: level.boss.y,
      w: 92,
      h: 92,
      vx: 0,
      vy: 0,
      hp: level.boss.maxHp,
      maxHp: level.boss.maxHp,
      state: 'idle',
      stateTimer: 1.4,
      facing: -1,
      hitFlash: 0,
      arenaMinX: level.boss.arenaMinX,
      arenaMaxX: level.boss.arenaMaxX,
      floorY: level.boss.floorY,
      spawnKind: level.boss.spawnKind ?? 'patrol',
    };
  }

  const totalStars = collectibles.filter((c) => c.kind === 'star').length;

  return {
    levelId: level.id,
    levelIndex: level.index,
    levelName: level.name,
    biome: level.biome,
    width: level.width,
    height: level.height,
    time: 0,
    score: 0,
    coinsCollected: 0,
    starsCollected: 0,
    totalStars,
    keysCollected: 0,
    chestsOpened: 0,
    cluesCollected: 0,
    kidsRescued: 0,
    bossCageOpen: false,
    combo: 0,
    comboTimer: 0,
    status: 'playing',
    shakeTime: 0,
    shakeIntensity: 0,
    camera: { x: Math.max(0, player.x - 400), y: Math.max(0, player.y - 300) },
    goal: { ...level.goal },
    player,
    platforms: level.platforms.map((p) => ({ ...p, broken: false })),
    slopes: level.slopes.map((s) => ({ ...s })),
    movingPlatforms,
    seesaws,
    crates,
    springs,
    switches,
    gates,
    hazards: level.hazards.map((h) => ({ ...h })),
    waterZones: (level.waterZones ?? []).map((w) => ({ ...w })),
    windZones: (level.windZones ?? []).map((w) => ({ ...w })),
    crushers,
    flameJets,
    pendulums,
    enemies,
    projectiles: [],
    boss,
    collectibles,
    checkpoints,
    particles: [],
    floatingTexts: [],
    tutorialHint: level.tutorialHint,
  };
}

function spawnParticles(
  world: GameWorld,
  x: number,
  y: number,
  count: number,
  color: string,
  opts?: {
    speed?: number;
    size?: number;
    life?: number;
    gravity?: number;
    shape?: 'circle' | 'square' | 'ring';
    upwardBias?: number;
  }
) {
  const speed = opts?.speed ?? 180;
  const size = opts?.size ?? 5;
  const life = opts?.life ?? 0.45;
  const gravity = opts?.gravity ?? 420;
  const shape = opts?.shape ?? 'circle';
  const upwardBias = opts?.upwardBias ?? 60;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random() * 0.65) * speed;
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - upwardBias,
      size: size * (0.65 + Math.random() * 0.7),
      color,
      alpha: 1,
      life,
      maxLife: life,
      gravity,
      shape,
    });
  }
}

function addFloatingText(world: GameWorld, x: number, y: number, text: string, color: string) {
  world.floatingTexts.push({
    x,
    y,
    vy: -55,
    text,
    color,
    life: 0.95,
    maxLife: 0.95,
  });
}

function triggerShake(world: GameWorld, intensity: number, duration: number) {
  world.shakeIntensity = Math.max(world.shakeIntensity, intensity);
  world.shakeTime = Math.max(world.shakeTime, duration);
}

function addScore(world: GameWorld, base: number, x: number, y: number, label?: string) {
  world.combo = world.comboTimer > 0 ? Math.min(8, world.combo + 1) : 1;
  world.comboTimer = 2.6;
  const pts = base * world.combo;
  world.score += pts;
  const text = label ? `${label} +${pts}` : world.combo > 1 ? `+${pts} (x${world.combo})` : `+${pts}`;
  addFloatingText(world, x, y - 16, text, world.combo > 1 ? '#fbbf24' : '#ffffff');
}

function hurtPlayer(world: GameWorld, knockX = 0, knockY = -360, bypassShield = false) {
  const p = world.player;
  if (p.invulnTimer > 0 || world.status !== 'playing') return;

  if (!bypassShield && p.powerUps.shield > 0) {
    p.powerUps.shield = 0;
    p.invulnTimer = 1.0;
    p.vx = knockX !== 0 ? knockX : -p.facing * 200;
    p.vy = knockY * 0.75;
    sound.shieldBlock();
    triggerShake(world, 6, 0.2);
    spawnParticles(world, p.x, p.y, 18, '#38bdf8', { speed: 250, size: 5, life: 0.4 });
    addFloatingText(world, p.x, p.y - 26, 'KALKAN KORUDU!', '#38bdf8');
    return;
  }

  p.health -= 1;
  p.invulnTimer = 1.4;
  p.isGroundPounding = false;
  p.dashTimer = 0;
  sound.hurt();
  triggerShake(world, 9, 0.25);
  spawnParticles(world, p.x, p.y, 16, '#ef4444', { speed: 260, size: 6, life: 0.5 });

  if (p.health <= 0) {
    world.status = 'lost';
    return;
  }

  p.vx = knockX !== 0 ? knockX : -p.facing * 240;
  p.vy = knockY;
  p.squashX = 1.3;
  p.squashY = 0.72;
}

function respawnAtCheckpoint(world: GameWorld) {
  const p = world.player;
  p.health -= 1;
  sound.hurt();
  triggerShake(world, 9, 0.25);
  spawnParticles(world, p.x, p.y, 18, '#ef4444', { speed: 260, size: 6, life: 0.5 });

  if (p.health <= 0) {
    world.status = 'lost';
    return;
  }

  p.x = p.checkpointX;
  p.y = p.checkpointY - 12;
  p.vx = 0;
  p.vy = 0;
  p.dashTimer = 0;
  p.isGroundPounding = false;
  p.invulnTimer = 1.6;
}

function resolveCircleAABB(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { hit: boolean; nx: number; ny: number; pen: number } {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= r * r) {
    return { hit: false, nx: 0, ny: 0, pen: 0 };
  }

  const dist = Math.sqrt(distSq);
  if (dist > 0.0001) {
    return { hit: true, nx: dx / dist, ny: dy / dist, pen: r - dist };
  }

  const left = cx - rx;
  const right = rx + rw - cx;
  const top = cy - ry;
  const bottom = ry + rh - cy;
  const min = Math.min(left, right, top, bottom);
  if (min === top) return { hit: true, nx: 0, ny: -1, pen: r + top };
  if (min === bottom) return { hit: true, nx: 0, ny: 1, pen: r + bottom };
  if (min === left) return { hit: true, nx: -1, ny: 0, pen: r + left };
  return { hit: true, nx: 1, ny: 0, pen: r + right };
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { x: number; y: number } {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 0.00001) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return { x: ax + t * abx, y: ay + t * aby };
}

function resolveCircleSlope(
  cx: number,
  cy: number,
  r: number,
  slope: Slope
): { hit: boolean; nx: number; ny: number; pen: number } {
  let p1: [number, number];
  let p2: [number, number];
  let p3: [number, number];
  if (slope.dir === 'up-right') {
    p1 = [slope.x, slope.y + slope.h];
    p2 = [slope.x + slope.w, slope.y + slope.h];
    p3 = [slope.x + slope.w, slope.y];
  } else {
    p1 = [slope.x, slope.y];
    p2 = [slope.x, slope.y + slope.h];
    p3 = [slope.x + slope.w, slope.y + slope.h];
  }

  const edges: Array<[[number, number], [number, number]]> = [
    [p1, p2],
    [p2, p3],
    [p3, p1],
  ];

  let bestDistSq = Infinity;
  let bestPt = { x: cx, y: cy };

  for (const [a, b] of edges) {
    const pt = closestPointOnSegment(cx, cy, a[0], a[1], b[0], b[1]);
    const dx = cx - pt.x;
    const dy = cy - pt.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestPt = pt;
    }
  }

  if (bestDistSq >= r * r) {
    return { hit: false, nx: 0, ny: 0, pen: 0 };
  }

  const dist = Math.sqrt(bestDistSq);
  if (dist > 0.0001) {
    return {
      hit: true,
      nx: (cx - bestPt.x) / dist,
      ny: (cy - bestPt.y) / dist,
      pen: r - dist,
    };
  }
  return { hit: true, nx: 0, ny: -1, pen: r };
}

function defeatEnemy(world: GameWorld, enemy: Enemy, label?: string, preventSplit = false) {
  if (!enemy.alive) return;
  enemy.alive = false;
  const ex = enemy.x + enemy.w / 2;
  const ey = enemy.y + enemy.h / 2;

  const colorMap: Record<string, string> = {
    ember: '#f97316',
    torpedo: '#06b6d4',
    splitter: '#22c55e',
    freezer: '#38bdf8',
    teleporter: '#a855f7',
    shooter: '#f59e0b',
    charger: '#ef4444',
    pouncer: '#ec4899',
  };

  sound.stomp();
  spawnParticles(world, ex, ey, 16, colorMap[enemy.kind] ?? '#1e293b', {
    speed: 240,
    size: 7,
    shape: 'square',
  });

  const pts =
    enemy.kind === 'armored' || enemy.kind === 'ember' || enemy.kind === 'charger'
      ? 220
      : enemy.kind === 'pouncer' || enemy.kind === 'freezer' || enemy.kind === 'teleporter'
        ? 160
        : enemy.isMini
          ? 80
          : 120;
  addScore(world, pts, ex, enemy.y, label);

  if (enemy.kind === 'splitter' && !enemy.isMini && !preventSplit) {
    sound.enemySplit();
    addFloatingText(world, ex, enemy.y - 24, 'x2!', '#4ade80');
    const miniSize = 26;
    const miniBaseY = enemy.baseY + (enemy.h - miniSize);
    [-1, 1].forEach((dir, i) => {
      world.enemies.push({
        id: `${enemy.id}-mini-${i}-${Date.now()}`,
        kind: 'splitter',
        x: Math.max(enemy.minX, Math.min(enemy.maxX - miniSize, ex - miniSize / 2 + dir * 16)),
        y: Math.min(miniBaseY, enemy.y),
        w: miniSize,
        h: miniSize,
        vx: dir * 145,
        vy: -300,
        minX: enemy.minX,
        maxX: enemy.maxX,
        baseY: miniBaseY,
        alive: true,
        hp: 1,
        maxHp: 1,
        behavior: 'erratic',
        reverseTimer: 1.1 + i * 0.4,
        jumpTimer: 0.65 + i * 0.35,
        squash: 1.25,
        facing: dir > 0 ? 1 : -1,
        isMini: true,
      });
    });
  }
}

function handleSurfaceLanding(world: GameWorld, player: Player, ny: number, isBouncePad = false) {
  if (ny >= -0.45) return;

  const impactSpeed = Math.abs(player.vy);

  if (player.isGroundPounding) {
    player.isGroundPounding = false;
    sound.slamImpact();
    triggerShake(world, 11, 0.28);
    spawnParticles(world, player.x, player.y + player.radius, 18, '#f59e0b', {
      speed: 280,
      size: 6,
      life: 0.45,
      upwardBias: 90,
    });
    world.particles.push({
      x: player.x,
      y: player.y + player.radius,
      vx: 0,
      vy: 0,
      size: 16,
      color: '#fbbf24',
      alpha: 0.9,
      life: 0.3,
      maxLife: 0.3,
      gravity: 0,
      shape: 'ring',
    });

    for (const enemy of [...world.enemies]) {
      if (!enemy.alive) continue;
      const ex = enemy.x + enemy.w / 2;
      const ey = enemy.y + enemy.h / 2;
      const dist = Math.hypot(ex - player.x, ey - player.y);
      if (dist < 155) {
        defeatEnemy(world, enemy, 'ŞOK!');
      }
    }
  } else if (impactSpeed > 220 && !player.inWater) {
    const intensity = Math.min(0.32, impactSpeed / 1600);
    player.squashX = 1 + intensity;
    player.squashY = 1 - intensity * 0.85;
    spawnParticles(world, player.x, player.y + player.radius, 5, '#cbd5e1', {
      speed: 90,
      size: 4,
      life: 0.28,
      gravity: 160,
      upwardBias: 35,
    });
  }

  player.isGrounded = true;
  player.coyoteTime = 0.11;
  player.jumpsLeft = player.maxJumps;

  if (isBouncePad) {
    player.vy = -Math.max(670, impactSpeed * 1.12);
    player.isGrounded = false;
    player.jumpsLeft = 1;
    player.squashX = 0.72;
    player.squashY = 1.32;
    sound.spring();
    spawnParticles(world, player.x, player.y + player.radius, 10, '#a855f7', {
      speed: 180,
      size: 5,
      life: 0.35,
    });
  }
}

export function reviveWorld(world: GameWorld, lang: Language = 'tr'): void {
  const p = world.player;
  p.health = p.maxHealth;
  p.x = p.checkpointX;
  p.y = p.checkpointY - 14;
  p.vx = 0;
  p.vy = 0;
  p.dashTimer = 0;
  p.isGroundPounding = false;
  p.chillTimer = 0;
  p.invulnTimer = 2.2;
  world.status = 'playing';

  for (const plat of world.platforms) {
    if (plat.kind === 'crumbling') {
      plat.broken = false;
      plat.crumbleTimer = undefined;
      plat.respawnTimer = undefined;
    }
  }

  sound.powerUp();
  spawnParticles(world, p.x, p.y, 24, '#f43f5e', {
    speed: 220,
    size: 6,
    life: 0.55,
    upwardBias: 80,
  });
  const msg =
    lang === 'tr'
      ? '3 CAN DOLDU!'
      : lang === 'ru'
        ? '3 СЕРДЦА ВОССТАНОВЛЕНЫ!'
        : t(lang).hud.adRefillReward.toUpperCase();
  addFloatingText(world, p.x, p.y - 32, msg, '#fb7185');
}

export function stepWorld(
  world: GameWorld,
  input: InputState,
  rawDt: number,
  lang: Language = 'tr'
) {
  if (world.status !== 'playing') return;

  const dictHud = t(lang).hud;
  const uiFx =
    lang === 'tr'
      ? {
          ironMode: 'DEMİR MOD',
          normalMode: 'NORMAL MOD',
          shieldBlocked: 'KALKAN KORUDU!',
          frozen: 'BUZLANDIN!',
          bossDefeated: 'BOSS YENİLDİ!',
          keyDropped: 'ANAHTAR DÜŞTÜ!',
          allKidsSaved: 'TÜM ÇOCUKLAR KURTARILDI!',
          kidsSaved: (n: number) => `+${n} ÇOCUK KURTULDU!`,
          starLabel: '★ YILDIZ',
          heartLabel: '+1 CAN',
          chestLabel: 'GİZLİ SANDIK! +1★ +15 Altın',
          keyLabel: 'ALTIN ANAHTAR +1!',
          clueLabel: 'İPUCU BULUNDU!',
          shieldOn: 'KALKAN AKTİF!',
          magnetOn: 'MIKNATIS AKTİF!',
          speedOn: 'TURBO HIZ!',
          fireOn: 'ATEŞ GÜCÜ!',
          checkpoint: 'KAYIT NOKTASI',
        }
      : lang === 'ru'
        ? {
            ironMode: 'ЖЕЛЕЗНЫЙ РЕЖИМ',
            normalMode: 'ОБЫЧНЫЙ РЕЖИМ',
            shieldBlocked: 'ЩИТ СПАС!',
            frozen: 'ЗАМОРОЖЕН!',
            bossDefeated: 'БОСС ПОВЕРЖЕН!',
            keyDropped: 'КЛЮЧ ВЫПАЛ!',
            allKidsSaved: 'ВСЕ ДЕТИ СПАСЕНЫ!',
            kidsSaved: (n: number) => `+${n} ДЕТЕЙ СПАСЕНО!`,
            starLabel: '★ ЗВЕЗДА',
            heartLabel: '+1 СЕРДЦЕ',
            chestLabel: 'СЕКРЕТНЫЙ СУНДУК! +1★ +15 Монет',
            keyLabel: 'ЗОЛОТОЙ КЛЮЧ +1!',
            clueLabel: 'УЛИКА НАЙДЕНА!',
            shieldOn: 'ЩИТ АКТИВЕН!',
            magnetOn: 'МАГНИТ АКТИВЕН!',
            speedOn: 'ТУРБО СКОРОСТЬ!',
            fireOn: 'СИЛА ОГНЯ!',
            checkpoint: 'КОНТРОЛЬНАЯ ТОЧКА',
          }
        : {
            ironMode: dictHud.ironMode.toUpperCase(),
            normalMode: dictHud.normalMode.toUpperCase(),
            shieldBlocked: `${dictHud.powerLabels.shield.toUpperCase()}!`,
            frozen: '❄',
            bossDefeated: dictHud.floating.bossDefeated,
            keyDropped: dictHud.floating.keyDropped,
            allKidsSaved: dictHud.floating.finalKidsFreed,
            kidsSaved: (n: number) => dictHud.kidsFreedBadge(n),
            starLabel: '★',
            heartLabel: '+1 ♥',
            chestLabel: dictHud.chestBadge(1),
            keyLabel: dictHud.bossKeyBadge(1),
            clueLabel: dictHud.floating.clueFound,
            shieldOn: `${dictHud.powerLabels.shield.toUpperCase()}!`,
            magnetOn: `${dictHud.powerLabels.magnet.toUpperCase()}!`,
            speedOn: `${dictHud.powerLabels.speed.toUpperCase()}!`,
            fireOn: `${dictHud.powerLabels.fire.toUpperCase()}!`,
            checkpoint: 'CHECKPOINT',
          };

  const dt = Math.min(rawDt, 0.033);
  world.time += dt;

  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  if (world.shakeTime > 0) {
    world.shakeTime -= dt;
    if (world.shakeTime <= 0) world.shakeIntensity = 0;
  }

  const player = world.player;

  // Power-up countdowns
  (Object.keys(player.powerUps) as PowerUpKind[]).forEach((k) => {
    if (player.powerUps[k] > 0) {
      player.powerUps[k] = Math.max(0, player.powerUps[k] - dt);
    }
  });

  const hasSpeedBoost = player.powerUps.speed > 0;
  const hasFirePower = player.powerUps.fire > 0;
  const hasMagnet = player.powerUps.magnet > 0;

  if (hasFirePower && Math.random() < 0.45) {
    spawnParticles(world, player.x, player.y, 1, '#f97316', {
      speed: 70,
      size: 4,
      life: 0.25,
      gravity: -80,
      upwardBias: 30,
    });
  }

  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  if (player.chillTimer > 0) {
    player.chillTimer = Math.max(0, player.chillTimer - dt);
    if (Math.random() < 0.22) {
      spawnParticles(world, player.x, player.y, 1, '#7dd3fc', {
        speed: 35,
        size: 3.5,
        life: 0.35,
        gravity: 40,
      });
    }
  }
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.coyoteTime > 0) player.coyoteTime -= dt;
  if (player.jumpBuffer > 0) player.jumpBuffer -= dt;

  player.blinkTimer -= dt;
  if (player.blinkTimer < -0.14) {
    player.blinkTimer = 2.2 + Math.random() * 2.5;
  }

  player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
  player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

  // Water detection
  const wasInWater = player.inWater;
  let activeWater: (typeof world.waterZones)[0] | null = null;
  for (const wz of world.waterZones) {
    if (
      player.x + player.radius > wz.x &&
      player.x - player.radius < wz.x + wz.w &&
      player.y + player.radius > wz.y &&
      player.y - player.radius < wz.y + wz.h
    ) {
      activeWater = wz;
      break;
    }
  }
  player.inWater = Boolean(activeWater);

  if (player.inWater && !wasInWater) {
    sound.splash();
    spawnParticles(world, player.x, player.y, 12, '#7dd3fc', { speed: 150, size: 4, life: 0.35 });
    player.isGroundPounding = false;
  }
  if (player.inWater && Math.random() < 0.08) {
    spawnParticles(world, player.x, player.y - 10, 1, '#bae6fd', {
      speed: 25,
      size: 3,
      life: 0.55,
      gravity: -110,
      upwardBias: 20,
    });
  }

  // Form toggle (Normal <-> Heavy Metal)
  if (input.toggleFormPressed) {
    player.form = player.form === 'normal' ? 'heavy' : 'normal';
    sound.formShift(player.form === 'heavy');
    player.squashX = 1.25;
    player.squashY = 0.78;
    spawnParticles(
      world,
      player.x,
      player.y,
      12,
      player.form === 'heavy' ? '#94a3b8' : '#ef4444',
      { speed: 190, size: 5, life: 0.35 }
    );
    addFloatingText(
      world,
      player.x,
      player.y - 28,
      player.form === 'heavy' ? uiFx.ironMode : uiFx.normalMode,
      player.form === 'heavy' ? '#cbd5e1' : '#fca5a5'
    );
  }

  if (input.jumpPressed) {
    player.jumpBuffer = 0.13;
  }

  // Dash initiation
  if (input.dashPressed && player.dashCooldown <= 0 && player.dashTimer <= 0) {
    player.dashTimer = DASH_DURATION;
    player.dashCooldown = hasSpeedBoost ? DASH_COOLDOWN * 0.5 : DASH_COOLDOWN;
    player.isGroundPounding = false;
    player.dashDir = input.left ? -1 : input.right ? 1 : player.facing;
    player.facing = player.dashDir;
    player.vx = player.dashDir * (hasSpeedBoost ? DASH_SPEED * 1.15 : DASH_SPEED);
    player.vy = 0;
    player.squashX = 1.38;
    player.squashY = 0.7;
    sound.dash();
    spawnParticles(world, player.x, player.y, 12, '#f97316', { speed: 200, size: 5, life: 0.32 });
  }

  // Ground pound initiation (only outside water)
  if (
    input.downPressed &&
    !player.isGrounded &&
    !player.inWater &&
    !player.isGroundPounding &&
    player.dashTimer <= 0
  ) {
    player.isGroundPounding = true;
    player.vx *= 0.25;
    player.vy = GROUND_POUND_SPEED;
    player.squashX = 0.74;
    player.squashY = 1.32;
  }

  // Jump or Swim execution
  if (player.jumpBuffer > 0) {
    if (player.inWater) {
      player.vy = player.form === 'heavy' ? -230 : -360;
      player.jumpBuffer = 0;
      player.jumpsLeft = player.maxJumps;
      sound.swim();
      spawnParticles(world, player.x, player.y + 12, 5, '#e0f2fe', {
        speed: 80,
        size: 3,
        life: 0.35,
        gravity: -80,
      });
    } else {
      const speedJumpMult = hasSpeedBoost ? 1.14 : 1;
      const jumpPower = (player.form === 'heavy' ? JUMP_VEL_HEAVY : JUMP_VEL_NORMAL) * speedJumpMult;
      if (player.isGrounded || player.coyoteTime > 0) {
        player.vy = -jumpPower;
        player.isGrounded = false;
        player.coyoteTime = 0;
        player.jumpBuffer = 0;
        player.jumpsLeft = player.maxJumps - 1;
        player.isGroundPounding = false;
        player.squashX = 0.76;
        player.squashY = 1.28;
        sound.jump(false);
        spawnParticles(world, player.x, player.y + player.radius, 6, '#e2e8f0', {
          speed: 110,
          size: 4,
          life: 0.25,
        });
      } else if (player.jumpsLeft > 0) {
        player.vy = -(player.form === 'heavy' ? DOUBLE_JUMP_VEL * 0.85 : DOUBLE_JUMP_VEL) * speedJumpMult;
        player.jumpsLeft -= 1;
        player.jumpBuffer = 0;
        player.isGroundPounding = false;
        player.dashTimer = 0;
        player.squashX = 0.78;
        player.squashY = 1.25;
        sound.jump(true);
        spawnParticles(world, player.x, player.y + player.radius * 0.6, 9, '#f8fafc', {
          speed: 150,
          size: 4,
          life: 0.28,
          gravity: 80,
        });
      }
    }
  }

  // Crumbling platforms update
  for (const plat of world.platforms) {
    if (plat.kind !== 'crumbling') continue;
    if (plat.broken) {
      plat.respawnTimer = (plat.respawnTimer ?? 0) - dt;
      if ((plat.respawnTimer ?? 0) <= 0) {
        plat.broken = false;
        plat.crumbleTimer = undefined;
      }
    } else if (plat.crumbleTimer !== undefined) {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        plat.broken = true;
        plat.respawnTimer = 2.8;
        sound.breakBlock();
        spawnParticles(world, plat.x + plat.w / 2, plat.y + plat.h / 2, 10, '#cbd5e1', {
          speed: 140,
          size: 6,
          shape: 'square',
        });
      }
    }
  }

  // Flame jets cycle update
  for (const fj of world.flameJets) {
    const t = ((world.time + (fj.phase ?? 0)) % fj.period) / fj.period;
    if (t < fj.activeRatio) {
      fj.state = 'active';
      if (Math.random() < 0.35) {
        spawnParticles(
          world,
          fj.x + Math.random() * fj.w,
          fj.y - Math.random() * fj.height * 0.7,
          1,
          '#fb923c',
          { speed: 50, size: 4, life: 0.25, gravity: -120 }
        );
      }
    } else if (t > 1 - 0.16) {
      fj.state = 'warning';
    } else {
      fj.state = 'idle';
    }
  }

  // Trail & active motion particles
  if (
    player.dashTimer > 0 ||
    player.isGroundPounding ||
    hasSpeedBoost ||
    Math.hypot(player.vx, player.vy) > 420
  ) {
    player.trail.push({ x: player.x, y: player.y, alpha: 0.65, radius: player.radius });
    if (player.dashTimer > 0 || player.isGroundPounding) {
      spawnParticles(world, player.x, player.y, 2, player.isGroundPounding ? '#fbbf24' : '#fb923c', {
        speed: 95,
        size: 4.5,
        life: 0.24,
        gravity: 40,
        upwardBias: 10,
      });
    }
  }
  if (player.isGrounded && !player.inWater && Math.abs(player.vx) > 210 && Math.random() < 0.35) {
    spawnParticles(world, player.x - player.facing * 10, player.y + player.radius - 2, 1, '#e2e8f0', {
      speed: 45,
      size: 3.5,
      life: 0.26,
      gravity: 60,
      upwardBias: 25,
    });
  }
  for (let i = player.trail.length - 1; i >= 0; i--) {
    player.trail[i].alpha -= dt * 3.4;
    player.trail[i].radius *= 0.96;
    if (player.trail[i].alpha <= 0.02) {
      player.trail.splice(i, 1);
    }
  }

  // Sub-stepped physics simulation
  const subSteps = 2;
  const subDt = dt / subSteps;

  for (let step = 0; step < subSteps; step++) {
    // 1. Update Moving Platforms
    for (const mp of world.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      mp.t += subDt * mp.speed;
      const alpha = (1 - Math.cos(mp.t * Math.PI * 2)) * 0.5;
      mp.x = mp.x1 + (mp.x2 - mp.x1) * alpha;
      mp.y = mp.y1 + (mp.y2 - mp.y1) * alpha;
      mp.vx = (mp.x - prevX) / subDt;
      mp.vy = (mp.y - prevY) / subDt;
    }

    // 2. Update Crushers
    for (const cr of world.crushers) {
      const s = (1 - Math.cos((world.time * cr.speed + (cr.phase ?? 0)) * Math.PI * 2)) * 0.5;
      // sharper slam curve
      const slam = Math.pow(s, 1.8);
      cr.currentY = cr.y + cr.travelY * slam;
    }

    // 3. Update Pendulums
    for (const pen of world.pendulums) {
      const phase = pen.phase ?? 0;
      pen.angle = Math.sin(world.time * pen.speed + phase) * pen.maxAngle;
      pen.bobX = pen.pivotX + Math.sin(pen.angle) * pen.length;
      pen.bobY = pen.pivotY + Math.cos(pen.angle) * pen.length;
    }

    // 4. Player Horizontal, Gravity, Water & Wind Forces
    const chillMult = player.chillTimer > 0 ? 0.58 : 1;
    const speedMult = (hasSpeedBoost ? 1.32 : 1) * chillMult;
    const maxSpeed =
      (player.form === 'heavy' ? MAX_SPEED_HEAVY : MAX_SPEED_NORMAL) *
      speedMult *
      (player.inWater ? 0.72 : 1);
    const gravScale = player.inWater
      ? player.form === 'heavy'
        ? 0.55
        : 0.19
      : player.form === 'heavy'
        ? 1.38
        : 1;

    if (player.dashTimer > 0) {
      player.dashTimer -= subDt;
      player.vx = player.dashDir * DASH_SPEED * (hasSpeedBoost ? 1.15 : 1);
      player.vy = 0;
    } else if (!player.isGroundPounding) {
      const accel = (player.isGrounded ? BASE_ACCEL : AIR_ACCEL) * speedMult * (player.inWater ? 0.65 : 1);
      if (input.left && !input.right) {
        player.vx -= accel * subDt;
        player.facing = -1;
      } else if (input.right && !input.left) {
        player.vx += accel * subDt;
        player.facing = 1;
      } else {
        const friction = player.inWater ? 4.5 : player.isGrounded ? 11.5 : 2.6;
        player.vx -= player.vx * Math.min(1, friction * subDt);
        if (Math.abs(player.vx) < 4) player.vx = 0;
      }

      if (Math.abs(player.vx) > maxSpeed) {
        player.vx += (Math.sign(player.vx) * maxSpeed - player.vx) * Math.min(1, subDt * 9);
      }

      player.vy += GRAVITY * gravScale * subDt;

      // Water currents & drag
      if (activeWater) {
        player.vx += (activeWater.currentX ?? 0) * subDt;
        player.vy += (activeWater.currentY ?? 0) * subDt;
        if (input.downPressed) {
          player.vy += 120;
        }
        const maxFallWater = player.form === 'heavy' ? 420 : 210;
        if (player.vy > maxFallWater) player.vy = maxFallWater;
        if (player.vy < -420) player.vy = -420;
      } else if (player.vy > 1050) {
        player.vy = 1050;
      }

      // Wind zones
      for (const wz of world.windZones) {
        if (
          player.x + player.radius > wz.x &&
          player.x - player.radius < wz.x + wz.w &&
          player.y + player.radius > wz.y &&
          player.y - player.radius < wz.y + wz.h
        ) {
          const windResist = player.form === 'heavy' ? 0.35 : 1;
          player.vx += wz.forceX * windResist * subDt;
          player.vy += wz.forceY * windResist * subDt;
        }
      }
    } else {
      player.vy = GROUND_POUND_SPEED;
    }

    const prevPlayerY = player.y;
    player.x += player.vx * subDt;
    player.y += player.vy * subDt;
    player.rotation += (player.vx * subDt) / player.radius;

    if (player.x - player.radius < 0) {
      player.x = player.radius;
      player.vx = Math.max(0, player.vx);
    }
    if (player.x + player.radius > world.width) {
      player.x = world.width - player.radius;
      player.vx = Math.min(0, player.vx);
    }

    player.isGrounded = false;

    // 5. Platforms collision
    for (const plat of world.platforms) {
      if (plat.broken) continue;

      if (plat.kind === 'oneway') {
        if (player.vy < 0) continue;
        if (prevPlayerY + player.radius > plat.y + 10) continue;
      }

      const col = resolveCircleAABB(player.x, player.y, player.radius, plat.x, plat.y, plat.w, plat.h);
      if (col.hit) {
        const fastImpact =
          player.dashTimer > 0 ||
          player.isGroundPounding ||
          hasFirePower ||
          (player.form === 'heavy' && Math.hypot(player.vx, player.vy) > 280);

        if (plat.kind === 'cracked' && fastImpact) {
          plat.broken = true;
          sound.breakBlock();
          triggerShake(world, 7, 0.2);
          spawnParticles(world, plat.x + plat.w / 2, plat.y + plat.h / 2, 16, '#94a3b8', {
            speed: 260,
            size: 8,
            shape: 'square',
          });
          addScore(world, 50, plat.x + plat.w / 2, plat.y, 'KIRILDI!');
          continue;
        }

        if (plat.kind === 'crumbling' && col.ny < -0.5 && plat.crumbleTimer === undefined) {
          plat.crumbleTimer = 0.65;
        }

        player.x += col.nx * col.pen;
        player.y += col.ny * col.pen;

        const vn = player.vx * col.nx + player.vy * col.ny;
        if (vn < 0) {
          const restitution = plat.kind === 'bounce' ? 0 : 0.12;
          player.vx -= (1 + restitution) * vn * col.nx;
          player.vy -= (1 + restitution) * vn * col.ny;
        }

        handleSurfaceLanding(world, player, col.ny, plat.kind === 'bounce');
      }
    }

    // 6. Crushers collision
    for (const cr of world.crushers) {
      const col = resolveCircleAABB(player.x, player.y, player.radius, cr.x, cr.currentY, cr.w, cr.h);
      if (col.hit) {
        if (col.ny > 0.65 && player.isGrounded) {
          hurtPlayer(world, (player.x < cr.x + cr.w / 2 ? -1 : 1) * 260, -240);
        } else {
          player.x += col.nx * col.pen;
          player.y += col.ny * col.pen;
          const vn = player.vx * col.nx + player.vy * col.ny;
          if (vn < 0) {
            player.vx -= vn * col.nx;
            player.vy -= vn * col.ny;
          }
          if (col.ny < -0.5) {
            handleSurfaceLanding(world, player, col.ny);
          }
        }
      }
    }

    // 7. Moving platforms collision & carry
    for (const mp of world.movingPlatforms) {
      const col = resolveCircleAABB(player.x, player.y, player.radius, mp.x, mp.y, mp.w, mp.h);
      if (col.hit) {
        player.x += col.nx * col.pen;
        player.y += col.ny * col.pen;

        const relVx = player.vx - mp.vx;
        const relVy = player.vy - mp.vy;
        const vn = relVx * col.nx + relVy * col.ny;
        if (vn < 0) {
          player.vx -= vn * col.nx;
          player.vy -= vn * col.ny;
        }

        if (col.ny < -0.5) {
          player.x += mp.vx * subDt;
          player.y += mp.vy * subDt;
          handleSurfaceLanding(world, player, col.ny);
        }
      }
    }

    // 8. Slopes collision
    for (const slope of world.slopes) {
      const col = resolveCircleSlope(player.x, player.y, player.radius, slope);
      if (col.hit) {
        player.x += col.nx * col.pen;
        player.y += col.ny * col.pen;

        const vn = player.vx * col.nx + player.vy * col.ny;
        if (vn < 0) {
          player.vx -= vn * col.nx;
          player.vy -= vn * col.ny;
        }
        handleSurfaceLanding(world, player, col.ny);
      }
    }

    // 9. Gates collision
    for (const gate of world.gates) {
      if (gate.openAmount >= 0.72) continue;
      const effectiveH = gate.h * (1 - gate.openAmount);
      const col = resolveCircleAABB(player.x, player.y, player.radius, gate.x, gate.y, gate.w, effectiveH);
      if (col.hit) {
        if (gate.kind === 'laser') {
          hurtPlayer(world, col.nx * 260, -320);
        } else {
          player.x += col.nx * col.pen;
          player.y += col.ny * col.pen;
          const vn = player.vx * col.nx + player.vy * col.ny;
          if (vn < 0) {
            player.vx -= vn * col.nx;
            player.vy -= vn * col.ny;
          }
          handleSurfaceLanding(world, player, col.ny);
        }
      }
    }

    // 10. Seesaws collision & torque
    for (const sw of world.seesaws) {
      const cos = Math.cos(-sw.angle);
      const sin = Math.sin(-sw.angle);
      const dx = player.x - sw.pivotX;
      const dy = player.y - sw.pivotY;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;

      const col = resolveCircleAABB(lx, ly, player.radius, -sw.width / 2, -sw.thickness / 2, sw.width, sw.thickness);
      if (col.hit) {
        const wCos = Math.cos(sw.angle);
        const wSin = Math.sin(sw.angle);
        const wnx = col.nx * wCos - col.ny * wSin;
        const wny = col.nx * wSin + col.ny * wCos;

        player.x += wnx * col.pen;
        player.y += wny * col.pen;

        const vn = player.vx * wnx + player.vy * wny;
        if (vn < 0) {
          player.vx -= vn * wnx;
          player.vy -= vn * wny;
        }

        if (col.ny < -0.3) {
          const mass = player.form === 'heavy' ? 2.4 : 1.1;
          sw.angularVel += (lx / (sw.width * 0.5)) * mass * 2.2 * subDt;
          handleSurfaceLanding(world, player, wny);
        }
      }

      sw.angularVel -= sw.angle * 1.4 * subDt;
      sw.angularVel *= Math.pow(0.25, subDt);
      sw.angle += sw.angularVel * subDt;
      if (sw.angle > sw.maxAngle) {
        sw.angle = sw.maxAngle;
        sw.angularVel = 0;
      } else if (sw.angle < -sw.maxAngle) {
        sw.angle = -sw.maxAngle;
        sw.angularVel = 0;
      }
    }

    // 11. Crates physics & Player-vs-Crate
    for (let i = 0; i < world.crates.length; i++) {
      const c = world.crates[i];
      c.vy += GRAVITY * subDt;
      if (c.vy > 850) c.vy = 850;
      c.vx -= c.vx * Math.min(1, 7.5 * subDt);

      c.x += c.vx * subDt;
      c.y += c.vy * subDt;
      c.isGrounded = false;

      if (c.x < 0) {
        c.x = 0;
        c.vx = 0;
      }
      if (c.x + c.w > world.width) {
        c.x = world.width - c.w;
        c.vx = 0;
      }

      for (const plat of world.platforms) {
        if (plat.broken || plat.kind === 'oneway') continue;
        if (
          c.x < plat.x + plat.w &&
          c.x + c.w > plat.x &&
          c.y < plat.y + plat.h &&
          c.y + c.h > plat.y
        ) {
          const ox = Math.min(c.x + c.w - plat.x, plat.x + plat.w - c.x);
          const oy = Math.min(c.y + c.h - plat.y, plat.y + plat.h - c.y);
          if (oy <= ox) {
            if (c.y + c.h * 0.5 < plat.y + plat.h * 0.5) {
              c.y = plat.y - c.h;
              if (c.vy > 0) c.vy = 0;
              c.isGrounded = true;
            } else {
              c.y = plat.y + plat.h;
              if (c.vy < 0) c.vy = 0;
            }
          } else {
            if (c.x + c.w * 0.5 < plat.x + plat.w * 0.5) {
              c.x = plat.x - c.w;
            } else {
              c.x = plat.x + plat.w;
            }
            c.vx = 0;
          }
        }
      }

      for (const mp of world.movingPlatforms) {
        if (c.x < mp.x + mp.w && c.x + c.w > mp.x && c.y < mp.y + mp.h && c.y + c.h > mp.y) {
          const oy = Math.min(c.y + c.h - mp.y, mp.y + mp.h - c.y);
          const ox = Math.min(c.x + c.w - mp.x, mp.x + mp.w - c.x);
          if (oy <= ox && c.y + c.h * 0.5 < mp.y + mp.h * 0.5) {
            c.y = mp.y - c.h;
            c.vy = Math.min(0, c.vy);
            c.x += mp.vx * subDt;
            c.y += mp.vy * subDt;
            c.isGrounded = true;
          }
        }
      }

      for (const gate of world.gates) {
        if (gate.openAmount >= 0.72 || gate.kind === 'laser') continue;
        const gh = gate.h * (1 - gate.openAmount);
        if (c.x < gate.x + gate.w && c.x + c.w > gate.x && c.y < gate.y + gh && c.y + c.h > gate.y) {
          if (c.x + c.w * 0.5 < gate.x + gate.w * 0.5) {
            c.x = gate.x - c.w;
          } else {
            c.x = gate.x + gate.w;
          }
          c.vx = 0;
        }
      }

      const col = resolveCircleAABB(player.x, player.y, player.radius, c.x, c.y, c.w, c.h);
      if (col.hit) {
        if (Math.abs(col.nx) > 0.65) {
          const pushPower = player.form === 'heavy' ? 1.55 : c.isMetal ? 0.45 : 1.0;
          const pushAmt = col.pen * 0.55;
          c.x -= col.nx * pushAmt * pushPower;
          player.x += col.nx * (col.pen - pushAmt * pushPower);
          c.vx = -col.nx * Math.max(Math.abs(player.vx) * 0.9, 130) * pushPower;
          player.vx *= 0.85;
        } else {
          player.x += col.nx * col.pen;
          player.y += col.ny * col.pen;
          const vn = player.vx * col.nx + player.vy * col.ny;
          if (vn < 0) {
            player.vx -= vn * col.nx;
            player.vy -= vn * col.ny;
          }
          handleSurfaceLanding(world, player, col.ny);
        }
      }
    }

    // 12. Switches & Gates
    for (const sw of world.switches) {
      let active = false;
      const pCol = resolveCircleAABB(player.x, player.y, player.radius, sw.x, sw.y - 6, sw.w, sw.h + 6);
      if (pCol.hit) active = true;

      if (!active) {
        for (const c of world.crates) {
          if (c.x < sw.x + sw.w && c.x + c.w > sw.x && c.y + c.h >= sw.y - 4 && c.y < sw.y + sw.h) {
            active = true;
            break;
          }
        }
      }

      if (active && !sw.pressed) {
        sound.switchToggle();
      }
      sw.pressed = sw.latch ? sw.pressed || active : active;
    }

    for (const gate of world.gates) {
      const linkedSwitches = world.switches.filter((s) => s.linkedGateId === gate.id);
      const anyPressed = linkedSwitches.some((s) => s.pressed);
      const target = gate.defaultOpen ? (anyPressed ? 0 : 1) : anyPressed ? 1 : 0;
      gate.openAmount += (target - gate.openAmount) * Math.min(1, subDt * 6.5);
    }

    // 13. Springs
    for (const sp of world.springs) {
      if (sp.compressTimer > 0) sp.compressTimer -= subDt;
      const col = resolveCircleAABB(player.x, player.y, player.radius, sp.x, sp.y, sp.w, sp.h);
      if (col.hit && player.vy >= -50) {
        player.y = sp.y - player.radius;
        player.vy = -sp.power;
        player.isGrounded = false;
        player.isGroundPounding = false;
        player.jumpsLeft = 1;
        player.squashX = 0.7;
        player.squashY = 1.35;
        sp.compressTimer = 0.28;
        sound.spring();
        spawnParticles(world, sp.x + sp.w / 2, sp.y, 10, '#38bdf8', { speed: 170, size: 4, life: 0.3 });
      }
    }

    // 14. Hazards & Flame Jets & Pendulums & Pitfall
    for (const haz of world.hazards) {
      const pad = 4;
      const col = resolveCircleAABB(
        player.x,
        player.y,
        player.radius - 2,
        haz.x + pad,
        haz.y + pad,
        Math.max(4, haz.w - pad * 2),
        Math.max(4, haz.h - pad)
      );
      if (col.hit) {
        if (haz.kind === 'acid' || haz.kind === 'lava') {
          if (haz.kind === 'lava' && hasFirePower) {
            player.vy = -420;
            spawnParticles(world, player.x, player.y, 8, '#fb923c', { speed: 180, size: 4 });
          } else {
            respawnAtCheckpoint(world);
          }
        } else {
          hurtPlayer(world, col.nx * 240, -390);
        }
      }
    }

    for (const fj of world.flameJets) {
      if (fj.state !== 'active' || hasFirePower) continue;
      const col = resolveCircleAABB(
        player.x,
        player.y,
        player.radius - 2,
        fj.x + 4,
        fj.y - fj.height,
        Math.max(8, fj.w - 8),
        fj.height
      );
      if (col.hit) {
        hurtPlayer(world, col.nx !== 0 ? col.nx * 240 : -player.facing * 240, -380);
      }
    }

    for (const pen of world.pendulums) {
      const dist = Math.hypot(player.x - pen.bobX, player.y - pen.bobY);
      if (dist < player.radius + pen.radius - 3) {
        const nx = (player.x - pen.bobX) / Math.max(1, dist);
        hurtPlayer(world, nx * 280, -360);
      }
    }

    if (player.y - player.radius > world.height + 90) {
      respawnAtCheckpoint(world);
    }
  }

  // 15. Enemies AI, Varied Movement, Special Abilities & Weakness Combat
  const combatHints =
    lang === 'tr'
      ? {
          armorNeedSlam: 'ZIRHLI! (S/↓)',
          helmetNeedDash: 'BARET! (Shift)',
          hotNeedDash: 'ALEVLİ! (Shift/↓)',
          hornsFront: 'BOYNUZ! Arkadan!',
          armorCracked: 'ZIRH ÇATLADI!',
          iceCracked: 'BUZ ÇATLADI!',
          melted: 'ERİDİ!',
          extinguished: 'SÖNDÜ!',
          cleanSlam: 'TEMİZ VURUŞ!',
          backstab: 'ARKADAN!',
          airKo: 'HAVA VURUŞU!',
          smash: 'EZİLDİ!',
        }
      : lang === 'ru'
        ? {
            armorNeedSlam: 'БРОНЯ! (S/↓)',
            helmetNeedDash: 'КАСКА! (Shift)',
            hotNeedDash: 'ОГОНЬ! (Shift/↓)',
            hornsFront: 'РОГА! Сзади!',
            armorCracked: 'ТРЕСНУЛА!',
            iceCracked: 'ЛЁД ТРЕСНУЛ!',
            melted: 'РАСТОПЛЕН!',
            extinguished: 'ПОТУШЕН!',
            cleanSlam: 'ЧИСТЫЙ УДАР!',
            backstab: 'В СПИНУ!',
            airKo: 'В ВОЗДУХЕ!',
            smash: 'ПРОБИТО!',
          }
        : {
            armorNeedSlam: 'ARMORED! (S/↓)',
            helmetNeedDash: 'HELMET! (Shift)',
            hotNeedDash: 'HOT! (Shift/↓)',
            hornsFront: 'HORNS! Hit Back',
            armorCracked: 'CRACKED!',
            iceCracked: 'ICE CRACKED!',
            melted: 'MELTED!',
            extinguished: 'EXTINGUISHED!',
            cleanSlam: 'CLEAN SLAM!',
            backstab: 'BACKSTAB!',
            airKo: 'AIR STRIKE!',
            smash: 'SMASH!',
          };

  for (const enemy of [...world.enemies]) {
    if (!enemy.alive) continue;

    enemy.squash += (1 - enemy.squash) * Math.min(1, dt * 10);
    if (enemy.hitFlash && enemy.hitFlash > 0) {
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    }

    const ex = enemy.x + enemy.w / 2;
    const ey = enemy.y + enemy.h / 2;
    const dxToPlayer = player.x - ex;
    const dyToPlayer = player.y - ey;
    const distToPlayer = Math.hypot(dxToPlayer, dyToPlayer);
    const inRange = distToPlayer < 500;

    enemy.abilityTimer = (enemy.abilityTimer ?? 2.0) - dt;

    // Sudden reversal / micro-pause / stalker / random hopper variety for ground enemies
    const isAirOrSub = enemy.kind === 'drone' || enemy.kind === 'torpedo';
    if (!isAirOrSub) {
      if (enemy.pauseTimer && enemy.pauseTimer > 0) {
        enemy.pauseTimer -= dt;
        if (enemy.pauseTimer <= 0 && enemy.abilityState === 'idle') {
          // Suddenly walk in reverse!
          enemy.vx = -enemy.vx;
          enemy.facing = enemy.vx >= 0 ? 1 : -1;
          enemy.squash = 1.18;
          spawnParticles(world, ex, enemy.y + enemy.h, 4, '#cbd5e1', {
            speed: 55,
            size: 3,
            life: 0.22,
          });
        }
      } else if (enemy.abilityState === 'idle') {
        if (enemy.behavior === 'erratic') {
          enemy.reverseTimer = (enemy.reverseTimer ?? 1.8) - dt;
          if (enemy.reverseTimer <= 0) {
            enemy.reverseTimer = 1.4 + Math.random() * 1.4;
            // Only pause & reverse if safely inside patrol span
            if (enemy.x > enemy.minX + 24 && enemy.x + enemy.w < enemy.maxX - 24) {
              enemy.pauseTimer = 0.24;
            } else {
              enemy.vx = -enemy.vx;
              enemy.facing = enemy.vx >= 0 ? 1 : -1;
            }
          }
        } else if (
          enemy.behavior === 'stalker' &&
          Math.abs(dxToPlayer) < 230 &&
          Math.abs(dyToPlayer) < 85 &&
          enemy.kind !== 'charger' &&
          enemy.kind !== 'pouncer'
        ) {
          const desiredDir: 1 | -1 = dxToPlayer >= 0 ? 1 : -1;
          if (enemy.facing !== desiredDir) {
            enemy.facing = desiredDir;
            enemy.vx = desiredDir * Math.max(95, Math.abs(enemy.vx) * 1.18);
            enemy.squash = 1.14;
          }
        }
      }
    }

    const pausedNow = Boolean(enemy.pauseTimer && enemy.pauseTimer > 0);

    if (enemy.kind === 'drone' || enemy.kind === 'torpedo') {
      if (enemy.kind === 'torpedo') {
        if (enemy.abilityState === 'active') {
          enemy.x += enemy.vx * dt;
          if (Math.random() < 0.4) {
            spawnParticles(world, ex - enemy.facing * 18, ey, 1, '#67e8f9', {
              speed: 60,
              size: 3.5,
              life: 0.25,
              gravity: -40,
            });
          }
          if (enemy.abilityTimer <= 0 || enemy.x <= enemy.minX || enemy.x + enemy.w >= enemy.maxX) {
            enemy.abilityState = 'idle';
            enemy.abilityTimer = 2.0;
            enemy.vx = enemy.facing * 110;
          }
        } else if (enemy.abilityState === 'telegraph') {
          enemy.facing = dxToPlayer >= 0 ? 1 : -1;
          if (enemy.abilityTimer <= 0) {
            enemy.abilityState = 'active';
            enemy.abilityTimer = 0.75;
            enemy.vx = enemy.facing * 295;
            sound.dash();
          }
        } else {
          enemy.vx = Math.sign(enemy.vx || 1) * 110;
          enemy.x += enemy.vx * dt;
          if (enemy.abilityTimer <= 0 && Math.abs(dxToPlayer) < 320 && Math.abs(dyToPlayer) < 110) {
            enemy.abilityState = 'telegraph';
            enemy.abilityTimer = 0.42;
            enemy.facing = dxToPlayer >= 0 ? 1 : -1;
          }
        }
      } else {
        // Drone occasionally reverses mid-air and fires aimed plasma bolts
        enemy.reverseTimer = (enemy.reverseTimer ?? 2.2) - dt;
        if (enemy.reverseTimer <= 0 && enemy.abilityState === 'idle') {
          enemy.reverseTimer = 1.9 + Math.random() * 1.2;
          enemy.vx = -enemy.vx;
          enemy.facing = enemy.vx >= 0 ? 1 : -1;
        }
        enemy.vx = Math.sign(enemy.vx || 1) * 105;
        enemy.x += enemy.vx * dt;
        if (enemy.abilityState === 'telegraph') {
          if (enemy.abilityTimer <= 0) {
            enemy.abilityState = 'idle';
            enemy.abilityTimer = 2.5;
            if (inRange) {
              const ang = Math.atan2(player.y - ey, player.x - ex);
              world.projectiles.push({
                id: `proj-${Date.now()}-${Math.random()}`,
                kind: 'plasma',
                x: ex,
                y: ey + enemy.h / 2,
                vx: Math.cos(ang) * 260,
                vy: Math.sin(ang) * 260,
                radius: 7,
                gravity: 0,
                life: 2.2,
                color: '#38bdf8',
              });
              sound.enemyShoot();
            }
          }
        } else if (enemy.abilityTimer <= 0 && inRange && player.y > ey - 20) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.45;
        }
      }

      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.vx);
        enemy.facing = 1;
      } else if (enemy.x + enemy.w >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
        enemy.facing = -1;
      }
      enemy.y =
        enemy.baseY +
        Math.sin(world.time * (enemy.kind === 'torpedo' ? 4.2 : 3.2) + enemy.x * 0.02) * 18;
    } else if (enemy.kind === 'pouncer') {
      // Spring Pouncer: patrols, coils to telegraph, leaps dynamically in high arcs (sometimes reversing!)
      if (enemy.abilityState === 'telegraph') {
        enemy.squash = 0.72;
        enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        if (enemy.abilityTimer <= 0) {
          enemy.abilityState = 'active';
          enemy.abilityTimer = 1.1;
          const leapDir: 1 | -1 = Math.abs(dxToPlayer) < 280 ? (dxToPlayer >= 0 ? 1 : -1) : enemy.facing;
          enemy.facing = leapDir;
          enemy.vx = leapDir * (195 + Math.random() * 65);
          enemy.vy = -515;
          enemy.squash = 1.32;
          sound.pounce();
          spawnParticles(world, ex, enemy.y + enemy.h, 8, '#f472b6', { speed: 120, size: 4, life: 0.3 });
        }
      } else if (enemy.abilityState === 'active') {
        enemy.x += enemy.vx * dt;
        enemy.vy += GRAVITY * dt;
        enemy.y += enemy.vy * dt;
        if (enemy.y >= enemy.baseY) {
          enemy.y = enemy.baseY;
          enemy.vy = 0;
          enemy.squash = 1.24;
          enemy.abilityState = 'idle';
          enemy.abilityTimer = 1.35 + Math.random() * 0.6;
          // Occasionally turns in reverse right upon landing!
          const rev = Math.random() < 0.4 ? -1 : 1;
          enemy.facing = (enemy.facing * rev) as 1 | -1;
          enemy.vx = enemy.facing * 82;
        }
      } else {
        if (!pausedNow) {
          enemy.x += enemy.vx * dt;
        }
        if (enemy.abilityTimer <= 0 && enemy.y >= enemy.baseY - 1) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.38;
        }
      }
    } else if (enemy.kind === 'shooter' || enemy.kind === 'freezer') {
      if (enemy.abilityState === 'telegraph') {
        enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        if (enemy.abilityTimer <= 0) {
          enemy.abilityState = 'idle';
          enemy.abilityTimer = enemy.kind === 'freezer' ? 2.7 : 2.2;
          if (inRange) {
            const isFrost = enemy.kind === 'freezer';
            const speed = isFrost ? 270 : 340;
            const ang = Math.atan2(
              Math.max(-90, Math.min(90, dyToPlayer)),
              dxToPlayer || enemy.facing
            );
            world.projectiles.push({
              id: `proj-${Date.now()}-${Math.random()}`,
              kind: isFrost ? 'frost' : 'plasma',
              x: ex + enemy.facing * (enemy.w / 2 + 4),
              y: ey - 2,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              radius: isFrost ? 9 : 7,
              gravity: 0,
              life: 2.3,
              color: isFrost ? '#7dd3fc' : '#f59e0b',
            });
            sound.enemyShoot();
            enemy.squash = 1.18;
          }
        }
      } else if (!pausedNow) {
        enemy.x += enemy.vx * dt;
        if (enemy.abilityTimer <= 0 && inRange && Math.abs(dyToPlayer) < 160) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.55;
          enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        }
      }
    } else if (enemy.kind === 'charger') {
      // Charger telegraphs bull rush, slams edge -> brief dizzy stunned state (weakness!)
      if (enemy.abilityState === 'telegraph') {
        enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        if (enemy.abilityTimer <= 0) {
          enemy.abilityState = 'active';
          enemy.abilityTimer = 0.85;
          enemy.vx = enemy.facing * 355;
          enemy.squash = 1.25;
          sound.dash();
        }
      } else if (enemy.abilityState === 'active') {
        enemy.x += enemy.vx * dt;
        if (Math.random() < 0.45) {
          spawnParticles(world, ex - enemy.facing * 14, enemy.y + enemy.h, 1, '#fca5a5', {
            speed: 55,
            size: 4,
            life: 0.25,
          });
        }
        if (enemy.x <= enemy.minX || enemy.x + enemy.w >= enemy.maxX) {
          // Wall slam -> dizzy!
          enemy.abilityState = 'idle';
          enemy.pauseTimer = 0.95;
          enemy.abilityTimer = 2.1;
          enemy.facing = enemy.x <= enemy.minX ? 1 : -1;
          enemy.vx = enemy.facing * 72;
          enemy.squash = 1.3;
          sound.armorClang();
        } else if (enemy.abilityTimer <= 0) {
          enemy.abilityState = 'idle';
          enemy.abilityTimer = 1.85;
          enemy.vx = enemy.facing * 72;
        }
      } else if (!pausedNow) {
        enemy.x += enemy.vx * dt;
        if (enemy.abilityTimer <= 0 && Math.abs(dxToPlayer) < 340 && Math.abs(dyToPlayer) < 75) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.55;
          enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        }
      }
    } else if (enemy.kind === 'teleporter') {
      if (enemy.abilityState === 'telegraph') {
        enemy.facing = dxToPlayer >= 0 ? 1 : -1;
        if (enemy.abilityTimer <= 0) {
          enemy.abilityState = 'idle';
          enemy.abilityTimer = 2.3;
          spawnParticles(world, ex, ey, 14, '#c084fc', { speed: 180, size: 5, life: 0.35 });
          const span = Math.max(60, enemy.maxX - enemy.minX - enemy.w);
          const targetCenter =
            ex < (enemy.minX + enemy.maxX) / 2
              ? enemy.maxX - enemy.w - Math.random() * span * 0.35
              : enemy.minX + Math.random() * span * 0.35;
          enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX - enemy.w, targetCenter));
          enemy.facing = player.x >= enemy.x + enemy.w / 2 ? 1 : -1;
          enemy.vx = enemy.facing * 65;
          enemy.squash = 1.3;
          enemy.pauseTimer = 0.38; // Brief recovery window after blink!
          sound.teleport();
          spawnParticles(world, enemy.x + enemy.w / 2, ey, 16, '#e879f9', {
            speed: 200,
            size: 5,
            life: 0.38,
          });
        }
      } else {
        if (!pausedNow) enemy.x += enemy.vx * dt;
        if (enemy.abilityTimer <= 0 && inRange) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.55;
        }
      }
    } else {
      if (enemy.kind === 'miner') {
        const closeY = Math.abs(dyToPlayer) < 70;
        const closeX = Math.abs(dxToPlayer) < 280;
        const targetSpd = closeY && closeX ? 185 : 108;
        enemy.vx = Math.sign(enemy.vx || 1) * targetSpd;
        if (enemy.abilityTimer <= 0 && inRange) {
          enemy.abilityTimer = 2.6;
          const dir = dxToPlayer >= 0 ? 1 : -1;
          world.projectiles.push({
            id: `proj-${Date.now()}-${Math.random()}`,
            kind: 'rock',
            x: ex,
            y: enemy.y + 4,
            vx: dir * 210,
            vy: -310,
            radius: 7,
            gravity: 780,
            life: 2.0,
            color: '#a8a29e',
          });
          sound.enemyShoot();
        }
      } else if (enemy.kind === 'ember') {
        if (enemy.abilityState === 'telegraph') {
          enemy.facing = dxToPlayer >= 0 ? 1 : -1;
          if (enemy.abilityTimer <= 0) {
            enemy.abilityState = 'idle';
            enemy.abilityTimer = 2.7;
            if (inRange) {
              const dir = dxToPlayer >= 0 ? 1 : -1;
              world.projectiles.push({
                id: `proj-${Date.now()}-${Math.random()}`,
                kind: 'fireball',
                x: ex,
                y: enemy.y + 2,
                vx: dir * 225,
                vy: -360,
                radius: 8,
                gravity: 640,
                life: 2.3,
                color: '#f97316',
              });
              sound.enemyShoot();
            }
          }
        } else if (enemy.abilityTimer <= 0 && inRange) {
          enemy.abilityState = 'telegraph';
          enemy.abilityTimer = 0.45;
        }
      }

      if (!pausedNow && enemy.abilityState !== 'telegraph') {
        enemy.x += enemy.vx * dt;
      }

      // Jumping & surprise hopper movement!
      const canNativeHop = enemy.kind === 'jumper' || (enemy.kind === 'splitter' && enemy.isMini);
      const canSurpriseHop =
        enemy.behavior === 'hopper' &&
        (enemy.kind === 'patrol' || enemy.kind === 'armored' || enemy.kind === 'miner' || enemy.kind === 'splitter');

      if (canNativeHop || canSurpriseHop) {
        enemy.jumpTimer -= dt;
        if (enemy.jumpTimer <= 0 && enemy.y >= enemy.baseY - 1 && !pausedNow) {
          if (enemy.kind === 'jumper') {
            const highJump = Math.random() < 0.45;
            enemy.vy = highJump ? -505 : -375;
            enemy.jumpTimer = (highJump ? 1.45 : 0.9) + Math.random() * 0.55;
            // Surprise reverse jump 35% of the time!
            if (Math.random() < 0.35) {
              enemy.vx = -enemy.vx;
              enemy.facing = enemy.vx >= 0 ? 1 : -1;
            }
          } else if (enemy.isMini) {
            enemy.vy = -335;
            enemy.jumpTimer = 0.95 + Math.random() * 0.5;
          } else {
            enemy.vy = -315;
            enemy.jumpTimer = 1.65 + Math.random() * 0.85;
          }
          enemy.squash = 1.25;
        }
        enemy.vy += GRAVITY * dt;
        enemy.y += enemy.vy * dt;
        if (enemy.y >= enemy.baseY) {
          enemy.y = enemy.baseY;
          enemy.vy = 0;
        }
      }
    }

    // Patrol boundary clamping for ground/non-flying types
    if (enemy.kind !== 'drone' && enemy.kind !== 'torpedo') {
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.vx);
        enemy.facing = 1;
      } else if (enemy.x + enemy.w >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
        enemy.facing = -1;
      }
    }

    const col = resolveCircleAABB(player.x, player.y, player.radius, enemy.x, enemy.y, enemy.w, enemy.h);
    if (col.hit) {
      const stomped = col.ny < -0.42 && player.vy >= -25;
      const isDashing = player.dashTimer > 0;
      const isSlamming = player.isGroundPounding;
      const isIron = player.form === 'heavy';
      const playerMovingDownward = !player.isGrounded && player.vy > 40;
      const hitFromBehind =
        (enemy.facing === 1 && player.x < ex - 6) ||
        (enemy.facing === -1 && player.x > ex + 6);
      const isDizzy = Boolean(enemy.pauseTimer && enemy.pauseTimer > 0);
      const enemyInAir = enemy.y < enemy.baseY - 12 && enemy.kind !== 'drone' && enemy.kind !== 'torpedo';

      if (enemy.kind === 'armored') {
        // Weakness: Ground Slam or Iron Mode or Fire = instant crush! Dash cracks armor (-1 HP). Top light stomp safely clanks!
        if (isSlamming || isIron || hasFirePower) {
          sound.weaknessHit();
          defeatEnemy(world, enemy, combatHints.smash);
          if (stomped && !isSlamming) {
            player.vy = -440;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
          }
        } else if (isDashing) {
          const hp = (enemy.hp ?? 2) - 1;
          enemy.hp = hp;
          if (hp <= 0) {
            defeatEnemy(world, enemy);
          } else {
            enemy.hitFlash = 0.25;
            enemy.pauseTimer = 0.45;
            player.vx = -player.dashDir * 240;
            player.vy = -210;
            player.dashTimer = 0;
            sound.armorBreak();
            spawnParticles(world, ex, ey, 14, '#cbd5e1', { speed: 220, size: 5, shape: 'square' });
            addFloatingText(world, ex, enemy.y - 18, combatHints.armorCracked, '#fde047');
          }
        } else if (stomped) {
          if ((enemy.hp ?? 2) <= 1) {
            defeatEnemy(world, enemy);
          } else {
            player.vy = -420;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
            player.squashX = 1.24;
            player.squashY = 0.78;
            sound.armorClang();
            spawnParticles(world, ex, enemy.y, 8, '#e2e8f0', { speed: 150, size: 4 });
            addFloatingText(world, ex, enemy.y - 20, combatHints.armorNeedSlam, '#cbd5e1');
          }
        } else {
          hurtPlayer(world, col.nx !== 0 ? col.nx * 250 : -player.facing * 240, -340);
        }
      } else if (enemy.kind === 'miner') {
        // Weakness: Side Dash, Ground Slam, Iron Mode, or Fire = 1-hit KO! Light stomp bounces off hard hat!
        if (isDashing || isSlamming || isIron || hasFirePower) {
          sound.weaknessHit();
          defeatEnemy(world, enemy, combatHints.smash);
          if (stomped && !isSlamming) player.vy = -430;
        } else if (stomped) {
          if ((enemy.hp ?? 2) <= 1) {
            defeatEnemy(world, enemy);
            player.vy = -430;
          } else {
            enemy.hp = 1;
            enemy.hitFlash = 0.2;
            player.vy = -410;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
            sound.armorClang();
            spawnParticles(world, ex, enemy.y, 10, '#facc15', { speed: 160, size: 4 });
            addFloatingText(world, ex, enemy.y - 20, combatHints.helmetNeedDash, '#fde047');
          }
        } else {
          hurtPlayer(world, col.nx !== 0 ? col.nx * 250 : -player.facing * 240, -340);
        }
      } else if (enemy.kind === 'ember') {
        // Weakness: Dash (wind extinguishes flames!), Ground Slam, Iron Mode, or Fire Power! Normal stomp burns!
        if (isDashing || isSlamming || isIron || hasFirePower) {
          sound.weaknessHit();
          defeatEnemy(world, enemy, combatHints.extinguished);
          if (stomped && !isSlamming) player.vy = -440;
        } else {
          addFloatingText(world, ex, enemy.y - 22, combatHints.hotNeedDash, '#fb923c');
          hurtPlayer(world, col.nx !== 0 ? col.nx * 260 : -player.facing * 240, -350);
        }
      } else if (enemy.kind === 'freezer') {
        // Weakness: Fire Power melts in 1 hit! Slam/Dash shatters ice in 1 hit! Normal stomp cracks on hit 1, kills on hit 2!
        if (hasFirePower || isSlamming || isDashing || isIron) {
          sound.weaknessHit();
          defeatEnemy(world, enemy, hasFirePower ? combatHints.melted : combatHints.smash);
          if (stomped && !isSlamming) player.vy = -440;
        } else if (stomped) {
          const hp = (enemy.hp ?? 2) - 1;
          enemy.hp = hp;
          player.vy = -430;
          player.jumpsLeft = Math.max(1, player.jumpsLeft);
          if (hp <= 0) {
            defeatEnemy(world, enemy);
          } else {
            enemy.hitFlash = 0.25;
            enemy.pauseTimer = 0.7;
            sound.armorBreak();
            spawnParticles(world, ex, ey, 14, '#7dd3fc', { speed: 200, size: 5 });
            addFloatingText(world, ex, enemy.y - 20, combatHints.iceCracked, '#7dd3fc');
          }
        } else {
          hurtPlayer(world, col.nx !== 0 ? col.nx * 250 : -player.facing * 240, -340);
        }
      } else if (enemy.kind === 'charger') {
        // Weakness: Hit from behind (Backstab!), Top Stomp, Ground Slam, Iron Mode, Fire, or while Dizzy!
        if (isSlamming || isIron || hasFirePower || hitFromBehind || isDizzy || (stomped && enemy.abilityState !== 'active')) {
          if (hitFromBehind || isDizzy) sound.weaknessHit();
          defeatEnemy(world, enemy, hitFromBehind ? combatHints.backstab : undefined);
          if (stomped && !isSlamming) {
            player.vy = -450;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
          }
        } else {
          addFloatingText(world, ex, enemy.y - 22, combatHints.hornsFront, '#fca5a5');
          hurtPlayer(world, col.nx !== 0 ? col.nx * 290 : enemy.facing * 260, -360);
        }
      } else if (enemy.kind === 'splitter') {
        // Weakness: Ground Slam or Fire Aura destroys Splitter WITHOUT splitting into mini slimes!
        if (isSlamming || hasFirePower || (isIron && playerMovingDownward)) {
          sound.weaknessHit();
          defeatEnemy(world, enemy, enemy.isMini ? undefined : combatHints.cleanSlam, true);
          if (stomped && !isSlamming) player.vy = -430;
        } else if (isDashing || stomped) {
          defeatEnemy(world, enemy);
          if (stomped) {
            player.vy = -440;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
          }
        } else {
          hurtPlayer(world, col.nx !== 0 ? col.nx * 250 : -player.facing * 240, -340);
        }
      } else {
        // Patrol, Jumper, Pouncer, Shooter, Drone, Torpedo, Teleporter
        const vulnerable = hasFirePower || isDashing || isSlamming || (isIron && playerMovingDownward) || stomped;
        if (vulnerable) {
          const isAirBonus = (enemy.kind === 'pouncer' || enemy.kind === 'jumper') && enemyInAir;
          if (isAirBonus) sound.weaknessHit();
          defeatEnemy(world, enemy, isAirBonus ? combatHints.airKo : undefined);
          if (stomped && !isSlamming) {
            player.vy = -440;
            player.jumpsLeft = Math.max(1, player.jumpsLeft);
            player.squashX = 1.26;
            player.squashY = 0.76;
          }
        } else {
          hurtPlayer(world, col.nx !== 0 ? col.nx * 250 : -player.facing * 240, -340);
        }
      }
    }
  }

  // 15b. Enemy Projectiles Update & Player Collision
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const proj = world.projectiles[i];
    proj.life -= dt;
    if (proj.life <= 0) {
      world.projectiles.splice(i, 1);
      continue;
    }

    proj.vy += proj.gravity * dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    if (Math.random() < 0.45) {
      spawnParticles(world, proj.x, proj.y, 1, proj.color, {
        speed: 25,
        size: 3,
        life: 0.18,
        gravity: 0,
      });
    }

    // World wall/platform hit
    let hitWall = false;
    for (const plat of world.platforms) {
      if (plat.broken || plat.kind === 'oneway') continue;
      if (
        proj.x + proj.radius > plat.x &&
        proj.x - proj.radius < plat.x + plat.w &&
        proj.y + proj.radius > plat.y &&
        proj.y - proj.radius < plat.y + plat.h
      ) {
        hitWall = true;
        break;
      }
    }
    if (hitWall) {
      spawnParticles(world, proj.x, proj.y, 6, proj.color, { speed: 110, size: 4, life: 0.25 });
      world.projectiles.splice(i, 1);
      continue;
    }

    // Player hit check
    const dist = Math.hypot(player.x - proj.x, player.y - proj.y);
    if (dist < player.radius + proj.radius) {
      world.projectiles.splice(i, 1);
      if (player.dashTimer > 0 || hasFirePower || (proj.kind === 'rock' && player.form === 'heavy')) {
        spawnParticles(world, proj.x, proj.y, 10, proj.color, { speed: 160, size: 4, life: 0.3 });
        continue;
      }

      if (proj.kind === 'frost') {
        if (player.powerUps.shield > 0) {
          player.powerUps.shield = 0;
          sound.shieldBlock();
          spawnParticles(world, player.x, player.y, 14, '#38bdf8', { speed: 200, size: 5 });
          addFloatingText(world, player.x, player.y - 26, uiFx.shieldBlocked, '#38bdf8');
        } else if (player.chillTimer <= 0) {
          player.chillTimer = 2.8;
          sound.frostHit();
          player.vx *= 0.4;
          spawnParticles(world, player.x, player.y, 16, '#7dd3fc', { speed: 180, size: 5 });
          addFloatingText(world, player.x, player.y - 26, uiFx.frozen, '#7dd3fc');
        } else {
          hurtPlayer(world, Math.sign(proj.vx || 1) * 180, -260);
        }
      } else {
        hurtPlayer(world, Math.sign(proj.vx || 1) * 210, -280);
      }
    }
  }

  // 16. Boss AI & Combat
  if (world.boss && world.boss.active && world.boss.state !== 'defeated') {
    const boss = world.boss;
    if (boss.hitFlash > 0) boss.hitFlash -= dt;
    boss.stateTimer -= dt;

    const enraged = boss.hp <= Math.ceil(boss.maxHp / 2);
    const speedMult = enraged ? 1.32 : 1;

    switch (boss.state) {
      case 'idle': {
        boss.facing = player.x < boss.x + boss.w / 2 ? -1 : 1;
        boss.vx += (boss.facing * 80 * speedMult - boss.vx) * Math.min(1, dt * 4);
        boss.x += boss.vx * dt;
        if (boss.stateTimer <= 0) {
          const chooseDash = Math.random() < 0.5;
          boss.state = chooseDash ? 'dash_charge' : 'jump_charge';
          boss.stateTimer = enraged ? 0.5 : 0.72;
          boss.vx = 0;
        }
        break;
      }
      case 'jump_charge': {
        boss.facing = player.x < boss.x + boss.w / 2 ? -1 : 1;
        if (boss.stateTimer <= 0) {
          boss.state = 'jumping';
          boss.vy = -680;
          const distToPlayer = player.x - (boss.x + boss.w / 2);
          boss.vx = Math.max(-370, Math.min(370, distToPlayer * 1.1));
          sound.jump(false);
        }
        break;
      }
      case 'jumping': {
        boss.vy += GRAVITY * 0.95 * dt;
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        if (boss.y + boss.h >= boss.floorY) {
          boss.y = boss.floorY - boss.h;
          boss.vy = 0;
          boss.vx = 0;
          boss.state = 'slam_recover';
          boss.stateTimer = enraged ? 0.85 : 1.2;
          sound.slamImpact();
          triggerShake(world, 12, 0.3);
          spawnParticles(world, boss.x + boss.w / 2, boss.floorY, 20, boss.themeColor, {
            speed: 310,
            size: 7,
            life: 0.45,
          });
          if (player.isGrounded && Math.abs(player.x - (boss.x + boss.w / 2)) < 210) {
            hurtPlayer(world, Math.sign(player.x - (boss.x + boss.w / 2)) * 280, -340);
          }
          const aliveEnemies = world.enemies.filter((e) => e.alive).length;
          if (aliveEnemies < 2 && Math.random() < 0.65) {
            const spawnRight = boss.x + boss.w / 2 < (boss.arenaMinX + boss.arenaMaxX) / 2;
            const ex = spawnRight ? boss.arenaMaxX - 60 : boss.arenaMinX + 20;
            const baseY = boss.spawnKind === 'drone' || boss.spawnKind === 'torpedo' ? boss.floorY - 110 : boss.floorY - 36;
            world.enemies.push({
              id: `minion_${Date.now()}_${Math.random()}`,
              kind: boss.spawnKind,
              x: ex,
              y: baseY,
              w: 36,
              h: 36,
              vx: spawnRight ? -105 : 105,
              vy: 0,
              minX: boss.arenaMinX,
              maxX: boss.arenaMaxX,
              baseY,
              alive: true,
              jumpTimer: 1,
              squash: 1,
              facing: spawnRight ? -1 : 1,
            });
          }
        }
        break;
      }
      case 'slam_recover': {
        if (boss.stateTimer <= 0) {
          boss.state = 'idle';
          boss.stateTimer = 0.75;
        }
        break;
      }
      case 'dash_charge': {
        boss.facing = player.x < boss.x + boss.w / 2 ? -1 : 1;
        if (boss.stateTimer <= 0) {
          boss.state = 'dashing';
          boss.vx = boss.facing * 540 * speedMult;
          boss.stateTimer = 1.4;
          sound.dash();
        }
        break;
      }
      case 'dashing': {
        boss.x += boss.vx * dt;
        if (boss.x <= boss.arenaMinX || boss.x + boss.w >= boss.arenaMaxX) {
          boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x));
          boss.vx = 0;
          boss.state = 'stunned';
          boss.stateTimer = 2.6;
          sound.slamImpact();
          triggerShake(world, 10, 0.25);
          spawnParticles(world, boss.x + boss.w / 2, boss.y + boss.h / 2, 16, '#fbbf24', {
            speed: 240,
            size: 6,
            life: 0.4,
          });
        } else if (boss.stateTimer <= 0) {
          boss.state = 'idle';
          boss.stateTimer = 0.9;
        }
        break;
      }
      case 'stunned': {
        if (boss.stateTimer <= 0) {
          boss.state = 'idle';
          boss.stateTimer = 0.8;
        }
        break;
      }
    }

    boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - boss.w, boss.x));

    const bCol = resolveCircleAABB(player.x, player.y, player.radius, boss.x, boss.y, boss.w, boss.h);
    if (bCol.hit) {
      const stomped = bCol.ny < -0.45 && player.vy >= -20;
      const powerHit = player.isGroundPounding || player.dashTimer > 0;
      const canDamage =
        (stomped && boss.state !== 'dashing') ||
        (powerHit && boss.state === 'stunned') ||
        (player.isGroundPounding && stomped);

      if (canDamage && boss.hitFlash <= 0) {
        const dmg =
          (player.isGroundPounding || player.form === 'heavy' ? 2 : 1) + (hasFirePower ? 1 : 0);
        boss.hp = Math.max(0, boss.hp - dmg);
        boss.hitFlash = 0.45;
        sound.bossHit();
        triggerShake(world, 12, 0.3);
        spawnParticles(world, boss.x + boss.w / 2, boss.y + 20, 22, '#f59e0b', {
          speed: 320,
          size: 7,
          shape: 'square',
        });
        addScore(world, 300 * dmg, boss.x + boss.w / 2, boss.y, `-${dmg} CAN!`);

        player.vy = -520;
        player.isGroundPounding = false;
        player.jumpsLeft = player.maxJumps;

        if (boss.hp <= 0) {
          boss.state = 'defeated';
          boss.active = false;
          world.bossCageOpen = true;
          const rescuedCount = world.levelIndex === 40 ? 5 : 2;
          world.kidsRescued += rescuedCount;
          sound.win();
          triggerShake(world, 16, 0.5);
          spawnParticles(world, boss.x + boss.w / 2, boss.y + boss.h / 2, 48, '#fbbf24', {
            speed: 420,
            size: 9,
            life: 0.9,
            shape: 'square',
          });
          // Burst celebratory particles at the children's cage!
          spawnParticles(world, boss.arenaMaxX - 110, boss.floorY - 46, 32, '#34d399', {
            speed: 300,
            size: 7,
            life: 0.95,
            upwardBias: 140,
          });
          addScore(world, 1500, boss.x + boss.w / 2, boss.y, uiFx.bossDefeated);
          // Drop Golden Boss Key onto the arena floor!
          world.collectibles.push({
            id: `boss-key-${Date.now()}`,
            kind: 'boss_key',
            x: boss.x + boss.w / 2,
            y: boss.floorY - 34,
            collected: false,
            bobOffset: 0,
          });
          addFloatingText(world, boss.x + boss.w / 2, boss.floorY - 72, uiFx.keyDropped, '#fde047');
          addFloatingText(
            world,
            boss.arenaMaxX - 110,
            boss.floorY - 96,
            world.levelIndex === 40 ? uiFx.allKidsSaved : uiFx.kidsSaved(rescuedCount),
            '#4ade80'
          );
          for (const g of world.gates) {
            g.defaultOpen = true;
          }
        } else if (boss.state === 'stunned') {
          boss.state = 'idle';
          boss.stateTimer = 0.6;
        }
      } else if (boss.hitFlash <= 0) {
        hurtPlayer(world, bCol.nx !== 0 ? bCol.nx * 300 : -player.facing * 260, -380);
      }
    }
  }

  // 17. Collectibles & Magnet Pull (plus gentle post-boss key homing)
  for (const col of world.collectibles) {
    if (col.collected) continue;

    if (
      (hasMagnet && (col.kind === 'coin' || col.kind === 'star')) ||
      col.kind === 'boss_key'
    ) {
      const dx = player.x - col.x;
      const dy = player.y - col.y;
      const d = Math.hypot(dx, dy);
      const maxPull = col.kind === 'boss_key' ? 280 : 270;
      if (d < maxPull && d > 1) {
        col.x += (dx / d) * 380 * dt;
        col.y += (dy / d) * 380 * dt;
      }
    }

    const bobY = col.y + Math.sin(world.time * 3.5 + col.bobOffset) * 5;
    const dist = Math.hypot(player.x - col.x, player.y - bobY);
    const pickupRadius = player.radius + (col.kind === 'star' ? 18 : 15);

    if (dist < pickupRadius) {
      col.collected = true;
      if (col.kind === 'coin') {
        world.coinsCollected += 1;
        sound.coin();
        spawnParticles(world, col.x, bobY, 8, '#fbbf24', { speed: 140, size: 4, life: 0.35 });
        addScore(world, 50, col.x, bobY);
      } else if (col.kind === 'star') {
        world.starsCollected += 1;
        sound.star();
        spawnParticles(world, col.x, bobY, 18, '#fde047', { speed: 220, size: 6, life: 0.55 });
        addScore(world, 250, col.x, bobY, uiFx.starLabel);
      } else if (col.kind === 'heart') {
        player.health = Math.min(player.maxHealth, player.health + 1);
        sound.checkpoint();
        spawnParticles(world, col.x, bobY, 14, '#f43f5e', { speed: 170, size: 5, life: 0.45 });
        addFloatingText(world, col.x, bobY - 14, uiFx.heartLabel, '#fb7185');
      } else if (col.kind === 'chest') {
        world.chestsOpened += 1;
        world.coinsCollected += 15;
        sound.chestOpen();
        spawnParticles(world, col.x, bobY, 26, '#fbbf24', { speed: 260, size: 7, life: 0.65 });
        addScore(world, 350, col.x, bobY, uiFx.chestLabel);
      } else if (col.kind === 'boss_key') {
        world.keysCollected += 1;
        sound.keyPickup();
        spawnParticles(world, col.x, bobY, 24, '#fde047', { speed: 240, size: 6, life: 0.6 });
        addFloatingText(world, col.x, bobY - 18, uiFx.keyLabel, '#fde047');
      } else if (col.kind === 'clue') {
        world.cluesCollected += 1;
        sound.checkpoint();
        spawnParticles(world, col.x, bobY, 20, '#fef08a', { speed: 200, size: 5, life: 0.55 });
        addScore(world, 200, col.x, bobY, uiFx.clueLabel);
      } else if (col.kind === 'power_shield') {
        player.powerUps.shield = 12;
        sound.powerUp();
        spawnParticles(world, col.x, bobY, 18, '#38bdf8', { speed: 210, size: 5, life: 0.45 });
        addFloatingText(world, col.x, bobY - 16, uiFx.shieldOn, '#38bdf8');
      } else if (col.kind === 'power_magnet') {
        player.powerUps.magnet = 12;
        sound.powerUp();
        spawnParticles(world, col.x, bobY, 18, '#a855f7', { speed: 210, size: 5, life: 0.45 });
        addFloatingText(world, col.x, bobY - 16, uiFx.magnetOn, '#c084fc');
      } else if (col.kind === 'power_speed') {
        player.powerUps.speed = 10;
        sound.powerUp();
        spawnParticles(world, col.x, bobY, 18, '#22c55e', { speed: 210, size: 5, life: 0.45 });
        addFloatingText(world, col.x, bobY - 16, uiFx.speedOn, '#4ade80');
      } else if (col.kind === 'power_fire') {
        player.powerUps.fire = 10;
        sound.powerUp();
        spawnParticles(world, col.x, bobY, 18, '#f97316', { speed: 210, size: 5, life: 0.45 });
        addFloatingText(world, col.x, bobY - 16, uiFx.fireOn, '#fb923c');
      }
    }
  }

  // 18. Checkpoints
  for (const cp of world.checkpoints) {
    if (cp.activated) continue;
    if (Math.abs(player.x - cp.x) < 36 && Math.abs(player.y - (cp.y - 30)) < 56) {
      cp.activated = true;
      player.checkpointX = cp.x;
      player.checkpointY = cp.y - 24;
      sound.checkpoint();
      spawnParticles(world, cp.x, cp.y - 45, 16, '#10b981', { speed: 190, size: 5, life: 0.5 });
      addFloatingText(world, cp.x, cp.y - 68, uiFx.checkpoint, '#34d399');
    }
  }

  // 19. Goal Portal
  const goalLocked = world.boss && world.boss.active;
  if (!goalLocked) {
    const gCol = resolveCircleAABB(
      player.x,
      player.y,
      player.radius,
      world.goal.x,
      world.goal.y,
      world.goal.w,
      world.goal.h
    );
    if (gCol.hit) {
      world.status = 'won';
      sound.win();
      spawnParticles(
        world,
        world.goal.x + world.goal.w / 2,
        world.goal.y + world.goal.h / 2,
        36,
        '#fbbf24',
        { speed: 320, size: 7, life: 0.8 }
      );
    }
  }

  // 20. Update Particles & Floating Texts
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const pt = world.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      world.particles.splice(i, 1);
      continue;
    }
    if (pt.shape === 'ring') {
      pt.size += dt * 360;
    } else {
      pt.vy += (pt.gravity ?? 400) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    pt.alpha = Math.max(0, pt.life / pt.maxLife);
  }

  for (let i = world.floatingTexts.length - 1; i >= 0; i--) {
    const ft = world.floatingTexts[i];
    ft.life -= dt;
    ft.y += ft.vy * dt;
    if (ft.life <= 0) {
      world.floatingTexts.splice(i, 1);
    }
  }
}

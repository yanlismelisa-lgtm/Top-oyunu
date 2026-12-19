import { BALL_SKINS } from './catalog';
import { AccessoryId, Biome, CharacterType, GameWorld, SkinId } from './types';

interface BiomePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillFar: string;
  hillNear: string;
  groundFill: string;
  groundDeep: string;
  groundTop: string;
  groundBorder: string;
}

const BIOME_PALETTES: Record<Biome, BiomePalette> = {
  meadow: {
    skyTop: '#0284c7',
    skyMid: '#38bdf8',
    skyBottom: '#e0f2fe',
    hillFar: '#38bdf8',
    hillNear: '#16a34a',
    groundFill: '#6b4423',
    groundDeep: '#452811',
    groundTop: '#22c55e',
    groundBorder: '#15803d',
  },
  canyon: {
    skyTop: '#9a3412',
    skyMid: '#ea580c',
    skyBottom: '#ffedd5',
    hillFar: '#c2410c',
    hillNear: '#7c2d12',
    groundFill: '#9a3412',
    groundDeep: '#5c1d0c',
    groundTop: '#f97316',
    groundBorder: '#431407',
  },
  cave: {
    skyTop: '#050814',
    skyMid: '#0f172a',
    skyBottom: '#1e1b4b',
    hillFar: '#1e293b',
    hillNear: '#0f172a',
    groundFill: '#273244',
    groundDeep: '#111827',
    groundTop: '#475569',
    groundBorder: '#334155',
  },
  sky: {
    skyTop: '#1d4ed8',
    skyMid: '#60a5fa',
    skyBottom: '#e0f2fe',
    hillFar: '#93c5fd',
    hillNear: '#3b82f6',
    groundFill: '#475569',
    groundDeep: '#1e293b',
    groundTop: '#f8fafc',
    groundBorder: '#cbd5e1',
  },
  water: {
    skyTop: '#075985',
    skyMid: '#0284c7',
    skyBottom: '#082f49',
    hillFar: '#0369a1',
    hillNear: '#0c4a6e',
    groundFill: '#164e63',
    groundDeep: '#082f49',
    groundTop: '#22d3ee',
    groundBorder: '#0e7490',
  },
  lava: {
    skyTop: '#09090b',
    skyMid: '#271111',
    skyBottom: '#7f1d1d',
    hillFar: '#450a0a',
    hillNear: '#1c1917',
    groundFill: '#292524',
    groundDeep: '#0c0a09',
    groundTop: '#ef4444',
    groundBorder: '#7f1d1d',
  },
};

let smoothZoom = 1.4;

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
}

function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha = 0.45
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  variant: 'oak' | 'blossom' | 'charred'
) {
  const sway = Math.sin(time * 1.4 + x * 0.02) * 2.5 * scale;
  ctx.save();
  ctx.translate(x, y);

  // Trunk
  ctx.fillStyle = variant === 'charred' ? '#1c1917' : variant === 'blossom' ? '#78350f' : '#6b4226';
  ctx.beginPath();
  ctx.moveTo(-8 * scale, 0);
  ctx.lineTo(-5 * scale + sway * 0.3, -52 * scale);
  ctx.lineTo(5 * scale + sway * 0.3, -52 * scale);
  ctx.lineTo(9 * scale, 0);
  ctx.closePath();
  ctx.fill();

  if (variant === 'charred') {
    // Ember-cracked dead branches
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -48 * scale);
    ctx.lineTo(-22 * scale, -72 * scale);
    ctx.moveTo(0, -44 * scale);
    ctx.lineTo(20 * scale, -68 * scale);
    ctx.stroke();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(-1, -18 * scale);
    ctx.lineTo(2, -45 * scale);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Shaded layered canopy
  const darkLeaf = variant === 'blossom' ? '#0284c7' : '#15803d';
  const midLeaf = variant === 'blossom' ? '#38bdf8' : '#22c55e';
  const lightLeaf = variant === 'blossom' ? '#bae6fd' : '#4ade80';

  ctx.fillStyle = darkLeaf;
  ctx.beginPath();
  ctx.arc(-18 * scale + sway, -56 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.arc(18 * scale + sway, -56 * scale, 19 * scale, 0, Math.PI * 2);
  ctx.arc(sway, -72 * scale, 25 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = midLeaf;
  ctx.beginPath();
  ctx.arc(-12 * scale + sway, -62 * scale, 16 * scale, 0, Math.PI * 2);
  ctx.arc(13 * scale + sway, -62 * scale, 15 * scale, 0, Math.PI * 2);
  ctx.arc(sway, -76 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lightLeaf;
  ctx.beginPath();
  ctx.arc(-6 * scale + sway, -80 * scale, 11 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Apples or sky blossoms
  ctx.fillStyle = variant === 'blossom' ? '#f472b6' : '#ef4444';
  ctx.beginPath();
  ctx.arc(-14 * scale + sway, -58 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.arc(10 * scale + sway, -68 * scale, 2.8 * scale, 0, Math.PI * 2);
  ctx.arc(16 * scale + sway, -52 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCactus(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 1.5;

  // Main stem
  ctx.beginPath();
  ctx.roundRect(-6 * scale, -56 * scale, 12 * scale, 56 * scale, 6 * scale);
  ctx.fill();
  ctx.stroke();
  // Left arm
  ctx.beginPath();
  ctx.roundRect(-18 * scale, -38 * scale, 13 * scale, 8 * scale, 4 * scale);
  ctx.roundRect(-18 * scale, -48 * scale, 8 * scale, 18 * scale, 4 * scale);
  ctx.fill();
  // Right arm
  ctx.beginPath();
  ctx.roundRect(5 * scale, -30 * scale, 13 * scale, 8 * scale, 4 * scale);
  ctx.roundRect(10 * scale, -42 * scale, 8 * scale, 20 * scale, 4 * scale);
  ctx.fill();

  // Cactus blossom on top
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(0, -58 * scale, 4 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, time: number) {
  const sway = Math.sin(time * 2.8 + x * 0.08) * 3;
  ctx.save();
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway * 0.5, y - 9, x + sway, y - 17);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + sway - 3, y - 17, 3, 0, Math.PI * 2);
  ctx.arc(x + sway + 3, y - 17, 3, 0, Math.PI * 2);
  ctx.arc(x + sway, y - 20, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(x + sway, y - 17, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBiomeScenery(ctx: CanvasRenderingContext2D, world: GameWorld, camX: number, visW: number) {
  for (const plat of world.platforms) {
    if (plat.broken || plat.kind !== 'solid' || plat.w < 200 || plat.h < 100) continue;
    if (plat.x + plat.w < camX - 140 || plat.x > camX + visW + 140) continue;

    if (world.biome === 'meadow') {
      // Background Oak/Apple Trees
      if (plat.w >= 260) {
        drawTree(ctx, plat.x + 70, plat.y, 1.05, world.time, 'oak');
      }
      if (plat.w >= 540) {
        drawTree(ctx, plat.x + plat.w - 85, plat.y, 0.9, world.time, 'oak');
      }

      // Grazing fluffy sheep on large meadow flats
      if (plat.w >= 400) {
        const sx = plat.x + plat.w * 0.5 + Math.sin(world.time * 0.45 + plat.x) * 32;
        const sy = plat.y;
        ctx.save();
        ctx.translate(sx, sy);
        // Legs
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-8, -8);
        ctx.moveTo(-3, 0);
        ctx.lineTo(-3, -8);
        ctx.moveTo(4, 0);
        ctx.lineTo(4, -8);
        ctx.moveTo(8, 0);
        ctx.lineTo(8, -8);
        ctx.stroke();
        // Woolly body
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(-5, -13, 8, 0, Math.PI * 2);
        ctx.arc(4, -14, 9, 0, Math.PI * 2);
        ctx.arc(10, -11, 6, 0, Math.PI * 2);
        ctx.fill();
        // Sheep head
        const dir = Math.cos(world.time * 0.45 + plat.x) >= 0 ? 1 : -1;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(dir * 13, -15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dir * 14.5, -16, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Wildflowers & fluttering butterflies
      const flowerColors = ['#f43f5e', '#facc15', '#38bdf8', '#c084fc'];
      for (let fx = plat.x + 28, idx = 0; fx < plat.x + plat.w - 28; fx += 68, idx++) {
        drawFlower(ctx, fx, plat.y, flowerColors[idx % flowerColors.length], world.time);
        if (idx % 3 === 1) {
          const bx = fx + Math.sin(world.time * 2.1 + idx) * 20;
          const by = plat.y - 34 + Math.cos(world.time * 3.4 + idx) * 9;
          const wing = Math.abs(Math.sin(world.time * 14 + idx)) * 5 + 1.5;
          ctx.fillStyle = idx % 2 === 0 ? '#f472b6' : '#facc15';
          ctx.beginPath();
          ctx.ellipse(bx - 2.5, by, wing, 3.5, -0.4, 0, Math.PI * 2);
          ctx.ellipse(bx + 2.5, by, wing, 3.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (world.biome === 'canyon') {
      if (plat.w >= 260) {
        drawCactus(ctx, plat.x + 65, plat.y, 1.0);
      }
      if (plat.w >= 540) {
        drawCactus(ctx, plat.x + plat.w - 80, plat.y, 0.85);
      }
      // Desert agave tufts
      for (let ax = plat.x + 35; ax < plat.x + plat.w - 35; ax += 95) {
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.moveTo(ax, plat.y);
        ctx.lineTo(ax - 9, plat.y - 14);
        ctx.lineTo(ax - 2, plat.y - 4);
        ctx.lineTo(ax, plat.y - 17);
        ctx.lineTo(ax + 3, plat.y - 4);
        ctx.lineTo(ax + 10, plat.y - 13);
        ctx.closePath();
        ctx.fill();
      }
    } else if (world.biome === 'cave') {
      // Glowing bioluminescent cave mushrooms & crystal clusters
      for (let mx = plat.x + 42, idx = 0; mx < plat.x + plat.w - 42; mx += 110, idx++) {
        const col = idx % 2 === 0 ? '#38bdf8' : '#a855f7';
        drawGlow(ctx, mx, plat.y - 14, 24, col, 0.25);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(mx - 2.5, plat.y - 14, 5, 14);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(mx, plat.y - 14, 9, Math.PI, 0);
        ctx.fill();
        // Crystal spire next to mushroom
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(192, 132, 252, 0.65)';
        ctx.beginPath();
        ctx.moveTo(mx + 14, plat.y);
        ctx.lineTo(mx + 20, plat.y - 26);
        ctx.lineTo(mx + 26, plat.y);
        ctx.closePath();
        ctx.fill();
      }
    } else if (world.biome === 'sky') {
      if (plat.w >= 260) {
        drawTree(ctx, plat.x + 75, plat.y, 0.95, world.time, 'blossom');
      }
      // Floating glowing sky lantern above ledge
      const lx = plat.x + plat.w * 0.5;
      const ly = plat.y - 52 + Math.sin(world.time * 1.8 + plat.x) * 8;
      drawGlow(ctx, lx, ly, 26, '#fde047', 0.35);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(lx - 6, ly - 9, 12, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx - 4, ly - 6, 8, 10);
    } else if (world.biome === 'water') {
      // Swaying underwater kelp stalks & colorful corals
      for (let kx = plat.x + 36, idx = 0; kx < plat.x + plat.w - 36; kx += 76, idx++) {
        const sway = Math.sin(world.time * 2.2 + kx * 0.04) * 7;
        ctx.strokeStyle = idx % 2 === 0 ? '#10b981' : '#059669';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, plat.y);
        ctx.quadraticCurveTo(kx + sway, plat.y - 24, kx - sway * 0.6, plat.y - 46);
        ctx.stroke();

        if (idx % 2 === 0) {
          // Coral fan
          ctx.fillStyle = idx % 4 === 0 ? '#f472b6' : '#fb923c';
          ctx.beginPath();
          ctx.arc(kx + 18, plat.y - 8, 8, Math.PI, 0);
          ctx.fill();
        }
      }
    } else if (world.biome === 'lava') {
      if (plat.w >= 260) {
        drawTree(ctx, plat.x + 70, plat.y, 0.95, world.time, 'charred');
      }
      // Glowing magma crystals
      for (let rx = plat.x + 50; rx < plat.x + plat.w - 50; rx += 130) {
        drawGlow(ctx, rx, plat.y - 14, 24, '#f97316', 0.3);
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(rx - 7, plat.y);
        ctx.lineTo(rx, plat.y - 24);
        ctx.lineTo(rx + 7, plat.y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: GameWorld,
  viewW: number,
  viewH: number,
  skinId: SkinId,
  charType: CharacterType = 'classic',
  accessoryId: AccessoryId = 'none'
) {
  const palette = BIOME_PALETTES[world.biome];
  const skin = BALL_SKINS.find((s) => s.id === skinId) ?? BALL_SKINS[0];

  // Dynamic Closer Camera Zoom
  const targetZoom = world.boss && world.boss.active ? 1.2 : 1.42;
  smoothZoom += (targetZoom - smoothZoom) * 0.06;
  const zoom = smoothZoom;

  const visW = viewW / zoom;
  const visH = viewH / zoom;

  const targetCamX = world.player.x + world.player.vx * 0.18 - visW * 0.44;
  const targetCamY = world.player.y - visH * 0.56;
  const maxCamX = Math.max(0, world.width - visW);
  const maxCamY = Math.max(0, world.height - visH);

  world.camera.x += (Math.max(0, Math.min(maxCamX, targetCamX)) - world.camera.x) * 0.14;
  world.camera.y += (Math.max(0, Math.min(maxCamY, targetCamY)) - world.camera.y) * 0.12;

  const shakeX = world.shakeTime > 0 ? (Math.random() - 0.5) * 2 * world.shakeIntensity : 0;
  const shakeY = world.shakeTime > 0 ? (Math.random() - 0.5) * 2 * world.shakeIntensity : 0;
  const camX = world.camera.x + shakeX;
  const camY = world.camera.y + shakeY;

  // 1. Multi-stop Atmospheric Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.55, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // 2. Parallax Atmospheric Elements (Screen Space)
  if (world.biome === 'meadow' || world.biome === 'sky' || world.biome === 'canyon') {
    const sunX = viewW * 0.82 - camX * 0.03;
    const sunY = viewH * 0.2;
    drawGlow(ctx, sunX, sunY, 160, world.biome === 'canyon' ? '#fb923c' : '#fef08a', 0.45);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Soft shaded clouds
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 320 - camX * 0.14 + world.time * 9) % (viewW + 360)) - 180;
      const cy = 62 + (i % 3) * 52;
      ctx.fillStyle = world.biome === 'canyon' ? 'rgba(254, 215, 170, 0.28)' : 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 28, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy + 4, 34, 0, Math.PI * 2);
      ctx.arc(cx + 58, cy + 8, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = world.biome === 'canyon' ? 'rgba(255, 237, 213, 0.45)' : 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy - 10, 34, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soaring birds (meadow) or circling eagles (canyon) or white doves (sky)
    for (let b = 0; b < 5; b++) {
      const bx = ((b * 280 - camX * 0.1 + world.time * (28 + b * 4)) % (viewW + 180)) - 90;
      const by = 78 + (b % 3) * 34 + Math.sin(world.time * 2 + b) * 7;
      const wing = Math.sin(world.time * 9 + b * 1.4) * 5;
      ctx.strokeStyle =
        world.biome === 'sky'
          ? 'rgba(255,255,255,0.85)'
          : world.biome === 'canyon'
            ? 'rgba(67,20,7,0.6)'
            : 'rgba(15,23,42,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by + wing);
      ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by + wing);
      ctx.stroke();
    }
    ctx.restore();
  } else if (world.biome === 'cave') {
    // Cave stalactites, glowing crystals & flying bats
    ctx.save();
    ctx.fillStyle = '#070b14';
    for (let x = 0; x < viewW + 80; x += 70) {
      const h = 36 + ((x * 13) % 55);
      ctx.beginPath();
      ctx.moveTo(x - 28, 0);
      ctx.lineTo(x, h);
      ctx.lineTo(x + 28, 0);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 310 - camX * 0.15) % (viewW + 300)) - 80;
      const cy = viewH * 0.28 + (i % 3) * 85;
      const color = i % 2 === 0 ? '#38bdf8' : '#a855f7';
      drawGlow(ctx, cx, cy, 65, color, 0.25);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(168, 85, 247, 0.24)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 36);
      ctx.lineTo(cx + 16, cy);
      ctx.lineTo(cx, cy + 36);
      ctx.lineTo(cx - 16, cy);
      ctx.closePath();
      ctx.fill();
    }
    // Flapping cave bats
    for (let b = 0; b < 5; b++) {
      const bx = ((b * 290 - camX * 0.16 - world.time * (36 + b * 6)) % (viewW + 180) + viewW + 180) % (viewW + 180) - 90;
      const by = 92 + (b % 3) * 44 + Math.cos(world.time * 4 + b) * 10;
      const flap = Math.sin(world.time * 16 + b) * 6;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + flap);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 10, by + flap);
      ctx.stroke();
    }
    ctx.restore();
  } else if (world.biome === 'water') {
    ctx.save();
    // Caustic light beams
    ctx.fillStyle = 'rgba(186, 230, 253, 0.11)';
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 260 - camX * 0.1 + Math.sin(world.time + i) * 18) % (viewW + 260)) - 60;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 65, 0);
      ctx.lineTo(rx + 170, viewH);
      ctx.lineTo(rx + 55, viewH);
      ctx.closePath();
      ctx.fill();
    }
    // Tropical fish silhouettes & glowing jellyfish
    for (let f = 0; f < 7; f++) {
      const fx = ((f * 230 - camX * 0.18 + world.time * (30 + (f % 3) * 10)) % (viewW + 160)) - 80;
      const fy = 120 + (f % 4) * 95 + Math.sin(world.time * 2.5 + f) * 8;
      ctx.fillStyle = f % 2 === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - 8, fy);
      ctx.lineTo(fx - 15, fy - 4);
      ctx.lineTo(fx - 15, fy + 4);
      ctx.closePath();
      ctx.fill();
    }
    // Ambient rising bubbles
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      const bx = ((i * 150 - camX * 0.22) % (viewW + 100)) + 20;
      const by = viewH - ((world.time * (36 + (i % 4) * 12) + i * 80) % viewH);
      ctx.beginPath();
      ctx.arc(bx + Math.sin(world.time * 2 + i) * 6, by, 3 + (i % 4), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (world.biome === 'lava') {
    drawGlow(ctx, viewW * 0.5, viewH * 1.05, viewW * 0.7, '#ef4444', 0.35);
    ctx.save();
    for (let i = 0; i < 20; i++) {
      const ex = ((i * 140 - camX * 0.22 + world.time * 16) % (viewW + 180)) - 40;
      const ey = viewH - ((world.time * (55 + (i % 3) * 20) + i * 65) % viewH);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(254, 240, 138, 0.5)';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Rolling Parallax Hills
  ctx.save();
  ctx.fillStyle = palette.hillFar;
  ctx.globalAlpha = world.biome === 'meadow' ? 0.35 : 0.55;
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let x = 0; x <= viewW + 40; x += 40) {
    const h = Math.sin((x + camX * 0.2) * 0.004) * 55 + Math.cos((x + camX * 0.2) * 0.009) * 25;
    ctx.lineTo(x, viewH * 0.7 + h);
  }
  ctx.lineTo(viewW, viewH);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.hillNear;
  ctx.globalAlpha = world.biome === 'meadow' ? 0.32 : 0.72;
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let x = 0; x <= viewW + 40; x += 40) {
    const h = Math.sin((x + camX * 0.35 + 200) * 0.005) * 45;
    ctx.lineTo(x, viewH * 0.8 + h);
  }
  ctx.lineTo(viewW, viewH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // WORLD SPACE + ZOOM TRANSFORM
  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  // 2b. Biome Nature Scenery (Trees, Plants, Wildflowers, Sheep, Corals, Crystals)
  drawBiomeScenery(ctx, world, camX, visW);

  // 3. Wind Zones
  for (const wz of world.windZones) {
    ctx.save();
    const wGrad = ctx.createLinearGradient(wz.x, wz.y + wz.h, wz.x, wz.y);
    wGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
    wGrad.addColorStop(1, 'rgba(186, 230, 253, 0.02)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const sx = wz.x + ((i + 0.5) * wz.w) / 6;
      const offset = (world.time * 220 + i * 55) % wz.h;
      const sy = wz.y + wz.h - offset;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, Math.max(wz.y, sy - 40));
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Hazards
  for (const haz of world.hazards) {
    if (haz.kind === 'acid' || haz.kind === 'lava') {
      const isAcid = haz.kind === 'acid';
      drawGlow(
        ctx,
        haz.x + haz.w / 2,
        haz.y + 10,
        Math.max(80, haz.w * 0.55),
        isAcid ? '#4ade80' : '#f97316',
        0.3
      );
      const grad = ctx.createLinearGradient(0, haz.y, 0, haz.y + haz.h);
      grad.addColorStop(0, isAcid ? '#4ade80' : '#fb923c');
      grad.addColorStop(1, isAcid ? '#14532d' : '#991b1b');
      ctx.fillStyle = grad;
      ctx.fillRect(haz.x, haz.y + 8, haz.w, haz.h - 8);

      ctx.fillStyle = isAcid ? '#bbf7d0' : '#fef08a';
      ctx.beginPath();
      ctx.moveTo(haz.x, haz.y + 14);
      for (let wx = 0; wx <= haz.w; wx += 14) {
        const wy = Math.sin(world.time * 4.5 + (haz.x + wx) * 0.08) * 4;
        ctx.lineTo(haz.x + wx, haz.y + 8 + wy);
      }
      ctx.lineTo(haz.x + haz.w, haz.y + 18);
      ctx.lineTo(haz.x, haz.y + 18);
      ctx.closePath();
      ctx.fill();
    } else if (haz.kind === 'mine') {
      const mx = haz.x + haz.w / 2;
      const my = haz.y + haz.h / 2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(world.time * 0.9);
      ctx.fillStyle = '#475569';
      for (let a = 0; a < 8; a++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3, -haz.w * 0.65, 6, 11);
      }
      const mg = ctx.createRadialGradient(-4, -4, 2, 0, 0, haz.w * 0.44);
      mg.addColorStop(0, '#475569');
      mg.addColorStop(1, '#0f172a');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, haz.w * 0.44, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(world.time * 8) > 0) {
        drawGlow(ctx, 0, 0, 18, '#ef4444', 0.65);
      }
      ctx.fillStyle = Math.sin(world.time * 8) > 0 ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const count = Math.max(1, Math.floor(haz.w / 18));
      const stepW = haz.w / count;
      for (let i = 0; i < count; i++) {
        const sx = haz.x + i * stepW;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(sx, haz.y + haz.h);
        ctx.lineTo(sx + stepW * 0.5, haz.y);
        ctx.lineTo(sx + stepW, haz.y + haz.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(sx + stepW * 0.5, haz.y);
        ctx.lineTo(sx + stepW, haz.y + haz.h);
        ctx.lineTo(sx + stepW * 0.5, haz.y + haz.h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
  }

  // 5. Flame Jets
  for (const fj of world.flameJets) {
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(fj.x - 4, fj.y - 9, fj.w + 8, 11);
    if (fj.state === 'warning') {
      drawGlow(ctx, fj.x + fj.w / 2, fj.y - 10, 26, '#facc15', 0.5);
      ctx.fillStyle = Math.sin(world.time * 24) > 0 ? '#fde047' : '#ef4444';
      ctx.fillRect(fj.x, fj.y - 13, fj.w, 6);
    } else if (fj.state === 'active') {
      drawGlow(ctx, fj.x + fj.w / 2, fj.y - fj.height * 0.45, fj.height * 0.75, '#f97316', 0.55);
      const flicker = Math.sin(world.time * 26) * 10;
      const grad = ctx.createLinearGradient(0, fj.y, 0, fj.y - fj.height);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.45, '#f97316');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0.05)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fj.x, fj.y);
      ctx.lineTo(fj.x + fj.w * 0.22, fj.y - fj.height - flicker);
      ctx.lineTo(fj.x + fj.w * 0.78, fj.y - fj.height + flicker);
      ctx.lineTo(fj.x + fj.w, fj.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 6. Platforms with Depth & Biome Texture
  for (const plat of world.platforms) {
    if (plat.broken) continue;
    if (plat.x + plat.w < camX - 80 || plat.x > camX + visW + 80) continue;

    // Subtle drop shadow under floating platforms
    if (plat.h < 100) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(plat.x + 4, plat.y + 6, plat.w, plat.h);
    }

    if (plat.kind === 'cracked') {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(plat.x, plat.y, plat.w, 5);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      ctx.beginPath();
      ctx.moveTo(plat.x + plat.w * 0.2, plat.y);
      ctx.lineTo(plat.x + plat.w * 0.52, plat.y + plat.h * 0.45);
      ctx.lineTo(plat.x + plat.w * 0.35, plat.y + plat.h * 0.85);
      ctx.moveTo(plat.x + plat.w * 0.52, plat.y + plat.h * 0.45);
      ctx.lineTo(plat.x + plat.w * 0.85, plat.y + plat.h * 0.65);
      ctx.stroke();
    } else if (plat.kind === 'crumbling') {
      const shake = plat.crumbleTimer !== undefined ? Math.sin(world.time * 48) * 3 : 0;
      ctx.fillStyle = world.biome === 'sky' ? '#f1f5f9' : '#57534e';
      ctx.fillRect(plat.x + shake, plat.y, plat.w, plat.h);
      ctx.strokeStyle = world.biome === 'sky' ? '#38bdf8' : '#a8a29e';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(plat.x + shake, plat.y, plat.w, plat.h);
      ctx.setLineDash([]);
    } else if (plat.kind === 'bounce') {
      const bg = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
      bg.addColorStop(0, '#c084fc');
      bg.addColorStop(1, '#6b21a8');
      ctx.fillStyle = bg;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(plat.x + 4, plat.y + 2, plat.w - 8, 5);
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    } else if (plat.kind === 'oneway') {
      ctx.fillStyle = world.biome === 'sky' ? '#f8fafc' : '#92400e';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = world.biome === 'sky' ? '#38bdf8' : '#f59e0b';
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
    } else {
      const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + Math.min(200, plat.h));
      gGrad.addColorStop(0, palette.groundFill);
      gGrad.addColorStop(1, palette.groundDeep);
      ctx.fillStyle = gGrad;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      // Subtle embedded rock/brick details
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      for (let bx = plat.x + 18; bx < plat.x + plat.w - 22; bx += 54) {
        if (plat.h > 42) {
          ctx.fillRect(bx, plat.y + 28, 18, 10);
          if (plat.h > 78) ctx.fillRect(bx + 22, plat.y + 54, 14, 9);
        }
      }

      // Top cap + highlight
      const capH = Math.min(15, plat.h);
      ctx.fillStyle = palette.groundTop;
      ctx.fillRect(plat.x, plat.y, plat.w, capH);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);

      // Swaying grass blades on meadow
      if (world.biome === 'meadow') {
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        for (let gx = plat.x + 12; gx < plat.x + plat.w - 12; gx += 26) {
          const sway = Math.sin(world.time * 2.5 + gx * 0.05) * 2.5;
          ctx.beginPath();
          ctx.moveTo(gx, plat.y);
          ctx.lineTo(gx + sway, plat.y - 6);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = palette.groundBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    }
  }

  // 7. Crushers
  for (const cr of world.crushers) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(cr.x + cr.w / 2 - 8, cr.y - 30, 16, cr.currentY - cr.y + 30);
    const cg = ctx.createLinearGradient(cr.x, cr.currentY, cr.x + cr.w, cr.currentY + cr.h);
    cg.addColorStop(0, '#334155');
    cg.addColorStop(1, '#0f172a');
    ctx.fillStyle = cg;
    ctx.fillRect(cr.x, cr.currentY, cr.w, cr.h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(cr.x, cr.currentY, cr.w, cr.h);
    ctx.fillStyle = '#e2e8f0';
    for (let sx = cr.x + 6; sx < cr.x + cr.w - 10; sx += 18) {
      ctx.beginPath();
      ctx.moveTo(sx, cr.currentY + cr.h);
      ctx.lineTo(sx + 7, cr.currentY + cr.h + 8);
      ctx.lineTo(sx + 14, cr.currentY + cr.h);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 8. Slopes
  for (const slope of world.slopes) {
    ctx.beginPath();
    if (slope.dir === 'up-right') {
      ctx.moveTo(slope.x, slope.y + slope.h);
      ctx.lineTo(slope.x + slope.w, slope.y + slope.h);
      ctx.lineTo(slope.x + slope.w, slope.y);
    } else {
      ctx.moveTo(slope.x, slope.y);
      ctx.lineTo(slope.x, slope.y + slope.h);
      ctx.lineTo(slope.x + slope.w, slope.y + slope.h);
    }
    ctx.closePath();
    ctx.fillStyle = palette.groundFill;
    ctx.fill();
    ctx.strokeStyle = palette.groundTop;
    ctx.lineWidth = 7;
    ctx.stroke();
  }

  // 9. Moving Platforms
  for (const mp of world.movingPlatforms) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(mp.x + 3, mp.y + 5, mp.w, mp.h);
    ctx.fillStyle = '#334155';
    ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mp.x + 4, mp.y + 2, mp.w - 8, 5);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(mp.x, mp.y, mp.w, mp.h);
  }

  // 10. Seesaws
  for (const sw of world.seesaws) {
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(sw.pivotX, sw.pivotY);
    ctx.lineTo(sw.pivotX - 18, sw.pivotY + 34);
    ctx.lineTo(sw.pivotX + 18, sw.pivotY + 34);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(sw.pivotX, sw.pivotY);
    ctx.rotate(sw.angle);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-sw.width / 2, -sw.thickness / 2, sw.width, sw.thickness);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(-sw.width / 2, -sw.thickness / 2, sw.width, sw.thickness);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 11. Springs
  for (const sp of world.springs) {
    const comp = sp.compressTimer > 0 ? 6 : 0;
    ctx.fillStyle = '#334155';
    ctx.fillRect(sp.x, sp.y + sp.h - 6, sp.w, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sp.x + 2, sp.y + comp, sp.w - 4, 8);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sp.x + 8, sp.y + comp + 8);
    ctx.lineTo(sp.x + sp.w - 8, sp.y + sp.h - 6);
    ctx.stroke();
  }

  // 12. Switches & Gates
  for (const sw of world.switches) {
    const pressOffset = sw.pressed ? 5 : 0;
    ctx.fillStyle = '#334155';
    ctx.fillRect(sw.x - 4, sw.y + sw.h - 4, sw.w + 8, 6);
    ctx.fillStyle = sw.pressed ? '#10b981' : '#ef4444';
    ctx.fillRect(sw.x, sw.y + pressOffset, sw.w, sw.h - pressOffset);
  }

  for (const gate of world.gates) {
    const effectiveH = gate.h * (1 - gate.openAmount);
    if (effectiveH < 4) continue;
    if (gate.kind === 'laser') {
      drawGlow(ctx, gate.x + gate.w / 2, gate.y + effectiveH / 2, effectiveH * 0.55, '#ef4444', 0.4);
      const pulse = 0.65 + Math.sin(world.time * 16) * 0.35;
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(gate.x + 4, gate.y, gate.w - 8, effectiveH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gate.x + gate.w / 2 - 2, gate.y, 4, effectiveH);
    } else {
      ctx.fillStyle = '#475569';
      ctx.fillRect(gate.x, gate.y, gate.w, effectiveH);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(gate.x, gate.y, gate.w, effectiveH);
    }
  }

  // 13. Crates
  for (const c of world.crates) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(c.x + 3, c.y + 4, c.w, c.h);
    ctx.fillStyle = c.isMetal ? '#64748b' : '#b45309';
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(c.x + 2, c.y + 2, c.w - 4, 6);
    ctx.strokeStyle = c.isMetal ? '#334155' : '#78350f';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(c.x, c.y, c.w, c.h);
    ctx.beginPath();
    ctx.moveTo(c.x + 4, c.y + 4);
    ctx.lineTo(c.x + c.w - 4, c.y + c.h - 4);
    ctx.moveTo(c.x + c.w - 4, c.y + 4);
    ctx.lineTo(c.x + 4, c.y + c.h - 4);
    ctx.stroke();
  }

  // 14. Pendulums
  for (const pen of world.pendulums) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pen.pivotX, pen.pivotY);
    ctx.lineTo(pen.bobX, pen.bobY);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(pen.pivotX, pen.pivotY, 7, 0, Math.PI * 2);
    ctx.fill();

    const pg = ctx.createRadialGradient(pen.bobX - 5, pen.bobY - 5, 3, pen.bobX, pen.bobY, pen.radius);
    pg.addColorStop(0, '#475569');
    pg.addColorStop(1, '#0f172a');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(pen.bobX, pen.bobY, pen.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 15. Checkpoints
  for (const cp of world.checkpoints) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cp.x - 3, cp.y - 68, 6, 68);
    if (cp.activated) {
      drawGlow(ctx, cp.x, cp.y - 68, 28, '#10b981', 0.55);
    }
    ctx.fillStyle = cp.activated ? '#10b981' : '#f43f5e';
    const flagY = cp.activated ? cp.y - 66 : cp.y - 38;
    const wave = Math.sin(world.time * 6) * 3;
    ctx.beginPath();
    ctx.moveTo(cp.x + 3, flagY);
    ctx.lineTo(cp.x + 36, flagY + 11 + wave);
    ctx.lineTo(cp.x + 3, flagY + 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cp.activated ? '#34d399' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cp.x, cp.y - 70, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 16. Goal Portal
  const goalLocked = Boolean(world.boss && world.boss.active);
  {
    const gx = world.goal.x + world.goal.w / 2;
    const gy = world.goal.y + world.goal.h / 2;
    if (!goalLocked) {
      drawGlow(ctx, gx, gy, 68, '#fbbf24', 0.45);
    }
    ctx.save();
    ctx.translate(gx, gy);
    if (!goalLocked) ctx.rotate(world.time * 1.6);
    ctx.fillStyle = goalLocked ? 'rgba(100, 116, 139, 0.35)' : 'rgba(250, 204, 21, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = goalLocked ? '#64748b' : '#fde047';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = goalLocked ? '#94a3b8' : '#fef08a';
    drawStarShape(ctx, 0, 0, 5, 16, 7);
    ctx.fill();
    ctx.restore();
  }

  // 17. Collectibles & Power-Ups with Glow
  for (const col of world.collectibles) {
    if (col.collected) continue;
    const cy = col.y + Math.sin(world.time * 3.5 + col.bobOffset) * 5;
    if (col.kind === 'coin') {
      drawGlow(ctx, col.x, cy, 22, '#fbbf24', 0.35);
      const cg = ctx.createRadialGradient(col.x - 3, cy - 3, 2, col.x, cy, 11);
      cg.addColorStop(0, '#fef08a');
      cg.addColorStop(1, '#d97706');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(col.x, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (col.kind === 'star') {
      drawGlow(ctx, col.x, cy, 34, '#fde047', 0.5);
      ctx.save();
      ctx.translate(col.x, cy);
      ctx.rotate(Math.sin(world.time * 2 + col.bobOffset) * 0.18);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      drawStarShape(ctx, 0, 0, 5, 17, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (col.kind === 'heart') {
      drawGlow(ctx, col.x, cy, 24, '#f43f5e', 0.45);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(col.x - 5, cy - 3, 6, 0, Math.PI * 2);
      ctx.arc(col.x + 5, cy - 3, 6, 0, Math.PI * 2);
      ctx.moveTo(col.x - 11, cy - 1);
      ctx.lineTo(col.x, cy + 10);
      ctx.lineTo(col.x + 11, cy - 1);
      ctx.fill();
    } else if (col.kind === 'chest') {
      drawGlow(ctx, col.x, cy, 38, '#fbbf24', 0.52);
      ctx.save();
      ctx.translate(col.x, cy);
      // Ornate Treasure Chest
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-17, -11, 34, 24);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-17, -15, 34, 10);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-17, -15, 34, 28);
      // Golden clasp & trim
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-17, -6, 34, 3);
      ctx.fillRect(-4, -8, 8, 9);
      ctx.restore();
    } else if (col.kind === 'boss_key') {
      drawGlow(ctx, col.x, cy, 38, '#fde047', 0.6);
      ctx.save();
      ctx.translate(col.x, cy);
      ctx.rotate(Math.sin(world.time * 3) * 0.22);
      ctx.strokeStyle = '#fde047';
      ctx.fillStyle = '#fbbf24';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-8, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(16, 6);
      ctx.moveTo(10, 0);
      ctx.lineTo(10, 5);
      ctx.stroke();
      ctx.restore();
    } else if (col.kind === 'clue') {
      drawGlow(ctx, col.x, cy, 32, '#fef08a', 0.55);
      ctx.save();
      ctx.translate(col.x, cy);
      ctx.rotate(Math.sin(world.time * 2.5 + col.bobOffset) * 0.14);
      // Rolled parchment clue scroll
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-13, -9, 26, 18, 4);
      ctx.fill();
      ctx.stroke();
      // Scroll end rolls
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-15, -11, 5, 22);
      ctx.fillRect(10, -11, 5, 22);
      ctx.strokeRect(-15, -11, 5, 22);
      ctx.strokeRect(10, -11, 5, 22);
      // Crimson ribbon & seal
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-3, -10, 6, 20);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const puColors: Record<string, { bg: string; label: string }> = {
        power_shield: { bg: '#38bdf8', label: 'K' },
        power_magnet: { bg: '#a855f7', label: 'M' },
        power_speed: { bg: '#22c55e', label: 'H' },
        power_fire: { bg: '#f97316', label: 'A' },
      };
      const cfg = puColors[col.kind] ?? { bg: '#38bdf8', label: '+' };
      drawGlow(ctx, col.x, cy, 30, cfg.bg, 0.55);
      ctx.save();
      ctx.translate(col.x, cy);
      ctx.fillStyle = cfg.bg;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.label, 0, 1);
      ctx.restore();
    }
  }

  // 18. Enemies
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    const cx = enemy.x + enemy.w / 2;
    const cy = enemy.y + enemy.h / 2;

    if (enemy.kind === 'ember') {
      drawGlow(ctx, cx, cy, 36, '#f97316', 0.4);
    } else if (enemy.kind === 'freezer') {
      drawGlow(ctx, cx, cy, 34, '#38bdf8', 0.35);
    } else if (enemy.kind === 'teleporter') {
      drawGlow(ctx, cx, cy, 34, '#a855f7', 0.35);
    } else if (enemy.kind === 'pouncer') {
      drawGlow(ctx, cx, cy, 32, '#f472b6', enemy.abilityState === 'telegraph' ? 0.5 : 0.28);
    } else if (enemy.kind === 'charger' && enemy.abilityState === 'active') {
      drawGlow(ctx, cx, cy, 38, '#ef4444', 0.45);
    }

    const isFlashing = Boolean(enemy.hitFlash && enemy.hitFlash > 0);
    const isDamagedArmor = (enemy.hp ?? 1) < (enemy.maxHp ?? 1);

    ctx.save();
    ctx.translate(cx, cy);
    if (enemy.kind === 'teleporter' && enemy.abilityState === 'telegraph') {
      ctx.globalAlpha = 0.55 + Math.sin(world.time * 28) * 0.35;
    }
    ctx.scale(1 / enemy.squash, enemy.squash);

    const bodyColors: Record<string, string> = {
      patrol: '#18181b',
      jumper: '#581c87',
      pouncer: '#9d174d',
      armored: '#334155',
      drone: '#0f172a',
      miner: '#78350f',
      torpedo: '#0e7490',
      ember: '#9a3412',
      shooter: '#b45309',
      charger: '#7f1d1d',
      splitter: '#15803d',
      freezer: '#0369a1',
      teleporter: '#4c1d95',
    };

    const strokeColors: Record<string, string> = {
      ember: '#fb923c',
      armored: '#94a3b8',
      pouncer: '#f472b6',
      jumper: '#c084fc',
      shooter: '#fbbf24',
      charger: '#ef4444',
      splitter: '#4ade80',
      freezer: '#7dd3fc',
      teleporter: '#c084fc',
      torpedo: '#22d3ee',
    };

    ctx.fillStyle = isFlashing ? '#ffffff' : (bodyColors[enemy.kind] ?? '#18181b');
    ctx.fillRect(-enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(-enemy.w / 2 + 2, -enemy.h / 2 + 2, enemy.w - 4, 6);
    ctx.strokeStyle = isFlashing ? '#fde047' : (strokeColors[enemy.kind] ?? '#09090b');
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h);

    if (enemy.kind === 'pouncer') {
      // Coiled spring legs at bottom + leap telegraph indicator
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-enemy.w * 0.3, enemy.h / 2);
      ctx.lineTo(-enemy.w * 0.12, enemy.h / 2 + 6);
      ctx.lineTo(enemy.w * 0.12, enemy.h / 2);
      ctx.lineTo(enemy.w * 0.3, enemy.h / 2 + 6);
      ctx.stroke();
      // Cat/fox spring ears
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-enemy.w / 2 + 2, -enemy.h / 2);
      ctx.lineTo(-enemy.w / 2 + 6, -enemy.h / 2 - 9);
      ctx.lineTo(-enemy.w / 2 + 13, -enemy.h / 2);
      ctx.moveTo(enemy.w / 2 - 2, -enemy.h / 2);
      ctx.lineTo(enemy.w / 2 - 6, -enemy.h / 2 - 9);
      ctx.lineTo(enemy.w / 2 - 13, -enemy.h / 2);
      ctx.fill();
      if (enemy.abilityState === 'telegraph') {
        ctx.fillStyle = '#fbcfe8';
        ctx.font = '800 14px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('▲', 0, -enemy.h / 2 - 11);
      }
    } else if (enemy.kind === 'armored') {
      ctx.fillStyle = isDamagedArmor ? '#94a3b8' : '#cbd5e1';
      for (let s = -1; s <= 1; s++) {
        if (isDamagedArmor && s === 0) continue; // Center spike broken!
        ctx.beginPath();
        ctx.moveTo(s * 12 - 5, -enemy.h / 2);
        ctx.lineTo(s * 12, -enemy.h / 2 - 9);
        ctx.lineTo(s * 12 + 5, -enemy.h / 2);
        ctx.closePath();
        ctx.fill();
      }
      if (isDamagedArmor) {
        // Cracked armor seam
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -enemy.h / 2);
        ctx.lineTo(2, -4);
        ctx.lineTo(-4, 6);
        ctx.stroke();
      }
    } else if (enemy.kind === 'miner') {
      ctx.fillStyle = isDamagedArmor ? '#ca8a04' : '#facc15';
      ctx.fillRect(-enemy.w / 2, -enemy.h / 2 - 6, enemy.w, 8);
      if (isDamagedArmor) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, -enemy.h / 2 - 6);
        ctx.lineTo(2, -enemy.h / 2 + 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(enemy.facing * 14, -enemy.h / 2 - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === 'ember') {
      ctx.fillStyle = '#f97316';
      for (let s = -1; s <= 1; s++) {
        const fh = 10 + Math.sin(world.time * 20 + s) * 3;
        ctx.beginPath();
        ctx.moveTo(s * 12 - 6, -enemy.h / 2);
        ctx.lineTo(s * 12, -enemy.h / 2 - fh);
        ctx.lineTo(s * 12 + 6, -enemy.h / 2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (enemy.kind === 'torpedo') {
      ctx.fillStyle = enemy.abilityState === 'active' ? '#fde047' : '#22d3ee';
      ctx.fillRect(-enemy.facing * (enemy.w / 2 + 8), -6, 8, 12);
    } else if (enemy.kind === 'drone') {
      const flap = Math.sin(world.time * 18) * 6;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-enemy.w / 2 - 10, -8 + flap, 10, 6);
      ctx.fillRect(enemy.w / 2, -8 + flap, 10, 6);
      if (enemy.abilityState === 'telegraph') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, enemy.h / 2 + 4, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (enemy.kind === 'shooter') {
      // Cannon barrel
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(enemy.facing * (enemy.w / 2 - 2), -5, enemy.facing * 12, 10);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(enemy.facing * (enemy.w / 2 - 2), -5, enemy.facing * 12, 10);
      if (enemy.abilityState === 'telegraph') {
        // Aiming laser sight telegraph
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(enemy.facing * (enemy.w / 2 + 10), 0);
        ctx.lineTo(enemy.facing * 180, 0);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (enemy.kind === 'charger') {
      // Bull horns
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(-enemy.w / 2 + 3, -enemy.h / 2);
      ctx.lineTo(-enemy.w / 2 - 7, -enemy.h / 2 - 10);
      ctx.lineTo(-enemy.w / 2 + 11, -enemy.h / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(enemy.w / 2 - 3, -enemy.h / 2);
      ctx.lineTo(enemy.w / 2 + 7, -enemy.h / 2 - 10);
      ctx.lineTo(enemy.w / 2 - 11, -enemy.h / 2);
      ctx.fill();
      if (enemy.abilityState === 'telegraph') {
        ctx.fillStyle = '#fde047';
        ctx.font = '800 18px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', 0, -enemy.h / 2 - 14);
      } else if (enemy.pauseTimer && enemy.pauseTimer > 0.25) {
        // Dizzy stunned stars after slamming into patrol edge!
        for (let s = 0; s < 3; s++) {
          const ang = world.time * 6.5 + (s * Math.PI * 2) / 3;
          ctx.fillStyle = '#fde047';
          drawStarShape(ctx, Math.cos(ang) * 16, -enemy.h / 2 - 14 + Math.sin(ang) * 4, 5, 4.5, 2);
          ctx.fill();
        }
      }
    } else if (enemy.kind === 'splitter') {
      // Translucent slime bubbles & mitosis line on full-size
      ctx.fillStyle = 'rgba(187, 247, 208, 0.45)';
      ctx.beginPath();
      ctx.arc(-enemy.w * 0.22, enemy.h * 0.16, enemy.isMini ? 2.5 : 4, 0, Math.PI * 2);
      ctx.arc(enemy.w * 0.24, -enemy.h * 0.2, enemy.isMini ? 2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (!enemy.isMini) {
        ctx.strokeStyle = 'rgba(187, 247, 208, 0.6)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, -enemy.h / 2 + 4);
        ctx.lineTo(0, enemy.h / 2 - 4);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (enemy.kind === 'freezer') {
      // Ice crystal crown + frost shield ring when intact
      ctx.fillStyle = isDamagedArmor ? '#7dd3fc' : '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-10, -enemy.h / 2);
      ctx.lineTo(0, -enemy.h / 2 - (isDamagedArmor ? 7 : 12));
      ctx.lineTo(10, -enemy.h / 2);
      ctx.closePath();
      ctx.fill();
      if (!isDamagedArmor) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-enemy.w / 2 - 3, -enemy.h / 2 - 3, enemy.w + 6, enemy.h + 6);
      }
      if (enemy.abilityState === 'telegraph') {
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(enemy.facing * (enemy.w / 2 + 6), 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (enemy.kind === 'teleporter') {
      // Arcane purple rune ring during telegraph
      if (enemy.abilityState === 'telegraph') {
        ctx.save();
        ctx.rotate(world.time * 6);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, enemy.w * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    const eyeScale = enemy.isMini ? 0.72 : 1;
    const look = enemy.facing * 3 * eyeScale;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((-10 * eyeScale) + look, -8 * eyeScale, 7 * eyeScale, 7 * eyeScale);
    ctx.fillRect((3 * eyeScale) + look, -8 * eyeScale, 7 * eyeScale, 7 * eyeScale);
    ctx.fillStyle =
      enemy.kind === 'ember'
        ? '#fde047'
        : enemy.kind === 'freezer'
          ? '#38bdf8'
          : enemy.kind === 'teleporter'
            ? '#e879f9'
            : enemy.kind === 'pouncer'
              ? '#f472b6'
              : '#ef4444';
    ctx.fillRect((-8 * eyeScale) + look, -6 * eyeScale, 3 * eyeScale, 3 * eyeScale);
    ctx.fillRect((5 * eyeScale) + look, -6 * eyeScale, 3 * eyeScale, 3 * eyeScale);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8 * eyeScale, 6 * eyeScale, 16 * eyeScale, 4 * eyeScale);

    // Multi-HP pip indicator for armored/miner/freezer enemies
    if ((enemy.maxHp ?? 1) > 1) {
      const maxHp = enemy.maxHp ?? 2;
      const curHp = enemy.hp ?? maxHp;
      const pipW = 10;
      const gap = 3;
      const totalW = maxHp * pipW + (maxHp - 1) * gap;
      for (let i = 0; i < maxHp; i++) {
        ctx.fillStyle = i < curHp ? '#fbbf24' : '#334155';
        ctx.fillRect(-totalW / 2 + i * (pipW + gap), -enemy.h / 2 - 15, pipW, 4);
      }
    }

    // Sudden reverse-walk "?" telegraph micro-indicator
    if (enemy.pauseTimer && enemy.pauseTimer > 0 && enemy.kind !== 'charger') {
      ctx.fillStyle = '#fde047';
      ctx.font = '700 12px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, -enemy.h / 2 - ((enemy.maxHp ?? 1) > 1 ? 20 : 12));
    }

    ctx.restore();
  }

  // 18b. Enemy Projectiles
  for (const proj of world.projectiles) {
    drawGlow(ctx, proj.x, proj.y, proj.radius * 2.8, proj.color, 0.5);
    ctx.save();
    ctx.translate(proj.x, proj.y);
    if (proj.kind === 'rock') {
      ctx.rotate(world.time * 10);
      ctx.fillStyle = '#78716c';
      ctx.strokeStyle = '#d6d3d1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-proj.radius, -proj.radius, proj.radius * 2, proj.radius * 2);
      ctx.strokeRect(-proj.radius, -proj.radius, proj.radius * 2, proj.radius * 2);
    } else if (proj.kind === 'frost') {
      ctx.rotate(world.time * 5);
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      drawStarShape(ctx, 0, 0, 6, proj.radius + 1, proj.radius * 0.45);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, proj.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 19. Boss Cube
  if (world.boss && world.boss.active) {
    const b = world.boss;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    drawGlow(ctx, cx, cy, 85, b.themeColor, 0.3);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#18181b';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(-b.w / 2 + 4, -b.h / 2 + 4, b.w - 8, 14);
    ctx.strokeStyle = b.state === 'dashing' ? '#ef4444' : b.themeColor;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-26, -b.h / 2);
    ctx.lineTo(-26, -b.h / 2 - 22);
    ctx.lineTo(-10, -b.h / 2 - 10);
    ctx.lineTo(0, -b.h / 2 - 26);
    ctx.lineTo(10, -b.h / 2 - 10);
    ctx.lineTo(26, -b.h / 2 - 22);
    ctx.lineTo(26, -b.h / 2);
    ctx.closePath();
    ctx.fill();

    const eyeShift = b.facing * 6;
    ctx.fillStyle = b.state === 'stunned' ? '#fde047' : b.themeColor;
    ctx.fillRect(-24 + eyeShift, -16, 16, 14);
    ctx.fillRect(8 + eyeShift, -16, 16, 14);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-22, 14, 44, 10);

    if (b.state === 'stunned') {
      for (let s = 0; s < 3; s++) {
        const ang = world.time * 5 + (s * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        drawStarShape(ctx, Math.cos(ang) * 34, -b.h / 2 - 34 + Math.sin(ang) * 8, 5, 8, 4);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 19b. Kidnapped Village Children Cage in Boss Arena
  if (world.boss) {
    const cageX = world.boss.arenaMaxX - 110;
    const cageY = world.boss.floorY;
    const kidsCount = world.levelIndex === 40 ? 5 : 2;
    const kidColors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#c084fc'];
    const opened = world.bossCageOpen;

    ctx.save();
    ctx.translate(cageX, cageY);

    // Cage backplate shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(-44, -68, 88, 68);

    // Draw the little village children spheres!
    for (let k = 0; k < kidsCount; k++) {
      const spacing = kidsCount === 5 ? 16 : 28;
      const kx = (k - (kidsCount - 1) / 2) * spacing;
      const jump = opened
        ? Math.abs(Math.sin(world.time * 7.5 + k * 0.9)) * 22
        : Math.abs(Math.sin(world.time * 3 + k * 1.3)) * 4;
      const ky = -11 - jump;

      ctx.fillStyle = kidColors[k % kidColors.length];
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(kx, ky, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny overalls strip
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.arc(kx, ky, 9, 0.25, Math.PI - 0.25);
      ctx.fill();

      // Tiny cute straw hat or hair bow
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.ellipse(kx, ky - 8, 9, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(kx - 3, ky - 2, 2.2, 0, Math.PI * 2);
      ctx.arc(kx + 3, ky - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(kx - 3, ky - 2, 1.1, 0, Math.PI * 2);
      ctx.arc(kx + 3, ky - 2, 1.1, 0, Math.PI * 2);
      ctx.fill();

      if (opened) {
        // Floating joy heart above freed child
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(kx, ky - 18 - (jump * 0.3), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!opened) {
      // Locked Iron Cage Bars
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-44, -68, 88, 68);
      for (let bx = -30; bx <= 30; bx += 15) {
        ctx.beginPath();
        ctx.moveTo(bx, -68);
        ctx.lineTo(bx, 0);
        ctx.stroke();
      }
      // Padlock badge
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-7, -36, 14, 12);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -37, 4, Math.PI, 0);
      ctx.stroke();
    } else {
      // Broken open cage frame
      drawGlow(ctx, 0, -34, 60, '#4ade80', 0.25);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.lineTo(-44, -68);
      ctx.lineTo(44, -68);
      ctx.moveTo(44, -68);
      ctx.lineTo(44, -46);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 20. Player Ground Shadow
  const p = world.player;
  if (p.isGrounded) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + p.radius + 1, p.radius * 0.9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player Motion Trail
  for (const tr of p.trail) {
    ctx.fillStyle =
      p.powerUps.fire > 0
        ? `rgba(249, 115, 22, ${tr.alpha * 0.65})`
        : p.form === 'heavy'
          ? `rgba(148, 163, 184, ${tr.alpha * 0.5})`
          : skin.trailColor;
    ctx.globalAlpha = tr.alpha;
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, tr.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Player Ball with Glossy Shading & Auras
  if (!(p.invulnTimer > 0 && Math.floor(world.time * 16) % 2 === 0)) {
    if (p.powerUps.fire > 0) {
      drawGlow(ctx, p.x, p.y, 44, '#f97316', 0.55);
    } else if (p.dashTimer > 0) {
      drawGlow(ctx, p.x, p.y, 38, '#fb923c', 0.45);
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.powerUps.shield > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.chillTimer > 0) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (p.powerUps.magnet > 0) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 14 + Math.sin(world.time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.scale(p.squashX, p.squashY);

    ctx.save();
    ctx.rotate(p.rotation);

    const grad = ctx.createRadialGradient(-p.radius * 0.32, -p.radius * 0.32, 3, 0, 0, p.radius);
    if (p.powerUps.fire > 0) {
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#f97316');
      grad.addColorStop(1, '#991b1b');
    } else if (p.form === 'heavy') {
      grad.addColorStop(0, '#f1f5f9');
      grad.addColorStop(0.55, '#64748b');
      grad.addColorStop(1, '#1e293b');
    } else {
      grad.addColorStop(0, skin.accentColor);
      grad.addColorStop(0.42, skin.primaryColor);
      grad.addColorStop(1, skin.secondaryColor);
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Rolling pattern arcs
    ctx.strokeStyle = p.form === 'heavy' ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.68, 0.3, 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.68, 3.4, 4.5);
    ctx.stroke();

    // Glossy specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-p.radius * 0.32, -p.radius * 0.36, p.radius * 0.26, p.radius * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.form === 'heavy' ? '#0f172a' : skin.secondaryColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Character Type Overlay (Robot panels, Slime bubbles, Knight visor, Ninja mask)
    if (charType === 'slime') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.beginPath();
      ctx.arc(-8, 6, 3, 0, Math.PI * 2);
      ctx.arc(9, 4, 2.2, 0, Math.PI * 2);
      ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (charType === 'robot') {
      // Antenna
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -p.radius);
      ctx.lineTo(0, -p.radius - 9);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, -p.radius - 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive Eyes & Mouth by Character Type
    const eyeOffX = p.facing * 4.5;
    const eyeOffY = Math.max(-3, Math.min(3, p.vy * 0.005));
    const isBlinking = p.blinkTimer < 0;

    if (charType === 'classic') {
      // Farmer blue denim overalls + shoulder straps + brass buttons!
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, p.radius - 0.5, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = p.form === 'heavy' ? '#475569' : '#2563eb';
      ctx.fillRect(-p.radius, 5, p.radius * 2, p.radius);
      // Straps
      ctx.fillStyle = p.form === 'heavy' ? '#334155' : '#1d4ed8';
      ctx.fillRect(-11 + eyeOffX * 0.25, -4, 4.5, 13);
      ctx.fillRect(6.5 + eyeOffX * 0.25, -4, 4.5, 13);
      // Bib front
      ctx.fillRect(-9 + eyeOffX * 0.25, 3, 18, 9);
      // Brass buttons
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-8.8 + eyeOffX * 0.25, 6, 1.8, 0, Math.PI * 2);
      ctx.arc(8.8 + eyeOffX * 0.25, 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Warm rosy villager cheeks
      ctx.fillStyle = 'rgba(251, 113, 133, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-9 + eyeOffX * 0.85, 3 + eyeOffY, 3, 1.8, 0, 0, Math.PI * 2);
      ctx.ellipse(9 + eyeOffX * 0.85, 3 + eyeOffY, 3, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (charType === 'ninja') {
      // Ninja face mask leaving eye strip open
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius - 1, 0.15, Math.PI - 0.15);
      ctx.fill();
    } else if (charType === 'knight') {
      // Metallic helmet band across top
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius - 1, Math.PI + 0.15, -0.15);
      ctx.fill();
    }

    if (charType === 'robot') {
      // Glowing Cyber Visor
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-11 + eyeOffX * 0.8, -6 + eyeOffY, 22, 9);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(-8 + eyeOffX, -4 + eyeOffY, 6, 5);
      ctx.fillRect(2 + eyeOffX, -4 + eyeOffY, 6, 5);
    } else if (isBlinking) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8 + eyeOffX, -2 + eyeOffY);
      ctx.lineTo(-2 + eyeOffX, -2 + eyeOffY);
      ctx.moveTo(2 + eyeOffX, -2 + eyeOffY);
      ctx.lineTo(8 + eyeOffX, -2 + eyeOffY);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-5 + eyeOffX, -2 + eyeOffY, 4.3, 5.4, 0, 0, Math.PI * 2);
      ctx.ellipse(5 + eyeOffX, -2 + eyeOffY, 4.3, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-4.1 + eyeOffX + p.facing * 1.2, -1.5 + eyeOffY, 2.2, 0, Math.PI * 2);
      ctx.arc(5.9 + eyeOffX + p.facing * 1.2, -1.5 + eyeOffY, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4.8 + eyeOffX + p.facing * 1.2, -2.5 + eyeOffY, 0.9, 0, Math.PI * 2);
      ctx.arc(5.2 + eyeOffX + p.facing * 1.2, -2.5 + eyeOffY, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    if (
      charType === 'ninja' ||
      p.dashTimer > 0 ||
      p.isGroundPounding ||
      p.form === 'heavy' ||
      p.powerUps.fire > 0
    ) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9 + eyeOffX, -8 + eyeOffY);
      ctx.lineTo(-2 + eyeOffX, -5.5 + eyeOffY);
      ctx.moveTo(9 + eyeOffX, -8 + eyeOffY);
      ctx.lineTo(2 + eyeOffX, -5.5 + eyeOffY);
      ctx.stroke();
    }

    if (charType !== 'ninja' && charType !== 'robot') {
      if (p.invulnTimer > 0.8 || Math.abs(p.vy) > 640) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(eyeOffX, 7 + eyeOffY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(eyeOffX, 5.5 + eyeOffY, 3.8, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }

    // Farmer mouth straw stalk (saman dalı)
    if (charType === 'classic') {
      const sx = eyeOffX + p.facing * 2.8;
      const sy = 7.6 + eyeOffY;
      const chewBob = Math.sin(world.time * 5.2) * 0.85;
      const ex = sx + p.facing * 14.5;
      const ey = sy + 2.4 + chewBob;
      const mx = (sx + ex) * 0.5;
      const my = (sy + ey) * 0.5;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Crisp dark outline so the straw pops against overalls and all skins
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      // Small forked wheat tip
      ctx.moveTo(ex - p.facing * 2.2, ey - 0.4);
      ctx.lineTo(ex + p.facing * 2.8, ey - 2.3);
      ctx.moveTo(ex - p.facing * 1.4, ey + 0.1);
      ctx.lineTo(ex + p.facing * 3.1, ey + 2.2);
      ctx.stroke();

      // Golden straw core
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Warm wheat-gold tip bristles & joint node
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex - p.facing * 2.2, ey - 0.4);
      ctx.lineTo(ex + p.facing * 2.8, ey - 2.3);
      ctx.moveTo(ex - p.facing * 1.4, ey + 0.1);
      ctx.lineTo(ex + p.facing * 3.1, ey + 2.2);
      ctx.stroke();

      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.arc(mx, my, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Equipped Accessory Rendering
    if (accessoryId === 'sunglasses') {
      ctx.fillStyle = '#020617';
      ctx.fillRect(-10 + eyeOffX, -6 + eyeOffY, 9, 7);
      ctx.fillRect(1 + eyeOffX, -6 + eyeOffY, 9, 7);
      ctx.fillRect(-1 + eyeOffX, -4 + eyeOffY, 2, 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-10 + eyeOffX, -6 + eyeOffY, 9, 7);
      ctx.strokeRect(1 + eyeOffX, -6 + eyeOffY, 9, 7);
    } else if (accessoryId === 'crown') {
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-11, -p.radius + 3);
      ctx.lineTo(-12, -p.radius - 10);
      ctx.lineTo(-4, -p.radius - 4);
      ctx.lineTo(0, -p.radius - 13);
      ctx.lineTo(4, -p.radius - 4);
      ctx.lineTo(12, -p.radius - 10);
      ctx.lineTo(11, -p.radius + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (accessoryId === 'wizard_hat') {
      ctx.fillStyle = '#4f46e5';
      ctx.strokeStyle = '#312e81';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, -p.radius + 4);
      ctx.lineTo(16, -p.radius + 4);
      ctx.lineTo(2, -p.radius - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -p.radius - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (accessoryId === 'halo') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -p.radius - 9 + Math.sin(world.time * 4) * 2, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (accessoryId === 'horns') {
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12, -p.radius + 6);
      ctx.quadraticCurveTo(-18, -p.radius - 8, -10, -p.radius - 12);
      ctx.quadraticCurveTo(-10, -p.radius - 2, -6, -p.radius + 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, -p.radius + 6);
      ctx.quadraticCurveTo(18, -p.radius - 8, 10, -p.radius - 12);
      ctx.quadraticCurveTo(10, -p.radius - 2, 6, -p.radius + 4);
      ctx.fill();
      ctx.stroke();
    } else if (accessoryId === 'headband') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-p.radius + 2, -12, (p.radius - 2) * 2, 5);
      // Trailing ribbon tails
      const wave = Math.sin(world.time * 12) * 3;
      ctx.beginPath();
      ctx.moveTo(-p.facing * (p.radius - 2), -10);
      ctx.lineTo(-p.facing * (p.radius + 14), -13 + wave);
      ctx.lineTo(-p.facing * (p.radius + 11), -7 + wave);
      ctx.closePath();
      ctx.fill();
    } else if (accessoryId === 'headphones') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 2, Math.PI + 0.25, -0.25);
      ctx.stroke();
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-p.radius - 4, -5, 6, 12);
      ctx.fillRect(p.radius - 2, -5, 6, 12);
    } else if (accessoryId === 'straw_hat') {
      // Woven Golden Farmer Straw Hat with Red Band
      ctx.save();
      // Wide brim
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -p.radius + 4, 27, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crown dome
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-14, -p.radius + 3);
      ctx.quadraticCurveTo(-11, -p.radius - 14, 0, -p.radius - 15);
      ctx.quadraticCurveTo(11, -p.radius - 14, 14, -p.radius + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Red fabric band
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-13.5, -p.radius - 2, 27, 4.5);

      // Subtle straw weave hash lines
      ctx.strokeStyle = 'rgba(161, 98, 7, 0.45)';
      ctx.lineWidth = 1;
      for (let hx = -18; hx <= 18; hx += 6) {
        ctx.beginPath();
        ctx.moveTo(hx, -p.radius + 2);
        ctx.lineTo(hx + 3, -p.radius + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 21. Water Zones
  for (const wz of world.waterZones) {
    ctx.save();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.34)';
    ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.beginPath();
    ctx.moveTo(wz.x, wz.y + 6);
    for (let wx = 0; wx <= wz.w; wx += 18) {
      const wy = Math.sin(world.time * 3.5 + (wz.x + wx) * 0.06) * 3;
      ctx.lineTo(wz.x + wx, wz.y + wy);
    }
    ctx.lineTo(wz.x + wz.w, wz.y + 8);
    ctx.lineTo(wz.x, wz.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 22. Particles (with additive glow for fire/star/ring particles)
  for (const pt of world.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    if (pt.shape === 'ring') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'square') {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 23. Floating Texts
  ctx.font = '700 13px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  for (const ft of world.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  // 24. Subtle Cinematic Edge Vignette (Screen Space)
  const vig = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.5,
    viewW * 0.35,
    viewW * 0.5,
    viewH * 0.5,
    viewW * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(
    1,
    world.biome === 'cave' || world.biome === 'lava' ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,42,0.18)'
  );
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);
}

export type Biome = 'meadow' | 'canyon' | 'cave' | 'sky' | 'water' | 'lava';

export type BallForm = 'normal' | 'heavy';

export type SkinId =
  | 'classic'
  | 'gold'
  | 'cyber'
  | 'magma'
  | 'frost'
  | 'emerald'
  | 'galaxy'
  | 'shadow'
  | 'candy'
  | 'rainbow';

export type Language = 'tr' | 'en' | 'es' | 'pt' | 'fr' | 'de' | 'ru' | 'ar' | 'ja' | 'zh';

export type UiTheme = 'emerald' | 'amber' | 'twilight' | 'crimson';

export type CharacterType = 'classic' | 'ninja' | 'robot' | 'knight' | 'slime';

export type AccessoryId =
  | 'none'
  | 'straw_hat'
  | 'headphones'
  | 'headband'
  | 'sunglasses'
  | 'crown'
  | 'wizard_hat'
  | 'halo'
  | 'horns';

export type PowerUpKind = 'shield' | 'magnet' | 'speed' | 'fire';

export interface BallSkin {
  id: SkinId;
  name: string;
  description: string;
  costStars: number;
  costCoins: number;
  requiredAds?: number;
  wheelOnly?: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  trailColor: string;
}

export interface CharacterTypeDef {
  id: CharacterType;
  name: string;
  description: string;
  costStars: number;
  costCoins: number;
  requiredAds?: number;
}

export interface AccessoryDef {
  id: AccessoryId;
  name: string;
  description: string;
  costStars: number;
  costCoins: number;
  requiredAds?: number;
  wheelOnly?: boolean;
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'cracked' | 'bounce' | 'oneway' | 'crumbling';
  broken?: boolean;
  crumbleTimer?: number;
  respawnTimer?: number;
}

export interface Slope {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  dir: 'up-right' | 'up-left';
}

export interface MovingPlatform {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  h: number;
  speed: number;
  phase?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
}

export interface Seesaw {
  id: string;
  pivotX: number;
  pivotY: number;
  width: number;
  thickness: number;
  maxAngle: number;
  angle: number;
  angularVel: number;
}

export interface Crate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  isMetal?: boolean;
  isGrounded?: boolean;
}

export interface Spring {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  power: number;
  compressTimer: number;
}

export interface SwitchPlate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  linkedGateId: string;
  latch?: boolean;
  pressed: boolean;
}

export interface Gate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'door' | 'laser';
  openAmount: number;
  defaultOpen?: boolean;
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'spikes' | 'acid' | 'lava' | 'mine';
}

export interface WaterZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  currentX?: number;
  currentY?: number;
}

export interface WindZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  forceX: number;
  forceY: number;
}

export interface Crusher {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  travelY: number;
  speed: number;
  phase?: number;
  currentY: number;
}

export interface FlameJet {
  id: string;
  x: number;
  y: number;
  w: number;
  height: number;
  period: number;
  phase?: number;
  activeRatio: number;
  state: 'idle' | 'warning' | 'active';
}

export interface Pendulum {
  id: string;
  pivotX: number;
  pivotY: number;
  length: number;
  maxAngle: number;
  speed: number;
  radius: number;
  phase?: number;
  bobX: number;
  bobY: number;
  angle: number;
}

export type EnemyKind =
  | 'patrol'
  | 'jumper'
  | 'pouncer'
  | 'armored'
  | 'drone'
  | 'miner'
  | 'torpedo'
  | 'ember'
  | 'shooter'
  | 'charger'
  | 'splitter'
  | 'freezer'
  | 'teleporter';

export type EnemyBehavior = 'steady' | 'erratic' | 'hopper' | 'stalker';

export interface Enemy {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  baseY: number;
  alive: boolean;
  jumpTimer: number;
  squash: number;
  facing: 1 | -1;
  hp?: number;
  maxHp?: number;
  hitFlash?: number;
  behavior?: EnemyBehavior;
  reverseTimer?: number;
  pauseTimer?: number;
  abilityTimer?: number;
  abilityState?: 'idle' | 'telegraph' | 'active';
  isMini?: boolean;
}

export interface EnemyProjectile {
  id: string;
  kind: 'plasma' | 'fireball' | 'frost' | 'rock';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  gravity: number;
  life: number;
  color: string;
}

export interface Boss {
  active: boolean;
  name: string;
  themeColor: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  state: 'idle' | 'jump_charge' | 'jumping' | 'slam_recover' | 'dash_charge' | 'dashing' | 'stunned' | 'defeated';
  stateTimer: number;
  facing: 1 | -1;
  hitFlash: number;
  arenaMinX: number;
  arenaMaxX: number;
  floorY: number;
  spawnKind: EnemyKind;
}

export interface Collectible {
  id: string;
  kind:
    | 'coin'
    | 'star'
    | 'heart'
    | 'chest'
    | 'boss_key'
    | 'clue'
    | 'power_shield'
    | 'power_magnet'
    | 'power_speed'
    | 'power_fire';
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface Checkpoint {
  id: string;
  x: number;
  y: number;
  activated: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
  shape?: 'circle' | 'square' | 'ring';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  angularVel: number;
  squashX: number;
  squashY: number;
  isGrounded: boolean;
  inWater: boolean;
  coyoteTime: number;
  jumpBuffer: number;
  jumpsLeft: number;
  maxJumps: number;
  dashTimer: number;
  dashCooldown: number;
  dashDir: 1 | -1;
  isGroundPounding: boolean;
  form: BallForm;
  invulnTimer: number;
  chillTimer: number;
  health: number;
  maxHealth: number;
  checkpointX: number;
  checkpointY: number;
  facing: 1 | -1;
  blinkTimer: number;
  trail: Array<{ x: number; y: number; alpha: number; radius: number }>;
  powerUps: Record<PowerUpKind, number>;
}

export interface LevelData {
  id: string;
  index: number;
  worldIndex: number;
  worldName: string;
  name: string;
  subtitle: string;
  biome: Biome;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number };
  platforms: Platform[];
  slopes: Slope[];
  movingPlatforms: Omit<MovingPlatform, 'x' | 'y' | 'vx' | 'vy' | 't'>[];
  seesaws: Omit<Seesaw, 'angle' | 'angularVel'>[];
  crates: Omit<Crate, 'vx' | 'vy' | 'isGrounded'>[];
  springs: Omit<Spring, 'compressTimer'>[];
  switches: Omit<SwitchPlate, 'pressed'>[];
  gates: Omit<Gate, 'openAmount'>[];
  hazards: Hazard[];
  waterZones?: WaterZone[];
  windZones?: WindZone[];
  crushers?: Omit<Crusher, 'currentY'>[];
  flameJets?: Omit<FlameJet, 'state'>[];
  pendulums: Omit<Pendulum, 'bobX' | 'bobY' | 'angle'>[];
  enemies: Omit<Enemy, 'vx' | 'vy' | 'alive' | 'jumpTimer' | 'squash' | 'facing'>[];
  collectibles: Omit<Collectible, 'collected' | 'bobOffset'>[];
  checkpoints: Omit<Checkpoint, 'activated'>[];
  boss?: {
    name: string;
    themeColor: string;
    x: number;
    y: number;
    arenaMinX: number;
    arenaMaxX: number;
    floorY: number;
    maxHp: number;
    spawnKind?: EnemyKind;
  };
  tutorialHint?: string;
}

export interface GameWorld {
  levelId: string;
  levelIndex: number;
  levelName: string;
  biome: Biome;
  width: number;
  height: number;
  time: number;
  score: number;
  coinsCollected: number;
  starsCollected: number;
  totalStars: number;
  keysCollected: number;
  chestsOpened: number;
  cluesCollected: number;
  kidsRescued: number;
  bossCageOpen: boolean;
  combo: number;
  comboTimer: number;
  status: 'playing' | 'paused' | 'won' | 'lost';
  shakeTime: number;
  shakeIntensity: number;
  camera: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number };
  player: Player;
  platforms: Platform[];
  slopes: Slope[];
  movingPlatforms: MovingPlatform[];
  seesaws: Seesaw[];
  crates: Crate[];
  springs: Spring[];
  switches: SwitchPlate[];
  gates: Gate[];
  hazards: Hazard[];
  waterZones: WaterZone[];
  windZones: WindZone[];
  crushers: Crusher[];
  flameJets: FlameJet[];
  pendulums: Pendulum[];
  enemies: Enemy[];
  projectiles: EnemyProjectile[];
  boss: Boss | null;
  collectibles: Collectible[];
  checkpoints: Checkpoint[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  tutorialHint?: string;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  downPressed: boolean;
  dashPressed: boolean;
  toggleFormPressed: boolean;
}

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  stars: number;
  bestTime: number | null;
  bestScore: number;
}

export interface SaveData {
  coins: number;
  bonusStars: number;
  spentStars: number;
  keys: number;
  adsWatched: number;
  selectedSkin: SkinId;
  unlockedSkins: SkinId[];
  selectedCharType: CharacterType;
  unlockedCharTypes: CharacterType[];
  selectedAccessory: AccessoryId;
  unlockedAccessories: AccessoryId[];
  levelProgress: Record<string, LevelProgress>;
  customLevels: LevelData[];
  muted: boolean;
  musicMuted: boolean;
  sfxVolume: number;
  musicVolume: number;
  allUnlocked?: boolean;
  language: Language;
  uiTheme: UiTheme;
  cluesFound: number;
  rescuedKids: number;
  heartRefillAt?: number | null;
}

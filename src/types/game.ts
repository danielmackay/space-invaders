// Use const objects + type unions (compatible with erasableSyntaxOnly)

export const GamePhase = {
  START: 'START',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  WAVE_TRANSITION: 'WAVE_TRANSITION',
} as const;
export type GamePhase = typeof GamePhase[keyof typeof GamePhase];

export const AlienType = {
  SQUID: 'SQUID',   // top row, 30 pts
  CRAB: 'CRAB',     // middle rows, 20 pts
  OCTOPUS: 'OCTOPUS', // bottom rows, 10 pts
} as const;
export type AlienType = typeof AlienType[keyof typeof AlienType];

export const PowerUpType = {
  RAPID_FIRE: 'RAPID_FIRE',
  TRIPLE_SHOT: 'TRIPLE_SHOT',
  SHIELD: 'SHIELD',
} as const;
export type PowerUpType = typeof PowerUpType[keyof typeof PowerUpType];

export const BulletOwner = {
  PLAYER: 'PLAYER',
  ALIEN: 'ALIEN',
} as const;
export type BulletOwner = typeof BulletOwner[keyof typeof BulletOwner];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Alien {
  id: number;
  type: AlienType;
  x: number;
  y: number;
  alive: boolean;
  frame: number; // 0 or 1, for animation
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  lives: number;
  invincible: boolean;
  invincibleTimer: number;
  shootCooldown: number;
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  owner: BulletOwner;
}

export interface ShieldPixel {
  x: number;   // pixel position
  y: number;
  alive: boolean;
}

export interface Shield {
  x: number;   // top-left of shield block
  y: number;
  pixels: ShieldPixel[][];  // [row][col]
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;   // 0–1
  decay: number;  // life subtracted per second
  color: string;
  radius: number;
}

export interface PowerUp {
  id: number;
  type: PowerUpType;
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
}

export interface UFO {
  active: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  spawnTimer: number;
  spawnInterval: number;
}

export interface AlienSwarm {
  aliens: Alien[];
  direction: 1 | -1;   // 1 = right, -1 = left
  needsDrop: boolean;
  marchTimer: number;   // ms since last step
  marchInterval: number; // ms between steps
  animFrame: number;    // 0 or 1
  cols: number;
  rows: number;
}

export interface GameState {
  phase: GamePhase;
  player: Player;
  swarm: AlienSwarm;
  bullets: Bullet[];
  shields: Shield[];
  powerUps: PowerUp[];
  particles: Particle[];
  ufo: UFO;
  wave: number;
  score: number;
  highScore: number;
  lastExtraLifeScore: number;
  lastTimestamp: number;
  activePowerUp: PowerUpType | null;
  powerUpTimer: number;
  waveTransitionTimer: number;
  bulletIdCounter: number;
  particleIdCounter: number;
  powerUpIdCounter: number;
  alienIdCounter: number;
}

export interface UIState {
  phase: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  wave: number;
  activePowerUp: PowerUpType | null;
  powerUpTimer: number;
}

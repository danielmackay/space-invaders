import {
  GamePhase,
  AlienType,
  BulletOwner,
  type GameState,
  type Player,
  type AlienSwarm,
  type Alien,
  type Bullet,
  type UFO,
} from '../types/game';
import {
  CANVAS_WIDTH,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_Y,
  ALIEN_COLS,
  ALIEN_ROWS,
  ALIEN_WIDTH,
  ALIEN_HEIGHT,
  ALIEN_H_GAP,
  ALIEN_V_GAP,
  ALIEN_BASE_MARCH_MS,
  ALIEN_MIN_MARCH_MS,
  WAVE_START_Y_BASE,
  WAVE_START_Y_INCREMENT,
  WAVE_START_Y_MAX,
  UFO_WIDTH,
  UFO_HEIGHT,
  UFO_Y,
  UFO_BASE_SPAWN_INTERVAL,
  BULLET_WIDTH,
  BULLET_HEIGHT,
  PLAYER_BULLET_SPEED,
  ALIEN_BULLET_SPEED,
  WAVE_SPEED_FACTOR,
} from '../constants/game';
import { initShields } from './shields';

export function createPlayer(): Player {
  return {
    x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
    y: PLAYER_Y,
    w: PLAYER_WIDTH,
    h: PLAYER_HEIGHT,
    lives: 3,
    invincible: false,
    invincibleTimer: 0,
    shootCooldown: 0,
  };
}

export function createSwarm(wave: number, alienIdStart: number): AlienSwarm {
  const aliens: Alien[] = [];
  const totalW = ALIEN_COLS * ALIEN_WIDTH + (ALIEN_COLS - 1) * ALIEN_H_GAP;
  const startX = (CANVAS_WIDTH - totalW) / 2;
  const startY = Math.min(WAVE_START_Y_BASE + (wave - 1) * WAVE_START_Y_INCREMENT, WAVE_START_Y_MAX);

  let id = alienIdStart;
  for (let row = 0; row < ALIEN_ROWS; row++) {
    let type: AlienType;
    if (row === 0) {
      type = AlienType.SQUID;
    } else if (row <= 2) {
      type = AlienType.CRAB;
    } else {
      type = AlienType.OCTOPUS;
    }

    for (let col = 0; col < ALIEN_COLS; col++) {
      aliens.push({
        id: id++,
        type,
        x: startX + col * (ALIEN_WIDTH + ALIEN_H_GAP),
        y: startY + row * (ALIEN_HEIGHT + ALIEN_V_GAP),
        alive: true,
        frame: 0,
      });
    }
  }

  const waveBaseMs = Math.max(ALIEN_MIN_MARCH_MS, ALIEN_BASE_MARCH_MS * Math.pow(WAVE_SPEED_FACTOR, wave - 1));

  return {
    aliens,
    direction: 1,
    needsDrop: false,
    marchTimer: 0,
    marchInterval: waveBaseMs,
    animFrame: 0,
    cols: ALIEN_COLS,
    rows: ALIEN_ROWS,
  };
}

export function createUFO(wave: number): UFO {
  const spawnInterval = Math.max(15000, UFO_BASE_SPAWN_INTERVAL - (wave - 1) * 1000);
  return {
    active: false,
    x: -UFO_WIDTH,
    y: UFO_Y,
    w: UFO_WIDTH,
    h: UFO_HEIGHT,
    vx: 0,
    spawnTimer: spawnInterval * 0.4, // start partway through first interval
    spawnInterval,
  };
}

export function createInitialState(): GameState {
  return {
    phase: GamePhase.START,
    player: createPlayer(),
    swarm: createSwarm(1, 0),
    bullets: [],
    shields: initShields(),
    powerUps: [],
    particles: [],
    ufo: createUFO(1),
    wave: 1,
    score: 0,
    highScore: parseInt(localStorage.getItem('spaceInvadersHiScore') ?? '0', 10),
    lastExtraLifeScore: 0,
    lastTimestamp: 0,
    activePowerUp: null,
    powerUpTimer: 0,
    waveTransitionTimer: 0,
    bulletIdCounter: 0,
    particleIdCounter: 0,
    powerUpIdCounter: 0,
    alienIdCounter: ALIEN_COLS * ALIEN_ROWS,
  };
}

export function spawnPlayerBullets(
  state: GameState,
  tripleShot: boolean
): Bullet[] {
  const { player, bulletIdCounter } = state;
  const cx = player.x + player.w / 2;
  const bullets: Bullet[] = [];

  const base: Omit<Bullet, 'id' | 'x'> = {
    y: player.y - BULLET_HEIGHT,
    w: BULLET_WIDTH,
    h: BULLET_HEIGHT,
    vy: PLAYER_BULLET_SPEED,
    owner: BulletOwner.PLAYER,
  };

  if (tripleShot) {
    bullets.push({ ...base, id: bulletIdCounter, x: cx - BULLET_WIDTH / 2 });
    bullets.push({ ...base, id: bulletIdCounter + 1, x: cx - 14 - BULLET_WIDTH / 2 });
    bullets.push({ ...base, id: bulletIdCounter + 2, x: cx + 14 - BULLET_WIDTH / 2 });
    state.bulletIdCounter += 3;
  } else {
    bullets.push({ ...base, id: bulletIdCounter, x: cx - BULLET_WIDTH / 2 });
    state.bulletIdCounter += 1;
  }

  return bullets;
}

export function spawnAlienBullet(state: GameState, alienX: number, alienY: number): Bullet {
  const bullet: Bullet = {
    id: state.bulletIdCounter++,
    x: alienX + ALIEN_WIDTH / 2 - BULLET_WIDTH / 2,
    y: alienY + ALIEN_HEIGHT,
    w: BULLET_WIDTH,
    h: BULLET_HEIGHT,
    vy: ALIEN_BULLET_SPEED,
    owner: BulletOwner.ALIEN,
  };
  return bullet;
}


import { PowerUpType, type GameState, type PowerUp } from '../types/game';
import {
  POWERUP_DROP_CHANCE,
  POWERUP_FALL_SPEED,
  POWERUP_WIDTH,
  POWERUP_HEIGHT,
  POWERUP_RAPID_DURATION,
  POWERUP_TRIPLE_DURATION,
  POWERUP_SHIELD_DURATION,
  CANVAS_HEIGHT,
} from '../constants/game';
import { rectsOverlap } from './collision';

const POWERUP_TYPES = [PowerUpType.RAPID_FIRE, PowerUpType.TRIPLE_SHOT, PowerUpType.SHIELD];

export function tryDropPowerUp(state: GameState, alienX: number, alienY: number): void {
  if (Math.random() > POWERUP_DROP_CHANCE) return;

  const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
  const powerUp: PowerUp = {
    id: state.powerUpIdCounter++,
    type,
    x: alienX - POWERUP_WIDTH / 2,
    y: alienY,
    w: POWERUP_WIDTH,
    h: POWERUP_HEIGHT,
    vy: POWERUP_FALL_SPEED,
  };
  state.powerUps.push(powerUp);
}

export function applyPowerUp(state: GameState, type: PowerUpType): void {
  state.activePowerUp = type;
  switch (type) {
    case PowerUpType.RAPID_FIRE:
      state.powerUpTimer = POWERUP_RAPID_DURATION;
      break;
    case PowerUpType.TRIPLE_SHOT:
      state.powerUpTimer = POWERUP_TRIPLE_DURATION;
      break;
    case PowerUpType.SHIELD:
      state.powerUpTimer = POWERUP_SHIELD_DURATION;
      break;
  }
}

export function updatePowerUps(state: GameState, delta: number): PowerUpType | null {
  // Move falling power-ups
  const { player } = state;
  const playerRect = { x: player.x, y: player.y, w: player.w, h: player.h };
  let collected: PowerUpType | null = null;

  state.powerUps = state.powerUps.filter(p => {
    p.y += p.vy * delta;

    // Check if collected by player
    const pRect = { x: p.x, y: p.y, w: p.w, h: p.h };
    if (rectsOverlap(pRect, playerRect)) {
      applyPowerUp(state, p.type);
      collected = p.type;
      return false;
    }

    // Remove if off-screen
    return p.y < CANVAS_HEIGHT;
  });

  // Tick active power-up timer
  if (state.activePowerUp !== null) {
    state.powerUpTimer -= delta;
    if (state.powerUpTimer <= 0) {
      state.activePowerUp = null;
      state.powerUpTimer = 0;
    }
  }

  return collected;
}

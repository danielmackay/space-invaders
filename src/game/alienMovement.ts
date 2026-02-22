import { type GameState } from '../types/game';
import {
  CANVAS_WIDTH,
  ALIEN_WIDTH,
  ALIEN_STEP_PX,
  ALIEN_DROP_PX,
  ALIEN_MIN_MARCH_MS,
  ALIEN_BASE_MARCH_MS,
  WAVE_SPEED_FACTOR,
  PLAYER_Y,
} from '../constants/game';

export function updateAlienSwarm(state: GameState, deltaMs: number): void {
  const { swarm } = state;
  const aliveAliens = swarm.aliens.filter(a => a.alive);
  if (aliveAliens.length === 0) return;

  // Update march timer
  swarm.marchTimer += deltaMs;

  // Recalculate march interval based on alive count
  const waveBase = Math.max(ALIEN_MIN_MARCH_MS, ALIEN_BASE_MARCH_MS * Math.pow(WAVE_SPEED_FACTOR, state.wave - 1));
  const aliveRatio = aliveAliens.length / (swarm.cols * swarm.rows);
  swarm.marchInterval = Math.max(ALIEN_MIN_MARCH_MS, waveBase * aliveRatio);

  if (swarm.marchTimer < swarm.marchInterval) return;
  swarm.marchTimer = 0;

  // Toggle animation frame
  swarm.animFrame = swarm.animFrame === 0 ? 1 : 0;
  for (const alien of swarm.aliens) {
    alien.frame = swarm.animFrame;
  }

  if (swarm.needsDrop) {
    // Drop all aliens down and flip direction
    for (const alien of swarm.aliens) {
      if (alien.alive) {
        alien.y += ALIEN_DROP_PX;
      }
    }
    swarm.direction = swarm.direction === 1 ? -1 : 1;
    swarm.needsDrop = false;
  } else {
    // Move horizontally
    const dx = ALIEN_STEP_PX * swarm.direction;
    for (const alien of swarm.aliens) {
      if (alien.alive) {
        alien.x += dx;
      }
    }

    // Check if any alive alien is out of bounds
    for (const alien of aliveAliens) {
      if (swarm.direction === 1 && alien.x + ALIEN_WIDTH > CANVAS_WIDTH - 10) {
        swarm.needsDrop = true;
        break;
      }
      if (swarm.direction === -1 && alien.x < 10) {
        swarm.needsDrop = true;
        break;
      }
    }
  }

  // Check if aliens have reached the player row (game over condition checked in scoring)
  for (const alien of aliveAliens) {
    if (alien.y + ALIEN_DROP_PX >= PLAYER_Y) {
      state.phase = state.phase; // handled in scoring.ts checkGameOver
    }
  }
}

export function getBottomAlienPerColumn(state: GameState): Map<number, typeof state.swarm.aliens[0]> {
  // Returns the bottom-most alive alien in each column
  const map = new Map<number, typeof state.swarm.aliens[0]>();
  for (const alien of state.swarm.aliens) {
    if (!alien.alive) continue;
    const existing = map.get(alien.id % state.swarm.cols);
    if (!existing || alien.y > existing.y) {
      map.set(alien.id % state.swarm.cols, alien);
    }
  }
  return map;
}

export function getBottomAliens(state: GameState): typeof state.swarm.aliens {
  // Group aliens by approximate column position
  const byCol = new Map<number, typeof state.swarm.aliens[0]>();
  for (const alien of state.swarm.aliens) {
    if (!alien.alive) continue;
    // Use column index from creation order
    const colKey = Math.round(alien.x / 52); // 36+16=52 px per column
    const existing = byCol.get(colKey);
    if (!existing || alien.y > existing.y) {
      byCol.set(colKey, alien);
    }
  }
  return Array.from(byCol.values());
}

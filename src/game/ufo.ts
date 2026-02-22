import { type GameState } from '../types/game';
import { CANVAS_WIDTH, UFO_SPEED } from '../constants/game';

export function updateUFO(state: GameState, deltaMs: number): boolean {
  const { ufo } = state;

  if (!ufo.active) {
    ufo.spawnTimer += deltaMs;
    if (ufo.spawnTimer >= ufo.spawnInterval) {
      ufo.spawnTimer = 0;
      ufo.active = true;
      // Randomly enter from left or right
      const fromLeft = Math.random() > 0.5;
      if (fromLeft) {
        ufo.x = -ufo.w;
        ufo.vx = UFO_SPEED;
      } else {
        ufo.x = CANVAS_WIDTH;
        ufo.vx = -UFO_SPEED;
      }
      return true; // UFO just spawned (start sound)
    }
    return false;
  }

  // Move UFO
  ufo.x += ufo.vx * (deltaMs / 1000);

  // Despawn if off-screen
  if (ufo.x + ufo.w < -10 || ufo.x > CANVAS_WIDTH + 10) {
    ufo.active = false;
    return false; // UFO despawned (stop sound)
  }

  return false;
}

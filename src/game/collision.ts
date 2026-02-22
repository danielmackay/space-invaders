import { BulletOwner, type Bullet, type Rect, type GameState } from '../types/game';
import { SHIELD_PIXEL_SIZE, SHIELD_ROWS, SHIELD_COLS } from '../constants/game';
import { destroyShieldPixels } from './shields';

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function bulletRect(b: Bullet): Rect {
  return { x: b.x, y: b.y, w: b.w, h: b.h };
}

interface CollisionResult {
  bulletsToRemove: Set<number>;
  aliensHit: number[];
  playerHit: boolean;
  scoreGained: number;
}

export function processCollisions(state: GameState): CollisionResult {
  const bulletsToRemove = new Set<number>();
  const aliensHit: number[] = [];
  let playerHit = false;
  let scoreGained = 0;

  const { bullets, swarm, shields, player, activePowerUp } = state;

  for (const bullet of bullets) {
    if (bulletsToRemove.has(bullet.id)) continue;
    const bRect = bulletRect(bullet);

    if (bullet.owner === BulletOwner.PLAYER) {
      // Player bullet vs aliens
      for (const alien of swarm.aliens) {
        if (!alien.alive) continue;
        const aRect: Rect = { x: alien.x, y: alien.y, w: 36, h: 28 };
        if (rectsOverlap(bRect, aRect)) {
          bulletsToRemove.add(bullet.id);
          aliensHit.push(alien.id);
          break;
        }
      }

      if (bulletsToRemove.has(bullet.id)) continue;

      // Player bullet vs UFO
      if (state.ufo.active) {
        const ufoRect: Rect = { x: state.ufo.x, y: state.ufo.y, w: state.ufo.w, h: state.ufo.h };
        if (rectsOverlap(bRect, ufoRect)) {
          bulletsToRemove.add(bullet.id);
          state.ufo.active = false;
          // Award score
          const ufoScores = [50, 100, 150, 200, 300];
          scoreGained += ufoScores[Math.floor(Math.random() * ufoScores.length)];
        }
      }
    } else {
      // Alien bullet vs player (if not invincible and no shield power-up)
      if (!player.invincible && activePowerUp !== 'SHIELD') {
        const pRect: Rect = { x: player.x, y: player.y, w: player.w, h: player.h };
        if (rectsOverlap(bRect, pRect)) {
          bulletsToRemove.add(bullet.id);
          playerHit = true;
          continue;
        }
      }
    }

    // Bullet vs shields
    for (const shield of shields) {
      if (bulletsToRemove.has(bullet.id)) break;
      const shieldRect: Rect = {
        x: shield.x,
        y: shield.y,
        w: SHIELD_COLS * SHIELD_PIXEL_SIZE,
        h: SHIELD_ROWS * SHIELD_PIXEL_SIZE,
      };
      if (!rectsOverlap(bRect, shieldRect)) continue;

      // Check pixel-level collision
      const hitX = bullet.x + bullet.w / 2;
      const hitY = bullet.owner === BulletOwner.PLAYER ? bullet.y + bullet.h : bullet.y;
      const gridCol = Math.floor((hitX - shield.x) / SHIELD_PIXEL_SIZE);
      const gridRow = Math.floor((hitY - shield.y) / SHIELD_PIXEL_SIZE);

      if (
        gridRow >= 0 && gridRow < SHIELD_ROWS &&
        gridCol >= 0 && gridCol < SHIELD_COLS &&
        shield.pixels[gridRow]?.[gridCol]?.alive
      ) {
        bulletsToRemove.add(bullet.id);
        destroyShieldPixels(shield, hitX, hitY, 2);
        break;
      }
    }
  }

  return { bulletsToRemove, aliensHit, playerHit, scoreGained };
}

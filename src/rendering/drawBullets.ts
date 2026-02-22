import { BulletOwner, type Bullet } from '../types/game';
import { COLOR_PLAYER_BULLET, COLOR_ALIEN_BULLET } from '../constants/game';

export function drawBullets(ctx: CanvasRenderingContext2D, bullets: Bullet[]): void {
  for (const bullet of bullets) {
    const color = bullet.owner === BulletOwner.PLAYER ? COLOR_PLAYER_BULLET : COLOR_ALIEN_BULLET;

    // Glow halo
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = color;
    ctx.fillRect(bullet.x - 1, bullet.y, bullet.w + 2, bullet.h);

    // Bright white core
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bullet.x, bullet.y + 2, bullet.w, bullet.h - 4);
  }

  ctx.shadowBlur = 0;
}

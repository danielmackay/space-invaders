import { type Shield } from '../types/game';
import { COLOR_SHIELD, SHIELD_PIXEL_SIZE } from '../constants/game';

export function drawShields(ctx: CanvasRenderingContext2D, shields: Shield[]): void {
  ctx.fillStyle = COLOR_SHIELD;
  ctx.shadowColor = COLOR_SHIELD;
  ctx.shadowBlur = 6;

  for (const shield of shields) {
    for (const row of shield.pixels) {
      for (const pixel of row) {
        if (pixel.alive) {
          ctx.fillRect(pixel.x, pixel.y, SHIELD_PIXEL_SIZE - 0.5, SHIELD_PIXEL_SIZE - 0.5);
        }
      }
    }
  }

  ctx.shadowBlur = 0;
}

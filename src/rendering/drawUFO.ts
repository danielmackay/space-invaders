import { type UFO } from '../types/game';
import { COLOR_UFO } from '../constants/game';

export function drawUFO(ctx: CanvasRenderingContext2D, ufo: UFO): void {
  if (!ufo.active) return;

  const { x, y, w, h } = ufo;
  const color = COLOR_UFO;

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;

  // Draw UFO body (ellipse-ish using rects)
  // Bottom saucer disc
  ctx.fillRect(x + 4, y + h * 0.5, w - 8, h * 0.5);
  // Middle dome
  ctx.fillRect(x + 8, y + h * 0.2, w - 16, h * 0.4);
  // Top cap
  ctx.fillRect(x + 14, y, w - 28, h * 0.3);

  // Side lights (small squares)
  ctx.fillStyle = '#ffffff';
  ctx.shadowBlur = 4;
  ctx.fillRect(x + 8, y + h * 0.55, 4, 4);
  ctx.fillRect(x + w / 2 - 2, y + h * 0.55, 4, 4);
  ctx.fillRect(x + w - 12, y + h * 0.55, 4, 4);

  // Double-draw body for intensity
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.fillRect(x + 4, y + h * 0.5, w - 8, h * 0.5);

  ctx.shadowBlur = 0;
}

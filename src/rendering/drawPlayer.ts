import { type Player } from '../types/game';
import { COLOR_PLAYER } from '../constants/game';

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, timestamp: number): void {
  // Flash when invincible
  if (player.invincible) {
    const flashRate = 8; // flashes per second
    const visible = Math.floor(timestamp / (1000 / flashRate)) % 2 === 0;
    if (!visible) return;
  }

  const { x, y, w, h } = player;
  const color = COLOR_PLAYER;

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;

  // Draw cannon body (main rectangle)
  ctx.fillRect(x + 4, y + h * 0.4, w - 8, h * 0.6);

  // Draw cannon barrel (center top nub)
  const barrelW = 6;
  const barrelH = h * 0.45;
  ctx.fillRect(x + w / 2 - barrelW / 2, y, barrelW, barrelH);

  // Draw side legs
  ctx.fillRect(x, y + h * 0.6, 6, h * 0.4);
  ctx.fillRect(x + w - 6, y + h * 0.6, 6, h * 0.4);

  // Double-draw for intensified glow
  ctx.fillRect(x + 4, y + h * 0.4, w - 8, h * 0.6);
  ctx.fillRect(x + w / 2 - barrelW / 2, y, barrelW, barrelH);

  ctx.shadowBlur = 0;
}

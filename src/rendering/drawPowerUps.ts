import { PowerUpType, type PowerUp } from '../types/game';
import { COLOR_POWERUP_RAPID, COLOR_POWERUP_TRIPLE, COLOR_POWERUP_SHIELD } from '../constants/game';

function getPowerUpColor(type: PowerUpType): string {
  switch (type) {
    case PowerUpType.RAPID_FIRE: return COLOR_POWERUP_RAPID;
    case PowerUpType.TRIPLE_SHOT: return COLOR_POWERUP_TRIPLE;
    case PowerUpType.SHIELD: return COLOR_POWERUP_SHIELD;
  }
}

function getPowerUpLabel(type: PowerUpType): string {
  switch (type) {
    case PowerUpType.RAPID_FIRE: return 'R';
    case PowerUpType.TRIPLE_SHOT: return 'T';
    case PowerUpType.SHIELD: return 'S';
  }
}

export function drawPowerUps(ctx: CanvasRenderingContext2D, powerUps: PowerUp[]): void {
  for (const p of powerUps) {
    const color = getPowerUpColor(p.type);

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;

    // Capsule outline
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 4);
    ctx.stroke();
    ctx.globalAlpha = 0.3;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Label
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getPowerUpLabel(p.type), p.x + p.w / 2, p.y + p.h / 2);
  }

  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

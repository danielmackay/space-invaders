import { GamePhase, type GameState } from '../types/game';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLOR_BACKGROUND } from '../constants/game';
import { drawAliens } from './drawAliens';
import { drawPlayer } from './drawPlayer';
import { drawBullets } from './drawBullets';
import { drawShields } from './drawShields';
import { drawParticles } from './drawParticles';
import { drawUFO } from './drawUFO';
import { drawPowerUps } from './drawPowerUps';

export function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  // Clear canvas
  ctx.fillStyle = COLOR_BACKGROUND;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Ground line
  ctx.strokeStyle = '#00ff4420';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_HEIGHT - 50);
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 50);
  ctx.stroke();

  // Draw game elements
  drawShields(ctx, state.shields);
  drawUFO(ctx, state.ufo);
  drawAliens(ctx, state.swarm.aliens);
  drawPowerUps(ctx, state.powerUps);
  drawBullets(ctx, state.bullets);
  drawPlayer(ctx, state.player, performance.now());
  drawParticles(ctx, state.particles);

  // Wave transition overlay
  if (state.phase === GamePhase.WAVE_TRANSITION) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#00ffff';
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`WAVE ${state.wave + 1}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

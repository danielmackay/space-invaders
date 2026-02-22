import { type Shield, type ShieldPixel } from '../types/game';
import {
  CANVAS_WIDTH,
  SHIELD_COUNT,
  SHIELD_PIXEL_SIZE,
  SHIELD_COLS,
  SHIELD_ROWS,
  SHIELD_Y,
} from '../constants/game';

export function createShield(x: number, y: number): Shield {
  const pixels: ShieldPixel[][] = [];
  for (let row = 0; row < SHIELD_ROWS; row++) {
    const rowArr: ShieldPixel[] = [];
    for (let col = 0; col < SHIELD_COLS; col++) {
      // Carve a classic inverted-U bunker shape
      let alive = true;

      // Top-left and top-right corners are cut diagonally
      if (row < 3) {
        if (col < 3 - row) alive = false;
        if (col >= SHIELD_COLS - (3 - row)) alive = false;
      }

      // Bottom center is scooped out (arch opening)
      if (row >= SHIELD_ROWS - 4) {
        const midCol = SHIELD_COLS / 2;
        if (col >= midCol - 3 && col < midCol + 3) alive = false;
      }

      rowArr.push({
        x: x + col * SHIELD_PIXEL_SIZE,
        y: y + row * SHIELD_PIXEL_SIZE,
        alive,
      });
    }
    pixels.push(rowArr);
  }
  return { x, y, pixels };
}

export function initShields(): Shield[] {
  const shields: Shield[] = [];
  const totalShieldWidth = SHIELD_COLS * SHIELD_PIXEL_SIZE;
  const spacing = (CANVAS_WIDTH - SHIELD_COUNT * totalShieldWidth) / (SHIELD_COUNT + 1);

  for (let i = 0; i < SHIELD_COUNT; i++) {
    const sx = spacing + i * (totalShieldWidth + spacing);
    shields.push(createShield(sx, SHIELD_Y));
  }
  return shields;
}

export function destroyShieldPixels(
  shield: Shield,
  hitX: number,
  hitY: number,
  radius: number = 2
): void {
  // Convert hit position to pixel-grid coords
  const gridCol = Math.round((hitX - shield.x) / SHIELD_PIXEL_SIZE);
  const gridRow = Math.round((hitY - shield.y) / SHIELD_PIXEL_SIZE);

  for (let row = gridRow - radius; row <= gridRow + radius; row++) {
    for (let col = gridCol - radius; col <= gridCol + radius; col++) {
      if (row >= 0 && row < SHIELD_ROWS && col >= 0 && col < SHIELD_COLS) {
        if (shield.pixels[row][col]) {
          shield.pixels[row][col].alive = false;
        }
      }
    }
  }
}

export function erodeShieldFromAlien(shield: Shield): void {
  // When an alien touches a shield, destroy the top row of pixels near the alien's x
  for (let row = 0; row < SHIELD_ROWS; row++) {
    for (let col = 0; col < SHIELD_COLS; col++) {
      if (shield.pixels[row][col].alive) {
        shield.pixels[row][col].alive = false;
      }
    }
    // Erase up to 2 rows
    if (row >= 1) break;
  }
}

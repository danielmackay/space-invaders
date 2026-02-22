import { AlienType, type Alien } from '../types/game';
import { COLOR_SQUID, COLOR_CRAB, COLOR_OCTOPUS } from '../constants/game';

// Pixel art sprites encoded as [frame0, frame1] arrays of [row][col] booleans
// Each sprite is 8x6 pixels, scaled to fill the 36x28 draw area

const SQUID_FRAMES: number[][][] = [
  // Frame 0
  [
    [0,0,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,0,1,1,0,1,0],
    [1,0,0,0,0,0,0,1],
  ],
  // Frame 1
  [
    [0,0,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,0,1,0,0,1,0,0],
    [0,1,0,0,0,0,1,0],
  ],
];

const CRAB_FRAMES: number[][][] = [
  [
    [0,1,0,0,0,0,1,0],
    [0,0,1,0,0,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,0,0,0,0,1,0],
  ],
  [
    [1,0,0,0,0,0,0,1],
    [0,1,0,0,0,0,1,0],
    [1,1,1,1,1,1,1,1],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,1],
  ],
];

const OCTOPUS_FRAMES: number[][][] = [
  [
    [0,0,0,1,1,0,0,0],
    [0,0,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [1,0,1,0,0,1,0,1],
  ],
  [
    [0,0,0,1,1,0,0,0],
    [0,0,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,0,1,1,0,1,0],
  ],
];

function getSprite(type: AlienType, frame: number): number[][] {
  switch (type) {
    case AlienType.SQUID: return SQUID_FRAMES[frame % 2];
    case AlienType.CRAB: return CRAB_FRAMES[frame % 2];
    case AlienType.OCTOPUS: return OCTOPUS_FRAMES[frame % 2];
  }
}

function getColor(type: AlienType): string {
  switch (type) {
    case AlienType.SQUID: return COLOR_SQUID;
    case AlienType.CRAB: return COLOR_CRAB;
    case AlienType.OCTOPUS: return COLOR_OCTOPUS;
  }
}

export function drawAliens(ctx: CanvasRenderingContext2D, aliens: Alien[]): void {
  for (const alien of aliens) {
    if (!alien.alive) continue;

    const color = getColor(alien.type);
    const sprite = getSprite(alien.type, alien.frame);
    const pw = 36 / 8; // pixel width
    const ph = 28 / 6; // pixel height

    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;

    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        if (sprite[row][col]) {
          const px = alien.x + col * pw;
          const py = alien.y + row * ph;
          ctx.fillRect(px, py, pw - 0.5, ph - 0.5);
        }
      }
    }
  }

  ctx.shadowBlur = 0;
}

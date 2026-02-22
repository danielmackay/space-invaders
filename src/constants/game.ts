// Canvas dimensions
export const CANVAS_WIDTH = 900;
export const CANVAS_HEIGHT = 650;

// Player
export const PLAYER_WIDTH = 48;
export const PLAYER_HEIGHT = 24;
export const PLAYER_SPEED = 280; // px/s
export const PLAYER_Y = CANVAS_HEIGHT - 60;
export const PLAYER_SHOOT_COOLDOWN = 0.4; // seconds
export const PLAYER_RAPID_FIRE_COOLDOWN = 0.15; // seconds
export const PLAYER_INVINCIBLE_DURATION = 2.5; // seconds

// Bullets
export const PLAYER_BULLET_SPEED = -480; // px/s (negative = up)
export const ALIEN_BULLET_SPEED = 220;   // px/s (positive = down)
export const BULLET_WIDTH = 3;
export const BULLET_HEIGHT = 16;
export const MAX_ALIEN_BULLETS = 4;

// Alien grid
export const ALIEN_COLS = 11;
export const ALIEN_ROWS = 5;
export const ALIEN_WIDTH = 36;
export const ALIEN_HEIGHT = 28;
export const ALIEN_H_GAP = 16; // horizontal gap between aliens
export const ALIEN_V_GAP = 16; // vertical gap between aliens
export const ALIEN_STEP_PX = 12; // horizontal step per march
export const ALIEN_DROP_PX = 24; // vertical drop when hitting edge
export const ALIEN_BASE_MARCH_MS = 800; // base march interval ms (wave 1, full grid)
export const ALIEN_MIN_MARCH_MS = 80;   // fastest possible

// Wave settings
export const WAVE_SPEED_FACTOR = 0.85;  // each wave is 15% faster
export const WAVE_START_Y_BASE = 80;    // y offset of top alien row, wave 1
export const WAVE_START_Y_INCREMENT = 8; // additional px lower each wave
export const WAVE_START_Y_MAX = 160;    // max starting y
export const WAVE_TRANSITION_DURATION = 2.0; // seconds

// Shield settings
export const SHIELD_COUNT = 4;
export const SHIELD_PIXEL_SIZE = 4; // each shield pixel is 4x4 actual pixels
export const SHIELD_COLS = 14;      // shield width in pixels
export const SHIELD_ROWS = 10;      // shield height in pixels
export const SHIELD_Y = CANVAS_HEIGHT - 140;

// UFO
export const UFO_WIDTH = 60;
export const UFO_HEIGHT = 24;
export const UFO_Y = 40;
export const UFO_SPEED = 120; // px/s
export const UFO_BASE_SPAWN_INTERVAL = 25000; // ms, wave 1
export const UFO_MIN_SPAWN_INTERVAL = 15000;  // ms
export const UFO_SCORE_VALUES = [50, 100, 150, 200, 300]; // random pick

// Particles
export const PARTICLE_COUNT = 18;

// Power-ups
export const POWERUP_DROP_CHANCE = 0.15; // 15% per alien death
export const POWERUP_FALL_SPEED = 80;    // px/s
export const POWERUP_WIDTH = 24;
export const POWERUP_HEIGHT = 12;
export const POWERUP_RAPID_DURATION = 8.0;  // seconds
export const POWERUP_TRIPLE_DURATION = 8.0;
export const POWERUP_SHIELD_DURATION = 5.0;

// Scoring
export const SCORE_SQUID = 30;
export const SCORE_CRAB = 20;
export const SCORE_OCTOPUS = 10;
export const EXTRA_LIFE_SCORE = 1500;

// Alien shooting
export const ALIEN_SHOOT_INTERVAL_BASE = 1200; // ms, avg time between alien shots
export const ALIEN_SHOOT_INTERVAL_MIN = 400;

// Colors
export const COLOR_SQUID = '#00ffff';     // cyan
export const COLOR_CRAB = '#bf00ff';      // purple
export const COLOR_OCTOPUS = '#ff00ff';   // magenta
export const COLOR_PLAYER = '#00ff88';    // green
export const COLOR_PLAYER_BULLET = '#ffff00'; // yellow
export const COLOR_ALIEN_BULLET = '#ff4444';  // red
export const COLOR_UFO = '#ff0088';       // hot pink
export const COLOR_SHIELD = '#00ff44';    // shield green
export const COLOR_POWERUP_RAPID = '#ffaa00'; // orange
export const COLOR_POWERUP_TRIPLE = '#00aaff'; // light blue
export const COLOR_POWERUP_SHIELD = '#ff44ff'; // pink
export const COLOR_BACKGROUND = '#050510'; // near-black with blue tint

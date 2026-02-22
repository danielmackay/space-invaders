import { useRef, useCallback, type RefObject } from 'react';
import { GamePhase, BulletOwner, PowerUpType, type GameState } from '../types/game';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PLAYER_SPEED,
  PLAYER_SHOOT_COOLDOWN,
  PLAYER_RAPID_FIRE_COOLDOWN,
  PLAYER_INVINCIBLE_DURATION,
  MAX_ALIEN_BULLETS,
  ALIEN_SHOOT_INTERVAL_BASE,
  ALIEN_SHOOT_INTERVAL_MIN,
  WAVE_TRANSITION_DURATION,
} from '../constants/game';
import { updateAlienSwarm, getBottomAliens } from '../game/alienMovement';
import { processCollisions } from '../game/collision';
import { destroyShieldPixels } from '../game/shields';
import { spawnExplosion, updateParticles } from '../game/particles';
import { updatePowerUps } from '../game/powerups';
import { updateUFO } from '../game/ufo';
import { awardPoints, checkWaveComplete, checkGameOver, saveHighScore, getAlienScore } from '../game/scoring';
import { spawnPlayerBullets, spawnAlienBullet, createSwarm, createUFO } from '../game/entities';
import { initShields } from '../game/shields';
import { render } from '../rendering/renderer';
import type { AudioHook } from './useAudio';
import {
  COLOR_SQUID,
  COLOR_CRAB,
  COLOR_OCTOPUS,
  COLOR_PLAYER,
} from '../constants/game';
import { AlienType } from '../types/game';

function getAlienColor(type: AlienType): string {
  switch (type) {
    case AlienType.SQUID: return COLOR_SQUID;
    case AlienType.CRAB: return COLOR_CRAB;
    case AlienType.OCTOPUS: return COLOR_OCTOPUS;
  }
}

interface UseGameLoopOptions {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  gameStateRef: RefObject<GameState>;
  keysRef: RefObject<Set<string>>;
  audio: AudioHook;
  syncUI: () => void;
  onGameOver: () => void;
}

export function useGameLoop({
  canvasRef,
  gameStateRef,
  keysRef,
  audio,
  syncUI,
  onGameOver,
}: UseGameLoopOptions) {
  const rafRef = useRef<number>(0);
  const uiSyncTimerRef = useRef(0);
  const alienShootTimerRef = useRef(0);
  const lastMarchStepRef = useRef(0);
  const spaceWasDownRef = useRef(false);
  const escWasDownRef = useRef(false);
  const ufoActiveRef = useRef(false);

  const gameLoop = useCallback((timestamp: number) => {
    const gs = gameStateRef.current;

    if (gs.phase === GamePhase.GAME_OVER || gs.phase === GamePhase.START) {
      return;
    }

    const delta = Math.min((timestamp - (gs.lastTimestamp || timestamp)) / 1000, 0.05);
    gs.lastTimestamp = timestamp;

    // Handle escape (pause/resume)
    const escDown = keysRef.current.has('Escape');
    if (escDown && !escWasDownRef.current) {
      if (gs.phase === GamePhase.PLAYING) {
        gs.phase = GamePhase.PAUSED;
        if (ufoActiveRef.current) audio.stopUFO();
        syncUI();
      } else if (gs.phase === GamePhase.PAUSED) {
        gs.phase = GamePhase.PLAYING;
        gs.lastTimestamp = timestamp; // reset to avoid huge delta
        if (gs.ufo.active) {
          audio.startUFO();
          ufoActiveRef.current = true;
        }
        syncUI();
      }
    }
    escWasDownRef.current = escDown;

    if (gs.phase === GamePhase.PAUSED) {
      rafRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // Wave transition
    if (gs.phase === GamePhase.WAVE_TRANSITION) {
      gs.waveTransitionTimer -= delta;
      if (gs.waveTransitionTimer <= 0) {
        // Start next wave
        gs.wave += 1;
        gs.swarm = createSwarm(gs.wave, gs.alienIdCounter);
        gs.alienIdCounter += gs.swarm.aliens.length;
        gs.ufo = createUFO(gs.wave);
        gs.shields = initShields();
        gs.bullets = [];
        gs.phase = GamePhase.PLAYING;
        gs.lastTimestamp = timestamp;
        ufoActiveRef.current = false;
      }
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) render(ctx, gs);
      uiSyncTimerRef.current += delta;
      if (uiSyncTimerRef.current > 0.1) { uiSyncTimerRef.current = 0; syncUI(); }
      rafRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    if (gs.phase !== GamePhase.PLAYING) {
      rafRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // --- 1. Process Input ---
    const keys = keysRef.current;
    const moveLeft = keys.has('ArrowLeft') || keys.has('KeyA');
    const moveRight = keys.has('ArrowRight') || keys.has('KeyD');
    const wantShoot = keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');

    const { player } = gs;
    if (moveLeft) player.x = Math.max(0, player.x - PLAYER_SPEED * delta);
    if (moveRight) player.x = Math.min(CANVAS_WIDTH - player.w, player.x + PLAYER_SPEED * delta);

    // Cooldown
    if (player.shootCooldown > 0) player.shootCooldown -= delta;

    // Shoot on press (not hold) — or allow hold for rapid fire
    const isRapidFire = gs.activePowerUp === PowerUpType.RAPID_FIRE;
    const cooldownThreshold = isRapidFire ? PLAYER_RAPID_FIRE_COOLDOWN : PLAYER_SHOOT_COOLDOWN;
    const canShoot = isRapidFire ? (wantShoot && player.shootCooldown <= 0) : (wantShoot && !spaceWasDownRef.current && player.shootCooldown <= 0);

    if (canShoot) {
      const isTriple = gs.activePowerUp === PowerUpType.TRIPLE_SHOT;
      const newBullets = spawnPlayerBullets(gs, isTriple);
      gs.bullets.push(...newBullets);
      player.shootCooldown = cooldownThreshold;
      audio.playShoot();
    }
    spaceWasDownRef.current = wantShoot;

    // Invincibility timer
    if (player.invincible) {
      player.invincibleTimer -= delta;
      if (player.invincibleTimer <= 0) {
        player.invincible = false;
        player.invincibleTimer = 0;
      }
    }

    // --- 2. Update Alien Swarm ---
    const prevMarchInterval = gs.swarm.marchInterval;
    updateAlienSwarm(gs, delta * 1000);
    // Detect march step (interval changed or march timer reset)
    if (gs.swarm.marchTimer < prevMarchInterval && gs.swarm.marchTimer < 50) {
      audio.playMarch(lastMarchStepRef.current++);
    }

    // --- 3. Update Bullets ---
    gs.bullets = gs.bullets.filter(b => {
      b.y += b.vy * delta;
      return b.y > -b.h && b.y < CANVAS_HEIGHT + b.h;
    });

    // --- 4. Alien Shooting ---
    alienShootTimerRef.current += delta * 1000;
    const aliveCount = gs.swarm.aliens.filter(a => a.alive).length;
    const shootInterval = Math.max(
      ALIEN_SHOOT_INTERVAL_MIN,
      ALIEN_SHOOT_INTERVAL_BASE * (aliveCount / 55) * (1 / gs.wave)
    );
    const alienBulletCount = gs.bullets.filter(b => b.owner === BulletOwner.ALIEN).length;

    if (alienShootTimerRef.current >= shootInterval && alienBulletCount < MAX_ALIEN_BULLETS) {
      alienShootTimerRef.current = 0;
      const bottomAliens = getBottomAliens(gs);
      if (bottomAliens.length > 0) {
        const shooter = bottomAliens[Math.floor(Math.random() * bottomAliens.length)];
        gs.bullets.push(spawnAlienBullet(gs, shooter.x, shooter.y));
      }
    }

    // --- 5. Process Collisions ---
    const { bulletsToRemove, aliensHit, playerHit, scoreGained } = processCollisions(gs);

    // Remove bullets
    gs.bullets = gs.bullets.filter(b => !bulletsToRemove.has(b.id));

    // Handle alien hits
    for (const alienId of aliensHit) {
      const alien = gs.swarm.aliens.find(a => a.id === alienId);
      if (!alien || !alien.alive) continue;
      alien.alive = false;
      const color = getAlienColor(alien.type);
      spawnExplosion(gs, alien.x + 18, alien.y + 14, color);
      audio.playExplosion();
      const extraLife = awardPoints(gs, getAlienScore(alien.type));
      if (extraLife) audio.playExtraLife();
    }

    // Award UFO score
    if (scoreGained > 0) {
      spawnExplosion(gs, gs.ufo.x + gs.ufo.w / 2, gs.ufo.y + gs.ufo.h / 2, '#ff0088');
      audio.playExplosion();
      const extraLife = awardPoints(gs, scoreGained);
      if (extraLife) audio.playExtraLife();
      audio.stopUFO();
      ufoActiveRef.current = false;
    }

    // Handle player hit
    if (playerHit && !player.invincible) {
      player.lives -= 1;
      player.invincible = true;
      player.invincibleTimer = PLAYER_INVINCIBLE_DURATION;
      spawnExplosion(gs, player.x + player.w / 2, player.y + player.h / 2, COLOR_PLAYER, 24);
      audio.playExplosion(true);
      // Reset player x
      player.x = (CANVAS_WIDTH - player.w) / 2;
      // Clear alien bullets
      gs.bullets = gs.bullets.filter(b => b.owner === BulletOwner.PLAYER);
    }

    // Check alien collision with shields
    for (const alien of gs.swarm.aliens) {
      if (!alien.alive) continue;
      for (const shield of gs.shields) {
        const shieldRight = shield.x + 14 * 4;
        const shieldBottom = shield.y + 10 * 4;
        if (alien.x < shieldRight && alien.x + 36 > shield.x &&
            alien.y < shieldBottom && alien.y + 28 > shield.y) {
          destroyShieldPixels(shield, alien.x + 18, alien.y + 28, 3);
        }
      }
    }

    // --- 6. Update Power-Ups ---
    const collectedType = updatePowerUps(gs, delta);
    if (collectedType !== null) {
      audio.playPowerUp();
    }

    // --- 7. Update UFO ---
    const ufoJustSpawned = updateUFO(gs, delta * 1000);
    if (ufoJustSpawned && gs.ufo.active && !ufoActiveRef.current) {
      audio.startUFO();
      ufoActiveRef.current = true;
    }
    if (!gs.ufo.active && ufoActiveRef.current) {
      audio.stopUFO();
      ufoActiveRef.current = false;
    }

    // --- 8. Update Particles ---
    updateParticles(gs, delta);

    // --- 9. Check wave / game over ---
    if (checkGameOver(gs)) {
      gs.phase = GamePhase.GAME_OVER;
      saveHighScore(gs.score);
      audio.stopUFO();
      ufoActiveRef.current = false;
      syncUI();
      onGameOver();
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) render(ctx, gs);
      return;
    }

    if (checkWaveComplete(gs)) {
      gs.phase = GamePhase.WAVE_TRANSITION;
      gs.waveTransitionTimer = WAVE_TRANSITION_DURATION;
      audio.stopUFO();
      ufoActiveRef.current = false;
      syncUI();
    }

    // --- 10. Render ---
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) render(ctx, gs);

    // --- 11. Sync UI at ~10fps ---
    uiSyncTimerRef.current += delta;
    if (uiSyncTimerRef.current >= 0.1) {
      uiSyncTimerRef.current = 0;
      syncUI();
    }

    rafRef.current = requestAnimationFrame(gameLoop);
  }, [canvasRef, gameStateRef, keysRef, audio, syncUI, onGameOver]);

  function startLoop() {
    cancelAnimationFrame(rafRef.current);
    alienShootTimerRef.current = 0;
    lastMarchStepRef.current = 0;
    spaceWasDownRef.current = false;
    escWasDownRef.current = false;
    ufoActiveRef.current = false;
    gameStateRef.current.lastTimestamp = performance.now();
    rafRef.current = requestAnimationFrame(gameLoop);
  }

  function stopLoop() {
    cancelAnimationFrame(rafRef.current);
  }

  return { startLoop, stopLoop };
}

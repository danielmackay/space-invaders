import { AlienType, type GameState } from '../types/game';
import { SCORE_SQUID, SCORE_CRAB, SCORE_OCTOPUS, EXTRA_LIFE_SCORE, PLAYER_Y } from '../constants/game';

export function getAlienScore(type: AlienType): number {
  switch (type) {
    case AlienType.SQUID: return SCORE_SQUID;
    case AlienType.CRAB: return SCORE_CRAB;
    case AlienType.OCTOPUS: return SCORE_OCTOPUS;
  }
}

export function awardPoints(state: GameState, points: number): boolean {
  state.score += points;
  if (state.score > state.highScore) {
    state.highScore = state.score;
  }

  // Check extra life
  const extraLifeThreshold = state.lastExtraLifeScore + EXTRA_LIFE_SCORE;
  if (state.score >= extraLifeThreshold) {
    state.player.lives += 1;
    state.lastExtraLifeScore = extraLifeThreshold;
    return true; // extra life awarded
  }
  return false;
}

export function checkWaveComplete(state: GameState): boolean {
  return state.swarm.aliens.every(a => !a.alive);
}

export function checkGameOver(state: GameState): boolean {
  // No lives left
  if (state.player.lives <= 0) return true;

  // Aliens reached the bottom
  for (const alien of state.swarm.aliens) {
    if (alien.alive && alien.y + 28 >= PLAYER_Y) {
      return true;
    }
  }

  return false;
}

export function saveHighScore(score: number): void {
  const current = parseInt(localStorage.getItem('spaceInvadersHiScore') ?? '0', 10);
  if (score > current) {
    localStorage.setItem('spaceInvadersHiScore', score.toString());
  }
}

import { useRef, useState, useCallback } from 'react';
import { GamePhase, type GameState, type UIState } from '../types/game';
import { createInitialState } from '../game/entities';

export function useGameState() {
  const gameStateRef = useRef<GameState>(createInitialState());

  const [uiState, setUIState] = useState<UIState>({
    phase: GamePhase.START,
    score: 0,
    highScore: gameStateRef.current.highScore,
    lives: 3,
    wave: 1,
    activePowerUp: null,
    powerUpTimer: 0,
  });

  // Stable reference — gameStateRef never changes
  const syncUI = useCallback(() => {
    const gs = gameStateRef.current;
    setUIState({
      phase: gs.phase,
      score: gs.score,
      highScore: gs.highScore,
      lives: gs.player.lives,
      wave: gs.wave,
      activePowerUp: gs.activePowerUp,
      powerUpTimer: gs.powerUpTimer,
    });
  }, []);

  const startGame = useCallback(() => {
    const highScore = gameStateRef.current.highScore;
    const newState = createInitialState();
    newState.highScore = highScore;
    newState.phase = GamePhase.PLAYING;
    gameStateRef.current = newState;
    setUIState({
      phase: GamePhase.PLAYING,
      score: 0,
      highScore,
      lives: 3,
      wave: 1,
      activePowerUp: null,
      powerUpTimer: 0,
    });
  }, []);

  return { gameStateRef, uiState, syncUI, startGame };
}

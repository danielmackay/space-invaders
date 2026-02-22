import { useRef, useEffect, useCallback } from 'react';
import { GamePhase } from '../types/game';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants/game';
import GameCanvas from './GameCanvas';
import HUD from './hud/HUD';
import PauseOverlay from './screens/PauseOverlay';
import GameOverScreen from './screens/GameOverScreen';
import { useKeyboard } from '../hooks/useKeyboard';
import { useAudio } from '../hooks/useAudio';
import { useGameState } from '../hooks/useGameState';
import { useGameLoop } from '../hooks/useGameLoop';

interface GameScreenProps {
  onGameOver: () => void;
  onMenu: () => void;
  onPlayAgain: () => void;
}

export default function GameScreen({ onGameOver, onMenu, onPlayAgain }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useKeyboard();
  const audio = useAudio();
  const { gameStateRef, uiState, syncUI, startGame } = useGameState();

  const handleGameOver = useCallback(() => {
    onGameOver();
  }, [onGameOver]);

  const { startLoop, stopLoop } = useGameLoop({
    canvasRef,
    gameStateRef,
    keysRef,
    audio,
    syncUI,
    onGameOver: handleGameOver,
  });

  // Start the game on mount
  useEffect(() => {
    startGame(); // Set phase to PLAYING and reset state
    startLoop();
    return () => stopLoop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleResume() {
    // ESC key handles resume; this button also should work
    gameStateRef.current.phase = GamePhase.PLAYING;
    gameStateRef.current.lastTimestamp = performance.now();
    syncUI();
    startLoop();
  }

  function handleQuit() {
    stopLoop();
    gameStateRef.current.phase = GamePhase.GAME_OVER;
    audio.stopUFO();
    onMenu();
  }

  function handlePlayAgain() {
    stopLoop();
    startGame();
    startLoop();
    onPlayAgain();
  }

  const isGameOver = uiState.phase === GamePhase.GAME_OVER;
  const isPaused = uiState.phase === GamePhase.PAUSED;
  const prevHighScore = parseInt(localStorage.getItem('spaceInvadersHiScore') ?? '0', 10);
  const isNewHighScore = isGameOver && uiState.score > 0 && uiState.score >= prevHighScore;

  return (
    <div
      className="relative bg-[#050510]"
      style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
    >
      <GameCanvas ref={canvasRef} />

      {/* HUD overlay */}
      <HUD uiState={uiState} />

      {/* Pause overlay */}
      {isPaused && (
        <PauseOverlay onResume={handleResume} onQuit={handleQuit} />
      )}

      {/* Game over overlay */}
      {isGameOver && (
        <GameOverScreen
          score={uiState.score}
          highScore={uiState.highScore}
          isNewHighScore={isNewHighScore}
          onPlayAgain={handlePlayAgain}
          onMenu={onMenu}
        />
      )}
    </div>
  );
}

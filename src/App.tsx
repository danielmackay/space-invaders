import { useState, useCallback } from 'react';
import StartScreen from './components/screens/StartScreen';
import GameScreen from './components/GameScreen';

type AppPhase = 'START' | 'PLAYING' | 'GAME_OVER';

export default function App() {
  const [appPhase, setAppPhase] = useState<AppPhase>('START');
  const [gameKey, setGameKey] = useState(0); // forces GameScreen remount on new game
  const highScore = parseInt(localStorage.getItem('spaceInvadersHiScore') ?? '0', 10);

  const handleStart = useCallback(() => {
    setAppPhase('PLAYING');
    setGameKey(k => k + 1);
  }, []);

  const handleGameOver = useCallback(() => {
    setAppPhase('GAME_OVER');
  }, []);

  const handleMenu = useCallback(() => {
    setAppPhase('START');
  }, []);

  const handlePlayAgain = useCallback(() => {
    setAppPhase('PLAYING');
    setGameKey(k => k + 1);
  }, []);

  return (
    <div className="min-h-screen bg-[#050510] flex items-center justify-center">
      {appPhase === 'START' && (
        <StartScreen highScore={highScore} onStart={handleStart} />
      )}

      {(appPhase === 'PLAYING' || appPhase === 'GAME_OVER') && (
        <GameScreen
          key={gameKey}
          onGameOver={handleGameOver}
          onMenu={handleMenu}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}

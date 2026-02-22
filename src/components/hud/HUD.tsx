import type { UIState } from '../../types/game';
import PowerUpTimers from './PowerUpTimers';

interface HUDProps {
  uiState: UIState;
}

export default function HUD({ uiState }: HUDProps) {
  const { score, highScore, lives, wave } = uiState;

  return (
    <div className="absolute inset-x-0 top-0 pointer-events-none select-none z-20">
      {/* Top bar */}
      <div className="flex justify-between items-start px-4 pt-2">
        {/* Score (left) */}
        <div className="text-left">
          <div className="text-xs text-[#00ffff] opacity-70 font-mono uppercase tracking-widest">Score</div>
          <div className="text-2xl font-mono font-bold text-[#00ffff] drop-shadow-[0_0_8px_#00ffff]">
            {score.toString().padStart(6, '0')}
          </div>
        </div>

        {/* Wave + Hi-Score (center) */}
        <div className="text-center">
          <div className="text-xs text-[#ff00ff] opacity-70 font-mono uppercase tracking-widest">Hi-Score</div>
          <div className="text-2xl font-mono font-bold text-[#ff00ff] drop-shadow-[0_0_8px_#ff00ff]">
            {highScore.toString().padStart(6, '0')}
          </div>
          <div className="text-xs text-[#ffff00] font-mono mt-0.5 drop-shadow-[0_0_4px_#ffff00]">
            WAVE {wave}
          </div>
        </div>

        {/* Lives (right) */}
        <div className="text-right">
          <div className="text-xs text-[#00ff88] opacity-70 font-mono uppercase tracking-widest">Lives</div>
          <div className="flex gap-1 justify-end mt-1">
            {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
              <PlayerIcon key={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Power-up timers */}
      <PowerUpTimers uiState={uiState} />
    </div>
  );
}

function PlayerIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="#00ff88">
      <rect x="4" y="6" width="10" height="8" />
      <rect x="7" y="0" width="4" height="7" />
      <rect x="0" y="9" width="4" height="5" />
      <rect x="14" y="9" width="4" height="5" />
    </svg>
  );
}

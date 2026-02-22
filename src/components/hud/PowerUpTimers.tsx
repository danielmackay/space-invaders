import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { PowerUpType, type UIState } from '../../types/game';
import {
  POWERUP_RAPID_DURATION,
  POWERUP_TRIPLE_DURATION,
  POWERUP_SHIELD_DURATION,
} from '../../constants/game';

interface PowerUpTimersProps {
  uiState: UIState;
}

function getPowerUpLabel(type: PowerUpType): string {
  switch (type) {
    case PowerUpType.RAPID_FIRE: return 'RAPID FIRE';
    case PowerUpType.TRIPLE_SHOT: return 'TRIPLE SHOT';
    case PowerUpType.SHIELD: return 'SHIELD';
  }
}

function getPowerUpColor(type: PowerUpType): string {
  switch (type) {
    case PowerUpType.RAPID_FIRE: return '#ffaa00';
    case PowerUpType.TRIPLE_SHOT: return '#00aaff';
    case PowerUpType.SHIELD: return '#ff44ff';
  }
}

function getMaxDuration(type: PowerUpType): number {
  switch (type) {
    case PowerUpType.RAPID_FIRE: return POWERUP_RAPID_DURATION;
    case PowerUpType.TRIPLE_SHOT: return POWERUP_TRIPLE_DURATION;
    case PowerUpType.SHIELD: return POWERUP_SHIELD_DURATION;
  }
}

export default function PowerUpTimers({ uiState }: PowerUpTimersProps) {
  const { activePowerUp, powerUpTimer } = uiState;

  if (!activePowerUp) return null;

  const maxDuration = getMaxDuration(activePowerUp);
  const progress = Math.max(0, (powerUpTimer / maxDuration) * 100);
  const color = getPowerUpColor(activePowerUp);

  return (
    <div className="flex justify-center mt-1 px-4">
      <div className="flex items-center gap-2 bg-black/60 rounded px-3 py-1">
        <Badge
          style={{ backgroundColor: color + '33', color, borderColor: color, border: '1px solid' }}
          className="text-xs font-mono"
        >
          {getPowerUpLabel(activePowerUp)}
        </Badge>
        <div className="w-24">
          <Progress
            value={progress}
            className="h-2"
            style={{ '--progress-color': color } as React.CSSProperties}
          />
        </div>
        <span className="text-xs font-mono" style={{ color }}>
          {powerUpTimer.toFixed(1)}s
        </span>
      </div>
    </div>
  );
}

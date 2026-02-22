import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

interface GameOverScreenProps {
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  onPlayAgain: () => void;
  onMenu: () => void;
}

export default function GameOverScreen({
  score,
  highScore,
  isNewHighScore,
  onPlayAgain,
  onMenu,
}: GameOverScreenProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-30">
      <Card className="bg-black/90 border-[#ff4444] border-2 shadow-[0_0_40px_#ff444444] w-[360px]">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-4xl font-mono font-bold text-[#ff4444] drop-shadow-[0_0_12px_#ff4444]">
            GAME OVER
          </CardTitle>
          {isNewHighScore && (
            <div className="text-[#ffff00] text-sm font-mono font-bold mt-1 drop-shadow-[0_0_6px_#ffff00] animate-pulse">
              ★ NEW HIGH SCORE! ★
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="text-center space-y-2">
            <div>
              <div className="text-xs font-mono text-[#888] uppercase tracking-widest">Score</div>
              <div className="text-3xl font-mono font-bold text-[#00ffff] drop-shadow-[0_0_8px_#00ffff]">
                {score.toString().padStart(6, '0')}
              </div>
            </div>
            <div>
              <div className="text-xs font-mono text-[#888] uppercase tracking-widest">Best</div>
              <div className="text-xl font-mono font-bold text-[#ff00ff] drop-shadow-[0_0_6px_#ff00ff]">
                {highScore.toString().padStart(6, '0')}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              onClick={onPlayAgain}
              className="w-full font-mono font-bold bg-[#00ffff] text-black hover:bg-[#00ffff]/80 shadow-[0_0_20px_#00ffff66]"
            >
              PLAY AGAIN
            </Button>
            <Button
              onClick={onMenu}
              variant="outline"
              className="w-full font-mono border-[#888] text-[#888] hover:text-white hover:border-white"
            >
              MAIN MENU
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface StartScreenProps {
  highScore: number;
  onStart: () => void;
}

const ALIEN_PREVIEW = [
  { label: 'SQUID', color: '#00ffff', pts: 30, symbol: '👾' },
  { label: 'CRAB', color: '#bf00ff', pts: 20, symbol: '🦀' },
  { label: 'OCTOPUS', color: '#ff00ff', pts: 10, symbol: '🐙' },
  { label: 'UFO', color: '#ff0088', pts: '???', symbol: '🛸' },
];

export default function StartScreen({ highScore, onStart }: StartScreenProps) {
  return (
    <div className="flex items-center justify-center w-full h-full bg-[#050510]">
      <Card className="bg-black/80 border-[#00ffff] border-2 shadow-[0_0_40px_#00ffff44] w-[400px]">
        <CardHeader className="text-center pb-2">
          <div className="text-[#00ffff] text-xs font-mono tracking-widest mb-1 drop-shadow-[0_0_4px_#00ffff]">
            SPACE INVADERS
          </div>
          <CardTitle className="text-4xl font-mono font-bold text-white drop-shadow-[0_0_12px_#00ffff]">
            SPACE
            <br />
            <span className="text-[#ff00ff] drop-shadow-[0_0_12px_#ff00ff]">INVADERS</span>
          </CardTitle>
          {highScore > 0 && (
            <div className="mt-2">
              <span className="text-xs font-mono text-[#ffff00] drop-shadow-[0_0_6px_#ffff00]">
                HI-SCORE: {highScore.toString().padStart(6, '0')}
              </span>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Score table */}
          <div className="space-y-2">
            {ALIEN_PREVIEW.map(({ label, color, pts, symbol }) => (
              <div key={label} className="flex items-center justify-between text-sm font-mono">
                <span className="text-lg">{symbol}</span>
                <span style={{ color }} className="tracking-wider">{label}</span>
                <Badge style={{ backgroundColor: color + '22', color, borderColor: color, border: '1px solid' }}>
                  {pts} PTS
                </Badge>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="text-xs font-mono text-[#888] space-y-1 border-t border-[#333] pt-3">
            <div className="flex justify-between">
              <span>MOVE</span><span className="text-[#00ffff]">← → / A D</span>
            </div>
            <div className="flex justify-between">
              <span>SHOOT</span><span className="text-[#00ffff]">SPACE / ↑</span>
            </div>
            <div className="flex justify-between">
              <span>PAUSE</span><span className="text-[#00ffff]">ESC</span>
            </div>
          </div>

          <Button
            onClick={onStart}
            className="w-full font-mono font-bold text-lg bg-[#00ffff] text-black hover:bg-[#00ffff]/80 shadow-[0_0_20px_#00ffff66] hover:shadow-[0_0_30px_#00ffff99]"
          >
            PRESS START
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

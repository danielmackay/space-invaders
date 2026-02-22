import { Button } from '../ui/button';

interface PauseOverlayProps {
  onResume: () => void;
  onQuit: () => void;
}

export default function PauseOverlay({ onResume, onQuit }: PauseOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-30">
      <div className="text-center space-y-6">
        <div className="text-4xl font-mono font-bold text-[#00ffff] drop-shadow-[0_0_16px_#00ffff]">
          PAUSED
        </div>
        <div className="space-y-3 w-48">
          <Button
            onClick={onResume}
            className="w-full font-mono font-bold bg-[#00ffff] text-black hover:bg-[#00ffff]/80 shadow-[0_0_20px_#00ffff66]"
          >
            RESUME
          </Button>
          <Button
            onClick={onQuit}
            variant="outline"
            className="w-full font-mono border-[#ff4444] text-[#ff4444] hover:bg-[#ff4444]/10 hover:text-[#ff4444]"
          >
            QUIT
          </Button>
        </div>
        <div className="text-xs font-mono text-[#555]">Press ESC to resume</div>
      </div>
    </div>
  );
}

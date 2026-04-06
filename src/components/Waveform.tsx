import { motion } from "motion/react";
import { SessionState } from "../session/LiveSession";

interface WaveformProps {
  amplitude: number;
  state: SessionState;
}

export function Waveform({ amplitude, state }: WaveformProps) {
  const bars = Array.from({ length: 12 });
  const isActive = state === 'listening' || state === 'speaking';
  const color = state === 'listening' ? 'bg-primary' : 'bg-secondary';

  return (
    <div className="flex items-center justify-center gap-1.5 h-16">
      {bars.map((_, i) => {
        const height = isActive ? Math.max(8, amplitude * 100 * (1 + Math.sin(i * 0.5))) : 4;
        return (
          <motion.div
            key={i}
            animate={{ height }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`w-1 rounded-full transition-colors duration-500 ${isActive ? color : 'bg-muted/20'}`}
          />
        );
      })}
    </div>
  );
}

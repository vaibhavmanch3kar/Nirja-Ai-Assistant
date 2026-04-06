import { motion } from "motion/react";
import { Mic, Power, AlertCircle } from "lucide-react";
import { SessionState } from "../session/LiveSession";

interface CentralButtonProps {
  state: SessionState;
  onClick: () => void;
}

export function CentralButton({ state, onClick }: CentralButtonProps) {
  const getButtonStyles = () => {
    switch (state) {
      case 'connecting':
        return 'bg-surface border-2 border-transparent';
      case 'listening':
        return 'bg-primary shadow-[0_0_30px_rgba(227,24,81,0.5)]';
      case 'speaking':
        return 'bg-secondary shadow-[0_0_30px_rgba(27,47,127,0.5)]';
      case 'error':
        return 'bg-red-900 shadow-[0_0_30px_rgba(153,27,27,0.5)]';
      default:
        return 'bg-surface border-2 border-muted/30';
    }
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Connecting Ring */}
      {state === 'connecting' && (
        <div className="absolute inset-[-8px] rounded-full border-2 border-transparent border-t-primary border-r-secondary animate-rotate-gradient" />
      )}

      {/* Pulse Rings */}
      {(state === 'listening' || state === 'speaking') && (
        <>
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`absolute inset-0 rounded-full border-2 ${state === 'listening' ? 'border-primary' : 'border-secondary'}`}
          />
          <motion.div
            initial={{ scale: 1, opacity: 0.3 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            className={`absolute inset-0 rounded-full border-2 ${state === 'listening' ? 'border-primary' : 'border-secondary'}`}
          />
        </>
      )}

      <button
        onClick={onClick}
        disabled={state === 'connecting'}
        className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${getButtonStyles()} active:scale-95`}
      >
        {state === 'disconnected' && <Power className="w-12 h-12 text-muted" />}
        {state === 'connecting' && <div className="w-12 h-12 rounded-full border-4 border-muted/20 border-t-primary animate-spin" />}
        {state === 'listening' && <Mic className="w-12 h-12 text-white" />}
        {state === 'speaking' && <div className="w-12 h-12 flex items-center justify-center"><div className="w-8 h-8 bg-white/20 rounded-full animate-pulse" /></div>}
        {state === 'error' && <AlertCircle className="w-12 h-12 text-white" />}
      </button>
    </div>
  );
}

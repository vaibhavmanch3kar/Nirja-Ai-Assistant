/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useNIRJA } from "./hooks/useNIRJA";
import { CentralButton } from "./components/CentralButton";
import { Waveform } from "./components/Waveform";
import { StatusLabel } from "./components/StatusLabel";
import { motion } from "motion/react";

export default function App() {
  const { state, error, amplitude, toggleSession } = useNIRJA();

  return (
    <main className="fixed inset-0 flex flex-col items-center justify-between py-20 px-6 bg-background select-none">
      {/* Header */}
      <header className="flex flex-col items-center text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative w-32 h-32 mb-2"
        >
          <img 
            src="/logo.png" 
            alt="NIRJA Logo" 
            className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(227,24,81,0.3)]"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Fallback if logo.png is missing
              e.currentTarget.style.display = 'none';
            }}
          />
        </motion.div>
        <div className="space-y-1">
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-serif font-bold tracking-tighter text-text"
          >
            NIRJA
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted text-sm font-medium tracking-widest uppercase"
          >
            Konkan's sharpest voice
          </motion.p>
        </div>
      </header>

      {/* Interaction Zone */}
      <div className="flex flex-col items-center gap-12">
        <Waveform amplitude={amplitude} state={state} />
        <CentralButton state={state} onClick={toggleSession} />
        <StatusLabel state={state} error={error} />
      </div>

      {/* Footer / Decorative */}
      <footer className="w-full max-w-xs">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-muted/20 to-transparent" />
      </footer>

      {/* Background Glow */}
      <div className={`fixed inset-0 pointer-events-none transition-opacity duration-1000 ${state !== 'disconnected' ? 'opacity-20' : 'opacity-0'}`}>
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] ${state === 'speaking' ? 'bg-secondary' : 'bg-primary'}`} />
      </div>
    </main>
  );
}

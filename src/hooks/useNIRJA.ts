import { useState, useEffect, useRef, useCallback } from 'react';
import { LiveSession, SessionState } from '../session/LiveSession';

export function useNIRJA() {
  const [state, setState] = useState<SessionState>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [amplitude, setAmplitude] = useState(0);
  const sessionRef = useRef<LiveSession | null>(null);

  useEffect(() => {
    sessionRef.current = new LiveSession(
      (s) => setState(s),
      (e) => {
        setError(e);
        setTimeout(() => setError(null), 3000);
      }
    );

    return () => {
      sessionRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    let frame: number;
    const update = () => {
      if (sessionRef.current) {
        setAmplitude(sessionRef.current.getAmplitude());
      }
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggleSession = useCallback(async () => {
    if (state === 'disconnected' || state === 'error') {
      // Check if API key selection is required
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
        }
      }
      
      // Ensure we have a session instance
      if (sessionRef.current) {
        await sessionRef.current.connect();
      }
    } else {
      sessionRef.current?.disconnect();
    }
  }, [state]);

  return { state, error, amplitude, toggleSession };
}

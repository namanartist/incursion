import { useEffect } from 'react';
import { useIncursionStore } from '@/store/useIncursionStore';
import { soundEngine } from '@/audio/SoundEngine';
export function FastPortal() {
  const setPhase = useIncursionStore(s => s.setPhase);
  const reducedMotion = useIncursionStore(s => s.reducedMotion);
  useEffect(() => {
    const timer = window.setTimeout(() => { soundEngine.playMechanicalLatch(); setPhase('experience'); }, reducedMotion ? 100 : 650);
    return () => window.clearTimeout(timer);
  }, [setPhase, reducedMotion]);
  return <div className="inc-fast-portal fixed inset-0 z-40 flex items-center justify-center" role="status">
    <div className="inc-fast-ring" />
    <div className="inc-fast-ring inc-fast-ring-inner" />
    <span className="relative z-10 font-mono text-xs tracking-[.3em] text-[#c0ef94]">BREACHING REALITY</span>
  </div>;
}

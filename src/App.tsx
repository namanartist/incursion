import { lazy, Suspense, useEffect } from 'react';
import { soundEngine } from '@/audio/SoundEngine';
import { DoomRunner } from '@/components/game/DoomRunner';
import { CinematicInitializer } from '@/components/initializer/CinematicInitializer';
import { CustomReticle } from '@/components/ui/CustomReticle';
import { useIncursionStore } from '@/store/useIncursionStore';
import { preloadCharacterImage } from '@/utils/characterImages';
const loadExperience = () => import('@/components/sections/Experience');
const Experience = lazy(() => loadExperience().then(m => ({ default: m.Experience })));
const HighPortal = lazy(() => import('@/components/scene/TransitionSequence').then(m => ({ default: m.TransitionSequence })));
import { FastPortal } from '@/components/scene/FastPortal';
import { GraphicsBoundary } from '@/components/three/GraphicsBoundary';
import { GlobalSoundControl } from '@/components/ui/GlobalSoundControl';
import { AppErrorBoundary } from '@/components/ui/AppErrorBoundary';

export function App() {
  const phase = useIncursionStore((s) => s.phase);
  const theme = useIncursionStore((s) => s.theme);
  const themeShockwaveActive = useIncursionStore((s) => s.themeShockwaveActive);
  const setWebglSupported = useIncursionStore((s) => s.setWebglSupported);
  const setEventConfig = useIncursionStore((s) => s.setEventConfig);

  const quality = useIncursionStore(s => s.quality);
  const webglSupported = useIncursionStore(s => s.webglSupported);
  const reducedMotion = useIncursionStore(s => s.reducedMotion);

  useEffect(() => {
    // Boot without creating a WebGL context or downloading the main experience.
    const constrained = window.matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4;
    if (constrained && useIncursionStore.getState().quality === 'auto') {
      useIncursionStore.getState().setQuality('balanced');
    }
    preloadCharacterImage('home', 'high');
    if (new URLSearchParams(window.location.search).get('enter') === '1') useIncursionStore.getState().setPhase('experience');
    let active = true;
    void import('@/services/api').then(m => m.fetchEventConfig()).then(cfg => {
      if (active) setEventConfig(cfg);
    }).catch(() => {});
    return () => { active = false; };
  }, [setEventConfig]);

  useEffect(() => {
    if (phase === 'game' || phase === 'transition') {
      void loadExperience().catch(() => {});
      if (webglSupported && quality !== 'low' && !reducedMotion) void import('@/components/scene/TransitionSequence').catch(() => {});
    }
  }, [phase, webglSupported, quality, reducedMotion]);
  useEffect(() => {
    if (quality === 'low') return;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', {powerPreference:'low-power'});
      setWebglSupported(Boolean(gl));
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { setWebglSupported(false); }
  }, [quality === 'low', setWebglSupported]);

  useEffect(() => {
    try { soundEngine.setPhase(phase); } catch {}
    if (phase !== 'experience') window.scrollTo(0,0);
  }, [phase]);

  useEffect(() => {
    const activate = (event?: Event) => {
      if (event?.target instanceof Element && event.target.closest('[data-audio-control]')) return;
      if (!useIncursionStore.getState().audioMuted) { try { soundEngine.unlock(); } catch {} }
    };
    window.addEventListener('pointerup', activate);
    window.addEventListener('touchend', activate, { passive: true });
    window.addEventListener('click', activate);
    window.addEventListener('keydown', activate);
    const resume = () => { if (!document.hidden) activate(); };
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    return () => {
      window.removeEventListener('pointerup', activate);
      window.removeEventListener('touchend', activate);
      window.removeEventListener('click', activate);
      window.removeEventListener('keydown', activate);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pageshow', resume);
    };
  }, []);

  return (
    <div data-incursion-phase={phase} data-incursion-theme={theme} className="relative isolate min-h-screen bg-[#050708] text-[#f1f5f9]">
      <CustomReticle />
      <GlobalSoundControl />

      {/* Dimensional Theme Transition Shockwave */}
      {themeShockwaveActive && (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden">
          <div
            className="theme-shockwave h-64 w-64 rounded-full border-4"
            style={{
              borderColor: theme === 'doomsday' ? '#18ff82' : '#b89b5e',
              boxShadow:
                theme === 'doomsday'
                  ? '0 0 120px #18ff82, inset 0 0 60px #18ff82'
                  : '0 0 120px #b89b5e, inset 0 0 60px #b89b5e',
            }}
          />
        </div>
      )}

      <AppErrorBoundary>
        <Suspense fallback={<div className="inc-fast-loading" role="status">ENTERING INCURSION</div>}>
          {phase === 'initializing' && <div key="init" className="inc-phase"><CinematicInitializer /></div>}
          {phase === 'game' && <div key="game" className="inc-phase"><DoomRunner /></div>}
          {phase === 'transition' && <div key="portal" className="inc-phase">
            {webglSupported && quality !== 'low' && !reducedMotion ? <GraphicsBoundary fallback={<FastPortal />}><Suspense fallback={<FastPortal />}><HighPortal /></Suspense></GraphicsBoundary> : <FastPortal />}
          </div>}
          {phase === 'experience' && <div key="experience" className="inc-phase"><Experience /></div>}
        </Suspense>
      </AppErrorBoundary>
    </div>
  );
}

export default App;

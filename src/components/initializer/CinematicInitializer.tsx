import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '@/audio/SoundEngine';
import { useIncursionStore } from '@/store/useIncursionStore';
import { getCharacterImage, getCharacterImageSrcSet } from '@/utils/characterImages';

import { GraphicsBoundary } from '@/components/three/GraphicsBoundary';
const Init3D = lazy(() => import('./Initializer3D').then(m => ({default:m.Initializer3D})));
const BOOT_MESSAGES = [
  'INITIALIZING MULTIVERSE',
  'ESTABLISHING DIMENSIONAL CONNECTION',
  'REALITY BREACH DETECTED',
  'LOADING LATVERIA',
  'DOOM PROTOCOL ACTIVATED',
  'INCURSION READY',
];

export function CinematicInitializer() {
  const [progress, setProgress] = useState(0);
  const [messageIdx, setMessageIdx] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [exiting, setExiting] = useState(false);

  const setPhase = useIncursionStore((s) => s.setPhase);
  const audioMuted = useIncursionStore((s) => s.audioMuted);
  const setAudioMuted = useIncursionStore((s) => s.setAudioMuted);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const webglSupported = useIncursionStore(s=>s.webglSupported);
  const quality = useIncursionStore(s=>s.quality);
  const can3D = webglSupported && quality !== 'low' && !reducedMotion;

  const assets = useMemo(
    () => [
      { label: 'CONFIG', weight: 20 },
      { label: 'SHADERS', weight: 20 },
      { label: 'ARMOR_MESH', weight: 20 },
      { label: 'MULTIVERSE_CORE', weight: 20 },
      { label: 'RUNNER_ENGINE', weight: 20 },
    ],
    []
  );

  useEffect(() => {
    let active = true;
    let current = 0;
    let lastMessage = 0;
    let glitchTimer = 0;
    let exitTimer = 0;

    const stepMs = 40;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + (reducedMotion ? 20 : 3.125));
      if (!active) return;
      setProgress(Math.round(current));

      const nextIdx = Math.min(
        BOOT_MESSAGES.length - 1,
        Math.floor((current / 100) * BOOT_MESSAGES.length)
      );
      if (lastMessage !== nextIdx) {
        lastMessage = nextIdx;
        setMessageIdx(nextIdx);
        soundEngine.playInitPulse(nextIdx);
        if (nextIdx === 2 || nextIdx === 4) {
          setGlitch(true);
          window.clearTimeout(glitchTimer);
          glitchTimer = window.setTimeout(() => setGlitch(false), 180);
        }
      }

      if (current >= 100) {
        window.clearInterval(timer);
        soundEngine.playMechanicalLatch();
        setExiting(true);
        exitTimer = window.setTimeout(() => {
          if (active && useIncursionStore.getState().phase === 'initializing') setPhase('game');
        }, reducedMotion ? 80 : 140);
      }
    }, stepMs);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.clearTimeout(glitchTimer);
      window.clearTimeout(exitTimer);
    };
  }, [reducedMotion, setPhase]);

  const handleAudioToggle = () => {
    setAudioMuted(soundEngine.toggle());
  };

  return (
    <div
      onClick={() => soundEngine.unlock()}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#020304] text-[#f1f5f9] transition-opacity duration-150 select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Lightweight Doom portrait reveal; no WebGL or shader compilation on entry. */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
        <div className="inc-fast-ring" />
        <div className="inc-fast-ring inc-fast-ring-inner" />
        <img src={getCharacterImage('home')} srcSet={getCharacterImageSrcSet('home')} sizes="(max-width: 640px) 86vw, 480px" fetchPriority="high" decoding="async" alt="" className="inc-boot-portrait" />
      </div>

      {can3D && <div className="absolute inset-0 pointer-events-none">
        <GraphicsBoundary fallback={null}><Suspense fallback={null}><Init3D progress={progress} /></Suspense></GraphicsBoundary>
      </div>}
      {/* Subtle Scanning & Vignette Overlays */}
      <div className="pointer-events-none absolute inset-0 scanline-overlay opacity-70" />
      <div className="pointer-events-none absolute inset-0 cinematic-vignette" />
      {glitch && (
        <div className="pointer-events-none absolute inset-0 bg-[#18ff82]/10 mix-blend-screen" />
      )}

      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.26em] text-[#94a3b8]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#18ff82] shadow-[0_0_12px_#18ff82]" />
          <span>SYS.BOOT // LATVERIA-NODE-01</span>
        </div>

        <button
          type="button"
          data-audio-control
          onClick={(e) => {
            e.stopPropagation();
            handleAudioToggle();
          }}
          className="flex items-center gap-2 border border-[#c7d0d9]/20 bg-[#050708]/75 px-3 py-1.5 font-mono text-[11px] tracking-[0.2em] text-[#c7d0d9] hover:border-[#18ff82]/60 hover:text-[#18ff82] transition-colors"
        >
          {audioMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#18ff82]" />}
          <span>{audioMuted ? 'AUDIO MUTED' : 'CLICK TO SYNC AUDIO'}</span>
        </button>
      </div>

      {/* Scanning Reticle */}
      <div className="pointer-events-none relative z-10 flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 font-mono text-[11px] tracking-[0.38em] text-[#18ff82]/80">
          {assets
            .map((a, idx) =>
              progress >= (idx + 1) * 20 ? `[✓ ${a.label}]` : `[· ${a.label}]`
            )
            .join('  ')}
        </div>
      </div>

      {/* Bottom Progress & System Status */}
      <div className="relative z-10 mx-auto w-full max-w-2xl px-6 pb-10 sm:pb-12">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.32em] text-[#b89b5e]">
              DOOMSDAY INITIALIZATION SEQUENCE
            </div>
            <div
              className={`mt-1 font-hud text-sm sm:text-base font-bold tracking-[0.26em] text-[#f1f5f9] ${
                glitch ? 'translate-x-1 text-[#18ff82]' : ''
              }`}
            >
              {BOOT_MESSAGES[messageIdx]}
            </div>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#18ff82]">
            {String(progress).padStart(3, '0')}%
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="relative h-[3px] w-full overflow-hidden bg-[#c7d0d9]/15">
          <div
            className="h-full bg-gradient-to-r from-[#0b462b] via-[#18ff82] to-[#f1f5f9] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#64748b]">
          <span>MULTIVERSE COLLISION TELEMETRY</span>
          <span>PREPARE FOR ENTRY PROTOCOL</span>
        </div>
      </div>
    </div>
  );
}

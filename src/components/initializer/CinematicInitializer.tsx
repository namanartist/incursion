import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Volume2, VolumeX } from 'lucide-react';
import { DoomMask3D } from '@/components/three/DoomCharacter3D';
import { soundEngine } from '@/audio/SoundEngine';
import { useIncursionStore } from '@/store/useIncursionStore';
import { fetchEventConfig } from '@/services/api';

const BOOT_MESSAGES = [
  'INITIALIZING MULTIVERSE',
  'ESTABLISHING DIMENSIONAL CONNECTION',
  'REALITY BREACH DETECTED',
  'LOADING LATVERIA',
  'DOOM PROTOCOL ACTIVATED',
  'INCURSION READY',
];

function InitializerStage({ progress }: { progress: number }) {
  const spotRef = useRef<THREE.SpotLight>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const camRef = useRef({ z: 4.9 });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const targetZ = 4.6 - (progress / 100) * 1.45;
    camRef.current.z = THREE.MathUtils.lerp(camRef.current.z, targetZ, 0.05);
    state.camera.position.set(
      Math.sin(t * 0.45) * 0.25,
      Math.cos(t * 0.35) * 0.1,
      camRef.current.z
    );
    state.camera.lookAt(0, 0, 0);

    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(t * 1.25) * 3.1;
      spotRef.current.position.y = Math.cos(t * 0.7) * 1.3 + 0.8;
      spotRef.current.intensity = 14 + (progress / 100) * 28;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.38;
      ring1Ref.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.55;
      ring2Ref.current.rotation.y = Math.cos(t * 0.25) * 0.25;
    }
  });

  return (
    <>
      <color attach="background" args={['#020304']} />
      <fog attach="fog" args={['#020304', 2.5, 9]} />
      <ambientLight intensity={0.05 + (progress / 100) * 0.14} color="#0b3b24" />
      <spotLight
        ref={spotRef}
        position={[2.5, 1.4, 3.2]}
        angle={0.48}
        penumbra={0.85}
        intensity={18}
        color="#18ff82"
      />
      <pointLight
        position={[-2.2, -0.8, 2.5]}
        intensity={1.5 + (progress / 100) * 3}
        color="#c7d0d9"
      />
      <pointLight position={[0, 1.8, -1.6]} intensity={4} color="#0b5e36" />

      <DoomMask3D revealProgress={progress / 100} />

      {/* Rotating Dimensional Rings */}
      <mesh ref={ring1Ref} position={[0, 0, -0.8]}>
        <torusGeometry args={[1.9, 0.014, 16, 96]} />
        <meshStandardMaterial
          color="#18ff82"
          emissive="#18ff82"
          emissiveIntensity={1.5}
          transparent
          opacity={0.45 + (progress / 100) * 0.4}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0, -1.1]}>
        <torusGeometry args={[2.4, 0.009, 12, 96]} />
        <meshStandardMaterial
          color="#b89b5e"
          emissive="#b89b5e"
          emissiveIntensity={0.8}
          transparent
          opacity={0.35 + (progress / 100) * 0.35}
        />
      </mesh>
    </>
  );
}

export function CinematicInitializer() {
  const [progress, setProgress] = useState(0);
  const [messageIdx, setMessageIdx] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [exiting, setExiting] = useState(false);

  const setPhase = useIncursionStore((s) => s.setPhase);
  const setEventConfig = useIncursionStore((s) => s.setEventConfig);
  const webglSupported = useIncursionStore((s) => s.webglSupported);
  const audioMuted = useIncursionStore((s) => s.audioMuted);
  const setAudioMuted = useIncursionStore((s) => s.setAudioMuted);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);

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

    // Real asset & config preloading steps
    const runPreload = async () => {
      try {
        const config = await fetchEventConfig();
        if (active) setEventConfig(config);
      } catch {
        // default config stays active
      }
    };
    runPreload();

    const stepMs = reducedMotion ? 160 : 48;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + (reducedMotion ? 8 : 2.1));
      if (!active) return;
      setProgress(Math.round(current));

      const nextIdx = Math.min(
        BOOT_MESSAGES.length - 1,
        Math.floor((current / 100) * BOOT_MESSAGES.length)
      );
      setMessageIdx((prev) => {
        if (prev !== nextIdx) {
          soundEngine.playInitPulse(nextIdx);
          if (nextIdx === 2 || nextIdx === 4) {
            setGlitch(true);
            window.setTimeout(() => setGlitch(false), 180);
          }
        }
        return nextIdx;
      });

      if (current >= 100) {
        window.clearInterval(timer);
        soundEngine.playMechanicalLatch();
        setExiting(true);
        window.setTimeout(() => {
          if (active) setPhase('game');
        }, reducedMotion ? 220 : 850);
      }
    }, stepMs);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [reducedMotion, setEventConfig, setPhase]);

  const handleAudioToggle = () => {
    soundEngine.unlock();
    const next = !audioMuted;
    setAudioMuted(next);
    soundEngine.setMuted(next);
  };

  return (
    <div
      onClick={() => soundEngine.unlock()}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#020304] text-[#f1f5f9] transition-opacity duration-700 select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D Mechanical Mask Reveal */}
      <div className="absolute inset-0">
        {webglSupported ? (
          <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 4.9], fov: 38 }}>
            <InitializerStage progress={progress} />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center bg-radial from-[#0a2e1d]/30 to-[#020304]">
            <div className="h-56 w-56 rounded-full border border-[#18ff82]/40 animate-spin" />
          </div>
        )}
      </div>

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

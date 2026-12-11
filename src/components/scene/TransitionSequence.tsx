import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DoomCharacter3D } from '@/components/three/DoomCharacter3D';
import { createPortalShaderMaterial } from '@/components/three/shaders';
import { useIncursionStore } from '@/store/useIncursionStore';
import { soundEngine } from '@/audio/SoundEngine';

function Transition3DStage({ progress }: { progress: number }) {
  const portalMat = useMemo(() => createPortalShaderMaterial('#18ff82', '#b89b5e'), []);
  const shardRefs = useRef<THREE.Mesh[]>([]);

  const shards = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        x: ((i % 7) - 3) * 0.75,
        y: (Math.floor(i / 7) - 1.5) * 0.72,
        z: 2.2,
        rx: (Math.random() - 0.5) * 3,
        ry: (Math.random() - 0.5) * 3,
        vx: (Math.random() - 0.5) * 4.2,
        vy: (Math.random() - 0.5) * 3.2,
        vz: 1.8 + Math.random() * 2.8,
      })),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    portalMat.uniforms.uTime.value = t;
    portalMat.uniforms.uIntensity.value = THREE.MathUtils.smoothstep(progress, 0.35, 0.75) * 1.6;

    // 10-step camera progression: push in -> orbit -> fly through portal
    let camX = 0;
    let camY = 1.4;
    let camZ = 6.2;

    if (progress < 0.35) {
      // Steps 1-3: Push in toward Doom
      const k = progress / 0.35;
      camZ = THREE.MathUtils.lerp(6.4, 3.8, k);
      camY = THREE.MathUtils.lerp(1.4, 1.6, k);
    } else if (progress < 0.68) {
      // Steps 4-5: Orbit around Doom armor revealing portal behind
      const k = (progress - 0.35) / 0.33;
      const angle = k * Math.PI * 0.85;
      camX = Math.sin(angle) * 3.8;
      camZ = Math.cos(angle) * 3.8;
      camY = 1.55;
    } else {
      // Steps 6-8: Fracture & fly straight through the dimensional portal
      const k = (progress - 0.68) / 0.32;
      const eased = k * k * (3 - 2 * k);
      camX = THREE.MathUtils.lerp(Math.sin(Math.PI * 0.85) * 3.8, 0, eased);
      camZ = THREE.MathUtils.lerp(Math.cos(Math.PI * 0.85) * 3.8, -5.8, eased);
      camY = THREE.MathUtils.lerp(1.55, 1.3, eased);
    }

    state.camera.position.set(camX, camY, camZ);
    state.camera.lookAt(0, 1.25, progress > 0.68 ? -8 : -0.6);

    // Animate fractured shards exploding outward
    const fracture = Math.max(0, (progress - 0.52) / 0.48);
    shardRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const s = shards[idx];
      mesh.position.set(
        s.x + s.vx * fracture * 2.2,
        s.y + s.vy * fracture * 2.2 + 1.1,
        s.z + s.vz * fracture * 2.4
      );
      mesh.rotation.set(s.rx * fracture * 3, s.ry * fracture * 3, fracture * 2);
      const scale = Math.max(0.001, 1 - fracture * 0.85);
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <>
      <color attach="background" args={['#040706']} />
      <fog attach="fog" args={['#040706', 3, 18]} />
      <ambientLight intensity={0.35} color="#0b3b24" />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#e2e8f0" />
      <pointLight position={[0, 1.8, -2.2]} intensity={9} color="#18ff82" />
      <pointLight position={[-3, 2, 2]} intensity={3} color="#b89b5e" />

      <DoomCharacter3D position={[0, 0, 0]} scale={1.15} />

      {/* Dimensional Portal Behind Doctor Doom */}
      <mesh position={[0, 1.35, -2.5]} material={portalMat}>
        <planeGeometry args={[5.8, 5.8]} />
      </mesh>

      {/* Fractured Reality Shards */}
      {shards.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            if (el) shardRefs.current[idx] = el;
          }}
          position={[s.x, s.y + 1.1, s.z]}
        >
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#0b2016"
            emissive="#18ff82"
            emissiveIntensity={0.45}
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      ))}
    </>
  );
}

const STEP_LABELS = [
  'FREEZING TEMPORAL FIELD',
  'LOCKING ON DOOM ARMOR',
  'ORBITING SOVEREIGN SHELL',
  'OPENING EMERALD PORTAL',
  'FRACTURING SIMULATION',
  'BREACHING MAIN MULTIVERSE',
];

export function TransitionSequence() {
  const [progress, setProgress] = useState(0);
  const setPhase = useIncursionStore((s) => s.setPhase);
  const webglSupported = useIncursionStore((s) => s.webglSupported);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const quality = useIncursionStore(s => s.quality);
  const setWebglSupported = useIncursionStore(s => s.setWebglSupported);

  useEffect(() => {
    const duration = reducedMotion ? 350 : 1400;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p >= 1) {
        soundEngine.playMechanicalLatch();
        setPhase('experience');
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, setPhase]);

  const labelIdx = Math.min(
    STEP_LABELS.length - 1,
    Math.floor(progress * STEP_LABELS.length)
  );

  return (
    <div className="fixed inset-0 z-40 bg-[#040706]">
      {webglSupported ? (
        <Canvas dpr={quality === 'high' ? [1,1.4] : [0.8,1]} gl={{antialias:quality==='high',powerPreference:'low-power'}} onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setWebglSupported(false);},{once:true});}} camera={{ position: [0, 1.4, 6.4], fov: 46 }}>
          <Transition3DStage progress={progress} />
        </Canvas>
      ) : (
        <div className="flex h-full items-center justify-center bg-[#050708]">
          <div className="h-44 w-44 rounded-full border-2 border-[#18ff82] animate-ping" />
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-10 z-10 flex flex-col items-center px-6 text-center">
        <div className="font-mono text-[11px] tracking-[0.35em] text-[#18ff82]">
          DIMENSIONAL TRANSIT · {Math.round(progress * 100)}%
        </div>
        <div className="mt-2 font-hud text-sm tracking-[0.26em] text-[#f1f5f9]">
          {STEP_LABELS[labelIdx]}
        </div>
      </div>
    </div>
  );
}

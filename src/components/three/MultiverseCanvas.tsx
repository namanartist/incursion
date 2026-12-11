import {watchContext} from '@/components/three/contextGuard';
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAPTER_METADATA } from '@/data/defaultEventData';
import { DoomCharacter3D } from '@/components/three/DoomCharacter3D';
import {
  createPlanetShaderMaterial,
  createPortalShaderMaterial,
} from '@/components/three/shaders';
import { liveScrollProgressRef, useIncursionStore } from '@/store/useIncursionStore';
import { ThemeMode } from '@/types/hackathon';

function MultiverseWorld({ mouseRef }: { mouseRef: React.MutableRefObject<{ x: number; y: number }> }) {
  const theme = useIncursionStore((s) => s.theme);
  const quality = useIncursionStore((s) => s.quality);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);

  const smoothProgress = useRef(0);
  const lookTarget = useRef(new THREE.Vector3(0, 1.35, 0));
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const planet1Ref = useRef<THREE.Mesh>(null);
  const planet2Ref = useRef<THREE.Mesh>(null);
  const debrisGroupRef = useRef<THREE.Group>(null);
  const strangeRingsRef = useRef<THREE.Group>(null);
  const starkCoreRef = useRef<THREE.Group>(null);
  const wandaHexRef = useRef<THREE.Group>(null);
  const thorBridgeRef = useRef<THREE.Group>(null);
  const lightningRef = useRef<THREE.PointLight>(null);
  const lightningMeshRef = useRef<THREE.Mesh>(null);
  const heroRaysRef = useRef<THREE.Group>(null);

  const cameraCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-2.3, 1.55, 8.6), // Home: Frames Lord Vaelen cleanly on right (~68%)
      new THREE.Vector3(-0.8, 1.85, 5.2), // Home scroll: Push in & orbit toward Sovereign Citadel
      new THREE.Vector3(0.0, 1.5, 1.2), // Breach into portal
      ...CHAPTER_METADATA.slice(1).map((c) => new THREE.Vector3(...c.cameraPosition)),
    ];
    return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
  }, []);

  const targetCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-1.35, 1.32, 0),
      new THREE.Vector3(-0.4, 1.35, -2.5),
      new THREE.Vector3(0, 1.35, -5.5),
      ...CHAPTER_METADATA.slice(1).map((c) => new THREE.Vector3(...c.cameraTarget)),
    ];
    return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
  }, []);

  const portalMatDoom = useMemo(
    () => createPortalShaderMaterial('#18ff82', '#b89b5e'),
    []
  );
  const portalMatStrange = useMemo(
    () => createPortalShaderMaterial('#ff8c24', '#9d4edd'),
    []
  );
  const portalMatFinale = useMemo(
    () => createPortalShaderMaterial('#f59e0b', '#2563eb'),
    []
  );

  const planet1Mat = useMemo(
    () => createPlanetShaderMaterial('#1b242c', '#18ff82', '#10b965'),
    []
  );
  const planet2Mat = useMemo(
    () => createPlanetShaderMaterial('#291c14', '#b89b5e', '#f59e0b'),
    []
  );

  const particleCount = quality === 'high' ? 850 : quality === 'low' ? 100 : 260;

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 42;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24 + 2;
      positions[i * 3 + 2] = 16 - Math.random() * 212;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  const debrisItems = useMemo(
    () =>
      Array.from({ length: quality === 'high' ? 30 : 14 }, (_, i) => ({
        pos: [
          (Math.sin(i * 7.3) * 0.5) * 20,
          (Math.cos(i * 4.1) * 0.5) * 9 + 1.5,
          6 - (i / 36) * 190,
        ] as [number, number, number],
        scale: 0.25 + (i % 5) * 0.14,
        speed: 0.25 + (i % 4) * 0.12,
      })),
    [quality]
  );

  const lokiSplines = useMemo(() => {
    return [-3.5, -1.6, 0, 1.6, 3.5].map((offset, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(offset * 0.4, -0.5, -45),
        new THREE.Vector3(offset * 1.1, 1.2 + (idx % 2) * 0.9, -50),
        new THREE.Vector3(offset * 1.6, 0.4 + idx * 0.35, -55),
        new THREE.Vector3(offset * 2.1, 2.2 - idx * 0.2, -61),
      ]);
      return new THREE.TubeGeometry(curve, 36, 0.055, 8, false);
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const lerpSpeed = reducedMotion ? 0.25 : Math.min(1, delta * 5.2);
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      liveScrollProgressRef.current,
      lerpSpeed
    );

    const p = Math.max(0, Math.min(1, smoothProgress.current));

    // Scroll-controlled camera path + idle hero breathe + mouse parallax
    const camPos = cameraCurve.getPointAt(p);
    const tgtPos = targetCurve.getPointAt(p);

    const idleBreath = p < 0.06 && !reducedMotion ? Math.sin(t * 0.45) * 0.35 : 0;
    const mx = reducedMotion ? 0 : mouseRef.current.x * 0.65;
    const my = reducedMotion ? 0 : mouseRef.current.y * 0.38;

    state.camera.position.set(camPos.x + mx, camPos.y + my, camPos.z - idleBreath);
    lookTarget.current.lerp(tgtPos, 0.12);
    state.camera.lookAt(lookTarget.current);

    // Determine active chapter accent colors based on theme
    // Note: first 3 spline control points belong to Home (0..0.14), remaining 10 map across chapters 1..10
    const normalizedChap =
      p <= 0.14 ? 0 : 1 + ((p - 0.14) / 0.86) * (CHAPTER_METADATA.length - 2);
    const chapterFloat = Math.max(0, Math.min(CHAPTER_METADATA.length - 1, normalizedChap));
    const idxA = Math.floor(chapterFloat);
    const idxB = Math.min(CHAPTER_METADATA.length - 1, idxA + 1);
    const blend = chapterFloat - idxA;

    const getAccent = (mode: ThemeMode, idx: number) =>
      mode === 'doomsday'
        ? CHAPTER_METADATA[idx].doomsdayAccent
        : CHAPTER_METADATA[idx].multiverseAccent;

    const getSecondary = (mode: ThemeMode, idx: number) =>
      CHAPTER_METADATA[idx].multiverseSecondary;

    const cA = new THREE.Color(getAccent(theme, idxA));
    const cB = new THREE.Color(getAccent(theme, idxB));
    const activePrimary = cA.lerp(cB, blend);

    const sA = new THREE.Color(getSecondary(theme, idxA));
    const sB = new THREE.Color(getSecondary(theme, idxB));
    const activeSecondary = sA.lerp(sB, blend);

    if (keyLightRef.current) {
      keyLightRef.current.color.copy(activePrimary);
      keyLightRef.current.position.set(camPos.x + 3, camPos.y + 3, camPos.z - 5);
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.copy(activeSecondary);
      rimLightRef.current.position.set(camPos.x - 4, camPos.y + 2, camPos.z - 8);
    }
    if (fogRef.current) {
      const baseFog = theme === 'doomsday' ? new THREE.Color('#050907') : new THREE.Color('#070710');
      fogRef.current.color.lerpColors(baseFog, activePrimary.clone().multiplyScalar(0.14), 0.45);
    }

    // Update shaders
    portalMatDoom.uniforms.uTime.value = t;
    portalMatStrange.uniforms.uTime.value = t * 1.15;
    portalMatStrange.uniforms.uPrimary.value.copy(
      new THREE.Color(getAccent(theme,1))
    );
    portalMatFinale.uniforms.uTime.value = t * 1.3;
    portalMatFinale.uniforms.uPrimary.value.copy(
      new THREE.Color(getAccent(theme,10))
    );

    planet1Mat.uniforms.uTime.value = t;
    planet2Mat.uniforms.uTime.value = t;
    planet1Mat.uniforms.uFissure.value.copy(activePrimary);

    // Colliding planets slowly converge as user scrolls through the site
    if (planet1Ref.current && planet2Ref.current) {
      planet1Ref.current.rotation.y = t * 0.04;
      planet2Ref.current.rotation.y = -t * 0.05;
      planet1Ref.current.position.x = -11.5 + p * 3.8;
      planet2Ref.current.position.x = 12.5 - p * 4.2;
    }

    if (debrisGroupRef.current && !reducedMotion) {
      debrisGroupRef.current.children.forEach((child, idx) => {
        const spd = debrisItems[idx]?.speed || 0.3;
        child.rotation.x = t * spd;
        child.rotation.y = t * spd * 0.8;
      });
    }

    if (strangeRingsRef.current && !reducedMotion) {
      strangeRingsRef.current.children.forEach((child, idx) => {
        child.rotation.z = t * (idx % 2 === 0 ? 0.45 : -0.55);
      });
    }

    if (starkCoreRef.current && !reducedMotion) {
      starkCoreRef.current.rotation.y = t * 0.55;
      starkCoreRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;
    }

    if (wandaHexRef.current && !reducedMotion) {
      wandaHexRef.current.rotation.z = -t * 0.32;
    }

    if (thorBridgeRef.current && !reducedMotion) {
      thorBridgeRef.current.rotation.z = Math.sin(t * 0.4) * 0.06;
    }

    // Atmospheric lightning flicker near colliding planets in Hero zone
    if (lightningRef.current && lightningMeshRef.current && !reducedMotion) {
      const pulse = Math.sin(t * 17.0) * Math.sin(t * 3.7);
      const flash = pulse > 0.82 ? (pulse - 0.82) * 55 : 0;
      lightningRef.current.intensity = flash;
      lightningMeshRef.current.visible = flash > 1.5;
    }

    if (heroRaysRef.current && !reducedMotion) {
      heroRaysRef.current.rotation.z = t * 0.08;
    }
  });

  const accentColor=theme==='doomsday'?CHAPTER_METADATA[10].doomsdayAccent:CHAPTER_METADATA[10].multiverseAccent;

  return (
    <>
      <color attach="background" args={['#040607']} />
      <fog ref={fogRef} attach="fog" args={['#050907', 8, 52]} />

      <ambientLight ref={ambientRef} intensity={0.42} color="#1a2c24" />
      <directionalLight position={[8, 12, 10]} intensity={1.8} color="#e2e8f0" />
      <pointLight ref={keyLightRef} position={[3, 4, 4]} intensity={14} distance={36} color="#18ff82" />
      <pointLight ref={rimLightRef} position={[-4, 3, -4]} intensity={10} distance={34} color="#b89b5e" />

      {/* Distant Starfield / Dimensional Dust */}
      <points geometry={particleGeo}>
        <pointsMaterial
          size={0.09}
          color="#e2e8f0"
          transparent
          opacity={0.72}
          sizeAttenuation
        />
      </points>

      {/* === CHAPTER 1: HOME — LORD VAELEN & SOVEREIGN CITADEL EPICENTER (z = 0) === */}
      <group position={[0, 0, 0]}>
        <DoomCharacter3D position={[0, -0.3, 0]} scale={1.25} mouseParallax={mouseRef.current} />
        <mesh position={[0, 1.4, -3.2]} material={portalMatDoom}>
          <planeGeometry args={[8.2, 8.2]} />
        </mesh>

        {/* Volumetric Emerald Light Beams */}
        <group ref={heroRaysRef} position={[0, 1.4, -3.4]}>
          {[0, 1, 2, 3].map((idx) => (
            <mesh key={idx} rotation={[0, 0, (idx * Math.PI) / 4]}>
              <coneGeometry args={[2.2, 11, 4, 1, true]} />
              <meshBasicMaterial
                color={theme === 'doomsday' ? '#18ff82' : '#b89b5e'}
                transparent
                opacity={0.045}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>

        {/* Atmospheric Lightning Flash */}
        <pointLight ref={lightningRef} position={[0, 6.5, -18]} intensity={0} distance={48} color="#9efcd0" />
        <mesh ref={lightningMeshRef} position={[0.4, 5.2, -21]} rotation={[0, 0, 0.28]} visible={false}>
          <cylinderGeometry args={[0.04, 0.12, 11, 5]} />
          <meshBasicMaterial color="#d1fae5" transparent opacity={0.85} />
        </mesh>

        {/* Sovereign Citadel Monoliths & Arches */}
        {[-4.6, -2.7, 2.7, 4.6].map((x, i) => (
          <group key={x} position={[x, 0.8 + (i % 2) * 1.1, -4.5 - Math.abs(x) * 0.7]}>
            <mesh>
              <boxGeometry args={[0.9, 6.8 + (i % 2) * 2.5, 0.9]} />
              <meshStandardMaterial color="#0b1210" metalness={0.84} roughness={0.32} />
            </mesh>
            <mesh position={[0, 1.2, 0.46]}>
              <boxGeometry args={[0.08, 3.6, 0.04]} />
              <meshStandardMaterial
                color="#18ff82"
                emissive="#18ff82"
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}

        {/* Fractured Basalt Throne Platform */}
        <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.4, 7.5, 6]} />
          <meshStandardMaterial
            color="#09100e"
            metalness={0.78}
            roughness={0.42}
            emissive="#18ff82"
            emissiveIntensity={0.08}
          />
        </mesh>

        {/* Colliding Planets on Horizon */}
        <mesh ref={planet1Ref} position={[-11.5, 5.2, -26]} material={planet1Mat}>
          <sphereGeometry args={[6.4, 40, 40]} />
        </mesh>
        <mesh ref={planet2Ref} position={[12.5, 4.4, -29]} material={planet2Mat}>
          <sphereGeometry args={[5.6, 40, 40]} />
        </mesh>
      </group>

      {/* === CHAPTER 2: ABOUT — ARCHON THALOR ASTRAL SANCTUM (z = -18) === */}
      <group ref={strangeRingsRef} position={[0, 1.2, -18]}>
        <mesh material={portalMatStrange}>
          <planeGeometry args={[6.2, 6.2]} />
        </mesh>
        {[2.4, 3.3, 4.2].map((r, idx) => (
          <mesh key={r} rotation={[idx * 0.35, idx * 0.25, 0]}>
            <torusGeometry args={[r, 0.045, 12, 72]} />
            <meshStandardMaterial
              color={theme === 'doomsday' ? CHAPTER_METADATA[1].doomsdayAccent : '#ff8c24'}
              emissive={theme === 'doomsday' ? CHAPTER_METADATA[1].doomsdayAccent : '#ff8c24'}
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}
        {/* Bending Mirror Architecture Cubes */}
        {[-3.8, 3.8].map((x) => (
          <mesh key={x} position={[x, 0.6, -1.2]} rotation={[0.5, 0.7, 0.3]}>
            <boxGeometry args={[1.4, 3.2, 1.4]} />
            <meshStandardMaterial color="#181226" metalness={0.9} roughness={0.2} wireframe />
          </mesh>
        ))}
      </group>

      {/* === CHAPTER 3: TRACKS — VALKOR PRIME ORBITAL FOUNDRY (z = -36) === */}
      <group ref={starkCoreRef} position={[0, 1.2, -36]}>
        <mesh>
          <icosahedronGeometry args={[1.35, 1]} />
          <meshStandardMaterial
            color={theme === 'doomsday' ? CHAPTER_METADATA[2].doomsdayAccent : '#ef4444'}
            emissive={theme === 'doomsday' ? CHAPTER_METADATA[2].multiverseSecondary : '#eab308'}
            emissiveIntensity={1.4}
            wireframe
          />
        </mesh>
        <mesh>
          <torusGeometry args={[2.3, 0.08, 16, 64]} />
          <meshStandardMaterial
            color="#eab308"
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.4, 0]}>
          <torusGeometry args={[3.1, 0.05, 16, 64]} />
          <meshStandardMaterial
            color={'#38bdf8'}
            emissive={'#38bdf8'}
            emissiveIntensity={1.5}
          />
        </mesh>
      </group>

      {/* === CHAPTER 4: TIMELINE — CHRONIS VEX SACRED LOOM SPLINES (z = -54) === */}
      <group>
        {lokiSplines.map((geo, idx) => (
          <mesh key={idx} geometry={geo}>
            <meshStandardMaterial
              color={idx === 2 ? '#d4af37' : '#10b981'}
              emissive={idx === 2 ? '#d4af37' : '#10b981'}
              emissiveIntensity={1.4}
            />
          </mesh>
        ))}
      </group>

      {/* === CHAPTER 5: TEAMS — SPECTRA-7 TACTICAL NEXUS (z = -72) === */}
      <group position={[0, 1.1, -72]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[3.2, 3.2, 0.15, 6, 1, true]} />
          <meshStandardMaterial
            color={theme === 'doomsday' ? CHAPTER_METADATA[4].doomsdayAccent : '#dc2626'}
            emissive={theme === 'doomsday' ? CHAPTER_METADATA[4].doomsdayAccent : '#dc2626'}
            emissiveIntensity={1.2}
            wireframe
          />
        </mesh>
      </group>

      {/* === CHAPTER 6: RULES — SENTINEL VALOR AEGIS BASTION (z = -90) === */}
      <group position={[0, 1.1, -90]}>
        {[1.1, 1.85, 2.6].map((r, i) => (
          <mesh key={r}>
            <torusGeometry args={[r, 0.09, 16, 64]} />
            <meshStandardMaterial
              color={
                theme === 'doomsday'
                  ? i % 2 === 0
                    ? '#c7d0d9'
                    : '#18ff82'
                  : i === 1
                  ? '#e2e8f0'
                  : i === 0
                  ? '#3b82f6'
                  : '#e11d48'
              }
              metalness={0.92}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* === CHAPTER 7: MENTORS — NYXARA CHAOS NEXUS (z = -108) === */}
      <group ref={wandaHexRef} position={[0, 1.2, -108]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(ang) * 2.8, Math.sin(ang) * 2.1, 0]}>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color={theme === 'doomsday' ? CHAPTER_METADATA[6].doomsdayAccent : '#f43f5e'}
                emissive={theme === 'doomsday' ? CHAPTER_METADATA[6].multiverseSecondary : '#be123c'}
                emissiveIntensity={1.8}
              />
            </mesh>
          );
        })}
      </group>

      {/* === CHAPTER 8: PRIZES — KAELEN-Z KINETIC VAULT (z = -126) === */}
      <group position={[0, 1.2, -126]}>
        <mesh>
          <octahedronGeometry args={[1.4, 0]} />
          <meshPhysicalMaterial
            color="#111827"
            metalness={0.95}
            roughness={0.14}
            emissive={theme === 'doomsday' ? CHAPTER_METADATA[7].doomsdayAccent : '#a855f7'}
            emissiveIntensity={0.95}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
          <ringGeometry args={[2.2, 3.6, 8]} />
          <meshStandardMaterial
            color={theme === 'doomsday' ? CHAPTER_METADATA[7].doomsdayAccent : '#a855f7'}
            emissive={theme === 'doomsday' ? CHAPTER_METADATA[7].doomsdayAccent : '#a855f7'}
            emissiveIntensity={1.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* === CHAPTER 9: SPONSORS — AETHERON CELESTIAL BRIDGE (z = -144) === */}
      <group ref={thorBridgeRef} position={[0, 0.5, -144]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
          <planeGeometry args={[4.4, 14, 8, 24]} />
          <meshStandardMaterial
            color="#1d4ed8"
            emissive={'#38bdf8'}
            emissiveIntensity={0.8}
            wireframe
          />
        </mesh>
        {[-3.2, 3.2].map((x) => (
          <mesh key={x} position={[x, 1.5, 0]}>
            <cylinderGeometry args={[0.32, 0.45, 6.2, 8]} />
            <meshStandardMaterial color="#b89b5e" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* === CHAPTER 10: FAQ — SYNTHEOS MIND LATTICE (z = -162) === */}
      <group position={[0, 1.2, -162]}>
        <mesh>
          <dodecahedronGeometry args={[1.8, 1]} />
          <meshStandardMaterial
            color={theme === 'doomsday' ? CHAPTER_METADATA[9].doomsdayAccent : '#c084fc'}
            emissive={theme === 'doomsday' ? CHAPTER_METADATA[9].multiverseSecondary : '#fbbf24'}
            emissiveIntensity={1.1}
            wireframe
          />
        </mesh>
      </group>

      {/* === CHAPTER 11: REGISTER — NOVA ASTRA BINARY HORIZON (z = -182) === */}
      <group position={[0, 1.4, -182]}>
        <mesh material={portalMatFinale}>
          <planeGeometry args={[9.5, 9.5]} />
        </mesh>
        <mesh>
          <torusGeometry args={[3.6, 0.1, 16, 96]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* Floating Multiverse Debris */}
      <group ref={debrisGroupRef}>
        {debrisItems.map((d, i) => (
          <mesh key={i} position={d.pos} scale={d.scale}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.38} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function MultiverseCanvas() {
  const webglSupported = useIncursionStore((s) => s.webglSupported);
  const quality = useIncursionStore((s) => s.quality);
  const theme = useIncursionStore((s) => s.theme);
  const setWebglSupported = useIncursionStore((s) => s.setWebglSupported);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => { if(e.pointerType === 'mouse') { mouseRef.current.x = e.clientX / window.innerWidth * 2 - 1; mouseRef.current.y = 1 - e.clientY / window.innerHeight * 2; } };
    window.addEventListener('pointermove', move, {passive:true});
    return () => window.removeEventListener('pointermove', move);
  }, []);
  const dpr: [number, number] =
    quality === 'high' ? [1, 1.4] : [0.7, 1];

  if (!webglSupported) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-colors duration-700"
        style={{
          background:
            theme === 'doomsday'
              ? 'radial-gradient(circle at 50% 28%, rgba(24,255,130,0.18), #050708 72%)'
              : 'radial-gradient(circle at 50% 28%, rgba(245,158,11,0.22), #070712 72%)',
        }}
      />
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0"
    >
      <Canvas
        dpr={dpr}
        gl={{ antialias: quality === 'high', powerPreference: 'low-power' }}
        camera={{ position: [0, 1.8, 9.2], fov: 46, near: 0.1, far: 240 }}
        onCreated={({ gl }) => {
          if (!gl.getContext()) setWebglSupported(false);
          watchContext(gl.domElement, 'experience');
        }}
      >
        <MultiverseWorld mouseRef={mouseRef} />
      </Canvas>
      <div className="pointer-events-none fixed inset-0 cinematic-vignette" />
    </div>
  );
}

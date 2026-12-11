import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DoomMask3DProps {
  revealProgress?: number;
  mouseParallax?: { x: number; y: number };
}

export function DoomMask3D({
  revealProgress = 1,
  mouseParallax = { x: 0, y: 0 },
}: DoomMask3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightEyeRef = useRef<THREE.MeshStandardMaterial>(null);

  const chromeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#b9c4ce'),
        metalness: 0.94,
        roughness: 0.18,
        clearcoat: 0.65,
        clearcoatRoughness: 0.15,
        reflectivity: 1.0,
      }),
    []
  );

  const darkSteelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#46505a'),
        metalness: 0.88,
        roughness: 0.32,
      }),
    []
  );

  const hoodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#09291a'),
        metalness: 0.15,
        roughness: 0.85,
        side: THREE.DoubleSide,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const targetRotY = mouseParallax.x * 0.25 + Math.sin(t * 0.55) * 0.08;
      const targetRotX = mouseParallax.y * 0.14 + Math.cos(t * 0.4) * 0.04;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.06
      );
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.04;
    }

    const eyeIntensity =
      revealProgress > 0.35
        ? 2.2 + Math.sin(t * 4.0) * 0.35 * Math.min(1, (revealProgress - 0.35) * 2)
        : 0.05;
    if (leftEyeRef.current) leftEyeRef.current.emissiveIntensity = eyeIntensity;
    if (rightEyeRef.current) rightEyeRef.current.emissiveIntensity = eyeIntensity;
  });

  return (
    <group ref={groupRef}>
      {/* Sculpted Emerald Cowl / Hood */}
      <mesh position={[0, 0.1, -0.14]} material={hoodMat} castShadow>
        <sphereGeometry args={[0.92, 48, 36, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
      </mesh>
      <mesh position={[0, -0.45, -0.22]} rotation={[0.12, 0, 0]} material={hoodMat}>
        <cylinderGeometry args={[0.85, 1.08, 0.85, 36, 1, true, Math.PI * 0.2, Math.PI * 1.6]} />
      </mesh>

      {/* Cranium & Faceplate Core */}
      <mesh position={[0, 0.06, 0.08]} scale={[0.76, 1.0, 0.72]} material={chromeMat} castShadow>
        <sphereGeometry args={[0.74, 48, 48]} />
      </mesh>

      {/* Heavy Brow Ridge */}
      <mesh position={[0, 0.24, 0.52]} rotation={[0.2, 0, 0]} material={chromeMat}>
        <boxGeometry args={[0.88, 0.14, 0.26]} />
      </mesh>
      <mesh position={[-0.22, 0.22, 0.59]} rotation={[0.12, 0.15, -0.16]} material={darkSteelMat}>
        <boxGeometry args={[0.38, 0.08, 0.12]} />
      </mesh>
      <mesh position={[0.22, 0.22, 0.59]} rotation={[0.12, -0.15, 0.16]} material={darkSteelMat}>
        <boxGeometry args={[0.38, 0.08, 0.12]} />
      </mesh>

      {/* Cheekbone Armor Plates */}
      <mesh position={[-0.36, -0.05, 0.44]} rotation={[0, -0.42, 0.1]} material={chromeMat}>
        <boxGeometry args={[0.28, 0.34, 0.32]} />
      </mesh>
      <mesh position={[0.36, -0.05, 0.44]} rotation={[0, 0.42, -0.1]} material={chromeMat}>
        <boxGeometry args={[0.28, 0.34, 0.32]} />
      </mesh>

      {/* Nose Bridge */}
      <mesh position={[0, 0.04, 0.62]} rotation={[-0.18, 0, 0]} material={chromeMat}>
        <boxGeometry args={[0.14, 0.32, 0.18]} />
      </mesh>

      {/* Mechanical Respirator Jaw & Grille */}
      <mesh position={[0, -0.34, 0.48]} material={darkSteelMat}>
        <boxGeometry args={[0.58, 0.34, 0.36]} />
      </mesh>
      <mesh position={[0, -0.52, 0.46]} material={chromeMat}>
        <boxGeometry args={[0.48, 0.14, 0.34]} />
      </mesh>

      {/* Vertical Ventilator Slits */}
      {[-0.18, -0.09, 0, 0.09, 0.18].map((x) => (
        <mesh key={x} position={[x, -0.33, 0.665]} material={chromeMat}>
          <boxGeometry args={[0.035, 0.22, 0.025]} />
        </mesh>
      ))}

      {/* Rivets along Jaw & Temple */}
      {[-0.42, 0.42].map((x) =>
        [-0.22, 0.16].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0.54]} material={darkSteelMat}>
            <sphereGeometry args={[0.035, 12, 12]} />
          </mesh>
        ))
      )}

      {/* Glowing Emerald Ocular Slits */}
      <mesh position={[-0.2, 0.12, 0.59]} rotation={[0, 0.12, -0.08]}>
        <boxGeometry args={[0.2, 0.048, 0.06]} />
        <meshStandardMaterial
          ref={leftEyeRef}
          color="#18ff82"
          emissive="#18ff82"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.2, 0.12, 0.59]} rotation={[0, -0.12, 0.08]}>
        <boxGeometry args={[0.2, 0.048, 0.06]} />
        <meshStandardMaterial
          ref={rightEyeRef}
          color="#18ff82"
          emissive="#18ff82"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

interface DoomCharacter3DProps {
  position?: [number, number, number];
  scale?: number;
  mouseParallax?: { x: number; y: number };
}

export function DoomCharacter3D({
  position = [0, 0, 0],
  scale = 1,
  mouseParallax = { x: 0, y: 0 },
}: DoomCharacter3DProps) {
  const rootRef = useRef<THREE.Group>(null);

  const armorMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#aeb9c4'),
        metalness: 0.92,
        roughness: 0.22,
        clearcoat: 0.5,
        clearcoatRoughness: 0.18,
      }),
    []
  );

  const gunmetalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#272f36'),
        metalness: 0.85,
        roughness: 0.38,
      }),
    []
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#b89b5e'),
        metalness: 0.9,
        roughness: 0.24,
      }),
    []
  );

  const tunicMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0a2e1d'),
        metalness: 0.12,
        roughness: 0.88,
      }),
    []
  );

  const capeShaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBaseColor: { value: new THREE.Color('#072e1c') },
          uEdgeColor: { value: new THREE.Color('#18ff82') },
        },
        side: THREE.DoubleSide,
        vertexShader: `
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 pos = position;
            float factor = pow(1.0 - uv.y, 1.35);
            float wave = sin(pos.x * 2.8 + uTime * 2.1) * 0.18 * factor
                       + cos(pos.y * 2.2 - uTime * 2.7) * 0.12 * factor;
            pos.z += wave - factor * 0.35;
            pos.x += sin(uTime * 1.4 + pos.y * 1.5) * 0.08 * factor;
            vWave = wave;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uBaseColor;
          uniform vec3 uEdgeColor;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            float fold = smoothstep(-0.18, 0.22, vWave);
            vec3 col = mix(uBaseColor * 0.55, uBaseColor * 1.45, fold);
            float rim = smoothstep(0.82, 1.0, abs(vUv.x - 0.5) * 2.0);
            col += uEdgeColor * rim * 0.16;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    capeShaderMaterial.uniforms.uTime.value = t;
    if (rootRef.current) {
      rootRef.current.position.y = position[1] + Math.sin(t * 1.1) * 0.06;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        mouseParallax.x * 0.18,
        0.04
      );
    }
  });

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {/* Head / Mask */}
      <group position={[0, 1.72, 0.04]} scale={0.34}>
        <DoomMask3D mouseParallax={mouseParallax} revealProgress={1} />
      </group>

      {/* Armored Torso & Breastplate */}
      <mesh position={[0, 1.05, 0]} material={armorMat} castShadow>
        <cylinderGeometry args={[0.42, 0.34, 0.84, 16]} />
      </mesh>
      <mesh position={[0, 1.12, 0.24]} material={armorMat} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.24]} />
      </mesh>

      {/* Sovereign Emerald Chest Core */}
      <mesh position={[0, 1.18, 0.37]}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color="#18ff82"
          emissive="#18ff82"
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Twin Gold Cape Clasps */}
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 1.36, 0.27]} material={goldMat}>
          <cylinderGeometry args={[0.075, 0.075, 0.04, 20]} />
        </mesh>
      ))}

      {/* Pauldrons */}
      {[-0.52, 0.52].map((x, idx) => (
        <mesh
          key={x}
          position={[x, 1.34, 0]}
          rotation={[0, 0, idx === 0 ? 0.25 : -0.25]}
          material={armorMat}
          castShadow
        >
          <sphereGeometry args={[0.24, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
        </mesh>
      ))}

      {/* Belt & Emerald Tunic */}
      <mesh position={[0, 0.6, 0]} material={gunmetalMat}>
        <cylinderGeometry args={[0.37, 0.39, 0.14, 16]} />
      </mesh>
      <mesh position={[0, 0.6, 0.35]} material={goldMat}>
        <boxGeometry args={[0.16, 0.12, 0.08]} />
      </mesh>
      <mesh position={[0, 0.25, 0]} material={tunicMat} castShadow>
        <cylinderGeometry args={[0.34, 0.52, 0.62, 16]} />
      </mesh>

      {/* Arms & Gauntlets */}
      {[-0.56, 0.56].map((x, idx) => (
        <group key={x} position={[x, 0.96, 0.05]} rotation={[0.18, 0, idx === 0 ? 0.14 : -0.14]}>
          <mesh position={[0, 0, 0]} material={gunmetalMat}>
            <cylinderGeometry args={[0.11, 0.1, 0.44, 12]} />
          </mesh>
          <mesh position={[0, -0.34, 0.06]} rotation={[0.25, 0, 0]} material={armorMat}>
            <cylinderGeometry args={[0.12, 0.095, 0.38, 12]} />
          </mesh>
          {/* Gauntlet emerald energy emitter */}
          <mesh position={[0, -0.54, 0.12]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial
              color="#18ff82"
              emissive="#18ff82"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Armored Legs */}
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, -0.22, 0]}>
          <mesh position={[0, 0.15, 0]} material={gunmetalMat}>
            <cylinderGeometry args={[0.14, 0.12, 0.54, 12]} />
          </mesh>
          <mesh position={[0, -0.28, 0.02]} material={armorMat}>
            <cylinderGeometry args={[0.13, 0.1, 0.48, 12]} />
          </mesh>
          <mesh position={[0, -0.54, 0.08]} material={armorMat}>
            <boxGeometry args={[0.19, 0.14, 0.34]} />
          </mesh>
        </group>
      ))}

      {/* Flowing GLSL Shader Emerald Cape */}
      <mesh position={[0, 0.38, -0.34]} rotation={[0.12, 0, 0]} material={capeShaderMaterial}>
        <planeGeometry args={[1.65, 2.35, 24, 32]} />
      </mesh>
    </group>
  );
}

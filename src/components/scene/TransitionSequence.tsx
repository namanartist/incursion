import {watchContext} from '@/components/three/contextGuard';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DoomCharacter3D } from '@/components/three/DoomCharacter3D';
import { createPortalShaderMaterial } from '@/components/three/shaders';
import { useIncursionStore } from '@/store/useIncursionStore';

function Transition3DStage({progress,onReady}:{progress:number;onReady:()=>void}) {
 const rendered=useRef(false);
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
    if(!rendered.current){rendered.current=true;onReady();}
    const t=state.clock.elapsedTime;
    portalMat.uniforms.uTime.value = t;
    portalMat.uniforms.uIntensity.value = 0.4+THREE.MathUtils.smoothstep(progress,.15,.65)*1.8;

    const approach=THREE.MathUtils.smoothstep(progress,0,.34);
    const orbit=THREE.MathUtils.smoothstep(progress,.2,.64);
    const dive=THREE.MathUtils.smoothstep(progress,.61,1);
    const camX=Math.sin(orbit*Math.PI*.67)*3.3*(1-dive);
    const camY=1.4+Math.sin(orbit*Math.PI)*.45-dive*.08;
    const camZ=6.4-approach*2.2-orbit*2.5-dive*8.7;
    state.camera.position.set(camX,camY,camZ);
    state.camera.lookAt(0,1.35,THREE.MathUtils.lerp(-.5,-10,THREE.MathUtils.smoothstep(progress,.3,.9)));
    if(state.camera instanceof THREE.PerspectiveCamera){
      state.camera.fov=46+THREE.MathUtils.smoothstep(progress,.65,1)*22;
      state.camera.updateProjectionMatrix();
    }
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

export function TransitionSequence({progress,onReady}:{progress:number;onReady:()=>void}) {
 const quality=useIncursionStore(s=>s.quality);
 return <Canvas dpr={quality==='high'?[1,1.35]:[.75,1]} gl={{antialias:quality==='high',powerPreference:'low-power'}} onCreated={({gl})=>watchContext(gl.domElement,'transition')} camera={{position:[0,1.4,6.4],fov:46,near:.05,far:70}}>
   <Transition3DStage progress={progress} onReady={onReady}/>
 </Canvas>;
}

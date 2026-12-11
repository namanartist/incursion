import {useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {DoomMask3D} from '@/components/three/DoomCharacter3D';
import {useIncursionStore} from '@/store/useIncursionStore';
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
        <torusGeometry args={[1.9, 0.014, 10, 48]} />
        <meshStandardMaterial
          color="#18ff82"
          emissive="#18ff82"
          emissiveIntensity={1.5}
          transparent
          opacity={0.45 + (progress / 100) * 0.4}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0, -1.1]}>
        <torusGeometry args={[2.4, 0.009, 8, 48]} />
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


export function Initializer3D({progress}:{progress:number}) {
 const quality = useIncursionStore(s => s.quality);
 const setWebglSupported = useIncursionStore(s => s.setWebglSupported);
 return <Canvas dpr={quality==='high' ? [1,1.4] : [0.8,1]} gl={{antialias:quality==='high',powerPreference:'low-power'}} camera={{position:[0,0,4.9],fov:38}}
 onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setWebglSupported(false);},{once:true});}}>
 <InitializerStage progress={progress}/>
 </Canvas>;
}

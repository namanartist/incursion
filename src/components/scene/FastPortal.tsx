import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useIncursionStore } from '@/store/useIncursionStore';
import { soundEngine } from '@/audio/SoundEngine';
import { GraphicsBoundary } from '@/components/three/GraphicsBoundary';
const Portal3D=lazy(()=>import('./TransitionSequence').then(m=>({default:m.TransitionSequence})));
const labels=['REALITY FRACTURE','SOVEREIGN ARMOR LOCK','DIMENSIONAL GATE OPENING','CROSSING THE MULTIVERSE','ARRIVAL · EARTH-616'];
export function FastPortal({preloadExperience}:{preloadExperience:()=>Promise<unknown>}) {
 const setPhase=useIncursionStore(s=>s.setPhase);
 const reducedMotion=useIncursionStore(s=>s.reducedMotion);
 const webglSupported=useIncursionStore(s=>s.webglSupported);
 const quality=useIncursionStore(s=>s.quality);
 const can3D=webglSupported && quality!=='low' && !reducedMotion;
 const [progress,setProgress]=useState(0);
 const [ready,setReady]=useState(false);
 const [destinationReady,setDestinationReady]=useState(false);
 const [destinationError,setDestinationError]=useState(false);
 const [allow3D,setAllow3D]=useState(true);
 const readyRef=useRef(false),finished=useRef(false),progressRef=useRef(0);
 const markReady=useCallback(()=>{readyRef.current=true;setReady(true);},[]);
 const complete=useCallback(()=>{
   if(finished.current||useIncursionStore.getState().phase!=='transition')return;
   finished.current=true;
   setPhase('experience');
   try{soundEngine.playMechanicalLatch();}catch{}
 },[setPhase]);
 useEffect(()=>{
   let active=true;
   preloadExperience().then(()=>{if(active)setDestinationReady(true);}).catch(()=>{if(active)setDestinationError(true);});
   return()=>{active=false;};
 },[preloadExperience]);
 useEffect(()=>{
   let frame=0,started=0;
   const boot=performance.now(),duration=reducedMotion?220:2450;
   const tick=(now:number)=>{
     if(useIncursionStore.getState().phase!=='transition')return;
     if(!started){
       if(!can3D||readyRef.current||now-boot>=1050){
         if(can3D&&!readyRef.current)setAllow3D(false);
         started=now-progressRef.current*duration;
       }else{frame=requestAnimationFrame(tick);return;}
     }
     progressRef.current=Math.min(1,(now-started)/duration);
     setProgress(progressRef.current);
     if(now-started<duration)frame=requestAnimationFrame(tick);
   };
   frame=requestAnimationFrame(tick);
   return()=>cancelAnimationFrame(frame);
 },[can3D,reducedMotion]);
 useEffect(()=>{
   if(progress>=1&&destinationReady){const id=window.setTimeout(complete,reducedMotion?0:180);return()=>window.clearTimeout(id);}
 },[progress,destinationReady,reducedMotion,complete]);
 const stage=Math.min(labels.length-1,Math.floor(progress*labels.length));
 const flash=Math.max(0,Math.min(1,(progress-.87)/.13));
 return <div className="inc-portal-stage" aria-label="Entering the multiverse">
   <div className="inc-portal-vortex" aria-hidden="true" style={{transform:`scale(${.75+progress*3.1}) rotate(${progress*85}deg)`}}>
     {Array.from({length:7},(_,i)=><div key={i} className="inc-portal-orbit" style={{inset:`${i*5}%`,animationDirection:i%2?'reverse':'normal',animationDuration:`${2.2+i*.55}s`}}/>)}
     <div className="inc-portal-core"/>
   </div>
   {can3D&&allow3D&&<div className="inc-portal-3d" style={{opacity:ready?1:0}}>
     <GraphicsBoundary fallback={null}><Suspense fallback={null}><Portal3D progress={progress} onReady={markReady}/></Suspense></GraphicsBoundary>
   </div>}
   <div className="inc-portal-flash" style={{opacity:reducedMotion?0:flash*.86}} aria-hidden="true"/>
   <div className="inc-portal-hud" role="status" aria-live="polite">
     <div className="inc-portal-kicker">INCURSION // DIMENSIONAL TRANSIT</div>
     <div className="inc-portal-title">{labels[stage]}</div>
     <div className="inc-portal-meter"><span style={{width:`${Math.round(progress*100)}%`}}/></div>
     <div className="inc-portal-kicker">{destinationError?'CONNECTION INTERRUPTED':progress>=1&&!destinationReady?'ESTABLISHING DESTINATION':Math.round(progress*100)+'% · REALITY SYNCHRONIZATION'}</div>
     {destinationError?<button type="button" onClick={()=>location.reload()}>RELOAD WEBSITE</button>:<button type="button" onClick={complete}>SKIP ANIMATION</button>}
   </div>
 </div>;
}

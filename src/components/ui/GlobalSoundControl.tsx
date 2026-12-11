import {useEffect,useState} from 'react';
import {Volume2,VolumeX} from 'lucide-react';
import {soundEngine} from '@/audio/SoundEngine';
import {useIncursionStore} from '@/store/useIncursionStore';
export function GlobalSoundControl(){
 const phase=useIncursionStore(s=>s.phase);
 const muted=useIncursionStore(s=>s.audioMuted);
 const setMuted=useIncursionStore(s=>s.setAudioMuted);
 const setUnlocked=useIncursionStore(s=>s.setAudioUnlocked);
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
   const sync=()=>{const running=soundEngine.getState().running;setPlaying(running);setUnlocked(running);};
   sync();
   window.addEventListener('incursion-audio-state',sync);
   return ()=>window.removeEventListener('incursion-audio-state',sync);
 },[setUnlocked]);
 const enabled=playing && !muted;
 return <button type="button" data-phase={phase} className="inc-global-audio" aria-label={enabled?'Mute background music':'Enable background music'} onPointerUp={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setMuted(enabled);soundEngine.setMuted(enabled);}}>
 {enabled?<Volume2 size={15}/>:<VolumeX size={15}/>}
 {enabled?'DOOMSDAY SOUND':'ENABLE SOUND'}
 </button>;
}

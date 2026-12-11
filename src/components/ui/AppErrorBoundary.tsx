import {Component,type ReactNode} from 'react';
import {useIncursionStore} from '@/store/useIncursionStore';
export class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){
  if(!this.state.failed)return this.props.children;
  return <div className="inc-fast-loading"><div className="max-w-sm px-6 text-center">
   <p className="mb-4">REALITY SYNC INTERRUPTED</p>
   <button type="button" className="border border-[#18ff82] px-4 py-3" onClick={()=>{const s=useIncursionStore.getState();s.setQuality('low');s.setPhase('experience');this.setState({failed:false});}}>CONTINUE IN SAFE MODE</button>
   <button type="button" className="mt-3 block mx-auto underline" onClick={()=>location.reload()}>RELOAD WEBSITE</button>
  </div></div>;
 }
}

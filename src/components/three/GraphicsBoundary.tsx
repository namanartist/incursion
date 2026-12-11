import { Component, type ReactNode } from 'react';
import { useIncursionStore } from '@/store/useIncursionStore';
export class GraphicsBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){useIncursionStore.getState().setWebglSupported(false);}
 render(){return this.state.failed ? this.props.fallback : this.props.children;}
}

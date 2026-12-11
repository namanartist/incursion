import { useIncursionStore } from '@/store/useIncursionStore';
import type { AppPhase } from '@/types/hackathon';
// R3F intentionally loses WebGL contexts when disposing a scene. An old scene
// must never switch off WebGL for the next scene.
export function watchContext(canvas: HTMLCanvasElement, phase: AppPhase) {
  canvas.addEventListener('webglcontextlost', event => {
    if (!canvas.isConnected || useIncursionStore.getState().phase !== phase) return;
    event.preventDefault();
    useIncursionStore.getState().setWebglSupported(false);
  }, { once: true });
}

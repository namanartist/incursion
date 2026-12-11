import { lazy, Suspense, useRef } from 'react';
import { MultiverseWorldBackground } from './MultiverseWorldBackground';
import { CharacterBackgroundDirector } from './CharacterBackgroundDirector';
import { MultiverseJourney } from './MultiverseJourney';
import { CinematicNav } from '@/components/nav/CinematicNav';
import { useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId } from '@/types/hackathon';
import { GraphicsBoundary } from '@/components/three/GraphicsBoundary';
const World3D = lazy(() => import('@/components/three/MultiverseCanvas').then(m => ({default:m.MultiverseCanvas})));
const Admin = lazy(() => import('@/components/admin/AdminDashboard').then(m => ({default:m.AdminDashboard})));
export function Experience() {
  const adminOpen = useIncursionStore(s => s.adminOpen);
  const webglSupported = useIncursionStore(s => s.webglSupported);
  const quality = useIncursionStore(s => s.quality);
  const reducedMotion = useIncursionStore(s => s.reducedMotion);
  const scrollApiRef = useRef<{ scrollToChapter: (id: ChapterId) => void } | null>(null);
  return <>
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">{webglSupported && quality !== 'low' && !reducedMotion ? <GraphicsBoundary fallback={<MultiverseWorldBackground />}><Suspense fallback={<MultiverseWorldBackground />}><World3D /></Suspense></GraphicsBoundary> : <MultiverseWorldBackground />}</div>
    <CharacterBackgroundDirector />
    <CinematicNav onNavigateChapter={id => scrollApiRef.current?.scrollToChapter(id)} />
    <main className="relative z-[5]"><MultiverseJourney scrollApiRef={scrollApiRef} /></main>
    {adminOpen && <Suspense fallback={<div className="inc-fast-loading">LOADING ADMIN</div>}><Admin /></Suspense>}
  </>;
}

import { lazy, Suspense, useRef } from 'react';
import { MultiverseWorldBackground } from './MultiverseWorldBackground';
import { CharacterBackgroundDirector } from './CharacterBackgroundDirector';
import { MultiverseJourney } from './MultiverseJourney';
import { CinematicNav } from '@/components/nav/CinematicNav';
import { useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId } from '@/types/hackathon';
const Admin = lazy(() => import('@/components/admin/AdminDashboard').then(m => ({default:m.AdminDashboard})));
export function Experience() {
  const adminOpen = useIncursionStore(s => s.adminOpen);
  const scrollApiRef = useRef<{ scrollToChapter: (id: ChapterId) => void } | null>(null);
  return <>
    <MultiverseWorldBackground />
    <CharacterBackgroundDirector />
    <CinematicNav onNavigateChapter={id => scrollApiRef.current?.scrollToChapter(id)} />
    <main className="relative z-[5]"><MultiverseJourney scrollApiRef={scrollApiRef} /></main>
    {adminOpen && <Suspense fallback={<div className="inc-fast-loading">LOADING ADMIN</div>}><Admin /></Suspense>}
  </>;
}

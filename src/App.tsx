import { useEffect, useRef } from 'react';
import { soundEngine } from '@/audio/SoundEngine';
import { AnimatePresence, motion } from 'framer-motion';
import { CinematicInitializer } from '@/components/initializer/CinematicInitializer';
import { DoomRunner } from '@/components/game/DoomRunner';
import { TransitionSequence } from '@/components/scene/TransitionSequence';
import { MultiverseWorldBackground } from '@/components/sections/MultiverseWorldBackground';
import { CharacterBackgroundDirector } from '@/components/sections/CharacterBackgroundDirector';
import { CinematicNav } from '@/components/nav/CinematicNav';
import { MultiverseJourney } from '@/components/sections/MultiverseJourney';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { CustomReticle } from '@/components/ui/CustomReticle';
import { useIncursionStore } from '@/store/useIncursionStore';
import { fetchEventConfig } from '@/services/api';
import { ChapterId } from '@/types/hackathon';

export function App() {
  const phase = useIncursionStore((s) => s.phase);
  const theme = useIncursionStore((s) => s.theme);
  const themeShockwaveActive = useIncursionStore((s) => s.themeShockwaveActive);
  const setWebglSupported = useIncursionStore((s) => s.setWebglSupported);
  const setEventConfig = useIncursionStore((s) => s.setEventConfig);

  const scrollApiRef = useRef<{ scrollToChapter: (id: ChapterId) => void } | null>(null);

  useEffect(() => {
    // Check WebGL capability cleanly once on mount
    try {
      const canvas = document.createElement('canvas');
      const ok = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
      setWebglSupported(ok);
    } catch {
      setWebglSupported(false);
    }

    fetchEventConfig()
      .then((cfg) => setEventConfig(cfg))
      .catch(() => {});
  }, [setEventConfig, setWebglSupported]);

  useEffect(() => {
    soundEngine.setPhase(phase);
  }, [phase]);

  useEffect(() => {
    const activate = () => {
      if (!useIncursionStore.getState().audioMuted) soundEngine.unlock();
    };
    window.addEventListener('pointerdown', activate);
    window.addEventListener('keydown', activate);
    return () => {
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('keydown', activate);
    };
  }, []);

  return (
    <div data-incursion-theme={theme} className="relative isolate min-h-screen bg-[#050708] text-[#f1f5f9]">
      <CustomReticle />

      {/* Dimensional Theme Transition Shockwave */}
      {themeShockwaveActive && (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden">
          <div
            className="theme-shockwave h-64 w-64 rounded-full border-4"
            style={{
              borderColor: theme === 'doomsday' ? '#18ff82' : '#b89b5e',
              boxShadow:
                theme === 'doomsday'
                  ? '0 0 120px #18ff82, inset 0 0 60px #18ff82'
                  : '0 0 120px #b89b5e, inset 0 0 60px #b89b5e',
            }}
          />
        </div>
      )}

      <AnimatePresence mode="sync">
        {/* Phase 1: Full-Screen Cinematic System Initializer (Nav Hidden) */}
        {phase === 'initializing' && (
          <motion.div
            key="phase-init"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <CinematicInitializer />
          </motion.div>
        )}

        {/* Phase 2: Mandatory Game-First Entry Experience (Nav Hidden) */}
        {phase === 'game' && (
          <motion.div
            key="phase-game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <DoomRunner />
          </motion.div>
        )}

        {/* Phase 3: 10-Step Seamless Dimensional Portal Transition */}
        {phase === 'transition' && (
          <motion.div
            key="phase-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <TransitionSequence />
          </motion.div>
        )}

        {/* Phase 4: Main Multiverse Experience */}
        {phase === 'experience' && (
          <motion.div
            key="phase-experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <MultiverseWorldBackground />
            <CharacterBackgroundDirector />
            <CinematicNav
              onNavigateChapter={(id) => scrollApiRef.current?.scrollToChapter(id)}
            />
            <main className="relative z-[5]">
              <MultiverseJourney scrollApiRef={scrollApiRef} />
            </main>
            <AdminDashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

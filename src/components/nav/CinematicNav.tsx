import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Volume2,
  VolumeX,
  Sliders,
  Shield,
  Gamepad2,
} from 'lucide-react';
import { CHAPTER_METADATA } from '@/data/defaultEventData';
import { useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId, GraphicsQuality } from '@/types/hackathon';
import { soundEngine } from '@/audio/SoundEngine';

interface CinematicNavProps {
  onNavigateChapter: (id: ChapterId) => void;
}

const FULL_MENU_ITEMS: { id: ChapterId; label: string; character: string }[] = [
  { id: 'home', label: 'Home', character: 'Doctor Doom' },
  { id: 'about', label: 'About', character: 'Doctor Strange' },
  { id: 'tracks', label: 'Tracks', character: 'Iron Man' },
  { id: 'timeline', label: 'Timeline', character: 'Loki' },
  { id: 'teams', label: 'Teams', character: 'Black Widow' },
  { id: 'rules', label: 'Rules', character: 'Captain America' },
  { id: 'mentors', label: 'Mentors', character: 'Scarlet Witch' },
  { id: 'prizes', label: 'Prizes', character: 'Black Panther' },
  { id: 'sponsors', label: 'Sponsors', character: 'Thor' },
  { id: 'faq', label: 'FAQ', character: 'Vision' },
  { id: 'contact', label: 'Contact', character: 'Command Relay' },
  { id: 'register', label: 'Register', character: 'Captain Marvel' },
];

export function CinematicNav({ onNavigateChapter }: CinematicNavProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeChapter = useIncursionStore((s) => s.activeChapter);
  const theme = useIncursionStore((s) => s.theme);
  const menuOpen = useIncursionStore((s) => s.menuOpen);
  const setMenuOpen = useIncursionStore((s) => s.setMenuOpen);
  const setAdminOpen = useIncursionStore((s) => s.setAdminOpen);
  const setPhase = useIncursionStore((s) => s.setPhase);
  const audioMuted = useIncursionStore((s) => s.audioMuted);
  const audioVolume = useIncursionStore((s) => s.audioVolume);
  const setAudioMuted = useIncursionStore((s) => s.setAudioMuted);
  const setAudioVolume = useIncursionStore((s) => s.setAudioVolume);
  const quality = useIncursionStore((s) => s.quality);
  const setQuality = useIncursionStore((s) => s.setQuality);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const setReducedMotion = useIncursionStore((s) => s.setReducedMotion);

  const currentMeta =
    CHAPTER_METADATA.find((c) => c.id === activeChapter) || CHAPTER_METADATA[0];
  const accent =
    theme === 'doomsday' ? currentMeta.doomsdayAccent : currentMeta.multiverseAccent;

  const handleToggleAudio = () => {
    setAudioMuted(soundEngine.toggle());
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-8"
      >
        <nav
          aria-label="Primary Multiverse Navigation"
          className="liquid-glass mx-auto flex max-w-7xl items-center justify-between px-2 py-2.5 sm:px-6"
        >
          {/* Left: Brand & Active Character Realm */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigateChapter('home')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <span
                className="inline-block h-2.5 w-2.5 rotate-45"
                style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
              />
              <span className="font-display text-sm sm:text-base font-bold tracking-[0.26em] text-[#f1f5f9]">
                INCURSION
              </span>
            </button>
            <div className="hidden lg:flex items-center gap-2 border-l border-[#c7d0d9]/15 pl-4 font-mono text-[10px] tracking-[0.22em] text-[#94a3b8]">
              <span style={{ color: accent }}>{currentMeta.character.toUpperCase()}</span>
              <span>//</span>
              <span>{currentMeta.label.toUpperCase()}</span>
            </div>
          </div>

          {/* Center: Key Quick Links (Desktop) */}
          <div className="hidden xl:flex items-center gap-1">
            {(['home', 'about', 'tracks', 'timeline', 'prizes', 'faq'] as ChapterId[]).map(
              (id) => {
                const isActive = activeChapter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      try { soundEngine.playNavTick(); } catch {}
                      onNavigateChapter(id);
                    }}
                    className={`relative px-3 py-1.5 font-hud text-[11px] tracking-[0.2em] uppercase transition-colors ${
                      isActive ? 'text-[#f1f5f9]' : 'text-[#94a3b8] hover:text-[#f1f5f9]'
                    }`}
                  >
                    {id}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-2 bottom-0 h-[2px]"
                        style={{ backgroundColor: accent }}
                      />
                    )}
                  </button>
                );
              }
            )}
          </div>

          {/* Right: Audio, Settings, Menu, Register CTA */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              data-audio-control
              onClick={handleToggleAudio}
              aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-8 w-8 items-center justify-center border border-[#c7d0d9]/20 bg-[#050708]/75 text-[#cbd5e1] hover:text-[#18ff82]"
            >
              {audioMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" style={{ color: accent }} />}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-label="Quality and Accessibility Settings"
              className="flex h-8 w-8 items-center justify-center border border-[#c7d0d9]/20 bg-[#050708]/75 text-[#cbd5e1] hover:text-[#f1f5f9]"
            >
              <Sliders className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                try { soundEngine.playNavTick(); } catch {}
                onNavigateChapter('register');
              }}
              style={{ backgroundColor: accent }}
              className="hidden sm:block px-3.5 py-1.5 font-hud text-[11px] font-bold tracking-[0.2em] text-[#050708] uppercase hover:brightness-110 transition-transform duration-200"
            >
              REGISTER
            </button>

            <button
              type="button"
              onClick={() => {
                try { soundEngine.playNavTick(); } catch {}
                setMenuOpen(!menuOpen);
              }}
              aria-label="Open Multiverse Menu"
              className="flex items-center gap-1.5 border border-[#c7d0d9]/25 bg-[#050708]/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#f1f5f9] hover:border-[#18ff82]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="hidden md:inline">REALMS</span>
            </button>
          </div>
        </nav>

        {/* Settings Popover */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="liquid-glass mx-auto mt-2 max-w-xs ml-auto p-4 text-xs"
            >
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#b89b5e]">
                <span>SYSTEM TELEMETRY</span>
                <button type="button" onClick={() => setSettingsOpen(false)}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-[#94a3b8]">
                    <span>AUDIO GAIN</span>
                    <span>{Math.round(audioVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioVolume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setAudioVolume(v);
                      soundEngine.setVolume(v);
                    }}
                    className="w-full accent-[#18ff82]"
                  />
                </div>

                <div>
                  <div className="mb-1 font-mono text-[10px] text-[#94a3b8]">
                    RENDER QUALITY
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(['auto', 'high', 'balanced', 'low'] as GraphicsQuality[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuality(q)}
                        className={`border px-1.5 py-1 font-mono text-[9px] uppercase ${
                          quality === q
                            ? 'border-[#18ff82] text-[#18ff82]'
                            : 'border-[#c7d0d9]/15 text-[#94a3b8]'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between font-mono text-[10px] text-[#cbd5e1] cursor-pointer">
                  <span>REDUCED MOTION</span>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => setReducedMotion(e.target.checked)}
                    className="accent-[#18ff82]"
                  />
                </label>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setPhase('game');
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 border border-[#c7d0d9]/20 py-1.5 font-mono text-[10px] text-[#cbd5e1] hover:border-[#18ff82]"
                  >
                    <Gamepad2 className="h-3 w-3" />
                    REPLAY RUNNER
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setAdminOpen(true);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 border border-[#b89b5e]/40 py-1.5 font-mono text-[10px] text-[#b89b5e] hover:bg-[#b89b5e]/10"
                  >
                    <Shield className="h-3 w-3" />
                    ADMIN
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Right-Edge Scroll Chapter Indicator Rail */}
      <aside
        aria-label="Scroll Chapter Indicator"
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
      >
        {CHAPTER_METADATA.map((chap, idx) => {
          const active = chap.id === activeChapter;
          const dotColor =
            theme === 'doomsday' ? chap.doomsdayAccent : chap.multiverseAccent;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => {
                try { soundEngine.playNavTick(); } catch {}
                onNavigateChapter(chap.id);
              }}
              className="group flex items-center gap-2.5 py-0.5 focus:outline-none"
            >
              <span
                className={`font-mono text-[9px] tracking-[0.22em] uppercase transition-opacity ${
                  active
                    ? 'opacity-100 text-[#f1f5f9]'
                    : 'opacity-0 group-hover:opacity-100 text-[#94a3b8]'
                }`}
              >
                {String(idx + 1).padStart(2, '0')} · {chap.label}
              </span>
              <span
                className="block transition-all duration-300"
                style={{
                  width: active ? 22 : 8,
                  height: 2,
                  backgroundColor: active ? dotColor : 'rgba(199,208,217,0.32)',
                  boxShadow: active ? `0 0 10px ${dotColor}` : 'none',
                }}
              />
            </button>
          );
        })}
      </aside>

      {/* Full-Screen Dimensional Multiverse Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#040607]/95 backdrop-blur-2xl px-6 py-8 sm:px-12"
          >
            <div className="flex items-center justify-between">
              <div className="font-mono text-xs tracking-[0.3em] text-[#18ff82]">
                MULTIVERSE NAVIGATION MATRIX
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 border border-[#c7d0d9]/25 px-4 py-2 font-mono text-xs tracking-[0.2em] text-[#f1f5f9] hover:border-[#18ff82]"
              >
                <X className="h-4 w-4" />
                CLOSE
              </button>
            </div>

            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 my-6 overflow-y-auto overscroll-contain touch-pan-y max-h-[72vh] pr-1">
              {FULL_MENU_ITEMS.map((item, idx) => {
                const isActive = activeChapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      try { soundEngine.playNavTick(); } catch {}
                      setMenuOpen(false);
                      onNavigateChapter(item.id);
                    }}
                    className={`group flex items-center justify-between border px-5 py-4 text-left transition-all ${
                      isActive
                        ? 'border-[#18ff82] bg-[#0b2e1e]/40'
                        : 'border-[#c7d0d9]/15 bg-[#070b0d]/70 hover:border-[#18ff82]/60'
                    }`}
                  >
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.24em] text-[#94a3b8]">
                        {String(idx + 1).padStart(2, '0')} · {item.character.toUpperCase()}
                      </div>
                      <div className="mt-1 font-display text-lg font-bold tracking-[0.14em] text-[#f1f5f9] group-hover:text-[#18ff82]">
                        {item.label}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#64748b] group-hover:text-[#18ff82]">
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c7d0d9]/15 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setPhase('game');
                  }}
                  className="border border-[#c7d0d9]/20 px-4 py-2 font-mono text-xs tracking-[0.2em] text-[#94a3b8] hover:text-[#f1f5f9]"
                >
                  REPLAY DOOM RUNNER
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAdminOpen(true);
                }}
                className="flex items-center gap-2 border border-[#b89b5e]/40 px-4 py-2 font-mono text-xs tracking-[0.2em] text-[#b89b5e] hover:bg-[#b89b5e]/10"
              >
                <Shield className="h-3.5 w-3.5" />
                ORGANIZER ADMIN CONSOLE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

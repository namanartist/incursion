import { create } from 'zustand';
import { DEFAULT_EVENT_CONFIG } from '@/data/defaultEventData';
import {
  AppPhase,
  ChapterId,
  EventConfig,
  GraphicsQuality,
  ThemeMode,
} from '@/types/hackathon';

const HIGH_SCORE_KEY = 'incursion_doom_runner_highscore_v1';

// Zero-overhead mutable ref for 60-120fps canvas/RAF loops without React re-renders
export const liveScrollProgressRef = { current: 0 };

function loadHighScore(): number {
  try {
    const val = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface IncursionState {
  phase: AppPhase;
  theme: ThemeMode;
  themeShockwaveActive: boolean;
  activeChapter: ChapterId;
  scrollProgress: number;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  webglSupported: boolean;
  audioMuted: boolean;
  audioVolume: number;
  audioUnlocked: boolean;
  menuOpen: boolean;
  adminOpen: boolean;
  highScore: number;
  lastScore: number;
  eventConfig: EventConfig;
  setPhase: (phase: AppPhase) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveChapter: (chapter: ChapterId) => void;
  setScrollProgress: (progress: number) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setReducedMotion: (reduced: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
  setAudioMuted: (muted: boolean) => void;
  setAudioVolume: (volume: number) => void;
  setAudioUnlocked: (unlocked: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setAdminOpen: (open: boolean) => void;
  recordScore: (score: number) => void;
  setEventConfig: (config: EventConfig) => void;
}

export const useIncursionStore = create<IncursionState>((set, get) => ({
  phase: 'initializing',
  theme: 'multiverse',
  themeShockwaveActive: false,
  activeChapter: 'home',
  scrollProgress: 0,
  quality: 'auto',
  reducedMotion: detectReducedMotion(),
  webglSupported: true,
  audioMuted: false,
  audioVolume: 0.45,
  audioUnlocked: false,
  menuOpen: false,
  adminOpen: false,
  highScore: loadHighScore(),
  lastScore: 0,
  eventConfig: DEFAULT_EVENT_CONFIG,

  setPhase: (phase) => set({ phase }),

  setTheme: (theme) => {
    if (get().theme === theme) return;
    set({ themeShockwaveActive: true });
    setTimeout(() => {
      set({ theme });
    }, 240);
    setTimeout(() => {
      set({ themeShockwaveActive: false });
    }, 950);
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'doomsday' ? 'multiverse' : 'doomsday';
    get().setTheme(next);
  },

  setActiveChapter: (activeChapter) => set({ activeChapter }),
  setScrollProgress: (scrollProgress) => {
    liveScrollProgressRef.current = scrollProgress;
    const prevPct = Math.round(get().scrollProgress * 100);
    const nextPct = Math.round(scrollProgress * 100);
    if (prevPct !== nextPct) {
      set({ scrollProgress });
    }
  },
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setAudioMuted: (audioMuted) => set({ audioMuted }),
  setAudioVolume: (audioVolume) => set({ audioVolume }),
  setAudioUnlocked: (audioUnlocked) => set({ audioUnlocked }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setAdminOpen: (adminOpen) => set({ adminOpen }),

  recordScore: (score) => {
    const prev = get().highScore;
    const nextHigh = Math.max(prev, score);
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(nextHigh));
    } catch {
      // ignore storage errors
    }
    set({ lastScore: score, highScore: nextHigh });
  },

  setEventConfig: (eventConfig) => set({ eventConfig }),
}));

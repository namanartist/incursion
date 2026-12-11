import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Award,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { CHAPTER_METADATA } from '@/data/defaultEventData';
import { useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId } from '@/types/hackathon';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HoloPanel } from '@/components/ui/HoloPanel';
import { HomeHeroSequence } from '@/components/sections/HomeHeroSequence';
import {
  ContactRelay,
  RegistrationConsole,
} from '@/components/sections/RegistrationConsole';

gsap.registerPlugin(ScrollTrigger);

interface MultiverseJourneyProps {
  scrollApiRef: React.MutableRefObject<{ scrollToChapter: (id: ChapterId) => void } | null>;
}

export function MultiverseJourney({ scrollApiRef }: MultiverseJourneyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const config = useIncursionStore((s) => s.eventConfig);
  const theme = useIncursionStore((s) => s.theme);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const setScrollProgress = useIncursionStore((s) => s.setScrollProgress);
  const setActiveChapter = useIncursionStore((s) => s.setActiveChapter);
  const setAdminOpen = useIncursionStore((s) => s.setAdminOpen);

  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [ruleFilter, setRuleFilter] = useState<string>('All');
  const [selectedMentorIdx, setSelectedMentorIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>(config.faqs[0]?.id || '');

  const accentFor = (id: ChapterId) => {
    const meta = CHAPTER_METADATA.find((c) => c.id === id) || CHAPTER_METADATA[0];
    return theme === 'doomsday' ? meta.doomsdayAccent : meta.multiverseAccent;
  };

  useEffect(() => {
    // Initialize Lenis smooth scroll with silky lerp + GSAP ScrollTrigger camera sync
    const nativeTouch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    const lenis = nativeTouch ? null : new Lenis({
      lerp: reducedMotion ? 1 : 0.085,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.9,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis?.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    if (lenis) gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Cache chapter bounds on mount/resize/refresh to prevent layout thrashing during scroll
      let cachedBounds: { top: number; span: number }[] = [];
      let cachedWinH = window.innerHeight;

      const recomputeBounds = () => {
        cachedWinH = window.innerHeight;
        const els = CHAPTER_METADATA.map((c) => document.getElementById(`chapter-${c.id}`));
        cachedBounds = els.map((el, i) => {
          if (!el) return { top: 0, span: 1 };
          const next = els[i + 1];
          const span = next
            ? Math.max(1, next.offsetTop - el.offsetTop)
            : Math.max(1, el.offsetHeight - cachedWinH);
          return { top: el.offsetTop, span };
        });
      };

      recomputeBounds();
      ScrollTrigger.addEventListener('refreshInit', recomputeBounds);
      window.addEventListener('resize', recomputeBounds, { passive: true });

      const total = Math.max(1, CHAPTER_METADATA.length - 1);
      let lastIdx = -1;
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: () => {
          if (cachedBounds.length === 0) return;
          const y = window.scrollY;
          let activeIdx = 0;
          for (let i = 0; i < cachedBounds.length; i++) {
            if (y >= cachedBounds[i].top - cachedWinH * 0.35) {
              activeIdx = i;
            }
          }
          if (activeIdx !== lastIdx) {
            lastIdx = activeIdx;
            setActiveChapter(CHAPTER_METADATA[activeIdx].id);
          }
          const cur = cachedBounds[activeIdx];
          const localFrac = Math.max(0, Math.min(1, (y - cur.top) / cur.span));
          setScrollProgress(Math.max(0, Math.min(1, (activeIdx + localFrac) / total)));
        },
      });

      // Chapter intersection & GPU-accelerated reveal triggers
      CHAPTER_METADATA.forEach((chap) => {
        const el = document.getElementById(`chapter-${chap.id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveChapter(chap.id),
          onEnterBack: () => setActiveChapter(chap.id),
        });

        if (!reducedMotion && !nativeTouch) {
          const revealTargets = el.querySelectorAll('[data-reveal]');
          if (revealTargets.length > 0) {
            gsap.fromTo(
              revealTargets,
              { y: 36, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.07,
                ease: 'power3.out',
                force3D: true,
                scrollTrigger: {
                  trigger: el,
                  start: 'top 80%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          }
        }
      });

      const contactEl = document.getElementById('chapter-contact');
      if (contactEl) {
        ScrollTrigger.create({
          trigger: contactEl,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveChapter('contact'),
          onEnterBack: () => setActiveChapter('contact'),
        });
      }

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', recomputeBounds);
        window.removeEventListener('resize', recomputeBounds);
      };
    }, containerRef);

    scrollApiRef.current = {
      scrollToChapter: (id: ChapterId) => {
        if (id === 'admin') {
          setAdminOpen(true);
          return;
        }
        const target = document.getElementById(`chapter-${id}`);
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, {
              offset: -20,
              duration: reducedMotion ? 0 : 0.65,
              easing: (x) => 1 - Math.pow(1 - x, 4),
            });
          } else {
            target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block:'start' });
          }
        }
      },
    };

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, scrollApiRef, setActiveChapter, setAdminOpen, setScrollProgress]);

  const activeTrack = config.tracks[selectedTrackIdx] || config.tracks[0];
  const activeMentor = config.mentors[selectedMentorIdx] || config.mentors[0];
  const filteredRules =
    ruleFilter === 'All'
      ? config.rules
      : config.rules.filter((r) => r.category === ruleFilter);

  return (
    <div ref={containerRef} className="relative z-10 w-full overflow-x-clip">
      {/* === 01. HOME — TECHFEST-STYLE 3-ACT PINNED SOVEREIGN HERO === */}
      <HomeHeroSequence
        accent={accentFor('home')}
        onJumpChapter={(id) => scrollApiRef.current?.scrollToChapter(id)}
      />

      {/* === 02. ABOUT — ARCHON THALOR (ASTRAL MIRROR SANCTUM) === */}
      <section
        id="chapter-about"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div
              data-reveal
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('about') }}
            >
              02 // DOCTOR STRANGE · SANCTUM MIRROR DIMENSION
            </div>
            <h2
              data-reveal
              className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-[0.08em] text-[#f1f5f9]"
            >
              {config.aboutHeadline}
            </h2>
            <p data-reveal className="text-base sm:text-lg leading-relaxed text-[#cbd5e1]">
              {config.aboutNarrative}
            </p>
            <div data-reveal className="border-l-2 pl-5 py-1" style={{ borderColor: accentFor('about') }}>
              <div className="font-mono text-[10px] tracking-[0.24em] text-[#94a3b8]">
                ELIGIBILITY DIRECTIVE
              </div>
              <p className="mt-1 text-sm text-[#e2e8f0]">{config.eligibilitySummary}</p>
            </div>
          </div>

          <div data-reveal className="lg:col-span-5">
            <HoloPanel accent={accentFor('about')} className="p-7 space-y-5">
              <div className="font-mono text-[10px] tracking-[0.28em]" style={{ color: accentFor('about') }}>
                CONVERGENCE PARAMETERS
              </div>
              <div className="space-y-4">
                <div className="flex justify-between border-b border-[#c7d0d9]/10 pb-3">
                  <span className="font-mono text-xs text-[#94a3b8]">FORMAT</span>
                  <span className="text-sm text-[#f1f5f9] text-right">{config.modeDisplay}</span>
                </div>
                <div className="flex justify-between border-b border-[#c7d0d9]/10 pb-3">
                  <span className="font-mono text-xs text-[#94a3b8]">TRACKS</span>
                  <span className="text-sm text-[#f1f5f9]">{config.tracks.length} Dimensional Realms</span>
                </div>
                <div className="flex justify-between border-b border-[#c7d0d9]/10 pb-3">
                  <span className="font-mono text-xs text-[#94a3b8]">SQUAD LIMIT</span>
                  <span className="text-sm text-[#f1f5f9]">
                    {config.teamSizeMin} to {config.teamSizeMax} Members
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-[#94a3b8]">STATUS</span>
                  <span className="font-mono text-xs font-bold" style={{ color: accentFor('about') }}>
                    {config.registrationStatus}
                  </span>
                </div>
              </div>
            </HoloPanel>
          </div>
        </div>
      </section>

      {/* === 03. TRACKS — VALKOR PRIME (HELIOS ORBITAL FOUNDRY) === */}
      <section
        id="chapter-tracks"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto">
          <div data-reveal className="mb-10">
            <div
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('tracks') }}
            >
              03 // IRON MAN · STARK ORBITAL FOUNDRY
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
              HOLOGRAPHIC BUILD TRACKS
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Interactive Holographic Node Selector */}
            <div data-reveal className="lg:col-span-5 space-y-3">
              {config.tracks.map((track, idx) => {
                const selected = idx === selectedTrackIdx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrackIdx(idx)}
                    className={`w-full border px-5 py-4 text-left transition-all ${
                      selected
                        ? 'bg-[#081216]/90 translate-x-2'
                        : 'border-[#c7d0d9]/15 bg-[#050708]/60 hover:border-[#c7d0d9]/40'
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: accentFor('tracks'),
                            boxShadow: `0 0 28px ${accentFor('tracks')}28`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em]">
                      <span style={{ color: selected ? accentFor('tracks') : '#94a3b8' }}>
                        {track.code} · {track.difficulty.toUpperCase()}
                      </span>
                      <span className="text-[#64748b]">{selected ? '[LOCKED]' : '[SELECT]'}</span>
                    </div>
                    <div className="mt-1.5 font-hud text-base sm:text-lg font-bold tracking-[0.08em] text-[#f1f5f9]">
                      {track.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Holographic Projection */}
            {activeTrack && (
              <div data-reveal className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTrack.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <HoloPanel accent={accentFor('tracks')} className="p-8 sm:p-10 space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c7d0d9]/15 pb-4">
                        <span
                          className="font-mono text-xs tracking-[0.28em]"
                          style={{ color: accentFor('tracks') }}
                        >
                          HOLOGRAM // {activeTrack.code}
                        </span>
                        <span className="border border-[#b89b5e]/40 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#b89b5e]">
                          {activeTrack.bounty}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-[0.08em] text-[#f1f5f9]">
                        {activeTrack.title}
                      </h3>
                      <p className="text-sm font-mono text-[#94a3b8]">{activeTrack.subtitle}</p>
                      <p className="text-base leading-relaxed text-[#cbd5e1]">
                        {activeTrack.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {activeTrack.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="border border-[#c7d0d9]/20 bg-[#050708]/75 px-3 py-1 font-mono text-[11px] text-[#e2e8f0]"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </HoloPanel>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* === 04. TIMELINE — CHRONIS VEX (CHRONO AUTHORITY) — ART LEFT === */}
      <section
        id="chapter-timeline"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-3xl lg:ml-auto">
          <div data-reveal className="mb-14 text-center">
            <div
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('timeline') }}
            >
              04 // LOKI · SACRED TEMPORAL LOOM
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
              BRANCHING EVENT TIMELINE
            </h2>
          </div>

          <div className="relative space-y-10 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-transparent before:via-[#18ff82]/60 before:to-transparent md:before:left-1/2">
            {config.timeline.map((item, idx) => {
              const left = idx % 2 === 0;
              return (
                <div
                  key={item.id}
                  data-reveal
                  className={`relative flex flex-col md:flex-row ${
                    left ? 'md:justify-start' : 'md:justify-end'
                  } pl-12 md:pl-0`}
                >
                  <span
                    className="absolute left-[10px] top-4 h-3.5 w-3.5 rotate-45 border border-[#050708] md:left-1/2 md:-translate-x-1/2"
                    style={{
                      backgroundColor: accentFor('timeline'),
                      boxShadow: `0 0 16px ${accentFor('timeline')}`,
                    }}
                  />
                  <HoloPanel
                    accent={accentFor('timeline')}
                    className={`w-full md:w-[46%] p-6 ${left ? 'md:mr-auto' : 'md:ml-auto'}`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em]">
                      <span style={{ color: accentFor('timeline') }}>{item.branch}</span>
                      <span className="text-[#b89b5e]">{item.timeWindow}</span>
                    </div>
                    <h3 className="mt-2 font-hud text-lg font-bold text-[#f1f5f9]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#cbd5e1]">{item.description}</p>
                  </HoloPanel>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* === 05. TEAMS — SPECTRA-7 (STRIKE NEXUS HQ) === */}
      <section
        id="chapter-teams"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div
              data-reveal
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('teams') }}
            >
              05 // BLACK WIDOW · COVERT STRIKE OPERATIONS
            </div>
            <h2
              data-reveal
              className="font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]"
            >
              SQUAD FORMATION NEXUS
            </h2>
            <p data-reveal className="text-base leading-relaxed text-[#cbd5e1]">
              Assemble a balanced strike unit of {config.teamSizeMin} to {config.teamSizeMax}{' '}
              specialists. Entering solo? Toggle the teammate-matching flag on your registration
              dossier to pair with complementary engineers, designers, and researchers before kickoff.
            </p>
            <div data-reveal className="pt-2">
              <MagneticButton
                accentColor={accentFor('teams')}
                onClick={() => scrollApiRef.current?.scrollToChapter('register')}
              >
                <Users className="h-4 w-4" />
                ASSEMBLE OR MATCH SQUAD
              </MagneticButton>
            </div>
          </div>

          <div data-reveal className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                role: 'SYSTEMS ARCHITECT',
                spec: 'Backend APIs, distributed inference, and low-latency pipelines',
              },
              {
                role: 'SPATIAL & SHADER DEV',
                spec: 'WebGL/Three.js scenes, GLSL materials, and interactive HUD',
              },
              {
                role: 'SECURITY / CRYPTO',
                spec: 'Zero-trust auth, verification proofs, and hardened enclaves',
              },
              {
                role: 'PRODUCT & HARDWARE',
                spec: 'Edge sensors, embedded firmware, and live demo narrative',
              },
            ].map((unit) => (
              <HoloPanel key={unit.role} accent={accentFor('teams')} className="p-5">
                <div
                  className="font-mono text-[10px] tracking-[0.24em]"
                  style={{ color: accentFor('teams') }}
                >
                  ROLE PROFILE
                </div>
                <div className="mt-1.5 font-hud text-sm font-bold tracking-[0.14em] text-[#f1f5f9]">
                  {unit.role}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">{unit.spec}</p>
              </HoloPanel>
            ))}
          </div>
        </div>
      </section>

      {/* === 06. RULES — SENTINEL VALOR (STRATEGIC COMMAND) === */}
      <section
        id="chapter-rules"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto space-y-8">
          <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="font-mono text-[11px] tracking-[0.32em]"
                style={{ color: accentFor('rules') }}
              >
                06 // CAPTAIN AMERICA · AEGIS COMMAND BASTION
              </div>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
                MISSION DIRECTIVES & RULES
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Eligibility', 'Submission', 'Judging', 'Conduct'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRuleFilter(cat)}
                  className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                    ruleFilter === cat
                      ? 'text-[#050708] font-bold'
                      : 'border-[#c7d0d9]/20 text-[#94a3b8] hover:text-[#f1f5f9]'
                  }`}
                  style={
                    ruleFilter === cat
                      ? { backgroundColor: accentFor('rules'), borderColor: accentFor('rules') }
                      : undefined
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredRules.map((rule) => (
              <HoloPanel key={rule.id} accent={accentFor('rules')} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4" style={{ color: accentFor('rules') }} />
                    <span className="font-mono text-xs tracking-[0.22em]" style={{ color: accentFor('rules') }}>
                      {rule.code}
                    </span>
                    <h3 className="font-hud text-base sm:text-lg font-bold text-[#f1f5f9]">
                      {rule.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#94a3b8]">
                    [{rule.category.toUpperCase()}]
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">{rule.summary}</p>
              </HoloPanel>
            ))}
          </div>
        </div>
      </section>

      {/* === 07. MENTORS & JUDGES — NYXARA (CHAOS NEXUS) === */}
      <section
        id="chapter-mentors"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto space-y-10">
          <div data-reveal>
            <div
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('mentors') }}
            >
              07 // SCARLET WITCH · WUNDAGORE CHAOS COUNCIL
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
              MENTORS & GRAND JURY
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div data-reveal className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.mentors.map((mentor, idx) => {
                const selected = idx === selectedMentorIdx;
                return (
                  <button
                    key={mentor.id}
                    type="button"
                    onClick={() => setSelectedMentorIdx(idx)}
                    className={`border p-5 text-left transition-all ${
                      selected
                        ? 'bg-[#120814]/85'
                        : 'border-[#c7d0d9]/15 bg-[#050708]/65 hover:border-[#c7d0d9]/40'
                    }`}
                    style={
                      selected ? { borderColor: accentFor('mentors') } : undefined
                    }
                  >
                    <div
                      className="font-mono text-[10px] tracking-[0.22em]"
                      style={{ color: accentFor('mentors') }}
                    >
                      {mentor.tier.toUpperCase()}
                    </div>
                    <div className="mt-1.5 font-hud text-base font-bold text-[#f1f5f9]">
                      {mentor.name}
                    </div>
                    <div className="mt-1 text-xs text-[#94a3b8]">{mentor.role}</div>
                  </button>
                );
              })}
            </div>

            {activeMentor && (
              <div data-reveal className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeMentor.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <HoloPanel accent={accentFor('mentors')} className="p-8 space-y-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.26em]" style={{ color: accentFor('mentors') }}>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>ENERGY DOSSIER // {activeMentor.tier.toUpperCase()}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#f1f5f9]">
                        {activeMentor.name}
                      </h3>
                      <div className="font-mono text-xs text-[#b89b5e]">
                        {activeMentor.role} · {activeMentor.affiliation}
                      </div>
                      <div className="border-y border-[#c7d0d9]/15 py-3 font-mono text-xs text-[#e2e8f0]">
                        SPECIALTY: {activeMentor.specialty}
                      </div>
                      <p className="text-sm leading-relaxed text-[#cbd5e1]">{activeMentor.bio}</p>
                    </HoloPanel>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* === 08. PRIZES — KAELEN-Z (KINETIC VAULT) === */}
      <section
        id="chapter-prizes"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto space-y-10">
          <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="font-mono text-[11px] tracking-[0.32em]"
                style={{ color: accentFor('prizes') }}
              >
                08 // BLACK PANTHER · WAKANDAN VIBRANIUM VAULT
              </div>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
                SOVEREIGN BOUNTY TIERS
              </h2>
            </div>
            <div className="font-mono text-xs tracking-[0.2em] text-[#b89b5e]">
              TOTAL POOL: {config.prizePoolDisplay}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {config.prizes.map((prize) => (
              <HoloPanel key={prize.id} accent={accentFor('prizes')} className="p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-[10px] tracking-[0.24em]"
                      style={{ color: accentFor('prizes') }}
                    >
                      {prize.rank}
                    </span>
                    <Award className="h-5 w-5 text-[#b89b5e]" />
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-bold text-[#f1f5f9]">
                    {prize.title}
                  </h3>
                  <div className="mt-3 font-hud text-xl font-bold gold-metallic-text">
                    {prize.reward}
                  </div>
                  <ul className="mt-5 space-y-2 border-t border-[#c7d0d9]/15 pt-4 text-xs text-[#cbd5e1]">
                    {prize.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <span style={{ color: accentFor('prizes') }}>▸</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </HoloPanel>
            ))}
          </div>
        </div>
      </section>

      {/* === 09. SPONSORS — AETHERON (CELESTIAL STORM SPAN) — ART LEFT === */}
      <section
        id="chapter-sponsors"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:ml-auto space-y-10">
          <div data-reveal>
            <div
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('sponsors') }}
            >
              09 // THOR · ASGARDIAN BIFROST ALLIANCE
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
              REALM SPONSORS & PARTNERS
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {config.sponsors.map((sp) => (
              <HoloPanel key={sp.id} accent={accentFor('sponsors')} className="p-7 space-y-3">
                <div
                  className="font-mono text-[10px] tracking-[0.26em]"
                  style={{ color: accentFor('sponsors') }}
                >
                  {sp.tier.toUpperCase()}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#f1f5f9]">{sp.name}</h3>
                <div className="font-mono text-xs text-[#b89b5e]">{sp.sector}</div>
                <p className="text-xs leading-relaxed text-[#cbd5e1]">{sp.tagline}</p>
                {sp.website && sp.website !== '#' && (
                  <a
                    href={sp.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#f1f5f9] hover:text-[#18ff82]"
                  >
                    VISIT PARTNER <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </HoloPanel>
            ))}
          </div>
        </div>
      </section>

      {/* === 10. FAQ — SYNTHEOS (MIND LATTICE) — ART LEFT === */}
      <section
        id="chapter-faq"
        className="relative flex min-h-screen items-center px-6 py-28 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-3xl lg:ml-auto space-y-8">
          <div data-reveal>
            <div
              className="font-mono text-[11px] tracking-[0.32em]"
              style={{ color: accentFor('faq') }}
            >
              10 // VISION · SYNTHEZOID MIND LATTICE
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.1em] text-[#f1f5f9]">
              KNOWLEDGE QUERIES (FAQ)
            </h2>
          </div>

          <div className="space-y-3">
            {config.faqs.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  data-reveal
                  className="liquid-glass overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(open ? '' : faq.id)}
                    className="flex w-full items-center justify-between px-6 py-5 text-left"
                  >
                    <div>
                      <span
                        className="font-mono text-[10px] tracking-[0.22em] block"
                        style={{ color: accentFor('faq') }}
                      >
                        {faq.topic.toUpperCase()}
                      </span>
                      <span className="mt-1 font-hud text-sm sm:text-base font-semibold text-[#f1f5f9]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[#94a3b8] transition-transform duration-300 ease-out ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#c7d0d9]/10 px-6 py-4 text-sm leading-relaxed text-[#cbd5e1]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* === 11. CONTACT & FINAL REGISTRATION — CAPTAIN MARVEL === */}
      <section
        id="chapter-contact"
        className="relative px-6 py-24 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto">
          <ContactRelay accent={accentFor('register')} />
        </div>
      </section>

      <section
        id="chapter-register"
        className="relative flex min-h-screen items-center px-6 py-24 sm:px-12 lg:px-20"
      >
        <div className="w-full max-w-4xl lg:mr-auto space-y-8">
          <div data-reveal className="space-y-3">
            <div
              className="font-mono text-[11px] tracking-[0.34em]"
              style={{ color: accentFor('register') }}
            >
              11 // CAPTAIN MARVEL · BINARY COLLISION HORIZON
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black tracking-[0.12em] metallic-text">
              ENTER THE INCURSION
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-[#cbd5e1]">
              The dimensional threshold is open. Lock in your individual or squad registration before
              the collision window seals.
            </p>
          </div>

          <RegistrationConsole accent={accentFor('register')} />

          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c7d0d9]/15 pt-8 pb-6 font-mono text-[10px] tracking-[0.2em] text-[#64748b]">
            <span>
              {config.eventName} · {config.tagline.toUpperCase()}
            </span>
            <span>
              ORIGINAL MULTIVERSE HACKATHON EXPERIENCE · UNAFFILIATED WITH MARVEL STUDIOS
            </span>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="text-[#b89b5e] hover:underline"
            >
              ADMIN CONSOLE
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}

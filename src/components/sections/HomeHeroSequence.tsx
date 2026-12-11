import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId } from '@/types/hackathon';
import { downloadEventBrochure } from '@/utils/brochure';
import { soundEngine } from '@/audio/SoundEngine';
import { SovereignHeroPortrait } from '@/components/sections/SovereignHeroPortrait';
import { getCharacterImage, getCharacterImageSrcSet } from '@/utils/characterImages';

gsap.registerPlugin(ScrollTrigger);

interface HomeHeroSequenceProps {
  accent: string;
  onJumpChapter: (id: ChapterId) => void;
}

const DOCK_ITEMS: {
  kicker: string;
  title: string;
  target: ChapterId;
}[] = [
  { kicker: '01 / THE STORY', title: 'About', target: 'about' },
  { kicker: '02 / THE CHALLENGE', title: 'Tracks', target: 'tracks' },
  { kicker: '03 / THE JOURNEY', title: 'Schedule', target: 'timeline' },
  { kicker: '04 / THE REWARD', title: 'Prizes', target: 'prizes' },
];

export function HomeHeroSequence({ accent: _accent, onJumpChapter }: HomeHeroSequenceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const heroVisualRef = useRef<HTMLDivElement | null>(null);

  const config = useIncursionStore((s) => s.eventConfig);
  const scrollProgress = useIncursionStore((s) => s.scrollProgress);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);

  const heroAccent = '#c0ef94';
  const energyGlow = '#18ff82';
  const goldTrim = '#c2a56d';
  const heroImageUrl = getCharacterImage('home');
  const syncPercent = String(Math.round(Math.max(0, Math.min(1, scrollProgress)) * 100)).padStart(2, '0');

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !contentRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        if (contentRef.current) {
          contentRef.current.style.transform = `translate3d(0, ${-self.progress * 42}px, 0)`;
        }
        if (heroVisualRef.current) {
          const scale = 1 + self.progress * 0.08;
          const yShift = -self.progress * 26;
          heroVisualRef.current.style.transform = `translate3d(0, ${yShift}px, 0) scale(${scale})`;
          heroVisualRef.current.style.opacity = String(Math.max(0.15, 1 - self.progress * 0.72));
        }
      },
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 12;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const loop = () => {
      curX += (targetX - curX) * 0.07;
      curY += (targetY - curY) * 0.07;
      if (heroVisualRef.current) {
        heroVisualRef.current.style.setProperty('--parallax-x', `${curX.toFixed(2)}px`);
        heroVisualRef.current.style.setProperty('--parallax-y', `${curY.toFixed(2)}px`);
      }
      if (Math.abs(targetX - curX) + Math.abs(targetY - curY) > 0.1) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reducedMotion]);

  const chamferStyle: React.CSSProperties = {
    clipPath:
      'polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 9px 100%, 0 calc(100% - 9px))',
  };

  return (
    <section
      ref={sectionRef}
      id="chapter-home"
      style={{ '--home-accent': heroAccent } as React.CSSProperties}
      className={`relative w-full ${reducedMotion ? 'min-h-screen' : 'h-[165svh]'}`}
    >
      {/* Sticky Full-Screen Hero Stage */}
      <div
        className={`${
          reducedMotion ? 'relative min-h-screen' : 'sticky top-0 h-[100svh] min-h-[620px]'
        } flex w-full items-center overflow-hidden px-[6vw] pt-24 pb-36 sm:pb-40`}
      >
        {/* Dr. Doom-Inspired Original Sovereign Hero Image Showcase (Right Stage) */}
        <div
          ref={heroVisualRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[1] flex w-full items-center justify-end overflow-hidden lg:w-[74%]"
        >
          {/* Ambient Doctor Doom Emerald Aura Behind Portrait */}
          <div
            className="absolute right-[8%] top-[16%] h-[62vw] w-[62vw] max-h-[680px] max-w-[680px] rounded-full blur-3xl transition-colors duration-700"
            style={{
              background:
                'radial-gradient(circle, rgba(24,255,130,0.28) 0%, rgba(184,155,94,0.12) 45%, transparent 72%)',
            }}
          />

          {/* Orbital Arcane-Tech Incursion Rings */}
          <svg
            viewBox="0 0 600 600"
            className="absolute right-[4%] top-[10%] h-[78vh] w-[78vh] max-h-[760px] max-w-[760px] opacity-45"
          >
            <g fill="none" stroke={energyGlow}>
              <circle cx="300" cy="300" r="240" strokeWidth="1" strokeOpacity="0.35" />
              <circle
                className="char-spin-cw"
                cx="300"
                cy="300"
                r="268"
                strokeWidth="1.8"
                strokeDasharray="90 16 8 16 140 24"
              />
              <circle
                className="char-spin-ccw"
                cx="300"
                cy="300"
                r="212"
                stroke={goldTrim}
                strokeWidth="1.4"
                strokeDasharray="4 14"
              />
            </g>
          </svg>

          {/* Hero Character Image Frame with Seamless Vignette Mask & Theme-Adaptive Lighting */}
          <div
            className="relative flex h-full w-full items-center justify-end pr-[3%] sm:pr-[6%] will-change-transform transition-[filter] duration-700"
            style={{
              transform:
                'translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)',
              filter: `drop-shadow(0 0 48px ${energyGlow}4d)`,
            }}
          >
            <div
              className="relative h-[70svh] max-h-[640px] w-[min(86vw,480px)] aspect-[3/4] opacity-90 sm:opacity-95"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 64% 68% at 50% 45%, #000 30%, rgba(0,0,0,0.52) 56%, transparent 86%)',
                maskImage:
                  'radial-gradient(ellipse 64% 68% at 50% 45%, #000 30%, rgba(0,0,0,0.52) 56%, transparent 86%)',
              }}
            >
              {heroImageUrl ? (
                <img
                  src={heroImageUrl}
                  srcSet={getCharacterImageSrcSet('home')}
                  sizes="(max-width: 640px) 86vw, 480px"
                  fetchPriority="high"
                  decoding="async"
                  alt="Doctor Doom — Sovereign Incursion Core"
                  className="h-full w-full object-cover object-top transition-all duration-700"
                  style={{
                    filter: 'contrast(1.17) saturate(0.87)',
                  }}
                />
              ) : (
                <SovereignHeroPortrait
                  theme="doomsday"
                  glowColor={energyGlow}
                  goldColor={goldTrim}
                />
              )}
            </div>
          </div>

          {/* Hero Character Telemetry Callout */}
          <div
            className="absolute bottom-[132px] right-[5%] z-10 hidden lg:flex flex-col items-end gap-1.5 border-r-2 pr-4 text-right font-mono uppercase tracking-[0.2em]"
            style={{ borderColor: energyGlow }}
          >
            <span className="text-[9px] text-[#cbd5e1]/80">
              EARTH-616 // LATVERIA CITADEL
            </span>
            <strong className="text-sm font-bold tracking-[0.22em] text-[#f1f5f9]">
              DOCTOR DOOM
            </strong>
            <span className="text-[9px]" style={{ color: heroAccent }}>
              SOVEREIGN INCURSION CORE
            </span>
          </div>
        </div>

        {/* Left-to-right & bottom-to-top emerald atmospheric backdrop keeping hero image visible on right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,8,5,0.92) 0%, rgba(2,8,5,0.68) 32%, rgba(2,8,5,0.14) 60%, transparent 84%), linear-gradient(0deg, #020805 0%, transparent 30%)',
          }}
        />

        <div aria-hidden="true" className="sovereign-atmosphere" />
        {/* Top-Right Reality Synchronization Readout */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[5%] top-[14%] z-10 hidden sm:grid gap-1 text-right font-mono text-[9px] tracking-[0.17em] text-[#d8e7d7]"
        >
          <span>REALITY SYNCHRONIZATION</span>
          <strong className="text-[18px] font-normal" style={{ color: heroAccent }}>
            {syncPercent}%
          </strong>
          <i className="ml-auto block h-px w-[60px]" style={{ backgroundColor: heroAccent }} />
        </div>

        {/* Left-Aligned Hero Content */}
        <div
          ref={contentRef}
          className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-col items-start justify-center"
        >
          <div className="relative w-full max-w-[1040px] pl-3 sm:pl-[25px]">
            {/* Left Vertical Hairline */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-px"
              style={{
                background: `linear-gradient(transparent, ${heroAccent}, transparent)`,
              }}
            />

            <div
              className="mb-3 sm:mb-[18px] font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.22em]"
              style={{ color: heroAccent }}
            >
              EARTH-616 / DOCTOR DOOM
            </div>

            <div className="mb-2.5 inline-flex items-center gap-2.5 text-[9px] sm:text-[11px] font-bold tracking-[0.35em] text-[#e2ebdf] uppercase">
              <span className="hidden sm:inline-block h-px w-8" style={{ backgroundColor: heroAccent }} />
              <span>DOOMSDAY // THE INCURSION PROTOCOL</span>
              <span className="hidden sm:inline-block h-px w-8" style={{ backgroundColor: heroAccent }} />
            </div>

            <h1
              className="sovereign-title my-0 mb-3 sm:mb-[18px] whitespace-nowrap font-black uppercase leading-[0.84] tracking-[-0.045em] drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
              style={{
                fontFamily: "Impact, 'Arial Black', Arial, sans-serif",
                fontSize: 'clamp(46px, 9.4vw, 158px)',
                backgroundImage:
                  'linear-gradient(180deg, #fafff7 0%, #bdcfc1 42%, #52685a 49%, #e5f1e7 73%, #8ca294 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
              }}
            >
              {config.eventName}
              <span
                style={{
                  color: heroAccent,
                  WebkitTextFillColor: heroAccent,
                }}
              >
                .
              </span>
            </h1>

            <p
              className="mb-5 sm:mb-[25px] max-w-[540px] font-light leading-[1.05] tracking-[-0.035em] text-[#e1e9dc]"
              style={{ fontSize: 'clamp(21px, 3.25vw, 51px)' }}
            >
              When worlds collide,
              <br />
              <strong className="font-extrabold" style={{ color: heroAccent }}>
                creators rise.
              </strong>
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playNavTick();
                  onJumpChapter('register');
                }}
                style={{ ...chamferStyle, backgroundColor: heroAccent, borderColor: heroAccent }}
                className="inline-flex items-center justify-center gap-3 border px-4 py-3 sm:px-[23px] sm:py-[16px] text-[9px] sm:text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#0a140c] transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-110"
              >
                <span>Register interest</span>
                <span>↗</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playNavTick();
                  onJumpChapter('tracks');
                }}
                style={{
                  ...chamferStyle,
                  color: heroAccent,
                  borderColor: `${heroAccent}66`,
                }}
                className="inline-flex items-center justify-center gap-3 border bg-[#0a160eb8] px-4 py-3 sm:px-[23px] sm:py-[16px] text-[9px] sm:text-[11px] font-extrabold uppercase tracking-[0.09em] transition-all hover:-translate-y-0.5 hover:bg-[#142a1cc9]"
              >
                <span>Explore tracks</span>
                <span>↓</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playNavTick();
                  downloadEventBrochure(config);
                }}
                style={{
                  ...chamferStyle,
                  color: heroAccent,
                  borderColor: `${heroAccent}66`,
                }}
                className="hidden sm:inline-flex items-center justify-center gap-3 border bg-[#0a160eb8] px-[23px] py-[16px] text-[10px] font-extrabold uppercase tracking-[0.09em] transition-all hover:-translate-y-0.5 hover:bg-[#142a1cc9]"
              >
                <span>Event brief</span>
                <span>↗</span>
              </button>
            </div>

            {/* Event Meta Strip */}
            <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-4 font-mono text-[8px] sm:text-[10px] tracking-[0.12em] text-[#cad6c8] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <i
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: heroAccent,
                    boxShadow: `0 0 10px ${heroAccent}`,
                  }}
                />
                {config.datesDisplay.includes('TBA') ? 'EVENT DETAILS TBA' : config.datesDisplay}
              </span>
              <span>BUILD / DESIGN / INNOVATE</span>
            </div>

            {/* Scroll Hint */}
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playNavTick();
                  onJumpChapter('about');
                }}
                className="mt-6 sm:mt-7 inline-flex items-center gap-3 font-mono text-[9px] tracking-[0.18em] text-[#d3e4c6] uppercase hover:text-white"
              >
                <span>Scroll to enter Latveria</span>
                <span className="text-lg leading-none animate-bounce">↓</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom 4-Column Festival Dock */}
        <div
          aria-label="Discover event sections"
          className="absolute inset-x-[6vw] bottom-6 sm:bottom-10 z-20 grid grid-cols-2 md:grid-cols-4 border backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(6, 18, 12, 0.8)',
            borderColor: `${heroAccent}55`,
          }}
        >
          {DOCK_ITEMS.map((item, idx) => (
            <button
              key={item.target}
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playNavTick();
                onJumpChapter(item.target);
              }}
              style={{ borderColor: `${heroAccent}40` }}
              className={`group relative grid gap-1.5 p-3 sm:px-[19px] sm:py-[17px] text-left transition-all hover:-translate-y-1 hover:bg-[#365339]/50 ${
                idx < 3 ? 'md:border-r' : ''
              } ${idx % 2 === 0 ? 'border-r md:border-r' : ''} ${
                idx < 2 ? 'border-b md:border-b-0' : ''
              }`}
            >
              <small
                className="font-mono text-[7px] sm:text-[9px] tracking-[0.14em]"
                style={{ color: heroAccent }}
              >
                {item.kicker}
              </small>
              <b className="text-sm sm:text-[20px] font-bold tracking-[-0.02em] text-[#f1f5f9]">
                {item.title}
              </b>
              <span
                className="absolute right-3 bottom-3 sm:right-4 sm:bottom-4 text-xs sm:text-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: heroAccent }}
              >
                ↗
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHAPTER_METADATA } from '@/data/defaultEventData';
import { liveScrollProgressRef, useIncursionStore } from '@/store/useIncursionStore';
import { ChapterId } from '@/types/hackathon';
import { getCharacterImage, getCharacterImageSrcSet, preloadCharacterImage } from '@/utils/characterImages';

const ART_LEFT_IDS = new Set<ChapterId>(['timeline', 'sponsors', 'faq']);

function CharacterArtwork({
  id,
  accent,
  secondary,
  isDoomsday,
}: {
  id: ChapterId;
  accent: string;
  secondary: string;
  isDoomsday: boolean;
}) {
  const glow = isDoomsday ? '#80ff5a' : accent;
  const sub = isDoomsday ? '#b89b5e' : secondary;

  if (id === 'home') {
    return null;
  }

  return (
    <svg viewBox="0 0 800 840" xmlns="http://www.w3.org/2000/svg" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={`halo-${id}`}>
          <stop stopColor={glow} stopOpacity=".38" />
          <stop offset=".5" stopColor={sub} stopOpacity=".14" />
          <stop offset="1" stopColor="#050708" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`metal-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#f1f5f9" />
          <stop offset=".35" stopColor="#64748b" />
          <stop offset=".7" stopColor="#1e293b" />
          <stop offset="1" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={`armor-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor={glow} stopOpacity=".85" />
          <stop offset=".5" stopColor="#0f172a" />
          <stop offset="1" stopColor={sub} stopOpacity=".8" />
        </linearGradient>
        <filter id={`glow-${id}`}>
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`shadow-${id}`}>
          <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#000" floodOpacity=".85" />
        </filter>
      </defs>

      <ellipse cx="400" cy="380" rx="340" ry="340" fill={`url(#halo-${id})`} />

      {/* Shared Animated Outer Orbital Rings */}
      <g fill="none" stroke={glow} opacity=".5">
        <circle cx="400" cy="360" r="245" strokeWidth="1" />
        <circle className="char-spin-cw" cx="400" cy="360" r="275" strokeDasharray="80 14 8 14" strokeWidth="2.2" />
        <circle className="char-spin-ccw" cx="400" cy="360" r="215" strokeDasharray="4 10" strokeWidth="1.8" stroke={sub} />
      </g>

      {/* === 02. ARCHON THALOR === */}
      {id === 'about' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Astral Cloak High Collar */}
          <path d="M210 510 L265 260 L335 305 L400 280 L465 305 L535 260 L590 510 L650 820 H150 Z" fill={isDoomsday ? '#102e1f' : '#7f1d1d'} stroke={glow} strokeWidth="2" />
          <path d="M275 495 L400 570 L525 495 L555 820 H245 Z" fill={isDoomsday ? '#091f14' : '#1e1b4b'} stroke={sub} strokeWidth="2" />
          {/* Head & Mystic Beard Silhouette */}
          <path d="M350 265 Q400 185 450 265 L455 370 Q400 430 345 370 Z" fill="url(#metal-about)" stroke="#94a3b8" strokeWidth="2" />
          <path d="M342 260 Q400 215 458 260 L446 290 Q400 268 354 290 Z" fill="#0f172a" />
          {/* Astral Sanctum Sigil */}
          <g transform="translate(400 500)" filter={`url(#glow-${id})`}>
            <polygon points="0,-28 34,0 0,28 -34,0" fill="#050708" stroke={glow} strokeWidth="2.5" />
            <circle r="11" fill={glow} />
          </g>
          {/* Rotating Eldritch Mandala Rings */}
          <g className="char-spin-cw" transform="translate(220 470)" fill="none" stroke={glow} filter={`url(#glow-${id})`}>
            <circle r="85" strokeWidth="2.5" />
            <rect x="-58" y="-58" width="116" height="116" strokeWidth="1.5" />
            <rect x="-58" y="-58" width="116" height="116" transform="rotate(45)" strokeWidth="1.5" />
          </g>
          <g className="char-spin-ccw" transform="translate(580 470)" fill="none" stroke={sub} filter={`url(#glow-${id})`}>
            <circle r="76" strokeWidth="2.5" />
            <polygon points="0,-68 59,34 -59,34" strokeWidth="1.8" />
            <polygon points="0,68 59,-34 -59,-34" strokeWidth="1.8" />
          </g>
        </g>
      )}

      {/* === 03. VALKOR PRIME === */}
      {id === 'tracks' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Armored Shoulders & Chest */}
          <path d="M165 560 L265 440 L535 440 L635 560 L660 820 H140 Z" fill={isDoomsday ? '#182b22' : '#7f1d1d'} stroke={sub} strokeWidth="2.5" />
          <path d="M275 455 L400 520 L525 455 L505 740 L400 790 L295 740 Z" fill={`url(#armor-${id})`} stroke={glow} strokeWidth="2" />
          {/* Arc Reactor */}
          <g transform="translate(400 585)" filter={`url(#glow-${id})`}>
            <circle r="48" fill="#050708" stroke={sub} strokeWidth="4" />
            <polygon points="-28,-18 28,-18 0,32" fill="#e0f2fe" stroke={glow} strokeWidth="3" />
            <circle r="16" fill={glow} />
          </g>
          {/* Iconic Faceted Helmet */}
          <path d="M335 205 L400 175 L465 205 L485 305 L455 415 L400 445 L345 415 L315 305 Z" fill={isDoomsday ? '#334155' : '#991b1b'} stroke={sub} strokeWidth="2.5" />
          {/* Gold Faceplate */}
          <path d="M352 225 L400 205 L448 225 L458 310 L438 395 L400 422 L362 395 L342 310 Z" fill={isDoomsday ? 'url(#metal-tracks)' : '#eab308'} stroke="#fef08a" strokeWidth="2" />
          {/* Glowing Eyes */}
          <g fill={glow} filter={`url(#glow-${id})`}>
            <polygon points="355,295 390,305 385,317 358,312" />
            <polygon points="445,295 410,305 415,317 442,312" />
          </g>
          {/* Orbital Holographic HUD Reticles */}
          <g className="char-energy" fill="none" stroke={glow} opacity=".75">
            <path d="M165 250 H265 L290 280 M635 250 H535 L510 280" strokeWidth="2" />
          </g>
        </g>
      )}

      {/* === 04. CHRONIS VEX === */}
      {id === 'timeline' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Sovereign Emerald Mantle & Shoulders */}
          <path d="M175 530 L280 435 L520 435 L625 530 L660 820 H140 Z" fill="#062e1e" stroke={sub} strokeWidth="2.5" />
          <path d="M300 440 L400 590 L500 440 L470 820 H330 Z" fill="#0f172a" stroke={glow} strokeWidth="2" />
          {/* Curved Gold Horns */}
          <path d="M355 245 Q275 180 245 75 Q295 140 375 215 Z" fill={isDoomsday ? '#b89b5e' : '#eab308'} stroke="#fef08a" strokeWidth="2" />
          <path d="M445 245 Q525 180 555 75 Q505 140 425 215 Z" fill={isDoomsday ? '#b89b5e' : '#eab308'} stroke="#fef08a" strokeWidth="2" />
          {/* Crown & Visage */}
          <path d="M350 230 L400 205 L450 230 L452 385 L400 435 L348 385 Z" fill="url(#metal-timeline)" stroke={sub} strokeWidth="2" />
          <path d="M348 232 L400 250 L452 232 L442 275 L400 265 L358 275 Z" fill="#b89b5e" />
          <g fill={glow} filter={`url(#glow-${id})`}>
            <polygon points="365,305 390,312 385,321 367,317" />
            <polygon points="435,305 410,312 415,321 433,317" />
          </g>
          {/* Temporal Strands */}
          <g className="char-energy" fill="none" stroke={glow} filter={`url(#glow-${id})`}>
            <path d="M120 400 Q260 320 400 540 T680 390" strokeWidth="2.2" />
            <path d="M120 460 Q280 560 400 540 T680 480" stroke={sub} strokeWidth="1.8" />
          </g>
        </g>
      )}

      {/* === 05. SPECTRA-7 === */}
      {id === 'teams' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Stealth Suit & Tactical Shoulders */}
          <path d="M195 545 L285 445 L515 445 L605 545 L635 820 H165 Z" fill="#090b0f" stroke="#475569" strokeWidth="2" />
          {/* Pulse Wrist Gauntlets Glow */}
          <circle cx="240" cy="605" r="22" fill="none" stroke={glow} strokeWidth="3" filter={`url(#glow-${id})`} />
          <circle cx="560" cy="605" r="22" fill="none" stroke={glow} strokeWidth="3" filter={`url(#glow-${id})`} />
          {/* Silhouette Head & Hair */}
          <path d="M335 255 Q400 175 465 255 L482 395 L445 435 L400 445 L355 435 L318 395 Z" fill="#18181b" stroke={glow} strokeWidth="1.5" />
          <path d="M360 250 Q400 220 440 250 L435 380 L400 420 L365 380 Z" fill="url(#metal-teams)" />
          {/* Iconic Hourglass Emblem */}
          <polygon points="365,510 435,510 400,565 435,620 365,620 400,565" fill={glow} filter={`url(#glow-${id})`} />
          {/* Tactical Sniper Reticle */}
          <g className="char-spin-cw" fill="none" stroke={glow} opacity=".6">
            <circle cx="400" cy="340" r="145" strokeDasharray="18 22" strokeWidth="1.5" />
            <path d="M400 170 V210 M400 470 V510 M230 340 H270 M530 340 H570" strokeWidth="2" />
          </g>
        </g>
      )}

      {/* === 06. SENTINEL VALOR === */}
      {id === 'rules' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Iconic Concentric Aegis Shield Behind Back */}
          <g transform="translate(400 500)">
            <circle r="215" fill={isDoomsday ? '#0d261a' : '#b91c1c'} stroke="#e2e8f0" strokeWidth="3" />
            <circle r="168" fill={isDoomsday ? '#143827' : '#e2e8f0'} />
            <circle r="122" fill={isDoomsday ? '#091f14' : '#b91c1c'} />
            <circle r="78" fill={isDoomsday ? '#0b462b' : '#1d4ed8'} stroke={glow} strokeWidth="2" />
            <polygon
              points="0,-58 14,-18 56,-18 22,7 35,48 0,23 -35,48 -22,7 -56,-18 -14,-18"
              fill={glow}
              filter={`url(#glow-${id})`}
            />
          </g>
          {/* Armored Torso & Winged Helmet */}
          <path d="M225 585 L300 465 L500 465 L575 585 L600 820 H200 Z" fill={isDoomsday ? '#0f291d' : '#1e3a8a'} stroke="#e2e8f0" strokeWidth="2" />
          <path d="M342 225 Q400 180 458 225 L458 375 L400 425 L342 375 Z" fill={isDoomsday ? '#1e293b' : '#1d4ed8'} stroke="#cbd5e1" strokeWidth="2" />
          {/* Wing Accents & Sentinel Crest */}
          <path d="M342 260 L302 230 L330 275 M458 260 L498 230 L470 275" fill="none" stroke="#f1f5f9" strokeWidth="3" />
          <path d="M352 330 L448 330 L435 405 L400 428 L365 405 Z" fill="url(#metal-rules)" />
        </g>
      )}

      {/* === 07. NYXARA === */}
      {id === 'mentors' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Crimson Coat & Silhouette */}
          <path d="M185 555 L285 435 L515 435 L615 555 L655 820 H145 Z" fill={isDoomsday ? '#0c2419' : '#4c0519'} stroke={glow} strokeWidth="2" />
          {/* Scarlet Tiara Crown */}
          <path d="M325 265 L350 165 L380 225 L400 135 L420 225 L450 165 L475 265 L445 290 L400 265 L355 290 Z" fill={glow} filter={`url(#glow-${id})`} />
          {/* Visage */}
          <path d="M352 275 Q400 240 448 275 L442 390 L400 430 L358 390 Z" fill="url(#metal-mentors)" stroke={glow} strokeWidth="1.5" />
          <g fill={glow} filter={`url(#glow-${id})`}>
            <circle cx="378" cy="318" r="7" />
            <circle cx="422" cy="318" r="7" />
          </g>
          {/* Chaos Magic Hex Spheres */}
          <g className="char-energy" filter={`url(#glow-${id})`}>
            <circle cx="215" cy="435" r="36" fill={glow} opacity=".55" />
            <circle cx="585" cy="435" r="36" fill={glow} opacity=".55" />
            <path d="M215 435 Q305 385 360 475 M585 435 Q495 385 440 475" fill="none" stroke={glow} strokeWidth="3" />
          </g>
        </g>
      )}

      {/* === 08. KAELEN-Z === */}
      {id === 'prizes' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Kinetic Suit & Energy Rings */}
          <path d="M190 545 L285 440 L515 440 L610 545 L640 820 H160 Z" fill="#090a0f" stroke={glow} strokeWidth="2" />
          {/* Silver Fang Necklace */}
          <g fill="#e2e8f0" stroke={glow} strokeWidth="1">
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((idx) => (
              <polygon
                key={idx}
                points={`${400 + idx * 24 - 6},${468 + Math.abs(idx) * 3} ${400 + idx * 24 + 6},${468 + Math.abs(idx) * 3} ${400 + idx * 24},${505 - Math.abs(idx) * 2}`}
              />
            ))}
          </g>
          {/* Panther Helmet & Ears */}
          <polygon points="342,235 322,145 375,205" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
          <polygon points="458,235 478,145 425,205" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
          <path d="M335 235 L400 198 L465 235 L470 365 L400 432 L330 365 Z" fill="#0f172a" stroke={glow} strokeWidth="2" />
          {/* Kinetic Suit Lines & Glowing Eyes */}
          <path d="M355 255 L400 278 L445 255 M360 365 L400 395 L440 365" fill="none" stroke={glow} strokeWidth="2.5" filter={`url(#glow-${id})`} />
          <g fill="#f8fafc" filter={`url(#glow-${id})`}>
            <polygon points="355,295 388,308 380,318 358,310" />
            <polygon points="445,295 412,308 420,318 442,310" />
          </g>
        </g>
      )}

      {/* === 09. AETHERON === */}
      {id === 'sponsors' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Crimson / Stormforge Cloak & Armor Disks */}
          <path d="M170 535 L275 430 L525 430 L630 535 L665 820 H135 Z" fill={isDoomsday ? '#0c261b' : '#7f1d1d'} stroke={sub} strokeWidth="2" />
          <path d="M265 445 H535 L515 820 H285 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          {[330, 470].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="535" r="34" fill="url(#metal-sponsors)" stroke={glow} strokeWidth="2" />
              <circle cx={cx} cy="625" r="28" fill="url(#metal-sponsors)" stroke={glow} strokeWidth="2" />
            </g>
          ))}
          {/* Winged Stormforge Helm */}
          <path d="M340 245 L260 140 L315 265 M460 245 L540 140 L485 265" fill="#e2e8f0" stroke={sub} strokeWidth="2" />
          <path d="M342 230 Q400 185 458 230 L452 385 L400 435 L348 385 Z" fill="url(#metal-sponsors)" stroke="#cbd5e1" strokeWidth="2" />
          {/* Storm Lightning Eyes & Arcs */}
          <g fill={glow} filter={`url(#glow-${id})`}>
            <circle cx="378" cy="312" r="7" />
            <circle cx="422" cy="312" r="7" />
          </g>
          <g className="char-energy" fill="none" stroke={glow} filter={`url(#glow-${id})`}>
            <path d="M180 260 L250 315 L215 360 L285 430 M620 260 L550 315 L585 360 L515 430" strokeWidth="3" />
          </g>
        </g>
      )}

      {/* === 10. SYNTHEOS === */}
      {id === 'faq' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Solar Cape & Synthezoid Shoulders */}
          <path d="M190 545 L290 435 L510 435 L610 545 L645 820 H155 Z" fill={isDoomsday ? '#0b2b1d' : '#b45309'} stroke={glow} strokeWidth="2" />
          <path d="M295 445 L400 545 L505 445 L495 820 H305 Z" fill={isDoomsday ? '#10211a' : '#3b0764'} stroke={sub} strokeWidth="2" />
          {/* Synthezoid Head */}
          <path d="M344 245 Q400 185 456 245 L452 385 L400 435 L348 385 Z" fill={`url(#armor-${id})`} stroke={glow} strokeWidth="2" />
          {/* Solar Mind Forehead Crystal */}
          <polygon points="400,222 418,248 400,275 382,248" fill={sub} stroke="#fef08a" strokeWidth="2" filter={`url(#glow-${id})`} />
          <g fill="#f8fafc" filter={`url(#glow-${id})`}>
            <polygon points="362,302 388,308 384,316 364,312" />
            <polygon points="438,302 412,308 416,316 436,312" />
          </g>
          {/* Neural Lattice Geometry */}
          <g className="char-spin-cw" fill="none" stroke={glow} opacity=".45">
            <polygon points="400,145 585,360 400,575 215,360" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {/* === 11. NOVA ASTRA === */}
      {id === 'register' && (
        <g filter={`url(#shadow-${id})`}>
          {/* Cosmic Armor Shoulders & Sash */}
          <path d="M185 550 L285 440 L515 440 L615 550 L650 820 H150 Z" fill={isDoomsday ? '#0a291b' : '#1e3a8a'} stroke={glow} strokeWidth="2" />
          <path d="M295 455 L400 520 L505 455 L495 820 H305 Z" fill={isDoomsday ? '#142e23' : '#991b1b'} />
          {/* Hala 8-Pointed Starburst Emblem */}
          <polygon
            points="400,515 414,556 456,556 422,580 435,622 400,596 365,622 378,580 344,556 386,556"
            fill={glow}
            filter={`url(#glow-${id})`}
          />
          {/* Binary Helm / Crown Crest */}
          <path d="M372 215 L400 130 L428 215 Z" fill={glow} filter={`url(#glow-${id})`} />
          <path d="M342 245 Q400 190 458 245 L452 385 L400 432 L348 385 Z" fill="url(#metal-register)" stroke={glow} strokeWidth="2" />
          <g fill={glow} filter={`url(#glow-${id})`}>
            <polygon points="358,302 388,310 384,318 360,313" />
            <polygon points="442,302 412,310 416,318 440,313" />
          </g>
          {/* Binary Energy Aura */}
          <g className="char-energy" fill="none" stroke={glow} filter={`url(#glow-${id})`}>
            <circle cx="400" cy="360" r="190" strokeDasharray="12 18" strokeWidth="2.5" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function CharacterBackgroundDirector() {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const scrollProgress = useIncursionStore((s) => s.scrollProgress);
  const activeChapter = useIncursionStore((s) => s.activeChapter);
  const theme = useIncursionStore((s) => s.theme);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const quality = useIncursionStore(s => s.quality);
  const light = quality === 'low' || quality === 'balanced';
  useEffect(() => {
    const i = CHAPTER_METADATA.findIndex(c => c.id === activeChapter);
    if (i >= 0 && i + 1 < CHAPTER_METADATA.length) preloadCharacterImage(CHAPTER_METADATA[i + 1].id);
  }, [activeChapter]);

  useEffect(() => {
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let smoothJourney = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 14;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 8;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const smooth = (t: number) => {
      const c = clamp(t);
      return c * c * (3 - 2 * c);
    };

    const totalChapters = CHAPTER_METADATA.length;
    let raf = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      if (now - lastTime < (light ? 32 : 15) || document.hidden) { raf = requestAnimationFrame(animate); return; }
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const target = clamp(liveScrollProgressRef.current, 0, 1) * (totalChapters - 1);
      const followRate = 1 - Math.exp(-dt * 8.5);
      const mouseRate = 1 - Math.exp(-dt * 6.5);

      smoothJourney = reducedMotion ? target : mix(smoothJourney, target, followRate);
      smoothMouseX = reducedMotion ? 0 : mix(smoothMouseX, mouseX, mouseRate);
      smoothMouseY = reducedMotion ? 0 : mix(smoothMouseY, mouseY, mouseRate);
      const t = reducedMotion ? 0 : now * 0.001;

      const ch = Math.min(totalChapters - 1, Math.floor(smoothJourney));
      const nextCh = Math.min(totalChapters - 1, ch + 1);
      const frac = smoothJourney - ch;

      const w = window.innerWidth;
      const mobile = w < 720;

      const sideAt = (idx: number) =>
        ART_LEFT_IDS.has(CHAPTER_METADATA[idx].id) ? 24 : 73;
      const leftPct = mobile
        ? 67
        : mix(sideAt(ch), sideAt(nextCh), smooth((frac - 0.72) / 0.28));

      const breatheY = reducedMotion ? 0 : Math.sin(t * 1.05) * 8;
      const breatheScale = reducedMotion ? 1 : 1 + Math.sin(t * 0.9) * 0.025;
      const scrollScale = 1 + 0.09 * Math.sin(frac * Math.PI);
      const rotY = reducedMotion ? 0 : (frac - 0.5) * -9 + smoothMouseX;
      const rotX = reducedMotion ? 0 : -smoothMouseY * 0.5;

      // Subtle cinema cross-dissolve during boundary iris warp
      const boundaryDip =
        smoothJourney > 0.6 && !reducedMotion
          ? 1 - Math.pow(Math.sin(Math.PI * frac), 10) * 0.45
          : 1;
      const baseOpacity =
        smoothJourney < 0.8
          ? 0.96
          : mobile
          ? 0.52
          : ch === totalChapters - 1
          ? 0.5
          : 0.86;

      if (wrapRef.current) {
        // Pure GPU-composited transform (no layout-triggering left% mutation)
        wrapRef.current.style.opacity = String(baseOpacity * boundaryDip);
        wrapRef.current.style.transform = `translate3d(calc(${leftPct}vw - 50%), calc(-50% + ${breatheY}px), 0) perspective(1000px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${
          breatheScale * scrollScale
        })`;
      }

      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion, light]);

  const currentMeta =
    CHAPTER_METADATA.find((c) => c.id === activeChapter) || CHAPTER_METADATA[0];
  const chapterIndex = Math.max(
    0,
    CHAPTER_METADATA.findIndex((c) => c.id === currentMeta.id)
  );
  const isDoomsday = theme === 'doomsday';
  const accent = isDoomsday ? '#80ff5a' : currentMeta.multiverseAccent;
  const secondary = isDoomsday ? '#b89b5e' : currentMeta.multiverseSecondary;
  const isLeft = ART_LEFT_IDS.has(currentMeta.id);
  const journeyPct = Math.round(Math.max(0, Math.min(1, scrollProgress)) * 100);
  const characterImageUrl = getCharacterImage(currentMeta.id);

  return (
    <>
      {/* Fixed Anamorphic Film Letterbox */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[3] hidden md:block opacity-80"
        style={{
          boxShadow:
            'inset 0 7vh 0 -5vh #010402, inset 0 -7vh 0 -5vh #010402',
        }}
      />

      {/* Active Character Background Stage (Chapters 2-11; Chapter 1 uses dedicated Hero Image Showcase) */}
      {currentMeta.id !== 'home' && (
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-[44%] z-[2] h-[76svh] w-[112vw] sm:h-[90svh] sm:w-[min(76vw,960px)] will-change-transform transition-[filter] duration-700 ease-out"
        style={{
          transform: 'translate3d(calc(73vw - 50%), -50%, 0)',
          filter: `drop-shadow(0 0 55px ${accent}55) brightness(1.08)`,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMeta.id}
            initial={
              (reducedMotion || light)
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, filter: 'blur(6px)' }
            }
            animate={
              (reducedMotion || light)
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              (reducedMotion || light)
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.04, filter: 'blur(6px)' }
            }
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {characterImageUrl ? (
              <div className="relative flex h-full w-full items-center justify-center">
                {/* Orbital Multiverse Rings Behind Real Character Portrait */}
                <svg
                  viewBox="0 0 600 600"
                  className="pointer-events-none absolute h-[86%] w-[86%] opacity-45"
                >
                  <g fill="none" stroke={accent}>
                    <circle cx="300" cy="300" r="240" strokeWidth="1" strokeOpacity="0.4" />
                    <circle
                      className="char-spin-cw"
                      cx="300"
                      cy="300"
                      r="268"
                      strokeDasharray="85 16 6 16"
                      strokeWidth="2"
                    />
                    <circle
                      className="char-spin-ccw"
                      cx="300"
                      cy="300"
                      r="212"
                      stroke={secondary}
                      strokeDasharray="4 12"
                      strokeWidth="1.6"
                    />
                  </g>
                </svg>

                <div
                  className="relative h-[74svh] max-h-[680px] aspect-[3/4] overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 72% 78% at 50% 45%, #000 42%, rgba(0,0,0,0.62) 70%, transparent 97%)',
                    maskImage:
                      'radial-gradient(ellipse 72% 78% at 50% 45%, #000 42%, rgba(0,0,0,0.62) 70%, transparent 97%)',
                  }}
                >
                  <img
                    src={characterImageUrl}
                    srcSet={getCharacterImageSrcSet(currentMeta.id)}
                    sizes="(max-width: 640px) 86vw, 480px"
                    decoding="async"
                    fetchPriority="high"
                    alt={currentMeta.character}
                    className="h-full w-full object-cover object-top transition-all duration-700"
                    style={{
                      filter: isDoomsday
                        ? 'contrast(1.06) saturate(0.92)'
                        : 'contrast(1.08) saturate(1.16)',
                    }}
                  />
                  {isDoomsday && (
                    <div
                      className="pointer-events-none absolute inset-0 mix-blend-color opacity-25"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </div>
              </div>
            ) : (
              <CharacterArtwork
                id={currentMeta.id}
                accent={accent}
                secondary={secondary}
                isDoomsday={isDoomsday}
              />
            )}

            {/* Character Cinema Caption Badge */}
            <div
              className={`pointer-events-none absolute bottom-[12%] hidden lg:grid gap-1 font-mono uppercase tracking-[0.22em] drop-shadow-[0_2px_12px_#000] ${
                isLeft ? 'left-[18%] text-left' : 'right-[18%] text-right'
              }`}
              style={{ color: accent }}
            >
              <span className="text-[10px] opacity-85">{currentMeta.environmentTag}</span>
              <strong className="text-xl font-bold tracking-[0.16em] text-[#f1f5f9]">
                {currentMeta.character}
              </strong>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      )}

      {/* Bottom Fixed Cinema HUD across all character pages */}
      <AnimatePresence>
        {currentMeta.id !== 'home' && (
          <motion.div
            key="cinema-hud"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-[4.5%] py-4 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#d1e3ca]"
            style={{
              background: 'linear-gradient(transparent, rgba(3, 10, 6, 0.72))',
            }}
          >
            <div>
              <b className="text-[11px] sm:text-[13px] transition-colors duration-500" style={{ color: accent }}>
                {String(chapterIndex).padStart(2, '0')} / {currentMeta.label} /{' '}
                {currentMeta.character}
              </b>
              <div className="mt-2 h-[2px] w-28 sm:w-36 bg-[#bfd1b5]/20 overflow-hidden">
                <div
                  className="h-full transition-all duration-300 ease-out"
                  style={{ width: `${journeyPct}%`, backgroundColor: accent }}
                />
              </div>
            </div>

            <div className="text-right">
              <div>
                EARTH-{616 + chapterIndex} · REALITY {String(chapterIndex + 1).padStart(2, '0')}
              </div>
              <div className="transition-colors duration-500" style={{ color: accent }}>
                {journeyPct}% JOURNEY COMPLETE
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { ThemeMode } from '@/types/hackathon';

interface SovereignHeroPortraitProps {
  theme: ThemeMode;
  glowColor: string;
  goldColor: string;
}

/**
 * Original sovereign character artwork ("Lord Vaelen / Sovereign Prime"),
 * visually inspired by Doctor Doom's hooded emerald-and-steel silhouette
 * within a Marvel-style cosmic incursion aesthetic.
 */
export function SovereignHeroPortrait({
  theme,
  glowColor,
  goldColor,
}: SovereignHeroPortraitProps) {
  const isDoomsday = theme === 'doomsday';
  const cloakLight = isDoomsday ? '#4f7a53' : '#7f1d1d';
  const cloakMid = isDoomsday ? '#1c3b28' : '#3b0a18';
  const cloakDark = isDoomsday ? '#09140e' : '#12040a';
  const cloakEdge = isDoomsday ? '#78a675' : '#f87171';
  const voidInner = isDoomsday ? '#020604' : '#090207';

  return (
    <svg
      viewBox="0 0 900 940"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full select-none overflow-visible"
      role="img"
      aria-label="Lord Vaelen — Sovereign Prime, original armored character inspired by Doctor Doom"
    >
      <defs>
        <radialGradient id="sh-aura" cx="52%" cy="42%" r="52%">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.46" />
          <stop offset="42%" stopColor={goldColor} stopOpacity="0.16" />
          <stop offset="78%" stopColor={cloakMid} stopOpacity="0.08" />
          <stop offset="100%" stopColor="#020805" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="sh-planet-a" cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.55" />
          <stop offset="48%" stopColor={cloakMid} stopOpacity="0.72" />
          <stop offset="100%" stopColor="#020604" stopOpacity="0.95" />
        </radialGradient>

        <linearGradient id="sh-hood" x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={cloakLight} />
          <stop offset="30%" stopColor={cloakMid} />
          <stop offset="72%" stopColor={cloakDark} />
          <stop offset="100%" stopColor={cloakMid} />
        </linearGradient>

        <linearGradient id="sh-cape" x1="0" y1="0" x2="1" y2="0.9">
          <stop offset="0%" stopColor={cloakDark} />
          <stop offset="35%" stopColor={cloakMid} />
          <stop offset="68%" stopColor={cloakDark} />
          <stop offset="100%" stopColor={cloakLight} />
        </linearGradient>

        <linearGradient id="sh-steel" x1="0.1" y1="0" x2="0.9" y2="0.85">
          <stop offset="0%" stopColor="#26302b" />
          <stop offset="18%" stopColor="#d7e1db" />
          <stop offset="36%" stopColor="#6c7b73" />
          <stop offset="52%" stopColor="#f1f5f9" />
          <stop offset="68%" stopColor="#3c4742" />
          <stop offset="86%" stopColor="#93a59b" />
          <stop offset="100%" stopColor="#1e2622" />
        </linearGradient>

        <linearGradient id="sh-dark-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c8f84" />
          <stop offset="38%" stopColor="#2a342f" />
          <stop offset="70%" stopColor="#0f1713" />
          <stop offset="100%" stopColor="#8ca194" />
        </linearGradient>

        <linearGradient id="sh-plate" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#b8c7be" />
          <stop offset="22%" stopColor="#46524c" />
          <stop offset="52%" stopColor="#8f9f96" />
          <stop offset="78%" stopColor="#202b25" />
          <stop offset="100%" stopColor="#0b130f" />
        </linearGradient>

        <linearGradient id="sh-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor={goldColor} />
          <stop offset="100%" stopColor="#5c461c" />
        </linearGradient>

        <radialGradient id="sh-void" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#000201" />
          <stop offset="100%" stopColor={voidInner} />
        </radialGradient>

        <filter id="sh-glow" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="sh-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="14" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="sh-shadow">
          <feDropShadow dx="0" dy="18" stdDeviation="20" floodColor="#000" floodOpacity="0.9" />
        </filter>
      </defs>

      {/* Cosmic Aura & Dimensional Fracture Rings */}
      <ellipse cx="470" cy="400" rx="410" ry="395" fill="url(#sh-aura)" />

      {/* Colliding Multiverse Planet Silhouette Behind Right Shoulder */}
      <g opacity="0.58">
        <circle
          cx="655"
          cy="245"
          r="138"
          fill="url(#sh-planet-a)"
          stroke={glowColor}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <ellipse
          cx="655"
          cy="245"
          rx="205"
          ry="42"
          transform="rotate(-18 655 245)"
          fill="none"
          stroke={goldColor}
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeDasharray="18 10 4 10"
        />
      </g>

      {/* Orbital Incursion Portal Geometry */}
      <g fill="none" stroke={glowColor} opacity="0.52">
        <circle cx="470" cy="390" r="285" strokeWidth="1" />
        <circle
          className="char-spin-cw"
          cx="470"
          cy="390"
          r="306"
          strokeWidth="2.2"
          strokeDasharray="105 14 5 14 190 28"
        />
        <circle
          className="char-spin-ccw"
          cx="470"
          cy="390"
          r="258"
          stroke={goldColor}
          strokeWidth="1.6"
          strokeDasharray="4 12"
        />
        <circle cx="470" cy="390" r="335" strokeDasharray="1 16" strokeWidth="1.2" />
        <path d="M470 30 v58 m0 604 v72 M112 390 h58 m596 0 h58" strokeWidth="1.6" />
      </g>

      {/* Arcane-Tech Lightning Discharges */}
      <g
        className="char-energy"
        fill="none"
        stroke={glowColor}
        filter="url(#sh-glow)"
        opacity="0.72"
      >
        <path
          d="M175 215 l-44 46 36 12 -64 68 62 -14 -22 60 M758 155 l-32 68 34 -4 -52 96 M775 535 l-54 20 20 38 -58 30 M168 575 l-42 36 24 12 -62 52"
          strokeWidth="2.2"
        />
      </g>

      {/* Main Armored Sovereign Character */}
      <g filter="url(#sh-shadow)">
        {/* Flowing Sovereign Cape & Heavy Draped Mantle */}
        <path
          d="M175 568 Q255 478 338 446 L602 452 Q725 492 795 596 L855 940 H110 Z"
          fill="url(#sh-cape)"
          stroke={cloakEdge}
          strokeWidth="2.2"
        />
        <path
          d="M210 568 Q285 510 348 486 L380 940 H130 Z"
          fill={cloakDark}
          opacity="0.6"
        />
        <path
          d="M735 568 Q655 510 592 486 L565 940 H825 Z"
          fill={cloakDark}
          opacity="0.55"
        />

        {/* Segmented Titanium Pauldrons & Shoulder Plates */}
        <path
          d="M188 575 Q292 522 356 492 L416 638 L372 940 H125 Z"
          fill="url(#sh-plate)"
          stroke="#a8b8ae"
          strokeWidth="2.2"
        />
        <path
          d="M584 494 Q686 512 762 582 L822 940 H560 L534 644 Z"
          fill="url(#sh-plate)"
          stroke="#95a89c"
          strokeWidth="2.2"
        />
        {/* Pauldron Ridge Trim */}
        <path
          d="M212 588 Q295 546 346 520 M596 522 Q676 544 742 595"
          fill="none"
          stroke={goldColor}
          strokeWidth="2.5"
          opacity="0.78"
        />

        {/* Armored Breastplate & Abdomen */}
        <path
          d="M366 575 L470 644 L574 575 L605 940 H335 Z"
          fill="url(#sh-dark-steel)"
          stroke="#758a7c"
          strokeWidth="3"
        />
        <path
          d="M396 632 L470 676 L544 632 L530 785 L470 818 L410 785 Z"
          fill="url(#sh-steel)"
          stroke="#bac7bf"
          strokeWidth="1.8"
          opacity="0.88"
        />

        {/* Sovereign Six-Pointed Incursion Chest Core */}
        <g transform="translate(470 712)" filter="url(#sh-glow)">
          <polygon
            points="0,-36 31,-18 31,18 0,36 -31,18 -31,-18"
            fill="#040a07"
            stroke={goldColor}
            strokeWidth="3"
          />
          <polygon
            points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
            fill={glowColor}
            fillOpacity="0.22"
            stroke={glowColor}
            strokeWidth="2"
          />
          <circle r="9" fill={glowColor} />
        </g>

        {/* Twin Gold Cloak Clasps & Sovereign Link Chain */}
        <path
          d="M292 578 Q470 674 648 578"
          fill="none"
          stroke="url(#sh-gold)"
          strokeDasharray="10 6"
          strokeWidth="7"
        />
        {[292, 648].map((cx) => (
          <g key={cx} transform={`translate(${cx} 578)`}>
            <circle r="33" fill="url(#sh-gold)" stroke="#fef9c3" strokeWidth="2.4" />
            <circle r="19" fill="#0d1712" stroke={glowColor} strokeWidth="2" />
            <circle r="7" fill={glowColor} filter="url(#sh-glow)" />
          </g>
        ))}

        {/* Raised Arcane-Tech Gauntlet (Left Foreground) Channeling Cosmic Energy */}
        <g transform="translate(248 730)">
          <path
            d="M-38 110 L-44 -10 L-22 -48 L22 -44 L36 0 L28 110 Z"
            fill="url(#sh-steel)"
            stroke="#c9d6ce"
            strokeWidth="2"
          />
          <path
            d="M-24 -48 L-30 -84 L-14 -88 L-10 -52 M-4 -50 L-4 -92 L12 -92 L12 -50 M22 -44 L32 -78 L44 -70 L32 -36"
            fill="url(#sh-dark-steel)"
            stroke="#a9bab0"
            strokeWidth="1.6"
          />
          {/* Swirling Incursion Energy Sphere in Palm */}
          <g transform="translate(4 -116)" filter="url(#sh-soft-glow)">
            <circle r="24" fill={glowColor} opacity="0.85" />
            <circle r="44" fill="none" stroke={glowColor} strokeWidth="2.4" strokeDasharray="14 8" />
            <polygon
              points="0,-34 10,-10 34,0 10,10 0,34 -10,10 -34,0 -10,-10"
              fill="#ffffff"
              opacity="0.75"
            />
          </g>
        </g>

        {/* Deep Armored Cowl / Hood */}
        <path
          d="M262 504 Q228 390 254 272 278 164 382 100 426 70 470 36 528 70 584 118 678 205 688 322 696 420 658 522 L586 602 L338 600 Z"
          fill="url(#sh-hood)"
          stroke={cloakEdge}
          strokeWidth="2.4"
        />
        {/* Inner Gold Hood Embroidery Line */}
        <path
          d="M294 480 Q282 350 338 248 396 146 470 96 552 152 604 252 654 352 634 480"
          fill="none"
          stroke={goldColor}
          strokeOpacity="0.45"
          strokeWidth="2.2"
        />

        {/* Deep Shadow Void Inside Cowl */}
        <path
          d="M296 474 Q288 348 340 252 396 160 470 112 548 170 600 264 650 358 630 476 L574 568 H352 Z"
          fill="url(#sh-void)"
          stroke={cloakEdge}
          strokeOpacity="0.32"
          strokeWidth="4"
        />

        {/* Sculpted Original Titanium Faceplate / Sovereign Helm */}
        <path
          d="M366 254 L414 202 L470 178 L528 202 L574 254 L594 328 L578 422 L544 498 L470 552 L396 498 L360 422 L346 328 Z"
          fill="url(#sh-steel)"
          stroke="#d1ded6"
          strokeWidth="2.2"
        />

        {/* Forehead Sovereign Crown Crest */}
        <path
          d="M446 196 L470 172 L494 196 L482 246 L470 256 L458 246 Z"
          fill="url(#sh-gold)"
          stroke="#fef08a"
          strokeWidth="1.4"
        />

        {/* Angular Brow & Visor Recess */}
        <path
          d="M350 296 L438 304 L470 322 L502 304 L590 296 L580 368 L510 382 L470 360 L430 382 L358 368 Z"
          fill="#141e18"
          stroke="#b1c0b6"
          strokeWidth="2"
        />

        {/* Recessed Eye Sockets */}
        <path
          d="M366 320 L434 330 L426 355 L370 344 Z M574 320 L506 330 L514 355 L570 344 Z"
          fill="#020604"
          stroke="#9aaea2"
          strokeWidth="1.8"
        />

        {/* Piercing Glowing Optic Slits */}
        <g fill={glowColor} filter="url(#sh-glow)">
          <path d="M377 334 L424 341 L420 348 L381 342 Z" />
          <path d="M563 334 L516 341 L520 348 L559 342 Z" />
        </g>

        {/* Sculpted Nasal Bridge & Cheek Flanges */}
        <path
          d="M470 288 L445 340 L432 402 L470 424 L508 402 L495 340 Z"
          fill="url(#sh-steel)"
          stroke="#c5d4cb"
          strokeWidth="2"
        />

        {/* Temple Armor Rivets */}
        {[358, 582].map((rx) =>
          [272, 396].map((ry) => (
            <circle
              key={`${rx}-${ry}`}
              cx={rx}
              cy={ry}
              r="4.5"
              fill="url(#sh-gold)"
              stroke="#0c1410"
              strokeWidth="1.2"
            />
          ))
        )}

        {/* Mechanical Respirator Jaw & Vertical Slits */}
        <path
          d="M414 434 L470 426 L526 434 L520 484 L470 518 L420 484 Z"
          fill="#121c16"
          stroke="#b1c0b6"
          strokeWidth="2"
        />
        <g stroke="#b8c7be" strokeWidth="3.2" strokeLinecap="round">
          <path d="M440 448 v18 M452 448 v20 M464 448 v22 M476 448 v22 M488 448 v20 M500 448 v18" />
        </g>

        {/* Chin Armor Guard */}
        <path
          d="M396 498 L420 484 L470 518 L520 484 L544 498 L470 552 Z"
          fill="url(#sh-plate)"
          stroke="#9eb2a4"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}

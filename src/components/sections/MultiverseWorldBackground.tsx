import { useEffect, useRef } from 'react';
import { CHAPTER_METADATA } from '@/data/defaultEventData';
import { liveScrollProgressRef, useIncursionStore } from '@/store/useIncursionStore';

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) || 192,
    parseInt(clean.slice(2, 4), 16) || 239,
    parseInt(clean.slice(4, 6), 16) || 148,
  ];
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl
    .toString(16)
    .padStart(2, '0')}`;
}

function hexToRgba(hex: string, alpha: number) {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const ART_LEFT_IDS = new Set(['timeline', 'sponsors', 'faq']);

export function MultiverseWorldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = useIncursionStore((s) => s.theme);
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const quality = useIncursionStore(s => s.quality);
  const lite = quality === 'low' || quality === 'balanced' || reducedMotion;

  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, lite ? 0.85 : 1.25);
    let journey = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 0.85 : 1.25);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let seed = 41;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const stars = Array.from({ length: lite ? 95 : 210 }, () => [rnd(), rnd(), rnd(), rnd()]);
    const sparks = Array.from({ length: lite ? 30 : 75 }, (_, i) => ({
      x: (Math.sin(i * 12.989) * 0.5 + 0.5),
      y: (Math.sin(i * 78.233 + 3) * 0.5 + 0.5),
      d: ((i % 11) + 1) / 11,
    }));
    const debris = Array.from({ length: lite ? 28 : 65 }, () => [
      (rnd() - 0.5) * 1600,
      (rnd() - 0.5) * 900,
      rnd() * 4500 + 50,
      rnd() * 12 + 1,
      rnd(),
    ]);
    const towers = Array.from({ length: lite ? 40 : 85 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        z: 150 + Math.floor(i / 2) * 145 + rnd() * 70,
        x: side * (175 + rnd() * 500),
        y: 65 + rnd() * 280,
        b: 45 + rnd() * 115,
        d: 60 + rnd() * 100,
      };
    });

    const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const smooth = (t: number) => {
      const c = clamp(t);
      return c * c * (3 - 2 * c);
    };

    const poly = (points: [number, number][], fill: string, stroke?: string) => {
      ctx.beginPath();
      points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    };

    const line = (x1: number, y1: number, x2: number, y2: number, col: string, sw = 1) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = col;
      ctx.lineWidth = sw;
      ctx.stroke();
      ctx.lineWidth = 1;
    };

    const glow = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const drawPlanet = (x: number, y: number, r: number, col: string, t: number, rimCol: string) => {
      if (r < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.clip();
      const g = ctx.createRadialGradient(x - r * 0.42, y - r * 0.48, 0, x, y, r * 1.1);
      g.addColorStop(0, col);
      g.addColorStop(0.42, '#283f32');
      g.addColorStop(0.85, '#0b1512');
      g.addColorStop(1, '#030806');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let i = 0; i < 55; i++) {
        const yy = y - r + (i * r * 2) / 55;
        ctx.strokeStyle = i % 4 ? '#09150f22' : '#c3e4af12';
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(x - r, yy);
        ctx.bezierCurveTo(
          x - r * 0.2,
          yy + Math.sin(i + t) * r * 0.13,
          x + r * 0.3,
          yy - Math.cos(i) * r * 0.15,
          x + r,
          yy + r * 0.05
        );
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const totalChapters = CHAPTER_METADATA.length;
    let raf = 0;
    let lastTime = performance.now();
    let themeBlend = themeRef.current === 'multiverse' ? 1 : 0;

    const draw = (time: number) => {
      if (document.hidden || time - lastTime < (lite ? 40 : 24)) { raf = requestAnimationFrame(draw); return; }
      const dt = Math.min(0.1, (time - lastTime) / 1000);
      lastTime = time;

      const target = clamp(liveScrollProgressRef.current, 0, 1) * (totalChapters - 1);
      const followRate = 1 - Math.exp(-dt * 8.2);
      journey = reducedMotion ? target : mix(journey, target, followRate);
      const t = reducedMotion ? 0 : time * 0.001;

      const targetTheme = themeRef.current === 'multiverse' ? 1 : 0;
      themeBlend = reducedMotion
        ? targetTheme
        : mix(themeBlend, targetTheme, 1 - Math.exp(-dt * 5.0));

      const ch = Math.min(totalChapters - 1, Math.floor(journey));
      const nextCh = Math.min(totalChapters - 1, ch + 1);
      const p = journey - ch;
      const chapMeta = CHAPTER_METADATA[ch];
      const nextMeta = CHAPTER_METADATA[nextCh];
      const isMarvel = themeBlend > 0.5;

      const smoothMultiverseHex = lerpHex(
        chapMeta.multiverseAccent,
        nextMeta.multiverseAccent,
        p
      );
      const smoothDoomHex=lerpHex(chapMeta.doomsdayAccent,nextMeta.doomsdayAccent,p);
      const accentHex=lerpHex(smoothDoomHex,smoothMultiverseHex,themeBlend);

      const scale = Math.min(w, h);
      const cx = w * 0.5;
      const cy = h * 0.49;
      const camZ = journey * 260 + t * 14;
      const camX = Math.sin(journey * 0.8 + t * 0.05) * 145;
      const camY = 30 + Math.sin(journey * 0.6) * 48;
      const f = scale * 0.84;

      const project = (x: number, y: number, z: number): [number, number] | null => {
        const dep = z - camZ;
        if (dep < 15) return null;
        return [cx + ((x - camX) * f) / dep, cy + ((camY - y) * f) / dep];
      };

      const homeGreenFactor = smooth(clamp(journey));
      const skyMid=lerpHex('#080c10',accentHex,homeGreenFactor*.12+.04);
      const skyLow=lerpHex('#050709',accentHex,.045);

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#020705');
      sky.addColorStop(0.49, skyMid);
      sky.addColorStop(0.75, skyLow);
      sky.addColorStop(1, '#020805');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      glow(
        cx + Math.sin(journey + t * 0.1) * w * 0.25,
        h * 0.35,
        scale * 0.78,
        hexToRgba(accentHex, 0.22)
      );

      // Stars
      for (const [a, b, z, k] of stars) {
        const x = (a * w + journey * 30 * z + t * 6 * z) % w;
        const y = b * h * 0.65;
        ctx.fillStyle = hexToRgba(accentHex, 0.13 + z * 0.45);
        ctx.fillRect(x, y, 1 + k * 1.4, 1 + k * 1.4);
      }

      // Colliding banded planets + lightning in Home & Finale / Breach zones
      const homeBreach = smooth(1 - journey / 1.4) * 0.85;
      const finalBreach = smooth((journey - (totalChapters - 2.4)) / 1.4);
      const breach = Math.max(homeBreach, finalBreach);
      if (breach > 0.02) {
        const pr = scale * 0.29 * (0.76 + breach * 0.3);
        drawPlanet(
          cx + w * 0.13 - breach * w * 0.025,
          h * 0.28,
          pr,
          isMarvel ? accentHex : '#7a9867',
          t,
          hexToRgba(accentHex, 0.55)
        );
        drawPlanet(
          cx + w * 0.37 - breach * w * 0.09,
          h * 0.48,
          pr * 0.68,
          '#7d7960',
          t,
          hexToRgba(accentHex, 0.45)
        );
        glow(cx + w * 0.26, h * 0.38, pr * 0.62, hexToRgba(accentHex, breach * 0.42));
        if (!reducedMotion) {
          for (let j = 0; j < 7; j++) {
            let xx = cx + w * 0.24;
            let yy = h * 0.37;
            for (let k = 0; k < 5; k++) {
              const nx = xx + Math.sin(j * 2 + k * 5 + t * 4) * pr * 0.21;
              const ny = yy + (k - 1) * pr * 0.13;
              line(xx, yy, nx, ny, hexToRgba(accentHex, 0.6), 1.2);
              xx = nx;
              yy = ny;
            }
          }
        }
      }

      // 3 Parallax horizon silhouettes
      for (let layer = 0; layer < 3; layer++) {
        const y = h * (0.48 + layer * 0.075);
        const pts: [number, number][] = [
          [0, h],
          [0, y],
        ];
        for (let i = 0; i <= 22; i++) {
          const x = (i * w) / 22;
          const a = Math.sin(i * 2.1 + layer + journey * 0.12 + t * 0.04);
          const b = Math.cos(i * 0.7 + layer * 4);
          pts.push([x, y - (a * 0.4 + b * 0.6) * scale * (0.08 + layer * 0.018)]);
        }
        pts.push([w, h]);
        poly(pts, ['#0b1a13', '#09160f', '#07110c'][layer]);
      }

      // Infinite architectural fly-through towers across all chapters
      const loopLen = 56 * 145;
      const wrappedTowers = towers
        .map((o) => {
          const relZ = (((o.z - camZ) % loopLen) + loopLen) % loopLen + 30;
          return { ...o, worldZ: camZ + relZ, relZ };
        })
        .sort((a, b) => b.relZ - a.relZ);

      for (const o of wrappedTowers) {
        const x = o.x;
        const y = o.y;
        const z = o.worldZ;
        const b = o.b;
        const d = o.d;
        const a = project(x - b / 2, 0, z);
        const bb = project(x + b / 2, 0, z);
        const cc = project(x + b / 2, y, z);
        const dd = project(x - b / 2, y, z);
        const ee = project(x + b / 2, y, z + d);
        const ff = project(x - b / 2, y, z + d);
        const gg = project(x + b / 2, 0, z + d);
        const hh = project(x - b / 2, 0, z + d);
        if (!a || !bb || !cc || !dd || !ee || !ff || !gg || !hh) continue;

        const fog = clamp(o.relZ / 2500);
        const shade = Math.floor(13 + fog * 12);
        poly([dd, cc, ee, ff], `rgb(${shade + 12},${shade + 25},${shade + 16})`, hexToRgba(accentHex, 0.14));
        poly([a, bb, cc, dd], `rgb(${shade},${shade + 8},${shade + 3})`, hexToRgba(accentHex, 0.15));
        poly(o.x < 0 ? [bb, gg, ee, cc] : [a, hh, ff, dd], '#07130c', hexToRgba(accentHex, 0.15));
        const tip = project(x, y + 35, z + d / 2);
        if (tip) poly([dd, cc, tip], '#18291b', hexToRgba(accentHex, 0.2));
        if (o.relZ < 1800) {
          for (let k = 1; k < 7; k++) {
            const yy = (y * k) / 7;
            const left = project(x - b * 0.29, yy, z - 0.5);
            const right = project(x + b * 0.29, yy, z - 0.5);
            if (left && right) {
              line(
                left[0],
                left[1],
                right[0],
                right[1],
                k % 3 === 0 ? hexToRgba(accentHex, 0.55) : hexToRgba(accentHex, 0.28),
                Math.max(0.6, (f / o.relZ) * 1.3)
              );
            }
          }
        }
      }

      // Receding perspective corridor grid
      const gridStep = 100;
      const zOffset = camZ % gridStep;
      for (let j = 0; j < 18; j++) {
        const z = camZ - zOffset + 40 + j * gridStep;
        const a = project(-170, 0, z);
        const b = project(170, 0, z);
        if (a && b) line(a[0], a[1], b[0], b[1], hexToRgba(accentHex, 0.2), 1);
      }
      for (const x of [-170, -100, 100, 170]) {
        const a = project(x, 0, camZ + 45);
        const b = project(x, 0, camZ + 2200);
        if (a && b) {
          line(
            a[0],
            a[1],
            b[0],
            b[1],
            x === -170 || x === 170 ? hexToRgba(accentHex, 0.52) : hexToRgba(accentHex, 0.24),
            1.4
          );
        }
      }

      // Swirling 6-ring segmented dimensional portal + 90 radial ticks
      const portalX = cx + Math.sin(journey * 0.92 + 0.5) * w * 0.18;
      const portalY = cy - scale * 0.035;
      let rad = scale * (0.19 + 0.16 * smooth(p));
      if (journey < 0.8) rad = scale * (0.29 + journey * 0.15);
      if (journey > totalChapters - 1.2) rad = scale * (0.29 + 0.3 * smooth(journey - (totalChapters - 1.2)));

      glow(portalX, portalY, rad * 1.65, hexToRgba(accentHex, 0.22));
      ctx.save();
      ctx.translate(portalX, portalY);
      ctx.scale(0.84, 1);
      for (let k = 0; k < 6; k++) {
        const r = rad * (1 + k * 0.035);
        ctx.beginPath();
        ctx.arc(0, 0, r, t * 0.18 + k * 0.7, t * 0.18 + k * 0.7 + Math.PI * (1.7 - k * 0.09));
        ctx.strokeStyle =
          k === 0 ? hexToRgba(accentHex, 0.78) : hexToRgba(accentHex, 0.32 - k * 0.035);
        ctx.lineWidth = k === 0 ? 2 : 1;
        ctx.shadowColor = accentHex;
        ctx.shadowBlur = k === 0 ? 15 : 0;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      for (let i = 0; i < 90; i++) {
        const a = (i * Math.PI) / 45 + t * 0.11;
        const r = rad * 1.15;
        line(
          Math.cos(a) * r,
          Math.sin(a) * r,
          Math.cos(a) * (r + (i % 5 === 0 ? 13 : 5)),
          Math.sin(a) * (r + (i % 5 === 0 ? 13 : 5)),
          hexToRgba(accentHex, 0.42)
        );
      }
      ctx.restore();

      // Perspective floating debris
      for (const [x, y, z, r, k] of debris) {
        const dep = (((z - camZ + t * 8) % 4500) + 4500) % 4500 + 35;
        const px = cx + ((x - camX) * f) / dep;
        const py = cy + ((camY - y) * f) / dep;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        const sz = clamp((r * f) / dep, 0.5, 8);
        ctx.fillStyle = k > 0.8 ? hexToRgba(accentHex, 0.68) : hexToRgba(accentHex, 0.32);
        ctx.fillRect(px, py, sz, sz * 0.6);
      }

      // Character-specific atmospheric motifs per section
      const realm = chapMeta.id;
      ctx.save();
      ctx.globalAlpha = 0.34;
      const ox = ART_LEFT_IDS.has(realm) ? w * 0.26 : w * 0.74;
      const oy = h * 0.42;
      if (realm === 'about') {
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6 + t * 0.05;
          line(ox, oy, ox + Math.cos(a) * scale, oy + Math.sin(a) * scale, hexToRgba(accentHex, 0.45));
        }
        for (let j = 1; j < 7; j++) {
          ctx.beginPath();
          for (let i = 0; i <= 12; i++) {
            const a = (i * Math.PI) / 6 + t * 0.05;
            const rr = j * scale * 0.095;
            const xx = ox + Math.cos(a) * rr;
            const yy = oy + Math.sin(a) * rr;
            i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
          }
          ctx.strokeStyle = hexToRgba(accentHex, 0.48);
          ctx.stroke();
        }
      } else if (realm === 'mentors') {
        for (let i = 0; i < 4; i++) {
          let x = ox + i * 35 - 50;
          let y = 0;
          for (let j = 0; j < 7; j++) {
            const xx = x + Math.sin(i * 3 + j * 5 + t * 3) * 60;
            const yy = y + h / 11;
            line(x, y, xx, yy, hexToRgba(accentHex, 0.72), 2);
            x = xx;
            y = yy;
          }
        }
      } else if (realm === 'timeline') {
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(0, h * 0.76);
          ctx.bezierCurveTo(w * 0.3, h * 0.45, w * 0.57, h * 0.7, w, h * (0.08 + i * 0.1));
          ctx.strokeStyle = hexToRgba(accentHex, 0.48);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } else if (realm === 'tracks' || realm === 'faq' || realm === 'rules' || realm === 'teams') {
        for (let i = 0; i < 5; i++) {
          const rr = scale * (0.12 + i * 0.06);
          ctx.strokeStyle = hexToRgba(accentHex, 0.52);
          ctx.strokeRect(ox - rr, oy - rr, rr * 2, rr * 2);
        }
      } else if (realm === 'prizes' || realm === 'sponsors' || realm === 'register') {
        for (let i = 0; i < 30; i++) {
          const a = (i * Math.PI * 2) / 30 + t * 0.09;
          const rr = scale * (0.15 + (i % 5) * 0.065);
          line(
            ox + Math.cos(a) * rr,
            oy + Math.sin(a) * rr,
            ox + Math.cos(a) * (rr + 35),
            oy + Math.sin(a) * (rr + 35),
            hexToRgba(accentHex, 0.65),
            2
          );
        }
      }
      ctx.restore();

      // Film-cut dimensional iris & light streaks at chapter boundaries
      const warp = reducedMotion
        ? 0
        : smooth((p - 0.7) / 0.29) * (1 - smooth((p - 0.985) / 0.015)) * (journey < 0.6 ? 0.3 : 1);
      if (warp > 0.005) {
        ctx.save();
        ctx.globalAlpha = warp * 0.7;
        const k = 1 + warp * 1.9;
        const ring = ctx.createRadialGradient(
          w * 0.51,
          h * 0.48,
          scale * 0.08,
          w * 0.51,
          h * 0.48,
          scale * 0.73
        );
        ring.addColorStop(0, 'transparent');
        ring.addColorStop(0.61, hexToRgba(accentHex, 0.08));
        ring.addColorStop(0.69, hexToRgba(accentHex, 0.35));
        ring.addColorStop(0.75, 'transparent');
        ctx.fillStyle = ring;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 52; i++) {
          const a = (i * 2 * Math.PI) / 52 + t * 0.025;
          const r = scale * (0.18 + (i % 8) * 0.035) * k;
          line(
            w * 0.51 + Math.cos(a) * r,
            h * 0.48 + Math.sin(a) * r,
            w * 0.51 + Math.cos(a) * (r + scale * 0.2 * warp),
            h * 0.48 + Math.sin(a) * (r + scale * 0.2 * warp),
            i % 5 === 0 ? '#e6ffe0' : hexToRgba(accentHex, 0.85),
            i % 5 === 0 ? 1.8 : 0.7
          );
        }
        ctx.restore();
      }

      // Bottom ground fog
      const fog = ctx.createLinearGradient(0, h * 0.62, 0, h);
      fog.addColorStop(0, 'transparent');
      fog.addColorStop(1, '#030906b5');
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // Upward-drifting foreground sparks (matching #doom-cinema sparks)
      for (const v of sparks) {
        const x = (((v.x + Math.sin(t * 0.12 + v.d) * 0.07 + journey * 0.013 * v.d) % 1) + 1) % 1 * w;
        const y = (((v.y - t * 0.014 * v.d - journey * 0.045 * v.d) % 1) + 1) % 1 * h;
        ctx.globalAlpha = 0.14 + 0.42 * v.d;
        ctx.fillStyle=hexToRgba(accentHex,.9);
        ctx.fillRect(x, y, 1.3 * v.d, 1.3 * v.d);
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, lite]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.13]"
        style={{
          background:
            'repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,0.22) 4px)',
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-[1] cinematic-vignette" />
    </div>
  );
}

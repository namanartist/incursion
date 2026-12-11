import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, RotateCcw, SkipForward, Zap } from 'lucide-react';
import { soundEngine } from '@/audio/SoundEngine';
import { useIncursionStore } from '@/store/useIncursionStore';

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'spike' | 'monolith' | 'drone';
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
}

export function DoomRunner() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crashTimer = useRef(0);
  const [score, setScore] = useState(0);
  const [gameOverFreeze, setGameOverFreeze] = useState(false);
  const [started, setStarted] = useState(false);
  const [renderFailed, setRenderFailed] = useState(false);

  const highScore = useIncursionStore((s) => s.highScore);
  const recordScore = useIncursionStore((s) => s.recordScore);
  const setPhase = useIncursionStore((s) => s.setPhase);

  const stateRef = useRef({
    running: true,
    ended: false,
    started: false,
    speed: 440,
    distance: 0,
    score: 0,
    playerY: 0,
    playerVy: 0,
    grounded: true,
    ducking: false,
    runCycle: 0,
    capePoints: Array.from({ length: 8 }, () => ({ x: 0, y: 0 })),
    obstacles: [] as Obstacle[],
    particles: [] as Particle[],
    stars: [] as Star[],
    spawnTimer: 1.0,
    lightningAlpha: 0,
    lightningTimer: 3.2,
    shake: 0,
    crashTime: 0,
  });

  const triggerJump = useCallback(() => {
    const st = stateRef.current;
    if (useIncursionStore.getState().phase !== 'game') return;
    try { soundEngine.unlock(); } catch {}
    if (st.ended) return;
    if (!st.started) {
      st.started = true;
      setStarted(true);
    }
    if (st.grounded) {
      st.playerVy = -760;
      st.grounded = false;
      st.ducking = false;
      try { soundEngine.playJump(); } catch {}
      for (let i = 0; i < 12; i++) {
        st.particles.push({
          x: 132 + (Math.random() - 0.5) * 26,
          y: 0, // resolved relative to ground in draw
          vx: -120 - Math.random() * 140,
          vy: -40 - Math.random() * 110,
          life: 0.45,
          maxLife: 0.45,
          color: i % 2 === 0 ? '#18ff82' : '#94a3b8',
          size: 2.5 + Math.random() * 2.5,
        });
      }
    }
  }, []);

  const setDuck = useCallback((isDucking: boolean) => {
    const st = stateRef.current;
    if (st.ended) return;
    if (!st.started && isDucking) {
      st.started = true;
      setStarted(true);
    }
    st.ducking = isDucking;
    if (isDucking && !st.grounded && st.playerVy < 380) {
      st.playerVy = 540; // fast drop
    }
  }, []);

  const resetGame = useCallback(() => {
    window.clearTimeout(crashTimer.current);
    const st = stateRef.current;
    st.running = true;
    st.ended = false;
    st.started = true;
    st.speed = 440;
    st.distance = 0;
    st.score = 0;
    st.playerY = 0;
    st.playerVy = 0;
    st.grounded = true;
    st.ducking = false;
    st.obstacles = [];
    st.particles = [];
    st.spawnTimer = 1.1;
    st.shake = 0;
    setScore(0);
    setGameOverFreeze(false);
    setStarted(true);
  }, []);

  const handleSkip = useCallback(() => {
    window.clearTimeout(crashTimer.current);
    setPhase('transition');
    try { soundEngine.unlock(); soundEngine.playPortalSweep(); } catch {}
  }, [setPhase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (useIncursionStore.getState().phase !== 'game' || (e.target instanceof HTMLElement && e.target.closest('button,input,textarea,select,a'))) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setDuck(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuck(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [setDuck, triggerJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) { setRenderFailed(true); return; }

    const roundRect = (x:number,y:number,w:number,h:number,r:number) => {
      if (typeof ctx.roundRect === 'function') ctx.roundRect(x,y,w,h,r);
      else ctx.rect(x,y,w,h);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (stateRef.current.stars.length === 0) {
        stateRef.current.stars = Array.from({ length: window.innerWidth < 768 ? 42 : 70 }, () => ({
          x: Math.random() * window.innerWidth,
          y: Math.random() * (window.innerHeight * 0.72),
          r: 0.7 + Math.random() * 1.6,
          speed: 12 + Math.random() * 45,
          alpha: 0.25 + Math.random() * 0.75,
        }));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();

    const drawDoomCharacter = (
      px: number,
      groundY: number,
      py: number,
      ducking: boolean,
      runCycle: number,
      crashed: boolean
    ) => {
      const baseY = groundY + py;
      const height = ducking ? 46 : 82;
      const topY = baseY - height;
      const st = stateRef.current;

      // Flowing green cape physics nodes
      const shoulderX = px - 4;
      const shoulderY = topY + (ducking ? 12 : 20);
      st.capePoints[0] = { x: shoulderX, y: shoulderY };
      for (let i = 1; i < st.capePoints.length; i++) {
        const prev = st.capePoints[i - 1];
        const targetX = prev.x - 10;
        const wave = Math.sin(runCycle * 1.3 - i * 0.7) * (crashed ? 1.2 : 4.5);
        const targetY = prev.y + 4.5 + wave * 0.4 + (st.playerVy * 0.008);
        st.capePoints[i].x += (targetX - st.capePoints[i].x) * 0.42;
        st.capePoints[i].y += (targetY - st.capePoints[i].y) * 0.42;
      }

      ctx.save();
      if (crashed) {
        ctx.translate(px, baseY - height / 2);
        ctx.rotate(-0.28);
        ctx.translate(-px, -(baseY - height / 2));
      }

      // Draw multi-segment flowing cape with metallic/emerald shading
      const capeGrad = ctx.createLinearGradient(px - 72, shoulderY, px, shoulderY + 55);
      capeGrad.addColorStop(0, '#041f12');
      capeGrad.addColorStop(0.65, '#0b462b');
      capeGrad.addColorStop(1, '#18ff82');

      ctx.beginPath();
      ctx.moveTo(st.capePoints[0].x, st.capePoints[0].y);
      for (let i = 1; i < st.capePoints.length; i++) {
        ctx.lineTo(st.capePoints[i].x, st.capePoints[i].y);
      }
      for (let i = st.capePoints.length - 1; i >= 0; i--) {
        ctx.lineTo(st.capePoints[i].x + 6, st.capePoints[i].y + 22 - i * 1.2);
      }
      ctx.closePath();
      ctx.fillStyle = capeGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(24, 255, 130, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Articulated legs
      const legStride = st.grounded ? Math.sin(runCycle) * 14 : 9;
      const drawLeg = (offset: number, shade: string) => {
        ctx.strokeStyle = shade;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px + 2, baseY - (ducking ? 18 : 30));
        ctx.lineTo(px + offset, baseY - 4);
        ctx.stroke();
        // Metallic boot
        ctx.fillStyle = '#9aa6b2';
        ctx.fillRect(px + offset - 4, baseY - 7, 13, 7);
      };
      drawLeg(-legStride, '#475569');
      drawLeg(legStride, '#94a3b8');

      // Armored torso with specular metal gradient
      const torsoGrad = ctx.createLinearGradient(px - 14, topY + 14, px + 18, baseY - 22);
      torsoGrad.addColorStop(0, '#e2e8f0');
      torsoGrad.addColorStop(0.45, '#7c8894');
      torsoGrad.addColorStop(1, '#273038');

      ctx.fillStyle = torsoGrad;
      ctx.beginPath();
      roundRect(px - 13, topY + (ducking ? 10 : 18), 28, ducking ? 22 : 34, 5);
      ctx.fill();

      // Emerald chest core & gold belt
      ctx.fillStyle = '#18ff82';
      ctx.shadowColor = '#18ff82';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px + 6, topY + (ducking ? 19 : 29), 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#b89b5e';
      ctx.fillRect(px - 12, baseY - (ducking ? 18 : 31), 26, 4);

      // Pauldron & armored arm
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(px + 2, topY + (ducking ? 15 : 23), 8, Math.PI, 0);
      ctx.fill();

      const armSwing = st.grounded ? -Math.sin(runCycle) * 11 : -10;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px + 3, topY + (ducking ? 18 : 25));
      ctx.lineTo(px + 12 + armSwing * 0.5, topY + (ducking ? 28 : 42));
      ctx.stroke();

      // Emerald hood & silver mask
      const headX = px + (ducking ? 11 : 4);
      const headY = topY + (ducking ? 9 : 11);
      ctx.fillStyle = '#093420';
      ctx.beginPath();
      ctx.arc(headX - 1, headY, 12.5, 0, Math.PI * 2);
      ctx.fill();

      const maskGrad = ctx.createLinearGradient(headX - 6, headY - 10, headX + 12, headY + 10);
      maskGrad.addColorStop(0, '#f1f5f9');
      maskGrad.addColorStop(0.55, '#9aa6b2');
      maskGrad.addColorStop(1, '#334155');
      ctx.fillStyle = maskGrad;
      ctx.beginPath();
      roundRect(headX - 4, headY - 9, 14, 18, 4);
      ctx.fill();

      // Glowing visor slit
      ctx.fillStyle = '#18ff82';
      ctx.shadowColor = '#18ff82';
      ctx.shadowBlur = 10;
      ctx.fillRect(headX + 2, headY - 3, 7, 2.8);
      ctx.shadowBlur = 0;

      ctx.restore();
    };

    const step = (now: number) => {
      if (useIncursionStore.getState().phase !== 'game') return;
      try {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const groundY = Math.round(h * 0.74);
      const st = stateRef.current;

      // Update simulation
      if (!st.ended) {
        const activeSpeed = st.started ? st.speed : st.speed * 0.45;
        st.distance += activeSpeed * dt;
        st.runCycle += dt * (st.started ? 13 : 7);

        if (st.started) {
          st.speed = Math.min(920, st.speed + dt * 11.5);
          const newScore = Math.floor(st.distance * 0.035);
          if (newScore !== st.score) {
            st.score = newScore;
            setScore(newScore);
          }

          // Spawn obstacles
          st.spawnTimer -= dt;
          if (st.spawnTimer <= 0) {
            const roll = Math.random();
            if (roll < 0.36 && st.score > 40) {
              const high = Math.random() > 0.45;
              st.obstacles.push({
                x: w + 60,
                y: high ? groundY - 82 : groundY - 46,
                w: 44,
                h: 24,
                kind: 'drone',
                phase: Math.random() * Math.PI * 2,
              });
            } else if (roll < 0.7) {
              st.obstacles.push({
                x: w + 60,
                y: groundY - 52,
                w: 28,
                h: 52,
                kind: 'spike',
                phase: 0,
              });
            } else {
              st.obstacles.push({
                x: w + 60,
                y: groundY - 70,
                w: 36,
                h: 70,
                kind: 'monolith',
                phase: 0,
              });
            }
            const minGap = Math.max(0.68, 1.45 - (st.speed - 440) / 850);
            st.spawnTimer = minGap + Math.random() * 0.65;
          }
        }

        // Player jump physics
        if (!st.grounded) {
          st.playerVy += 2150 * dt;
          st.playerY += st.playerVy * dt;
          if (st.playerY >= 0) {
            st.playerY = 0;
            st.playerVy = 0;
            st.grounded = true;
          }
        }

        // Move obstacles & check collisions
        const playerX = Math.min(180, Math.max(84, w * 0.14));
        const pH = st.ducking ? 42 : 76;
        const pW = 24;
        const pBox = {
          x: playerX - 10,
          y: groundY + st.playerY - pH + 4,
          w: pW,
          h: pH - 6,
        };

        for (let i = st.obstacles.length - 1; i >= 0; i--) {
          const ob = st.obstacles[i];
          ob.x -= activeSpeed * dt;
          ob.phase += dt * 4;
          if (ob.x < -120) {
            st.obstacles.splice(i, 1);
            continue;
          }
          if (
            st.started &&
            pBox.x < ob.x + ob.w - 6 &&
            pBox.x + pBox.w > ob.x + 6 &&
            pBox.y < ob.y + ob.h - 4 &&
            pBox.y + pBox.h > ob.y + 4
          ) {
            st.ended = true;
            st.crashTime = now;
            st.shake = 18;
            try { soundEngine.playCollision(); } catch {}
            recordScore(st.score);
            setGameOverFreeze(true);

            // Spawn shatter particles
            for (let p = 0; p < 38; p++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 90 + Math.random() * 340;
              st.particles.push({
                x: playerX + 8,
                y: groundY + st.playerY - pH / 2,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 90,
                life: 0.9,
                maxLife: 0.9,
                color: p % 3 === 0 ? '#18ff82' : p % 3 === 1 ? '#e2e8f0' : '#b89b5e',
                size: 2.5 + Math.random() * 4,
              });
            }

            // Automatically initiate 10-step cinematic transition
            crashTimer.current = window.setTimeout(() => {
              if (useIncursionStore.getState().phase !== 'game') return;
              setPhase('transition');
              try { soundEngine.playPortalSweep(); } catch {}
            }, 650);
            break;
          }
        }
      } else {
        st.shake *= 0.88;
      }

      // Lightning timer
      st.lightningTimer -= dt;
      if (st.lightningTimer <= 0) {
        st.lightningAlpha = 0.45;
        st.lightningTimer = 3.5 + Math.random() * 5;
      }
      st.lightningAlpha = Math.max(0, st.lightningAlpha - dt * 1.8);

      // Update particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        const timeScale = st.ended ? 0.25 : 1;
        pt.x += pt.vx * dt * timeScale;
        pt.y += pt.vy * dt * timeScale;
        pt.vy += 320 * dt * timeScale;
        pt.life -= dt * timeScale;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }

      // === RENDER ===
      ctx.save();
      if (st.shake > 0.5) {
        ctx.translate(
          (Math.random() - 0.5) * st.shake,
          (Math.random() - 0.5) * st.shake
        );
      }

      // Deep atmospheric sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, '#030506');
      skyGrad.addColorStop(0.55, '#071710');
      skyGrad.addColorStop(1, '#0d2b1d');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      if (st.lightningAlpha > 0.01) {
        ctx.fillStyle = `rgba(180, 255, 220, ${st.lightningAlpha * 0.22})`;
        ctx.fillRect(0, 0, w, groundY);
      }

      // Stars & drifting debris
      for (const star of st.stars) {
        if (!st.ended) {
          star.x -= star.speed * dt;
          if (star.x < 0) star.x = w;
        }
        ctx.fillStyle = `rgba(226, 232, 240, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Colliding twin planets on the horizon
      const planetOffset = Math.min(95, st.distance * 0.008);
      const cx = w * 0.68;
      const cy = groundY * 0.38;

      const p1Grad = ctx.createRadialGradient(cx - 85 + planetOffset * 0.35, cy - 20, 12, cx - 75 + planetOffset * 0.35, cy, 115);
      p1Grad.addColorStop(0, '#475569');
      p1Grad.addColorStop(0.7, '#0f172a');
      p1Grad.addColorStop(1, 'rgba(24, 255, 130, 0.35)');
      ctx.fillStyle = p1Grad;
      ctx.beginPath();
      ctx.arc(cx - 75 + planetOffset * 0.35, cy, 108, 0, Math.PI * 2);
      ctx.fill();

      const p2Grad = ctx.createRadialGradient(cx + 95 - planetOffset * 0.35, cy + 12, 10, cx + 95 - planetOffset * 0.35, cy + 16, 92);
      p2Grad.addColorStop(0, '#18ff82');
      p2Grad.addColorStop(0.45, '#064e3b');
      p2Grad.addColorStop(1, '#020605');
      ctx.fillStyle = p2Grad;
      ctx.beginPath();
      ctx.arc(cx + 95 - planetOffset * 0.35, cy + 16, 86, 0, Math.PI * 2);
      ctx.fill();

      // Parallax Layer 1: Distant collapsing Latverian towers
      const bgShift1 = (st.distance * 0.14) % 260;
      ctx.fillStyle = '#07120d';
      for (let x = -bgShift1; x < w + 260; x += 130) {
        const towerH = 110 + ((Math.floor((x + bgShift1) / 130) * 37) % 95);
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x + 12, groundY - towerH);
        ctx.lineTo(x + 32, groundY - towerH - 22);
        ctx.lineTo(x + 54, groundY - towerH + 10);
        ctx.lineTo(x + 68, groundY);
        ctx.closePath();
        ctx.fill();
      }

      // Parallax Layer 2: Volumetric drifting clouds/smoke & mid spires
      const bgShift2 = (st.distance * 0.34) % 320;
      ctx.fillStyle = 'rgba(11, 46, 29, 0.45)';
      for (let x = -bgShift2; x < w + 320; x += 160) {
        ctx.beginPath();
        ctx.ellipse(x + 60, groundY - 34, 120, 32, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground obsidian surface + emerald fracture grid
      ctx.fillStyle = '#050708';
      ctx.fillRect(0, groundY, w, h - groundY);

      ctx.strokeStyle = '#18ff82';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#18ff82';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      const groundShift = st.distance % 90;
      ctx.strokeStyle = 'rgba(24, 255, 130, 0.18)';
      ctx.lineWidth = 1;
      for (let x = -groundShift; x < w + 90; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x - 45, h);
        ctx.stroke();
      }

      // Obstacles
      for (const ob of st.obstacles) {
        if (ob.kind === 'spike') {
          const grad = ctx.createLinearGradient(ob.x, ob.y, ob.x + ob.w, ob.y + ob.h);
          grad.addColorStop(0, '#94a3b8');
          grad.addColorStop(1, '#0f172a');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(ob.x, ob.y + ob.h);
          ctx.lineTo(ob.x + ob.w * 0.5, ob.y);
          ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#18ff82';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (ob.kind === 'monolith') {
          ctx.fillStyle = '#101820';
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.strokeStyle = '#b89b5e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
          ctx.fillStyle = '#18ff82';
          ctx.fillRect(ob.x + ob.w * 0.35, ob.y + 10, ob.w * 0.3, ob.h - 20);
        } else {
          // Flying patrol drone
          const bob = Math.sin(ob.phase) * 5;
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2 + bob, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(ob.x + 12, ob.y + ob.h / 2 + bob, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Player Character
      const playerX = Math.min(180, Math.max(84, w * 0.14));
      drawDoomCharacter(playerX, groundY, st.playerY, st.ducking, st.runCycle, st.ended);

      // Particles
      for (const pt of st.particles) {
        const yPos = pt.y === 0 ? groundY : pt.y;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, yPos, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(step);
      } catch (error) { console.error('Doom Runner render:',error); setRenderFailed(true); }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(crashTimer.current);
      window.removeEventListener('resize', resize);
    };
  }, [recordScore, setPhase]);

  return (
    <div className="inc-game fixed inset-0 z-40 overflow-hidden bg-[#050708] select-none"
      onPointerDown={(e)=>{ if (!(e.target instanceof Element) || !e.target.closest('button')) triggerJump(); }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-pointer touch-none"
      />

      {/* Top HUD — No Main Navigation Shown During Gameplay */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-start justify-between px-6 py-5 sm:px-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] text-[#18ff82]">
            ENTRY PROTOCOL // LATVERIA ESCAPE RUN
          </div>
          <div className="mt-1 font-hud text-lg sm:text-xl font-bold tracking-[0.22em] text-[#f1f5f9]">
            INCURSION : DOOM RUNNER
          </div>
        </div>

        <div className="flex items-center gap-6 font-mono text-sm sm:text-base">
          <div className="text-right">
            <div className="text-[10px] tracking-[0.25em] text-[#94a3b8]">HI-SCORE</div>
            <div className="text-[#b89b5e]">{String(Math.max(highScore, score)).padStart(5, '0')}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] tracking-[0.25em] text-[#94a3b8]">SCORE</div>
            <div className="text-[#18ff82]">{String(score).padStart(5, '0')}</div>
          </div>
        </div>
      </div>

      {/* Start Prompt */}
      {!started && !gameOverFreeze && !renderFailed && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center px-6">
          <div className="liquid-glass px-8 py-6 text-center max-w-md">
            <div className="font-mono text-[11px] tracking-[0.3em] text-[#18ff82]">
              DIMENSIONAL BREACH IMMINENT
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[0.14em] text-[#f1f5f9]">
              OUTRUN THE COLLAPSE
            </h2>
            <button type="button" onClick={triggerJump} className="pointer-events-auto mt-4 border border-[#18ff82] bg-[#0a2518] px-5 py-3 font-mono text-xs text-[#f1f5f9]">TAP TO PLAY</button>
            <p className="mt-2 text-xs sm:text-sm text-[#cbd5e1]">
              Press <span className="font-mono text-[#18ff82]">SPACE / ↑</span> or tap to jump.
              Hold <span className="font-mono text-[#18ff82]">↓</span> to duck beneath aerial drones.
              Survive as long as possible — first impact triggers the Multiverse Portal.
            </p>
          </div>
        </div>
      )}

      {renderFailed && <div className="absolute inset-0 z-20 grid place-items-center px-5"><div className="liquid-glass p-5 text-center"><p className="mb-3">Game renderer unavailable on this device.</p><button type="button" className="border border-[#18ff82] px-5 py-3" onClick={()=>setPhase('experience')}>ENTER WEBSITE</button></div></div>}
      {/* Impact Freeze Banner */}
      {gameOverFreeze && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center bg-[#050708]/35 px-6">
          <div className="border border-[#18ff82]/50 bg-[#050708]/90 px-8 py-5 text-center backdrop-blur-md">
            <div className="flex items-center justify-center gap-2 font-mono text-xs tracking-[0.3em] text-[#18ff82]">
              <Zap className="h-4 w-4 animate-pulse" />
              REALITY FRACTURE DETECTED
            </div>
            <div className="mt-2 font-hud text-xl tracking-[0.22em] text-[#f1f5f9]">
              INITIATING PORTAL EXTRACTION...
            </div>
          </div>
        </div>
      )}

      {/* Mobile Touch Controls & Discreet Accessibility Skip */}
      <div className="inc-game-controls pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between gap-2 px-3 pb-6 sm:px-10">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              triggerJump();
            }}
            onClick={e=>{if(e.detail===0)triggerJump();}}
            className="flex items-center gap-2 border border-[#c7d0d9]/25 bg-[#050708]/80 min-h-12 px-2.5 py-2.5 font-mono text-[10px] tracking-[0.08em] text-[#f1f5f9] active:border-[#18ff82]"
            aria-label="Jump"
          >
            <ArrowUp className="h-4 w-4 text-[#18ff82]" />
            <span>JUMP</span>
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
              setDuck(true);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              setDuck(false);
            }}
            onPointerCancel={() => setDuck(false)}
            onLostPointerCapture={() => setDuck(false)}
            className="flex items-center gap-2 border border-[#c7d0d9]/25 bg-[#050708]/80 min-h-12 px-2.5 py-2.5 font-mono text-[10px] tracking-[0.08em] text-[#f1f5f9] active:border-[#18ff82]"
            aria-label="Duck"
          >
            <ArrowDown className="h-4 w-4 text-[#b89b5e]" />
            <span>DUCK</span>
          </button>
          {started && !gameOverFreeze && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetGame();
              }}
              className="hidden sm:flex items-center gap-1.5 border border-[#c7d0d9]/15 bg-[#050708]/70 px-3 py-2.5 font-mono text-[11px] tracking-[0.18em] text-[#94a3b8] hover:text-[#f1f5f9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RESTART
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="pointer-events-auto flex min-h-12 items-center gap-2 border border-[#18ff82]/60 bg-[#0b2518] px-3.5 py-2 font-mono text-[11px] tracking-[0.2em] text-[#94a3b8] hover:border-[#18ff82]/60 hover:text-[#18ff82] transition-colors"
        >
          <span>ENTER WEBSITE</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

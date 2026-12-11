# INCURSION — DOOMSDAY | Cinematic Hackathon Platform

An interactive 3D WebGL multiverse hackathon website built with **React, TypeScript, Three.js, React Three Fiber, GSAP ScrollTrigger, Lenis, Framer Motion, Tailwind CSS, Zustand, Custom GLSL Shaders, HTML5 Canvas, and an Express/Supabase-ready backend**.

> Disclaimer: INCURSION is an original fan-inspired cinematic hackathon platform and is unaffiliated with Marvel Studios. All dates, venues, prize pools, mentors, and sponsors default to clearly labeled configurable placeholders editable in the Admin Console.

---

## Visitor Journey & Architecture

1. **Cinematic System Initializer (`src/components/initializer/CinematicInitializer.tsx`)**
   - Full-screen darkness, WebGL metallic 3D Doctor Doom mask (`DoomMask3D`), sweeping emerald spotlights, rotating dimensional rings, real asset/config loading progress, and synchronized Web Audio synthesis.
2. **Mandatory Game-First Entry (`src/components/game/DoomRunner.tsx`)**
   - Full-screen high-DPI HTML5 Canvas endless runner with articulated Doctor Doom running/jumping/ducking/cape physics, parallax Latverian spires, colliding planets, ground spikes, monoliths, and patrol drones.
   - First collision automatically triggers the **10-step Cinematic Portal Transition** (`src/components/scene/TransitionSequence.tsx`), with a discreet `SKIP TO MULTIVERSE` button for accessibility.
3. **Continuous Scroll-Controlled 3D Multiverse (`src/components/three/MultiverseCanvas.tsx` + `src/components/sections/MultiverseJourney.tsx`)**
   - `Lenis` + `GSAP ScrollTrigger` map scroll directly to a 3D `CatmullRomCurve3` camera flight through 11 Marvel character-themed universes using character portraits (`src/assets/characters/`):
     - **Home** (Doctor Doom) · **About** (Doctor Strange) · **Tracks** (Iron Man) · **Timeline** (Loki) · **Teams** (Black Widow) · **Rules** (Captain America) · **Mentors** (Scarlet Witch) · **Prizes** (Black Panther) · **Sponsors** (Thor) · **FAQ** (Vision) · **Register & Contact** (Captain Marvel).
4. **Multiverse Theme Switcher**
   - Defaults to **DOOMSDAY** mode on first visit. Toggle to **MULTIVERSE** mode anytime in the navigation bar to trigger a dimensional shockwave and transform 3D lighting, fog, shaders, and HUD accents.
5. **Registration, Brochure & Admin Console (`src/components/admin/AdminDashboard.tsx`)**
   - Individual & Team registration with instant `INC-XXXXXX` confirmation pass, downloadable HTML briefing dossier, contact relay, and passcode-protected Admin Dashboard (`DOOMSDAY-ADMIN` local default, configurable via `ADMIN_PASSCODE`).

---

## Local Setup

```bash
npm install
npm run dev
```

- Frontend dev server: `http://localhost:5173`
- Backend API server: `http://localhost:8787` (proxied via `/api/*`)
- Default local Admin Console passcode: `DOOMSDAY-ADMIN` (override with `ADMIN_PASSCODE` env variable)

## Verification & Production

```bash
npm run typecheck
npm run test:api
npm run build
npm start
```

### Optional Supabase Mode
Run `supabase/schema.sql` in your Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`. Without those variables, the app automatically uses the built-in Express JSON store (`server/index.mjs`) with static `localStorage` fallback.
# incursion

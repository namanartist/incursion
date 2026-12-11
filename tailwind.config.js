/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050708',
        latveria: '#09120e',
        emeraldDeep: '#06291b',
        emeraldElectric: '#18ff82',
        silverMetallic: '#c7d0d9',
        goldMuted: '#b89b5e',
        titanium: '#f1f5f9',
      },
      fontFamily: {
        display: ['"Cinzel"', '"Orbitron"', 'serif'],
        hud: ['"Orbitron"', '"Rajdhani"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        cinematic: '0.28em',
        wideHud: '0.18em',
      },
    },
  },
  plugins: [],
};

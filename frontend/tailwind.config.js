/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#050505',
        surface: '#0a0a0a',
        surfaceHighlight: '#141414',
        primary: '#00f0ff', // Cyberpunk Cyan
        primaryHighlight: '#5cffff',
        accent: '#ff003c', // Cyberpunk Red
        danger: '#ff003c',
        warning: '#fce205', // Cyberpunk Yellow
        textMain: '#FAFAFA',
        textMuted: '#A1A1AA',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      animation: {
        'blob': 'blob 7s infinite',
        'scanline': 'scanline 8s linear infinite',
        'glitch': 'glitch 3s linear infinite',
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'grid-scroll': 'gridScroll 20s linear infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' }
        },
        glitch: {
          '0%, 96%': { transform: 'translate(0,0) skew(0deg)' },
          '98%': { transform: 'translate(-2px,2px) skew(2deg)' },
          '100%': { transform: 'translate(2px,-2px) skew(-2deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 1, filter: 'drop-shadow(0 0 10px rgba(0, 240, 255, 0.5))' },
          '50%': { opacity: .8, filter: 'drop-shadow(0 0 20px rgba(0, 240, 255, 0.8))' },
        },
        gridScroll: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(50px)' },
        }
      }
    },
  },
  plugins: [],
}

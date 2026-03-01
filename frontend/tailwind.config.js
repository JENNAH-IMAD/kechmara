/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#E8502A',
          light:   '#F06644',
          dark:    '#C43E1C',
          glow:    'rgba(232,80,42,0.25)',
        },
        // dark mode surfaces
        surface: {
          DEFAULT:   '#0C0B0A',
          secondary: '#141210',
          card:      '#1C1916',
          subtle:    '#2A2520',
          border:    'rgba(255,255,255,0.08)',
        },
        // light mode surfaces
        light: {
          DEFAULT:   '#FDF8F5',
          secondary: '#F5EDE6',
          card:      '#FFFFFF',
          subtle:    '#EDE0D8',
          border:    'rgba(0,0,0,0.1)',
        },
        content: {
          DEFAULT:  '#F5F0EC',
          muted:    '#8A8178',
          inverted: '#0C0B0A',
        },
        status: {
          success: '#22D3A0',
          warning: '#FBBF24',
          error:   '#F87171',
          info:    '#60A5FA',
          gold:    '#F5C842',
        },
      },
      animation: {
        'orb-1':    'orbMove1 18s ease-in-out infinite',
        'orb-2':    'orbMove2 22s ease-in-out infinite',
        'orb-3':    'orbMove3 26s ease-in-out infinite',
        'orb-4':    'orbMove4 20s ease-in-out infinite',
        'particle': 'particleFade 4s ease-in-out infinite',
        shimmer:    'shimmer 1.5s infinite',
        'fade-up':  'fadeUp 0.6s ease both',
        float:      'float 6s ease-in-out infinite',
        'slide-in': 'slideIn 0.25s ease',
        'pulse-ring':'pulseRing 1.5s ease-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        orbMove1: {
          '0%,100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%':     { transform: 'translate(80px, -60px) scale(1.1)' },
          '66%':     { transform: 'translate(-40px, 40px) scale(0.95)' },
        },
        orbMove2: {
          '0%,100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%':     { transform: 'translate(-70px, 50px) scale(1.08)' },
          '66%':     { transform: 'translate(50px, -30px) scale(0.92)' },
        },
        orbMove3: {
          '0%,100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%':     { transform: 'translate(60px, 70px) scale(1.12)' },
        },
        orbMove4: {
          '0%,100%': { transform: 'translate(0px, 0px) scale(1)' },
          '40%':     { transform: 'translate(-50px, -60px) scale(1.05)' },
          '80%':     { transform: 'translate(30px, 40px) scale(0.9)' },
        },
        particleFade: {
          '0%,100%': { opacity: '0', transform: 'translateY(0px) scale(0.8)' },
          '50%':     { opacity: '1', transform: 'translateY(-20px) scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0'  },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)'    },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)'   },
          '50%':     { transform: 'translateY(-10px)' },
        },
        slideIn: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
        pulseRing: {
          '0%':   { transform: 'scale(1)',   opacity: '0.6' },
          '100%': { transform: 'scale(1.5)', opacity: '0'   },
        },
      },
      boxShadow: {
        glow:         '0 0 40px rgba(232,80,42,0.3)',
        'glow-sm':    '0 0 20px rgba(232,80,42,0.2)',
        card:         '0 4px 24px rgba(0,0,0,0.35)',
        'card-hover': '0 12px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(232,80,42,0.15)',
        'card-light': '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover-light': '0 12px 40px rgba(0,0,0,0.12), 0 0 0 1px rgba(232,80,42,0.2)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}

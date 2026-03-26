import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/**/*.{ts,tsx}',
    './dev/**/*.{ts,tsx,html}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f0f1a',
        surface: '#1a1a2e',
        'text-primary': '#fafafa',
        'text-muted': '#9ca3af',
        purple: {
          chart: 'oklch(0.488 0.243 264.376)',
        },
        cyan: {
          chart: 'oklch(0.696 0.17 162.48)',
        },
        orange: {
          chart: 'oklch(0.769 0.188 70.08)',
        },
        pink: {
          chart: 'oklch(0.627 0.265 303.9)',
        },
        red: {
          chart: 'oklch(0.645 0.246 16.439)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.4s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;

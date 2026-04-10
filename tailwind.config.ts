import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },
      colors: {
        // Brand palette
        brand: {
          50:  '#f7f7f5',
          100: '#ebebE7',
          200: '#d4d4cc',
          300: '#b0b0a4',
          400: '#8a8a7c',
          500: '#6e6e60',
          600: '#585848',
          700: '#47473b',
          800: '#3d3d33',
          900: '#111111',
          950: '#0a0a08',
        },
        accent: {
          DEFAULT: '#e84c2e',
          hover:   '#d43d20',
          light:   '#fde8e4',
        },
      },
      animation: {
        'fade-in':       'fadeIn 0.4s ease forwards',
        'slide-up':      'slideUp 0.5s ease forwards',
        'slide-in-right':'slideInRight 0.35s ease forwards',
        'shimmer':       'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn:       { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:      { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: '0', transform: 'translateX(40px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer:      { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
      },
      screens: {
        xs: '375px',
      },
    },
  },
  plugins: [],
}

export default config

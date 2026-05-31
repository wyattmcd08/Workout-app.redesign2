/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep, premium dark palette
        ink: {
          950: '#07070b',
          900: '#0a0a0f',
          850: '#101018',
          800: '#15151f',
          700: '#1c1c28',
          600: '#262635',
          500: '#33334a',
        },
        brand: {
          DEFAULT: '#7c5cff',
          50: '#f1eefe',
          100: '#e3dafd',
          400: '#9d83ff',
          500: '#7c5cff',
          600: '#6438f5',
          700: '#5125d6',
        },
        accent: {
          lime: '#c6ff4a',
          cyan: '#39e6ff',
          orange: '#ff7a45',
          pink: '#ff4d8d',
          red: '#ff5470',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(124, 92, 255, 0.45)',
        'glow-lime': '0 0 36px -10px rgba(198, 255, 74, 0.5)',
        card: '0 10px 40px -12px rgba(0, 0, 0, 0.7)',
        soft: '0 4px 24px -8px rgba(0, 0, 0, 0.6)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7c5cff 0%, #39e6ff 100%)',
        'fade-top': 'linear-gradient(180deg, rgba(10,10,15,0) 0%, rgba(10,10,15,1) 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
      },
    },
  },
  plugins: [],
}

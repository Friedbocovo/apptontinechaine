import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1B5E4B',
          light: '#2D7A63',
          dark: '#0F3D2E',
        },
        accent: {
          DEFAULT: '#F5A623',
          light: '#F7C46A',
        },
        background: '#F5F2ED',
        surface: '#FFFFFF',
        error: '#D94F3D',
        warning: '#F5A623',
        success: '#2D7A63',
        // Legacy aliases
        'tontine-green': '#1B5E4B',
        'tontine-orange': '#F5A623',
        'tontine-beige': '#F5F2ED',
        'tontine-red': '#D94F3D',
        'tontine-green-light': '#2D7A63',
        'tontine-green-dark': '#0F3D2E',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.08)',
        modal: '0 8px 40px rgba(0,0,0,0.16)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.12)',
      },
      screens: {
        xs: '375px',
      },
      maxWidth: {
        mobile: '430px',
      },
    },
  },
  plugins: [],
};

export default config;

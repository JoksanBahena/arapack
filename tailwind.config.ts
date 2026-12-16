import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';

// Guía de estilos Arapack: https://claude.ai/artifact/XBYXi5cMAdYg3HULXAkUNE
// Los colores semánticos leen las variables CSS de app/ui/global.css.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

// Escala marina basada en el azul del logo (#2C2F52 = navy-900).
const navy = {
  50: '#F3F3F8',
  100: '#E7E8F1',
  200: '#AEB3E6',
  300: '#8C91C4',
  400: '#7378AB',
  500: '#5A5F94',
  600: '#4A4E80',
  700: '#3D4170',
  800: '#34375E',
  900: '#2C2F52',
  950: '#1E2038',
};

// Cafés kraft del logo (caja y rollo de cartón).
const kraft = {
  50: '#F8F3EE',
  100: '#F3EAE0',
  200: '#D3B59A',
  400: '#B99675',
  600: '#996E52',
  700: '#7C5A3C',
  800: '#694A30',
  900: '#432619',
};

// Compatibilidad: las clases azules heredadas (bg-blue-500, text-blue-600, bg-sky-100…)
// se ven con el marino de la marca. En código nuevo usa los colores semánticos (primary, accent…).
const legacyBlue = {
  50: navy[50],
  100: navy[100],
  200: navy[200],
  300: navy[300],
  400: navy[700],
  500: navy[900],
  600: navy[900],
  700: navy[900],
  800: navy[900],
  900: navy[950],
  950: navy[950],
};

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      gridTemplateColumns: {
        '13': 'repeat(13, minmax(0, 1fr))',
      },
      colors: {
        navy,
        kraft,
        espresso: '#432619',
        blue: legacyBlue,
        sky: legacyBlue,
        indigo: legacyBlue,
        // red-500 de Tailwind no pasa contraste 4.5:1 como texto; se alinea con "danger".
        red: { ...colors.red, 500: '#B42318', 600: '#B42318', 700: '#912018' },

        surface: {
          DEFAULT: token('surface'),
          raised: token('surface-raised'),
          sunken: token('surface-sunken'),
        },
        sidebar: token('sidebar'),
        ink: {
          DEFAULT: token('ink'),
          muted: token('ink-muted'),
        },
        line: token('line'),
        'border-strong': token('border-strong'),
        primary: {
          DEFAULT: token('primary'),
          hover: token('primary-hover'),
          foreground: token('on-primary'),
          soft: token('primary-soft'),
          ink: token('primary-ink'),
        },
        accent: {
          DEFAULT: token('accent'),
          hover: token('accent-hover'),
          foreground: token('on-accent'),
          soft: token('accent-soft'),
          ink: token('accent-ink'),
        },
        success: { DEFAULT: token('success'), soft: token('success-soft') },
        warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
        danger: {
          DEFAULT: token('danger'),
          soft: token('danger-soft'),
          foreground: token('on-danger'),
        },
        focus: token('focus'),
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        display: ['var(--font-montserrat)', '"Arial Black"', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'Consolas', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '10px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(30, 32, 56, 0.08)',
        md: '0 4px 12px rgba(30, 32, 56, 0.12)',
        lg: '0 12px 32px rgba(30, 32, 56, 0.18)',
      },
      // Dentro de extend para no borrar los keyframes de Tailwind (animate-spin).
      keyframes: {
        shimmer: {
          '100%': {
            transform: 'translateX(100%)',
          },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 160ms ease-out',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
export default config;

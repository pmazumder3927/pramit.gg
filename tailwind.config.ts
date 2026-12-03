import type { Config } from 'tailwindcss'

// Helper: a theme-aware color backed by an RGB-triplet CSS variable.
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // ---- Sketchbook semantic tokens (theme-aware via CSS vars) ----
        paper: v('--bg'),
        'paper-2': v('--surface-2'),
        card: v('--surface'),
        ink: v('--fg'),
        'ink-soft': v('--fg-soft'),
        'ink-faint': v('--fg-faint'),
        line: v('--line'),

        // ---- Accents (theme-tuned: legible burnt on paper, glowing on dark) ----
        'accent-orange': v('--accent-orange'),
        'accent-purple': v('--accent-purple'),
        'accent-rust': v('--accent-rust'),

        // ---- Override `white` to mean "foreground" so text-white / white/x
        //      / border-white flip across the whole site. Escape hatch below. ----
        white: v('--fg'),
        'pure-white': '#ffffff',
        'true-black': '#000000',

        // ---- Warm, theme-aware gray ramp (replaces the cold default ramp) ----
        gray: {
          50: v('--gray-50'),
          100: v('--gray-100'),
          200: v('--gray-200'),
          300: v('--gray-300'),
          400: v('--gray-400'),
          500: v('--gray-500'),
          600: v('--gray-600'),
          700: v('--gray-700'),
          800: v('--gray-800'),
          900: v('--gray-900'),
          950: v('--gray-950'),
        },
      },
      fontFamily: {
        sans: ['var(--font-work)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'Cambria', 'serif'],
        hand: ['var(--font-caveat)', 'ui-rounded', 'cursive'],
        mono: ['SF Mono', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'paper': 'var(--shadow-paper)',
        'paper-lg': 'var(--shadow-paper-lg)',
      },
      fontSize: {
        '2xs': '0.625rem',
      },
      letterSpacing: {
        'wider': '0.1em',
        'widest': '0.2em',
      },
    },
  },
  plugins: [],
}
export default config

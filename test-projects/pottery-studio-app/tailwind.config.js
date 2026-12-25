/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--bg-canvas-rgb) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
        band: 'rgb(var(--bg-band-rgb) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--ink-primary-rgb) / <alpha-value>)',
          secondary: 'rgb(var(--ink-secondary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted-rgb) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--border-subtle-rgb) / <alpha-value>)',
          strong: 'rgb(var(--border-strong-rgb) / <alpha-value>)',
        },
        kiln: {
          DEFAULT: 'rgb(var(--accent-kiln-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-kiln-hover-rgb) / <alpha-value>)',
          soft: 'rgb(var(--accent-kiln-soft-rgb) / <alpha-value>)',
        },
        ok: {
          DEFAULT: 'rgb(var(--state-ok-rgb) / <alpha-value>)',
          bg: 'rgb(var(--state-ok-bg-rgb) / <alpha-value>)',
        },
        warn: {
          DEFAULT: 'rgb(var(--state-warn-rgb) / <alpha-value>)',
          bg: 'rgb(var(--state-warn-bg-rgb) / <alpha-value>)',
        },
        bad: {
          DEFAULT: 'rgb(var(--state-bad-rgb) / <alpha-value>)',
          bg: 'rgb(var(--state-bad-bg-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        popover: '0 8px 24px -6px rgba(36, 29, 24, 0.14), 0 0 0 1px rgba(201, 187, 169, 0.55)',
        drawer: '0 20px 56px -12px rgba(36, 29, 24, 0.24), 0 0 0 1px rgba(201, 187, 169, 0.45)',
        floatbar: '0 12px 32px -8px rgba(36, 29, 24, 0.22), 0 0 0 1px rgba(36, 29, 24, 0.08)',
      },
      borderRadius: {
        control: '6px',
        card: '10px',
        dialog: '14px',
      },
    },
  },
  plugins: [],
};

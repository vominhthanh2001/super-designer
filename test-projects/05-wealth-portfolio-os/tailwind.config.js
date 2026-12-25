/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Be Vietnam Pro"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        hover: 'var(--bg-hover)',
        ink: {
          primary: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
          muted: 'var(--ink-muted)',
        },
        brass: {
          DEFAULT: 'var(--accent-brass)',
          hover: 'var(--accent-brass-hover)',
          soft: 'var(--accent-brass-soft)',
          border: 'var(--accent-brass-border)',
        },
        line: {
          DEFAULT: 'var(--line-hairline)',
          strong: 'var(--line-strong)',
        },
        status: {
          ok: 'var(--status-ok)',
          'ok-bg': 'var(--status-ok-bg)',
          'ok-border': 'var(--status-ok-border)',
          warn: 'var(--status-warn)',
          'warn-bg': 'var(--status-warn-bg)',
          'warn-border': 'var(--status-warn-border)',
          bad: 'var(--status-bad)',
          'bad-bg': 'var(--status-bad-bg)',
          'bad-border': 'var(--status-bad-border)',
          neutral: 'var(--status-neutral)',
          'neutral-bg': 'var(--status-neutral-bg)',
          'neutral-border': 'var(--status-neutral-border)',
        },
      },
      boxShadow: {
        popover: '0 10px 28px -6px rgba(3, 5, 8, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        drawer: '-12px 0 36px -8px rgba(3, 5, 8, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        floatbar: '0 14px 34px -8px rgba(3, 5, 8, 0.82), 0 0 0 1px rgba(255, 255, 255, 0.10)',
      },
    },
  },
  plugins: [],
};

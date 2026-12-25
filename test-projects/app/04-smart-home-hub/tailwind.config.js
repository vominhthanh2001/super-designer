/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: 'var(--bg-studio)',
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        'surface-high': 'var(--bg-surface-high)',
        elevated: 'var(--bg-elevated)',
        ink: 'var(--ink-1)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-soft': 'var(--accent-soft)',
        'accent-ink': 'var(--accent-ink)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        'status-ok-bg': 'var(--ok-bg)',
        'status-ok-ink': 'var(--ok-ink)',
        'status-ok-dot': 'var(--ok-dot)',
        'status-warn-bg': 'var(--warn-bg)',
        'status-warn-ink': 'var(--warn-ink)',
        'status-warn-dot': 'var(--warn-dot)',
        'status-bad-bg': 'var(--bad-bg)',
        'status-bad-ink': 'var(--bad-ink)',
        'status-bad-dot': 'var(--bad-dot)',
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        phone: '0 24px 64px -16px rgba(19, 27, 30, 0.22), 0 4px 16px -4px rgba(19, 27, 30, 0.08)',
        popover: '0 12px 32px -8px rgba(19, 27, 30, 0.16), 0 2px 6px rgba(19, 27, 30, 0.06)',
        sheet: '0 -12px 36px -8px rgba(19, 27, 30, 0.18)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0A0D10',
        inset: '#070A0D',
        surface: '#11161B',
        elevated: '#181F26',
        line: '#242E38',
        'line-strong': '#32404D',
        ink: '#F1F5F9',
        'ink-muted': '#94A3B8',
        'ink-subtle': '#8696A8',
        accent: '#0EA5A4',
        'accent-bright': '#2DD4BF',
        'accent-ink': '#061313',
        ok: '#34D399',
        warn: '#FBBF24',
        bad: '#F87171',
        trace: {
          rps: '#14B8A6',
          p95: '#E5A93C',
          cpu: '#5EA0DF',
          io: '#CBD5E1',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        popover: '0 8px 24px -4px rgba(0, 0, 0, 0.55), 0 0 0 1px #32404D',
        modal: '0 24px 64px -12px rgba(0, 0, 0, 0.72), 0 0 0 1px #32404D',
        floatbar: '0 12px 32px -6px rgba(0, 0, 0, 0.65), 0 0 0 1px #32404D',
      },
      transitionTimingFunction: {
        micro: 'cubic-bezier(0.19, 1, 0.22, 1)',
        enter: 'cubic-bezier(0.19, 1, 0.22, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
        drawer: 'cubic-bezier(0.19, 1, 0.22, 1)',
      },
    },
  },
  plugins: [],
};

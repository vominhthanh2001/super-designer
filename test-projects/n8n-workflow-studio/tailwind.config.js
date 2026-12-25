/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0E1114',
        inset: '#0A0D10',
        surface: '#151A1F',
        elevated: '#1C2229',
        'elevated-hover': '#242C35',
        line: '#27303A',
        'line-strong': '#384452',
        ink: '#F1F5F9',
        'ink-muted': '#A3B1C2',
        'ink-subtle': '#8C9BAE',
        accent: '#F97316',
        'accent-strong': '#EA580C',
        'accent-bright': '#FB923C',
        'accent-ink': '#0E1114',
        ok: '#34D399',
        warn: '#FBBF24',
        bad: '#F87171',
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        popover: '0 10px 28px -6px rgba(0, 0, 0, 0.58), 0 0 0 1px #384452',
        modal: '0 24px 64px -12px rgba(0, 0, 0, 0.72), 0 0 0 1px #384452',
        floatbar: '0 12px 32px -6px rgba(0, 0, 0, 0.65), 0 0 0 1px #384452',
      },
      transitionTimingFunction: {
        micro: 'var(--ease-terminal)',
        enter: 'var(--ease-terminal)',
        exit: 'var(--ease-terminal)',
        drawer: 'var(--ease-terminal)',
      },
    },
  },
  plugins: [],
};

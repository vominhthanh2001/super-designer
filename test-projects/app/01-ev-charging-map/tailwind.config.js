/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        studio: '#E9EEEB',
        canvas: '#F4F6F5',
        'surface-sub': '#E9EEEC',
        surface: '#FAFBFB',
        'surface-hover': '#EFF3F1',
        ink: '#131A18',
        'ink-muted': '#42524D',
        'ink-subtle': '#52635D',
        accent: '#0E7A5F',
        'accent-strong': '#0A624C',
        'accent-soft': '#E2F2EC',
        'status-ok': '#0B6B52',
        'status-ok-bg': '#E2F2EC',
        'status-warn': '#8C5308',
        'status-warn-bg': '#FDF2DF',
        'status-bad': '#A62929',
        'status-bad-bg': '#FCE9E9',
      },
      borderColor: {
        line: 'rgba(17, 24, 22, 0.10)',
        'line-strong': 'rgba(17, 24, 22, 0.18)',
        'accent-line': 'rgba(14, 122, 95, 0.28)',
      },
      boxShadow: {
        phone: '0 28px 64px -22px rgba(19, 26, 24, 0.20), 0 6px 18px -4px rgba(19, 26, 24, 0.08)',
        popover: '0 14px 32px -10px rgba(19, 26, 24, 0.16), 0 2px 6px rgba(19, 26, 24, 0.06)',
        sheet: '0 -12px 32px -8px rgba(19, 26, 24, 0.14)',
        card: '0 1px 2px rgba(19, 26, 24, 0.04)',
      },
    },
  },
  plugins: [],
};

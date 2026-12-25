/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        studio: '#E8EEEA',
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
        'line-strong': 'rgba(17, 24, 22, 0.16)',
        'accent-line': 'rgba(14, 122, 95, 0.28)',
      },
      boxShadow: {
        phone:
          '0 32px 72px -24px rgba(19, 26, 24, 0.22), 0 8px 20px -6px rgba(19, 26, 24, 0.08)',
        search:
          '0 10px 28px -8px rgba(19, 26, 24, 0.16), 0 2px 8px -2px rgba(19, 26, 24, 0.08)',
        chip: '0 4px 12px -4px rgba(19, 26, 24, 0.14), 0 1px 3px rgba(19, 26, 24, 0.06)',
        pin: '0 6px 16px -4px rgba(19, 26, 24, 0.18), 0 2px 5px -1px rgba(19, 26, 24, 0.10)',
        'pin-active':
          '0 12px 26px -6px rgba(14, 122, 95, 0.42), 0 4px 10px -2px rgba(19, 26, 24, 0.16)',
        popover:
          '0 14px 32px -10px rgba(19, 26, 24, 0.16), 0 2px 6px rgba(19, 26, 24, 0.06)',
        sheet:
          '0 -14px 36px -8px rgba(19, 26, 24, 0.14), 0 -2px 8px -2px rgba(19, 26, 24, 0.05)',
        card: '0 1px 2px rgba(19, 26, 24, 0.04)',
      },
    },
  },
  plugins: [],
};

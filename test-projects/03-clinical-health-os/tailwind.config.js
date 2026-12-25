/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F6F5',
        band: '#E9EEEC',
        surface: '#FAFBFB',
        subtle: '#EFF3F1',
        line: 'rgba(17, 24, 22, 0.10)',
        'line-strong': 'rgba(17, 24, 22, 0.18)',
        ink: {
          primary: '#131A18',
          secondary: '#374642',
          muted: '#52635F',
        },
        clinical: {
          DEFAULT: '#0F6E65',
          hover: '#0B5851',
          soft: '#E3F1EE',
          ink: '#0A524B',
          border: 'rgba(15, 110, 101, 0.24)',
        },
        status: {
          okBg: '#E4F3ED',
          okInk: '#0A564E',
          okDot: '#0F6E65',
          okBorder: 'rgba(15, 110, 101, 0.24)',
          warnBg: '#FEF3E2',
          warnInk: '#8A3B06',
          warnDot: '#C2560A',
          warnBorder: 'rgba(194, 86, 10, 0.26)',
          badBg: '#FCEBE9',
          badInk: '#9B1C1C',
          badDot: '#C5281C',
          badBorder: 'rgba(197, 40, 28, 0.24)',
          neutralBg: '#EBF0EE',
          neutralInk: '#31403C',
          neutralDot: '#52635F',
          neutralBorder: 'rgba(17, 24, 22, 0.14)',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', '"Be Vietnam Pro"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        popover: '0 8px 24px -6px rgba(19, 26, 24, 0.12), 0 2px 6px -1px rgba(19, 26, 24, 0.06)',
        drawer: '-12px 0 32px -8px rgba(19, 26, 24, 0.14), -2px 0 8px -2px rgba(19, 26, 24, 0.06)',
        modal: '0 20px 44px -12px rgba(19, 26, 24, 0.18), 0 4px 12px -2px rgba(19, 26, 24, 0.08)',
        floatbar: '0 10px 28px -6px rgba(19, 26, 24, 0.18), 0 2px 8px -2px rgba(19, 26, 24, 0.08)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: '#050608',
        canvas: '#090B0E',
        surface: '#11141A',
        elevated: '#181C24',
        hover: '#202631',
        ink: '#F2F4F7',
        'ink-2': '#BDC4D0',
        'ink-3': '#9CA6B5',
        accent: '#D9A45B',
        'accent-bright': '#E5B571',
        'accent-ink': '#140F07',
        sage: '#58B894',
        deep: '#4C7CA8',
        lightstage: '#7E8DA2',
        danger: '#E26D6D',
      },
      borderColor: {
        line: 'rgba(255, 255, 255, 0.08)',
        'line-strong': 'rgba(255, 255, 255, 0.14)',
        'accent-line': 'rgba(217, 164, 91, 0.36)',
        'sage-line': 'rgba(88, 184, 148, 0.34)',
        'danger-line': 'rgba(226, 109, 109, 0.38)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        phone: '0 28px 72px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        popover: '0 14px 36px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.42)',
        sheet: '0 -12px 38px rgba(0, 0, 0, 0.68)',
      },
    },
  },
  plugins: [],
};

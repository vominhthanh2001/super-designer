/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        backdrop: '#EAE5DC',
        canvas: '#F7F4EE',
        'surface-muted': '#EFEAE0',
        'surface-elevated': '#FCFBF8',
        'surface-hover': '#E7E0D3',
        ink: '#1B1714',
        'ink-secondary': '#534B43',
        'ink-tertiary': '#5F564D',
        accent: '#7C3F28',
        'accent-hover': '#66321F',
        'accent-ink': '#FCFBF8',
        'accent-soft': 'rgba(124, 63, 40, 0.08)',
        'accent-border': 'rgba(124, 63, 40, 0.24)',
        line: 'rgba(28, 23, 18, 0.10)',
        'line-strong': 'rgba(28, 23, 18, 0.18)',
        clay: '#C29B79',
        crema: '#E8D8C3',
        'error-surface': '#F7ECE9',
        'error-ink': '#8F2D1E',
        'error-border': 'rgba(143, 45, 30, 0.26)',
      },
      fontFamily: {
        display: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        phone:
          '0 24px 60px -16px rgba(27, 23, 20, 0.16), 0 4px 16px -4px rgba(27, 23, 20, 0.08)',
        popover:
          '0 14px 32px -8px rgba(27, 23, 20, 0.16), 0 2px 6px rgba(27, 23, 20, 0.06)',
        sheet: '0 -12px 36px -8px rgba(27, 23, 20, 0.16)',
        dock: '0 8px 24px -6px rgba(27, 23, 20, 0.22)',
      },
      borderRadius: {
        card: '16px',
        sheet: '22px',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        studio: {
          base: '#0C0E10',
          panel: '#14181C',
          elevated: '#1C2228',
          hover: '#222A32',
          border: '#272E36',
          'border-strong': '#36404B',
        },
        ink: {
          primary: '#F2F4F7',
          secondary: '#B8C2CC',
          muted: '#95A1AE',
        },
        accent: {
          DEFAULT: '#10B981',
          deep: '#059669',
          ink: '#05150F',
          soft: 'rgba(16, 185, 129, 0.14)',
        },
      },
      borderRadius: {
        input: '8px',
        card: '12px',
        dialog: '16px',
      },
      boxShadow: {
        popover: '0 8px 24px rgba(0, 0, 0, 0.45)',
        drawer: '-12px 0 36px rgba(0, 0, 0, 0.55)',
        sheet: '0 -12px 36px rgba(0, 0, 0, 0.55)',
      },
      transitionTimingFunction: {
        micro: 'cubic-bezier(0.2, 0, 0, 1)',
        enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        backdrop: '#E8E6DF',
        canvas: '#F6F5F1',
        subtle: '#ECEAE3',
        card: '#FCFBF8',
        hover: '#E4E1D7',
        ink: {
          DEFAULT: '#181715',
          secondary: '#4B4842',
          muted: '#5E5A53',
        },
        line: {
          DEFAULT: 'rgba(24, 23, 21, 0.11)',
          strong: 'rgba(24, 23, 21, 0.22)',
        },
        graphite: {
          DEFAULT: '#14171C',
          elev: '#1C2028',
          ink: '#F4F5F7',
          muted: '#B4BAC6',
        },
        accent: {
          DEFAULT: '#C97A2B',
          bright: '#E59A45',
          ink: '#8F4F12',
          soft: 'rgba(201, 122, 43, 0.13)',
        },
        status: {
          ok: '#166041',
          warn: '#8A4E10',
          bad: '#9E2A2B',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        phone: '0 24px 56px -18px rgba(20, 23, 28, 0.24), 0 4px 12px -2px rgba(20, 23, 28, 0.08)',
        popover: '0 14px 32px -8px rgba(20, 23, 28, 0.18), 0 2px 6px rgba(20, 23, 28, 0.06)',
        sheet: '0 -16px 40px -10px rgba(20, 23, 28, 0.22)',
        card: '0 1px 2px rgba(20, 23, 28, 0.05)',
      },
    },
  },
  plugins: [],
};

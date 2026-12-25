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
          DEFAULT: '#12151A',
          elev: '#1A1E26',
          ink: '#F5F6F8',
          muted: '#AEB5C2',
        },
        accent: {
          DEFAULT: '#C97A2B',
          bright: '#E8A34F',
          ink: '#8C4D11',
          soft: 'rgba(201, 122, 43, 0.13)',
        },
        status: {
          ok: '#166041',
          warn: '#8A4E10',
          bad: '#9E2A2B',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        phone: '0 24px 56px -18px rgba(18, 21, 26, 0.26), 0 4px 12px -2px rgba(18, 21, 26, 0.08)',
        popover: '0 14px 32px -8px rgba(18, 21, 26, 0.18), 0 2px 6px rgba(18, 21, 26, 0.06)',
        sheet: '0 -16px 40px -10px rgba(18, 21, 26, 0.22)',
        card: '0 1px 2px rgba(18, 21, 26, 0.05)',
      },
    },
  },
  plugins: [],
};

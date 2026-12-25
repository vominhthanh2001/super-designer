/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#090A0C',
        surface: {
          primary: '#101216',
          elevated: '#171A20',
          hover: '#1E222A',
        },
        ink: {
          primary: '#F3F4F6',
          secondary: '#B7BDC8',
          muted: '#97A0AE',
        },
        tube: {
          DEFAULT: '#D9822B',
          bright: '#E59542',
          dim: '#A8621D',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};

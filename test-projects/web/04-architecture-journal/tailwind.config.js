/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"IBM Plex Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: {
          canvas: '#F6F4EF',
          folio: '#ECE8DF',
          mount: '#FAF9F5',
        },
        ink: {
          primary: '#181614',
          secondary: '#4A4640',
          muted: '#5A554E',
        },
        laterite: {
          DEFAULT: '#8C3A23',
          hover: '#6E2C1A',
          soft: 'rgba(140, 58, 35, 0.09)',
        },
      },
      borderColor: {
        hairline: 'rgba(24, 22, 20, 0.14)',
        strong: 'rgba(24, 22, 20, 0.28)',
      },
      ringColor: {
        hairline: 'rgba(24, 22, 20, 0.14)',
        strong: 'rgba(24, 22, 20, 0.28)',
      },
      divideColor: {
        hairline: 'rgba(24, 22, 20, 0.14)',
        strong: 'rgba(24, 22, 20, 0.28)',
      },
      boxShadow: {
        popover: '0 10px 28px -8px rgba(24, 22, 20, 0.14), 0 2px 6px -2px rgba(24, 22, 20, 0.06)',
        modal: '0 24px 56px -14px rgba(24, 22, 20, 0.24), 0 4px 14px -4px rgba(24, 22, 20, 0.08)',
      },
    },
  },
  plugins: [],
};

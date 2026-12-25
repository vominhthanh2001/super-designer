/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Be Vietnam Pro"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: {
          canvas: '#F6F4EF',
          folio: '#EDEAE2',
          mount: '#FAF9F5',
        },
        ink: {
          primary: '#191715',
          secondary: '#4E4A44',
          muted: '#5C5750',
        },
        laterite: {
          DEFAULT: '#8A3B24',
          hover: '#712F1C',
          soft: 'rgba(138, 59, 36, 0.09)',
        },
      },
      borderColor: {
        hairline: 'rgba(26, 24, 21, 0.11)',
        strong: 'rgba(26, 24, 21, 0.22)',
      },
      ringColor: {
        hairline: 'rgba(26, 24, 21, 0.11)',
        strong: 'rgba(26, 24, 21, 0.22)',
      },
      boxShadow: {
        popover: '0 10px 28px -8px rgba(25, 23, 21, 0.14), 0 2px 6px -2px rgba(25, 23, 21, 0.06)',
        modal: '0 24px 56px -14px rgba(25, 23, 21, 0.24), 0 4px 14px -4px rgba(25, 23, 21, 0.08)',
      },
    },
  },
  plugins: [],
};

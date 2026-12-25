/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        input: '0.5rem',
        card: '0.875rem',
        dialog: '1.125rem',
      },
      boxShadow: {
        popover: '0 8px 24px -6px rgba(10, 16, 24, 0.16), 0 2px 6px -2px rgba(10, 16, 24, 0.08)',
        drawer: '0 20px 48px -12px rgba(10, 16, 24, 0.28), 0 4px 12px -4px rgba(10, 16, 24, 0.12)',
        floatbar: '0 12px 32px -8px rgba(10, 16, 24, 0.20), 0 1px 0 0 var(--chrome-highlight) inset',
      },
    },
  },
  plugins: [],
};

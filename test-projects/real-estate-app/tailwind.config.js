/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#F7F6F2',
        surface: '#FFFFFF',
        sunken: '#F0EEE8',
        hairline: '#E4E1D8',
        'hairline-strong': '#CFCAC0',
        ink: '#171614',
        'ink-secondary': '#4A463F',
        'ink-muted': '#635E55',
        forest: {
          DEFAULT: '#1B4332',
          hover: '#143326',
          soft: '#EAF0EC',
          border: '#C5D5CC',
        },
        terracotta: {
          DEFAULT: '#A85532',
          hover: '#8E4627',
          soft: '#F8EDE8',
          ink: '#8A4225',
        },
        status: {
          ok: '#1B4332',
          'ok-bg': '#EAF0EC',
          warn: '#5C4B32',
          'warn-bg': '#F1ECE2',
          bad: '#8E2420',
          'bad-bg': '#FBECEB',
        },
      },
      borderRadius: {
        input: '8px',
        card: '12px',
        dialog: '16px',
      },
      boxShadow: {
        pin: '0 2px 6px rgba(23, 22, 20, 0.14), 0 0 0 1px rgba(23, 22, 20, 0.08)',
        popover: '0 8px 24px -4px rgba(23, 22, 20, 0.12), 0 2px 6px rgba(23, 22, 20, 0.06)',
        drawer: '-12px 0 36px -8px rgba(23, 22, 20, 0.16)',
        floatbar: '0 12px 32px -6px rgba(23, 22, 20, 0.22)',
      },
    },
  },
  plugins: [],
};

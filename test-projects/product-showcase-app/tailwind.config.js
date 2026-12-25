/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#F5F4F0',
        surface: '#FFFFFF',
        obsidian: '#111312',
        'obsidian-elev': '#191C1A',
        'obsidian-line': '#2A2E2B',
        line: '#E2E0D8',
        'line-strong': '#CBC8BD',
        ink: '#181816',
        'ink-secondary': '#57554E',
        'ink-on-dark': '#F4F3EE',
        'ink-on-dark-muted': '#B5B2A8',
        signal: '#D94E1F',
        'signal-btn': '#C24115',
        'signal-btn-hover': '#A63611',
        'signal-text': '#B33810',
        'signal-tint': '#FCECE6',
      },
      borderRadius: {
        input: '6px',
        card: '12px',
        dialog: '16px',
      },
      boxShadow: {
        popover: '0 8px 24px -4px rgba(17, 19, 18, 0.10), 0 2px 6px -1px rgba(17, 19, 18, 0.06)',
        drawer: '0 24px 48px -12px rgba(17, 19, 18, 0.24), 0 0 0 1px rgba(17, 19, 18, 0.06)',
        floatbar: '0 -4px 20px rgba(17, 19, 18, 0.06)',
      },
    },
  },
  plugins: [],
};

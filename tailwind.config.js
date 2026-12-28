export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'] },
      colors: {
        canvas: '#080B14',
        ink: '#E8EDF7',
        surface: '#111827',
        elevated: '#172033',
        line: '#263248',
        muted: '#94A3B8',
        primary: { DEFAULT: '#00E5FF', dark: '#00B9D0', soft: '#10303D', foreground: '#08121B' },
        violet: '#8B5CF6',
        success: '#38FCA8',
      },
      boxShadow: {
        panel: '0 8px 26px rgba(0, 0, 0, .16)',
        glow: '0 0 22px rgba(0, 229, 255, .12)',
      },
    },
  },
  plugins: [],
};

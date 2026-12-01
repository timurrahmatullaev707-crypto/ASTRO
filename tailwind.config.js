/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#03060d',
        abyss: '#060c18',
        panel: 'rgba(8, 18, 34, 0.72)',
        cyan: {
          glow: '#4de3ff',
          deep: '#0a7f9e',
        },
        solar: '#ffb765',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(77, 227, 255, 0.18)',
        'glow-sm': '0 0 10px rgba(77, 227, 255, 0.28)',
        solar: '0 0 28px rgba(255, 183, 101, 0.2)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        /** Page backgrounds: warm answer-sheet paper. DEFAULT = light band, dim = page base, deep = darker band. */
        canvas: {
          DEFAULT: '#FFFDF8',
          dim: '#F7F4EC',
          deep: '#EFEADF',
        },
        /** Cards. */
        paper: '#FFFFFF',
        /** Body text: graphite. */
        ink: '#1C1E22',
        /** Secondary text (6:1 on the page background). */
        mist: '#585D66',
        /** Hairlines. */
        rule: '#E2DCCD',
        ruleStrong: '#CFC6B2',
        /** Brand: pencil yellow (logo, Practice button, highlights). */
        pencil: { DEFAULT: '#F6C343', soft: '#FFF3C4' },

        /** Primary actions and emphasis: deep graphite-navy. `soft` is the highlighter wash. */
        accent: {
          DEFAULT: '#22304F',
          hover: '#33456D',
          deep: '#151E33',
          muted: '#5E6B89',
          soft: '#FFF0B8',
          glow: 'rgba(246, 195, 67, 0.28)',
        },
        honey: { DEFAULT: '#A86B00', deep: '#7A4E00' },
        sky: { DEFAULT: '#5E6B89', soft: '#C9CFDD' },
        jade: {
          DEFAULT: '#0d6b56',
          bright: '#12a182',
          soft: 'rgba(13, 107, 86, 0.10)',
        },
        iris: '#4B3F8F',
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        DEFAULT: '4px',
        md: '6px',
        lg: '8px',
        xl: '10px',
        '2xl': '12px',
        '3xl': '16px',
        full: '9999px',
      },
      boxShadow: {
        edge: '0 0 0 1px #E2DCCD',
        edgeStrong: '0 0 0 1px #0a1224',
        soft: '0 1px 2px rgba(28, 30, 34, 0.05), 0 8px 24px -12px rgba(28, 30, 34, 0.10)',
        lift: '0 1px 0 rgba(28, 30, 34, 0.05), 0 12px 28px -14px rgba(28, 30, 34, 0.20), 0 0 0 1px #E2DCCD',
        glow: '0 0 0 1px rgba(34, 48, 79, 0.35), 0 10px 28px -10px rgba(34, 48, 79, 0.30)',
      },
      letterSpacing: {
        kicker: '0',
      },
      fontSize: {
        kicker: ['12px', { lineHeight: '1', letterSpacing: '0' }],
      },
    },
  },
  plugins: [],
  safelist: ['bg-canvas-dim', 'bg-canvas-deep'],
};

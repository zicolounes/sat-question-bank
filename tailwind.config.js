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
        /** Page backgrounds: near-white blues. DEFAULT = light band, dim = page base, deep = darker band. */
        canvas: {
          DEFAULT: '#FFFFFF',
          dim: '#F5F8FF',
          deep: '#EAF0FE',
        },
        /** Cards. */
        paper: '#FFFFFF',
        /** Body text: blue-black. */
        ink: '#0A1633',
        /** Secondary text (6:1 on the page background). */
        mist: '#46557A',
        /** Hairlines. */
        rule: '#D3DDF7',
        ruleStrong: '#AFC0EE',
        /** Dark blues for the header, mastheads, section bands and footer. */
        navy: { DEFAULT: '#0A1633', mid: '#12285F' },
        /** Brand blue (logo, Practice button) and a light blue for use on the dark header. */
        brand: { DEFAULT: '#095256', light: '#86B0FA', soft: '#E7F1F1' },

        /** Primary actions and emphasis. `soft` is the light blue wash (e.g. your row on the leaderboard). */
        /** Primary actions and emphasis: the SAT app's deep teal (#095256). */
        accent: {
          DEFAULT: '#095256',
          hover: '#0B676C',
          deep: '#063B3E',
          muted: '#4F8F92',
          soft: '#E7F1F1',
          glow: 'rgba(9, 82, 86, 0.22)',
        },
        honey: { DEFAULT: '#2557FC', deep: '#0337E1' },
        sky: { DEFAULT: '#6186FD', soft: '#9DB4FE' },
        jade: {
          DEFAULT: '#0d6b56',
          bright: '#12a182',
          soft: 'rgba(13, 107, 86, 0.10)',
        },
        iris: '#4B3F8F',
        /** Brand accents (homepage + chrome). Use the fills for marks/buttons with navy text; use `ink` for text on white. */
        cornflower: { DEFAULT: '#86B0FA', hover: '#9BBEFB', soft: '#EEF4FF', line: '#C9DBFD', ink: '#1E3F7A' },
        /** The SAT app's own colour: deep teal. White text on it (9.7:1); text on white too. */
        lagoon: { DEFAULT: '#095256', hover: '#0B676C', soft: '#E7F1F1', line: '#BFD9DA' },
        sage: { DEFAULT: '#86C28A', soft: '#EFF7EF', line: '#CDE6CF', ink: '#24592A' },
        /** The one non-blue accent. Edit the hex in src/index.css (--pop), not here. */
        pop: {
          DEFAULT: 'var(--pop)',
          soft: 'var(--pop-soft)',
          tint: 'var(--pop-tint)',
          ink: 'var(--pop-ink)',
          ring: 'var(--pop-ring)',
          on: 'var(--pop-on)',
        },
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
        edge: '0 0 0 1px #D3DDF7',
        edgeStrong: '0 0 0 1px #0a1224',
        soft: '0 1px 2px rgba(3, 55, 225, 0.05), 0 8px 24px -12px rgba(3, 55, 225, 0.10)',
        lift: '0 1px 0 rgba(3, 55, 225, 0.05), 0 12px 28px -14px rgba(3, 55, 225, 0.20), 0 0 0 1px #D3DDF7',
        glow: '0 0 0 1px rgba(37, 87, 252, 0.4), 0 10px 28px -10px rgba(3, 55, 225, 0.35)',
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

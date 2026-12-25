/** @type {import('tailwindcss').Config} */
// Values live in src/index.css as CSS variables. DESIGN.md explains each one.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    // Replaces Tailwind's scale: these 8 sizes are the only ones.
    fontSize: {
      sm: ['0.875rem', { lineHeight: '1.45' }],
      base: ['1rem', { lineHeight: '1.55' }],
      lg: ['1.125rem', { lineHeight: '1.6' }],
      xl: ['1.25rem', { lineHeight: '1.4' }],
      '2xl': ['1.5625rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      '3xl': ['1.9375rem', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
      '4xl': ['clamp(1.9375rem, 1.5rem + 1.9vw, 2.4375rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      '5xl': ['clamp(2.4375rem, 1.625rem + 3.4vw, 3.8125rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
    },
    borderRadius: { none: '0', DEFAULT: '6px', card: '12px', full: '9999px' },
    boxShadow: {
      none: 'none',
      raised: '0 1px 2px rgb(14 35 36 / .06), 0 2px 6px rgb(14 35 36 / .06)',
      popover: '0 2px 4px rgb(14 35 36 / .08), 0 8px 24px rgb(14 35 36 / .12)',
      dialog: '0 4px 8px rgb(14 35 36 / .10), 0 24px 48px rgb(14 35 36 / .18)',
    },
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#FFFFFF',
      page: v('bg'),
      surface: { DEFAULT: v('surface'), deep: v('surface-deep') },
      ink: { DEFAULT: v('ink'), muted: v('ink-muted'), faint: v('ink-faint') },
      line: { DEFAULT: v('border'), control: v('border-control') },
      brand: {
        DEFAULT: v('brand-primary'),
        hover: v('brand-primary-hover'),
        active: v('brand-primary-active'),
        tint: v('brand-tint'),
        mint: v('brand-mint'),
      },
      blue: { DEFAULT: v('brand-secondary') },
      green: { DEFAULT: v('brand-accent') },
      reading: v('data-reading'),
      math: v('data-math'),
      success: { DEFAULT: v('success'), bg: v('success-bg') },
      warning: { DEFAULT: v('warning'), bg: v('warning-bg') },
      danger: { DEFAULT: v('danger'), bg: v('danger-bg') },
      info: { DEFAULT: v('info'), bg: v('info-bg') },
      focus: v('focus'),
    },
    extend: {
      fontFamily: { display: 'var(--font-display)', sans: 'var(--font-sans)', mono: 'var(--font-mono)' },
      maxWidth: { page: '77.5rem', prose: '65ch' },
      transitionDuration: { DEFAULT: '120ms', fast: '120ms', base: '220ms' },
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(.2, .7, .2, 1)' },
    },
  },
  plugins: [],
};

import clsx from 'clsx';

/**
 * Sharp, editorial buttons.
 *  - Primary: solid blue, near-square (4px), no shadow.
 *  - Secondary: paper with hairline border, no shadow.
 *  - Ghost: text-only with rule on hover.
 *  - Danger: deep blue (we keep palette tight).
 */
export function Button({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' && 'min-h-[40px] px-4 text-base',
        size === 'md' && 'min-h-[44px] px-5 text-base',
        size === 'lg' && 'min-h-[52px] px-7 text-lg',
        variant === 'primary' &&
          'bg-accent text-white hover:bg-accent-hover active:translate-y-px preserve-brand-colors',
        variant === 'secondary' &&
          'border border-rule bg-white text-ink hover:border-lagoon/50 active:translate-y-px',
        variant === 'ghost' &&
          'border border-transparent bg-transparent text-mist hover:border-rule hover:bg-canvas/60 hover:text-ink active:translate-y-px',
        variant === 'danger' &&
          'bg-ink text-white hover:bg-accent-deep active:translate-y-px',
        className
      )}
      {...props}
    />
  );
}

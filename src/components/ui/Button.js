import clsx from 'clsx';
import { Spinner } from './Spinner';

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-tertiary',
  tertiary: 'btn-tertiary',
  danger: 'btn-danger',
};

/** Classes for a link that looks like a button. */
export function buttonClass({ variant = 'primary', size = 'md', className } = {}) {
  return clsx('btn', VARIANTS[variant], size === 'lg' && 'btn-lg', className);
}

/** One primary, one secondary (outline) and one tertiary (text) style. `loading` keeps the label. */
export function Button({ className, variant, size, type = 'button', loading = false, disabled, children, ...props }) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner className="h-4 w-4" label="" /> : null}
      {children}
    </button>
  );
}

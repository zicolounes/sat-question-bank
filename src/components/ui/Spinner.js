import clsx from 'clsx';

/** Pass label="" when nearby text already says what is loading. */
export function Spinner({ className, label = 'Loading' }) {
  return (
    <span
      className={clsx('inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent', className)}
      {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}

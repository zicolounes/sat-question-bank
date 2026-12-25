import clsx from 'clsx';

/** Two-L Peak logo and name. `onTeal` is for teal bands. */
export function Brand({ onTeal = false, sub }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <svg viewBox="0 0 118 118" width="40" height="40" aria-hidden="true" className={clsx('shrink-0 rounded', onTeal ? 'text-white' : 'bg-brand p-1 text-white')}>
        <path d="M14 98H32L58 32" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M58 32L84 98H104" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="94" cy="26" r="9" fill="currentColor" />
      </svg>
      <span className="min-w-0">
        <span className="block font-display text-xl leading-none">SAT Summit</span>
        {sub ? <span className={clsx('mt-1 block text-sm leading-none', onTeal ? 'text-brand-mint' : 'text-ink-muted')}>{sub}</span> : null}
      </span>
    </span>
  );
}

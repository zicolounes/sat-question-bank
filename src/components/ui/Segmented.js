import clsx from 'clsx';

/** Pick one view of the same list. */
export function Segmented({ label, value, onChange, options, className }) {
  return (
    <div role="group" aria-label={label} className={clsx('flex flex-wrap rounded border border-line-control', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'min-h-[44px] flex-1 whitespace-nowrap rounded px-4 transition-colors',
            value === o.value ? 'bg-brand font-bold text-white' : 'font-medium text-ink-muted hover:bg-surface-deep hover:text-ink'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

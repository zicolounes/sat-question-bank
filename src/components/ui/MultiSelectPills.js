import React from 'react';
import clsx from 'clsx';
import { Icon } from './Icon';

/** Pick any number of short options. The check mark shows what's on without relying on color. */
export function MultiSelectPills({ label, options, selected, onChange }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="label mb-2">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = (selected ?? []).includes(opt);
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? selected.filter((o) => o !== opt) : [...(selected ?? []), opt])}
              className={clsx(
                'inline-flex min-h-[44px] items-center gap-2 rounded border px-3 py-2 text-left text-sm font-medium transition-colors',
                active ? 'border-brand bg-brand text-white hover:bg-brand-hover' : 'border-line-control bg-page hover:border-ink hover:bg-surface'
              )}
            >
              {active ? <Icon name="check" size={16} /> : null}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

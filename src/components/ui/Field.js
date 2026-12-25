import React from 'react';
import clsx from 'clsx';

/** Label, control, then hint or error. The error is tied to the control for screen readers. */
export function Field({ label, hint, error, children }) {
  const id = React.useId();
  const only = React.Children.count(children) === 1 && React.isValidElement(children) ? children : null;
  const control = only
    ? React.cloneElement(only, {
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? id : undefined,
      })
    : children;
  return (
    <label className="block">
      {label ? <span className="label mb-2 block">{label}</span> : null}
      {control}
      {error ? (
        <span id={id} className="mt-2 block text-sm font-medium text-danger">
          {error}
        </span>
      ) : hint ? (
        <span id={id} className="mt-2 block text-sm text-ink-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export function inputClassName() {
  return clsx('input');
}

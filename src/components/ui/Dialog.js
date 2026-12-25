import React from 'react';
import clsx from 'clsx';

/**
 * Native modal dialog: the browser moves focus in, keeps it in, closes on Esc and gives focus back.
 * `onClose` runs on Esc or a click outside.
 */
export function Dialog({ open, onClose, title, children, className }) {
  const ref = React.useRef(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const el = ref.current;
    if (!open || !el) return undefined;
    if (!el.open) el.showModal?.();
    return () => el.close?.();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose?.();
      }}
      className={clsx(
        'm-auto max-h-[85svh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-card bg-page p-0 text-ink shadow-dialog backdrop:bg-ink/50',
        className
      )}
    >
      <div className="p-6">
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

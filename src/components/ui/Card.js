import clsx from 'clsx';

/** For something distinct or clickable. Never put one inside another. */
export function Card({ className, as: Tag = 'div', ...props }) {
  return <Tag className={clsx('rounded-card bg-page shadow-raised', className)} {...props} />;
}

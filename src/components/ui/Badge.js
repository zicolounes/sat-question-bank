import clsx from 'clsx';

const base = 'inline-flex items-center rounded px-2 py-1 text-sm font-medium';

const DIFFICULTY = {
  Easy: 'bg-success-bg text-success',
  Medium: 'bg-warning-bg text-warning',
  Hard: 'bg-danger-bg text-danger',
};

/** Easy green, Medium amber, Hard red, always with the word. */
export function DifficultyBadge({ difficulty }) {
  return <span className={clsx(base, DIFFICULTY[difficulty] ?? 'bg-surface-deep text-ink-muted')}>{difficulty || 'No difficulty'}</span>;
}

import clsx from 'clsx';

const TONES = { brand: 'bg-brand', reading: 'bg-reading', math: 'bg-math' };

/** Bar for a share of a whole. The number is always written next to it, so it's hidden from screen readers. */
export function Meter({ value, max = 100, tone = 'brand', className }) {
  const pct = Math.max(0, Math.min(100, max ? (Number(value) / max) * 100 : 0));
  return (
    <div aria-hidden="true" className={clsx('h-2 w-full overflow-hidden rounded-full bg-surface-deep', className)}>
      <div className={clsx('h-full rounded-full', TONES[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

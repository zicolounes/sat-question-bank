import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { getAttemptScores } from '../lib/testScoring';
import { rangeText, shortDate } from '../lib/labels';
import { useMediaQuery } from '../lib/useMediaQuery';
import { buttonClass } from './ui/Button';

/** Attempts with a real total, oldest first. Section-only tests have none, so they aren't comparable. */
export function fullTestTotals(attempts) {
  return attempts
    .map((a) => ({ id: a.id, date: a.completedAt || a.createdAt, range: getAttemptScores(a).total }))
    .filter((t) => t.range)
    .reverse();
}

/**
 * Full-test scores drawn as ledges joined by slopes, the way the logo is drawn. Falls and flat
 * stretches are drawn as they happened. Sits on a white background.
 */
export function Climb({ attempts, className }) {
  const wide = useMediaQuery('(min-width: 640px)');
  const all = fullTestTotals(attempts);
  const tests = all.slice(wide ? -5 : -3);

  if (!tests.length) {
    return (
      <div className={className}>
        <div className="relative h-32" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0 78H46L70 30H100"
              className="stroke-line-control"
              fill="none"
              strokeWidth="2"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
            <path d="M0 78H46" className="stroke-brand" fill="none" strokeWidth="8" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <p className="mt-4 max-w-prose text-ink-muted">
          Your scores will be drawn here, one ledge per full test. The first one sets your starting point.
        </p>
        <Link to="/full-test" className={buttonClass({ variant: 'secondary', className: 'mt-4' })}>
          Take your first practice test
        </Link>
      </div>
    );
  }

  const mids = tests.map((t) => (t.range.low + t.range.high) / 2);
  const min = Math.min(...mids);
  const max = Math.max(...mids);
  const span = Math.max(max - min, 150);
  const base = (min + max) / 2 - span / 2;
  const step = 100 / tests.length;
  const half = step * 0.3;
  const points = tests.map((t, i) => ({
    ...t,
    x: step * (i + 0.5),
    y: 20 + ((mids[i] - base) / span) * 42, // percent from the bottom
  }));
  const line = points
    .map((p, i) => {
      const y = 100 - p.y;
      const from = i === 0 ? 0 : p.x - half;
      const to = i === points.length - 1 ? 100 : p.x + half;
      return `${i === 0 ? 'M' : 'L'}${from} ${y}L${to} ${y}`;
    })
    .join('');

  return (
    <div className={className}>
      <div className="relative h-56 sm:h-64">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
            <path d={`${line}V100H0Z`} className="fill-brand-tint" />
            <path
              d={line}
              className="stroke-brand"
              fill="none"
              strokeWidth="8"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="climb-cover absolute inset-0 bg-page" />
        </div>
        <ol>
          {points.map((p, i) => (
            <li key={p.id} className="absolute -translate-x-1/2 pb-2" style={{ left: `${p.x}%`, bottom: `${p.y}%` }}>
              <Link
                to={`/tests/${p.id}`}
                className={clsx(
                  'flex min-h-[44px] flex-col items-center justify-end whitespace-nowrap rounded px-1 underline-offset-4 hover:underline',
                  i === points.length - 1 ? 'text-ink' : 'text-ink-muted'
                )}
              >
                <span className="text-sm">{shortDate(p.date)}</span>
                <span className="text-sm font-bold tabular-nums sm:text-base">{rangeText(p.range)}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      {all.length > tests.length ? (
        <p className="mt-2 text-sm text-ink-muted">Your last {tests.length} full tests.</p>
      ) : null}
    </div>
  );
}

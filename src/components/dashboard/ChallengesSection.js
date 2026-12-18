import React from 'react';
import clsx from 'clsx';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';

const STATUS = {
  in_progress: { label: 'In progress', chip: 'bg-accent-soft text-accent-deep', bar: 'bg-accent', order: 0 },
  complete: { label: 'Done', chip: 'bg-pop-soft text-pop-ink', bar: 'bg-pop', order: 1 },
  locked: { label: 'Locked', chip: 'bg-canvas-deep text-mist', bar: 'bg-rule', order: 2 },
};

/** Challenges as one list (active first), so the section never ends on a half-empty row. */
export function ChallengesSection({ challenges, loading, className }) {
  const list = [...(challenges ?? [])].sort(
    (a, b) => (STATUS[a.status] ?? STATUS.in_progress).order - (STATUS[b.status] ?? STATUS.in_progress).order
  );
  const done = list.filter((c) => c.status === 'complete').length;

  return (
    <section className={clsx(className)}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="on-band-title font-display flex items-center gap-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl"><span aria-hidden className="inline-block h-2 w-2 shrink-0 rotate-45 bg-pop" />Challenges</h2>
        {!loading && list.length ? (
          <p className="on-band-muted text-sm text-mist">
            {done} of {list.length} done
          </p>
        ) : null}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center gap-3 px-6 py-8 text-sm text-mist">
            <Spinner />
            <span>Loading challenges</span>
          </div>
        ) : (
          <ul className="divide-y divide-rule">
            {list.map((c) => {
              const st = STATUS[c.status] ?? STATUS.in_progress;
              const max = Math.max(1, c.target);
              const prog = c.status === 'locked' ? 0 : Math.min(c.current, c.target);
              return (
                <li
                  key={c.id}
                  className={clsx(
                    'grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_14rem_5rem] sm:items-center sm:gap-6 sm:px-6',
                    c.status === 'locked' && 'bg-canvas-dim'
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{c.title}</span>
                      <span className={clsx('rounded-sm px-1.5 py-0.5 text-xs font-semibold', st.chip)}>{st.label}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-mist">{c.description}</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-[13px] text-mist">
                      <span>{c.status === 'locked' ? 'Not started' : `${prog} of ${c.target}`}</span>
                      <span>{Math.round((prog / max) * 100)}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas-deep">
                      <div className={clsx('h-1.5 rounded-full', st.bar)} style={{ width: `${(prog / max) * 100}%` }} />
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className="inline-block rounded-full bg-pop-soft px-2.5 py-1 text-sm font-semibold text-pop-ink">
                      +{c.xp} XP
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </section>
  );
}

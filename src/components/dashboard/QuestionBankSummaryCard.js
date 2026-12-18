import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Card } from '../ui/Card';

function countBy(questions, fn) {
  const m = new Map();
  for (const q of questions) {
    const k = fn(q);
    if (!k) continue;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

export function QuestionBankSummaryCard({ questions, isAdmin, className }) {
  const total = questions.length;
  const bySubject = countBy(questions, (q) => q.subject);
  const math = bySubject.get('Math') ?? 0;
  const english = bySubject.get('English') ?? 0;
  const byDiff = countBy(questions, (q) => q.difficulty);
  const easy = byDiff.get('Easy') ?? 0;
  const medium = byDiff.get('Medium') ?? 0;
  const hard = byDiff.get('Hard') ?? 0;
  const topicKeys = new Set();
  for (const q of questions) {
    if (q.subject && q.domain && q.skill) topicKeys.add(`${q.subject}|${q.domain}|${q.skill}`);
  }
  const topicsCovered = topicKeys.size;

  const diffTotal = easy + medium + hard || 1;

  const tiles = [
    { label: 'Questions', value: total },
    { label: 'Math', value: math },
    { label: 'Reading and Writing', value: english },
    { label: 'Skills covered', value: topicsCovered },
  ];
  const diffs = [
    { label: 'Easy', value: easy, dot: 'bg-emerald-600' },
    { label: 'Medium', value: medium, dot: 'bg-amber-400' },
    { label: 'Hard', value: hard, dot: 'bg-red-600' },
  ];

  return (
    <Card className={clsx('grid gap-6 rounded-2xl border border-rule p-6 shadow-none sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-10', className)}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label}>
            <dt className="text-[13px] font-medium text-mist">{t.label}</dt>
            <dd className="mt-1 font-display text-3xl text-ink">{t.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-sm font-semibold text-ink">By difficulty</div>
          {isAdmin ? (
            <Link to="/browse" className="text-sm font-bold text-cornflower-ink hover:underline">
              Browse the bank →
            </Link>
          ) : null}
        </div>
        <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-canvas-deep">
          {diffs.map((d) => (
            <div key={d.label} className={d.dot} style={{ width: `${(d.value / diffTotal) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink">
          {diffs.map((d) => (
            <li key={d.label} className="flex items-center gap-1.5">
              <span aria-hidden className={clsx('h-2.5 w-2.5 rounded-full', d.dot)} />
              {d.label} <span className="font-semibold">{d.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

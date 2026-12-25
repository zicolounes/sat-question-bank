import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Climb } from '../components/Climb';
import { PageBand, PageIntro } from '../components/PageBand';
import { buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { LoadError } from '../components/ui/LoadError';
import { Meter } from '../components/ui/Meter';
import { useQuestions } from '../context/QuestionsContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useStudentProgressStats } from '../hooks/useStudentProgressStats';
import { listFullTestAttempts } from '../lib/fullTestHistory';
import { plural, practiceHref, sectionName } from '../lib/labels';
import { computeCurrentStreak, computeLongestStreak } from '../lib/practiceStreaks';

function dayLabel(dayKey, options) {
  const [y, m, d] = String(dayKey).split('-').map(Number);
  if (!y || !m || !d) return String(dayKey);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, options);
}

/** "48 sec" or "1 min 12 sec". */
function paceText(seconds) {
  if (seconds == null || !Number.isFinite(seconds)) return null;
  const s = Math.round(seconds);
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} sec` : `${s} sec`;
}

export function ProgressPage({ studentId }) {
  const { questions, loading: qLoading, error: qError } = useQuestions();
  const { publicProfile } = useUserProfile();
  const { loading, error, stats } = useStudentProgressStats({ studentId, questions });
  const attempts = React.useMemo(() => listFullTestAttempts({ studentId }), [studentId]);

  if (qLoading || loading) {
    return (
      <PageBand space="intro">
        <PageIntro title="Progress" />
        <p className="sr-only" role="status">
          Loading your progress
        </p>
        <div className="skeleton mt-8 h-56 w-full" />
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="skeleton h-48" />
          <div className="skeleton h-48" />
        </div>
      </PageBand>
    );
  }

  if (qError || error || !stats) {
    return (
      <PageBand space="intro">
        <LoadError title="We couldn't load your progress" />
      </PageBand>
    );
  }

  return <ProgressView stats={stats} publicProfile={publicProfile} attempts={attempts} />;
}

/** One section: accuracy, pace, and each of its domains. */
function SectionBreakdown({ subject, tone, stats }) {
  const total = stats.subject?.[subject] ?? { attempts: 0, correct: 0, pct: 0 };
  const pace = paceText(stats.pace?.bySubject?.[subject]?.avgSeconds);
  const domains = new Map();
  (stats.skills ?? [])
    .filter((s) => s.subject === subject)
    .forEach((s) => {
      const d = domains.get(s.domain) ?? { attempts: 0, correct: 0 };
      d.attempts += s.attempts;
      d.correct += s.correct;
      domains.set(s.domain, d);
    });
  return (
    <div>
      <h3 className="text-xl">{sectionName(subject)}</h3>
      {total.attempts ? (
        <>
          <p className="mt-1 text-ink-muted">
            <span className="text-3xl font-bold tabular-nums text-ink">{total.pct}%</span> of {total.attempts} right
            {pace ? `, ${pace} each` : ''}
          </p>
          <ul className="mt-6 space-y-4">
            {[...domains.entries()]
              .sort((a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts)
              .map(([domain, d]) => (
                <li key={domain}>
                  <div className="flex justify-between gap-4">
                    <span>{domain}</span>
                    <span className="shrink-0 font-bold tabular-nums">
                      {d.correct} of {d.attempts}
                    </span>
                  </div>
                  <Meter value={d.correct} max={d.attempts} tone={tone} className="mt-2" />
                </li>
              ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-ink-muted">
          No {sectionName(subject)} questions in the last 30 days.{' '}
          <Link className="link" to={practiceHref({ subject })}>
            Practice some
          </Link>
        </p>
      )}
    </div>
  );
}

function DailyChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const active = days.filter((d) => d.count > 0).length;
  const best = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);
  return (
    <div>
      <h2 className="text-3xl">Questions per day</h2>
      <p className="mt-2 text-lg text-ink-muted">
        You practiced on {active} of the last {days.length} days.
        {best?.count
          ? ` Your biggest day was ${dayLabel(best.dayKey, { month: 'long', day: 'numeric' })}, with ${best.count}.`
          : ''}
      </p>
      <div className="mt-8 flex gap-3">
        <div className="flex h-40 flex-col justify-between text-right text-sm tabular-nums text-ink-muted" aria-hidden="true">
          <span>{max}</span>
          <span>0</span>
        </div>
        <ol className="flex h-40 min-w-0 flex-1 items-end gap-px border-b border-line-control sm:gap-1">
          {days.map((d) => {
            const label = `${dayLabel(d.dayKey, { month: 'short', day: 'numeric' })}: ${d.count ? plural(d.count, 'question') : 'none'}`;
            return (
              <li key={d.dayKey} className="flex h-full min-w-0 flex-1 items-end" title={label}>
                <span className="sr-only">{label}</span>
                <span
                  aria-hidden="true"
                  className="w-full bg-brand"
                  style={{ height: d.count ? `${Math.max(3, (d.count / max) * 100)}%` : 0 }}
                />
              </li>
            );
          })}
        </ol>
      </div>
      {days.length ? (
        <div className="mt-2 flex justify-between pl-8 text-sm text-ink-muted" aria-hidden="true">
          <span>{dayLabel(days[0].dayKey, { month: 'short', day: 'numeric' })}</span>
          <span>Today</span>
        </div>
      ) : null}
    </div>
  );
}

const COLUMNS = [
  { key: 'skill', label: 'Skill' },
  { key: 'attempts', label: 'Questions' },
  { key: 'pct', label: 'Right' },
];

function SkillTable({ skills }) {
  const [sort, setSort] = React.useState({ key: 'pct', dir: 'asc' });
  const rows = React.useMemo(() => {
    const mul = sort.dir === 'desc' ? -1 : 1;
    return [...skills].sort((a, b) => {
      if (sort.key === 'skill') return String(a.skill).localeCompare(String(b.skill)) * mul;
      return ((Number(a[sort.key]) || 0) - (Number(b[sort.key]) || 0)) * mul || b.attempts - a.attempts;
    });
  }, [skills, sort]);

  return (
    <table className="mt-6 w-full text-left">
      <thead>
        <tr className="border-b border-line-control">
          {COLUMNS.map((c) => {
            const on = sort.key === c.key;
            return (
              <th
                key={c.key}
                scope="col"
                aria-sort={on ? (sort.dir === 'desc' ? 'descending' : 'ascending') : undefined}
                className={clsx('p-0 font-normal', c.key !== 'skill' && 'w-24 text-right sm:w-32')}
              >
                <button
                  type="button"
                  onClick={() => setSort({ key: c.key, dir: on && sort.dir === 'asc' ? 'desc' : 'asc' })}
                  className={clsx(
                    'inline-flex min-h-[44px] items-center gap-1 rounded hover:text-ink',
                    on ? 'font-bold text-ink' : 'font-medium text-ink-muted'
                  )}
                >
                  {c.label}
                  {on ? <Icon name={sort.dir === 'desc' ? 'chevronDown' : 'chevronUp'} size={16} /> : null}
                </button>
              </th>
            );
          })}
          <th className="hidden w-32 sm:table-cell">
            <span className="sr-only">Practice</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.subject}|${r.domain}|${r.skill}`} className="border-b border-line">
            <th scope="row" className="py-3 pr-4 font-normal">
              <span className="block font-bold">{r.skill}</span>
              <span className="block text-sm text-ink-muted">
                {sectionName(r.subject)}, {r.domain}
              </span>
            </th>
            <td className="text-right tabular-nums">{r.attempts}</td>
            <td className="text-right font-bold tabular-nums">{r.pct}%</td>
            <td className="hidden text-right sm:table-cell">
              <Link
                to={practiceHref({ subject: r.subject, skill: r.skill, count: 10 })}
                className="link inline-flex min-h-[44px] items-center"
              >
                Practice<span className="sr-only"> {r.skill}</span>
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Progress page body; takes loaded stats so it can render without Firestore. */
export function ProgressView({ stats, publicProfile, attempts = [] }) {
  const streak = React.useMemo(() => {
    const dayKeys = new Set((stats?.dailyVolume ?? []).filter((d) => d.count > 0).map((d) => d.dayKey));
    if (publicProfile?.streakGraceDayKey) dayKeys.add(String(publicProfile.streakGraceDayKey));
    return { current: computeCurrentStreak(dayKeys, new Date()), longest: computeLongestStreak(dayKeys) };
  }, [stats?.dailyVolume, publicProfile?.streakGraceDayKey]);

  const lifeQ = Number(publicProfile?.questionsAnswered) || 0;
  const lifeCorrect = Number(publicProfile?.correctTotal) || 0;
  const last30 = stats.totalsLast30 ?? { attempts: 0, pct: 0 };
  const days = stats.dailyVolume ?? [];

  const facts = [
    ['Last 30 days', plural(last30.attempts ?? 0, 'question'), last30.attempts ? `${last30.pct}% right` : null],
    ['Practice sets, all time', plural(lifeQ, 'question'), lifeQ ? `${Math.round((lifeCorrect / lifeQ) * 100)}% right` : null],
    ['Streak', plural(streak.current, 'day'), `Longest this month: ${streak.longest}`],
  ];

  return (
    <>
      <PageBand space="intro">
        <PageIntro title="Progress" sub="Your full-test scores, then how your practice has gone in the last 30 days." />
        <div className="mt-12 grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <Climb attempts={attempts} className="lg:col-span-8" />
          <dl className="divide-y divide-line border-y border-line lg:col-span-4">
            {facts.map(([label, value, note]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="text-right">
                  <span className="block font-bold tabular-nums">{value}</span>
                  {note ? <span className="block text-sm text-ink-muted">{note}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </PageBand>

      {last30.attempts ? (
        <>
          <PageBand tone="tint">
            <h2 className="text-3xl">By topic</h2>
            <div className="mt-6 grid gap-12 lg:grid-cols-2">
              <SectionBreakdown subject="English" tone="reading" stats={stats} />
              <SectionBreakdown subject="Math" tone="math" stats={stats} />
            </div>
          </PageBand>

          <PageBand>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <DailyChart days={days} />
              </div>
              <div className="lg:col-span-4">
                <h2 className="text-xl">By difficulty</h2>
                <dl className="mt-4 divide-y divide-line border-y border-line">
                  {['Easy', 'Medium', 'Hard'].map((d) => {
                    const s = stats.difficulty?.[d] ?? { attempts: 0, correct: 0, pct: 0 };
                    const pace = paceText(stats.pace?.byDifficulty?.[d]?.avgSeconds);
                    return (
                      <div key={d} className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-bold">{d}</dt>
                        <dd className="text-right">
                          <span className="block tabular-nums">
                            {s.attempts ? `${s.correct} of ${s.attempts} right` : 'None yet'}
                          </span>
                          {pace ? <span className="block text-sm text-ink-muted">{pace} each</span> : null}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>
          </PageBand>

          <PageBand space="tight">
            <h2 className="text-3xl">Every skill</h2>
            <SkillTable skills={stats.skills ?? []} />
          </PageBand>
        </>
      ) : (
        <PageBand tone="tint">
          <h2 className="text-3xl">No practice in the last 30 days</h2>
          <p className="mt-2 max-w-prose text-lg text-ink-muted">
            Answer 10 questions and your accuracy by topic shows up here.
          </p>
          <Link
            to={practiceHref({ count: 10 })}
            state={{ startNow: true }}
            className={buttonClass({ size: 'lg', className: 'mt-6' })}
          >
            Practice 10 questions
          </Link>
        </PageBand>
      )}
    </>
  );
}

import React from 'react';
import clsx from 'clsx';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { useQuestions } from '../context/QuestionsContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useStudentProgressStats } from '../hooks/useStudentProgressStats';
import { DashProgressBar } from '../components/dashboard/DashProgressBar';
import { PageBand, PageIntro } from '../components/PageBand';
import { computeCurrentStreak, computeLongestStreak } from '../lib/practiceStreaks';

const DIFF_BAR = {
  Easy: 'bg-emerald-600',
  Medium: 'bg-amber-400',
  Hard: 'bg-red-600',
};

/** `YYYY-MM-DD` → short label for heatmap cells */
function heatmapDayLabel(dayKey) {
  try {
    const [y, m, d] = String(dayKey).split('-').map((n) => Number(n));
    if (!y || !m || !d) return String(dayKey);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' });
  } catch {
    return String(dayKey);
  }
}

function heatmapDayTooltip(dayKey, count) {
  try {
    const [y, m, d] = String(dayKey).split('-').map((n) => Number(n));
    if (!y || !m || !d) return `${dayKey} · ${count} questions`;
    const dt = new Date(y, m - 1, d);
    const dateStr = dt.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const q =
      count === 0
        ? 'No questions'
        : count === 1
          ? '1 question'
          : `${count} questions`;
    return `${dateStr} · ${q}`;
  } catch {
    return `${dayKey} · ${count} questions`;
  }
}

export function ProgressPage({ studentId }) {
  const { questions, loading: qLoading, error: qError } = useQuestions();
  const { publicProfile } = useUserProfile();
  const { loading, error, stats } = useStudentProgressStats({ studentId, questions });

  if (qLoading || loading) {
    return (
      <div className="pb-0">
        <PageBand tone="light" flushTop>
          <Card className="p-6">
            <div className="flex items-center gap-3 text-sm text-mist">
              <Spinner />
              <span className="text-[11.69px]">Loading progress</span>
            </div>
          </Card>
        </PageBand>
      </div>
    );
  }

  if (qError || error || !stats) {
    const msg = String((qError || error)?.message ?? (qError || error) ?? 'Missing stats');
    return (
      <div className="pb-0">
        <PageBand tone="light" flushTop>
          <Card className="p-6">
            <div className="kicker text-accent">Error</div>
            <div className="mt-2 text-sm text-ink">{msg}</div>
          </Card>
        </PageBand>
      </div>
    );
  }

  return <ProgressView stats={stats} publicProfile={publicProfile} />;
}

/** Progress page body; takes loaded stats so it can render without Firestore. */
export function ProgressView({ stats, publicProfile }) {
  const [skillSort, setSkillSort] = React.useState({
    key: 'attempts',
    dir: 'desc',
  });

  const sortedSkills = React.useMemo(() => {
    const rows = [...(stats?.skills ?? [])];
    const { key, dir } = skillSort;
    const mul = dir === 'desc' ? -1 : 1;
    rows.sort((a, b) => {
      if (key === 'subject' || key === 'domain' || key === 'skill') {
        const cmp = String(a[key]).localeCompare(String(b[key]));
        return cmp * mul;
      }
      const av = Number(a[key]) || 0;
      const bv = Number(b[key]) || 0;
      return (av - bv) * mul;
    });
    return rows;
  }, [stats?.skills, skillSort]);

  function toggleSkillSort(key) {
    setSkillSort((s) =>
      s.key === key ? { key, dir: s.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' }
    );
  }

  const streakMeta = React.useMemo(() => {
    if (!stats?.dailyVolume) return { current: 0, longest: 0 };
    const dayKeys = new Set(
      stats.dailyVolume.filter((d) => d.count > 0).map((d) => d.dayKey)
    );
    if (publicProfile?.streakGraceDayKey) {
      dayKeys.add(String(publicProfile.streakGraceDayKey));
    }
    const now = new Date();
    return {
      current: computeCurrentStreak(dayKeys, now),
      longest: computeLongestStreak(dayKeys),
    };
  }, [stats?.dailyVolume, publicProfile?.streakGraceDayKey]);

  const vol = stats.dailyVolume ?? [];
  const maxVol = Math.max(1, ...vol.map((d) => d.count));
  const lifeQ = Number(publicProfile?.questionsAnswered) || 0;
  const lifeCorrect = Number(publicProfile?.correctTotal) || 0;
  const lifePct = lifeQ ? Math.round((lifeCorrect / lifeQ) * 100) : 0;
  const paceSub = stats.pace?.bySubject ?? {};
  const paceDiff = stats.pace?.byDifficulty ?? {};
  const last30 = stats.totalsLast30 ?? { attempts: 0, pct: 0 };
  const activeDays = vol.filter((d) => d.count > 0).length;

  function fmtPace(avg) {
    if (avg == null || !Number.isFinite(avg)) return null;
    const s = Math.round(avg);
    return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s} sec`;
  }

  function accuracyTone(pct) {
    if (pct >= 70) return 'text-jade';
    if (pct >= 40) return 'text-accent';
    return 'text-mist';
  }

  const kpis = [
    { label: 'Questions answered', value: lifeQ.toLocaleString(), sub: 'All time' },
    { label: 'Accuracy', value: `${lifePct}%`, sub: `${lifeCorrect.toLocaleString()} correct, all time` },
    { label: 'Last 30 days', value: (last30.attempts ?? 0).toLocaleString(), sub: `questions · ${last30.pct ?? 0}% correct` },
    {
      label: 'Current streak',
      pop: true,
      value: `${streakMeta.current} ${streakMeta.current === 1 ? 'day' : 'days'}`,
      sub: `Longest this month: ${streakMeta.longest}`,
    },
    {
      label: 'Best day',
      value: `${stats.bestDay?.count ?? 0}`,
      sub: stats.bestDay?.dayKey ? `questions on ${heatmapDayTooltip(stats.bestDay.dayKey, 0).split(' · ')[0]}` : 'questions',
    },
  ];

  const sectionRows = [
    { key: 'Math', label: 'Math', dot: 'bg-accent' },
    { key: 'English', label: 'Reading and Writing', dot: 'bg-iris' },
  ].map((r) => ({ ...r, s: stats.subject?.[r.key] ?? { attempts: 0, correct: 0, pct: 0 }, pace: fmtPace(paceSub[r.key]?.avgSeconds) }));
  {
    // Third row so both breakdown cards have three rows that line up.
    const attempts = sectionRows.reduce((n, r) => n + (r.s.attempts || 0), 0);
    const correct = sectionRows.reduce((n, r) => n + (r.s.correct || 0), 0);
    const timed = ['Math', 'English'].filter((k) => Number.isFinite(paceSub[k]?.avgSeconds));
    const w = timed.reduce((n, k) => n + (stats.subject?.[k]?.attempts || 0), 0);
    const avg = w ? timed.reduce((n, k) => n + paceSub[k].avgSeconds * (stats.subject?.[k]?.attempts || 0), 0) / w : null;
    sectionRows.push({
      key: 'all',
      label: 'All sections',
      dot: 'bg-ink',
      s: { attempts, correct, pct: attempts ? Math.round((correct / attempts) * 100) : 0 },
      pace: fmtPace(avg),
    });
  }
  const difficultyRows = ['Easy', 'Medium', 'Hard'].map((d) => ({
    key: d,
    label: d,
    dot: DIFF_BAR[d],
    s: stats.difficulty?.[d] ?? { attempts: 0, correct: 0, pct: 0 },
    pace: fmtPace(paceDiff[d]?.avgSeconds),
  }));

  function BreakdownCard({ title, rows }) {
    return (
      <Card className="flex flex-col p-6 sm:p-7">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 text-sm text-mist">Last 30 days</p>
        <ul className="mt-6 flex flex-1 flex-col gap-6">
          {rows.map((r) => (
            <li key={r.key}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <span aria-hidden className={clsx('h-2.5 w-2.5 rounded-full', r.dot)} />
                  {r.label}
                </span>
                <span className={clsx('text-2xl font-semibold', accuracyTone(r.s.pct))}>{r.s.pct}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-canvas-deep">
                <div
                  className={clsx('h-1.5 rounded-sm', r.dot)}
                  style={{ width: `${r.s.attempts ? Math.min(100, (r.s.correct / r.s.attempts) * 100) : 0}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between gap-3 text-[13px] text-mist">
                <span>
                  {r.s.correct} of {r.s.attempts} correct
                </span>
                <span>{r.pace ? `${r.pace} per question` : 'No timing yet'}</span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  const SORT_COLS = [
    { key: 'skill', label: 'Skill', className: 'w-full' },
    { key: 'attempts', label: 'Questions', className: 'text-right' },
    { key: 'pct', label: 'Accuracy', className: 'sm:min-w-[12rem]' },
  ];

  return (
    <div className="pb-0">
      <PageBand tone="navy" flushTop>
        <PageIntro title="Progress" sub="Your lifetime totals and the last 30 days of practice." />
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-white/10 md:grid-cols-5">
          {kpis.map((k, i) => (
            <div
              key={k.label}
              className={clsx('bg-navy-mid/60 px-5 py-4', i === kpis.length - 1 && 'col-span-2 md:col-span-1')}
            >
              <dt className="text-sm font-medium text-white/75">{k.label}</dt>
              <dd className={clsx('mt-1 font-display text-3xl font-bold tracking-tight', k.pop ? 'text-pop-tint' : 'text-white')}>{k.value}</dd>
              <dd className="mt-0.5 text-[13px] text-white/75">{k.sub}</dd>
            </div>
          ))}
        </dl>
      </PageBand>

      <PageBand tone="light">
        <Card className="p-6 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-ink">Questions per day</h2>
            <p className="text-sm text-mist">
              Practiced on <span className="font-semibold text-ink">{activeDays}</span> of the last {vol.length} days
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <div className="flex h-48 flex-col justify-between pb-6 text-right text-xs text-mist" aria-hidden>
              <span>{maxVol}</span>
              <span>{Math.round(maxVol / 2)}</span>
              <span>0</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="relative flex items-end gap-[3px] border-b border-rule sm:gap-1" style={{ height: '10.5rem' }}>
                <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-rule" aria-hidden />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rule" aria-hidden />
                {vol.map((d, i) => (
                  <div key={d.dayKey} className="group relative flex h-full min-w-0 flex-1 items-end">
                    <div
                      role="img"
                      aria-label={heatmapDayTooltip(d.dayKey, d.count)}
                      className={clsx(
                        'w-full rounded-t-sm transition-colors',
                        d.count > 0 ? 'bg-accent group-hover:bg-accent-hover' : 'bg-rule'
                      )}
                      style={{ height: d.count > 0 ? `${Math.max(3, (d.count / maxVol) * 100)}%` : '2px' }}
                    />
                    <span
                      aria-hidden
                      className={clsx(
                        'pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap',
                        // Keep the tooltip on screen: anchor it inward near either edge of the chart.
                        i < vol.length / 3 ? 'left-0' : i > (vol.length * 2) / 3 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                        ' rounded-md border border-ruleStrong bg-paper px-3 py-1.5 text-[13px] text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100'
                      )}
                    >
                      {heatmapDayTooltip(d.dayKey, d.count)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-[3px] text-xs text-mist sm:gap-1" aria-hidden>
                {vol.map((d, i) => (
                  <span key={d.dayKey} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
                    {i % 7 === 0 || (i === vol.length - 1 && i % 7 >= 4) ? heatmapDayLabel(d.dayKey) : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </PageBand>

      <PageBand tone="dark">
        <div className="grid gap-6 lg:grid-cols-2">
          <BreakdownCard title="By section" rows={sectionRows} />
          <BreakdownCard title="By difficulty" rows={difficultyRows} />
        </div>
      </PageBand>

      <PageBand tone="light">
        <section>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold tracking-tight text-ink">By skill, last 30 days</h2>
            <p className="text-sm text-mist">Click a column to sort.</p>
          </div>
          <Card className="overflow-x-auto">
            {sortedSkills.length === 0 ? (
              <div className="p-6 text-sm text-mist">No skills with attempts in this window yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-rule">
                    {SORT_COLS.map((col) => (
                      <th key={col.key} className={clsx('px-3 py-3 font-semibold sm:px-5', col.className)}>
                        <button
                          type="button"
                          className={clsx(
                            'whitespace-nowrap rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            skillSort.key === col.key ? 'text-accent' : 'text-mist hover:text-ink'
                          )}
                          onClick={() => toggleSkillSort(col.key)}
                        >
                          {col.label}
                          {skillSort.key === col.key ? (skillSort.dir === 'desc' ? ' ↓' : ' ↑') : ''}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedSkills.map((r) => (
                    <tr
                      key={`${r.subject}|${r.domain}|${r.skill}`}
                      className="border-b border-rule/60 transition-colors last:border-0 hover:bg-canvas-dim"
                    >
                      <td className="px-3 py-3.5 sm:px-5">
                        <div className="font-semibold text-ink">{r.skill}</div>
                        <div className="mt-0.5 text-[13px] text-mist">
                          {r.subject === 'English' ? 'Reading and Writing' : r.subject} · {r.domain}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right text-base font-medium text-ink sm:px-5">{r.attempts}</td>
                      <td className="px-3 py-3.5 sm:px-5">
                        <div className="flex items-center gap-3">
                          <span className={clsx('w-11 shrink-0 text-base font-semibold', accuracyTone(r.pct))}>
                            {r.pct}%
                          </span>
                          <div className="hidden flex-1 sm:block">
                            <DashProgressBar value={r.correct} max={Math.max(1, r.attempts)} height="h-1.5" palette="byPercent" />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </section>
      </PageBand>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { DashProgressBar } from './DashProgressBar';
import { IconFlame } from './DashIcons';
import { ResumeSessionCard } from './ResumeSessionCard';
import { useLastSessionCard } from '../../hooks/useLastSessionCard';

function SkeletonLine({ className }) {
  return (
    <div
      className={clsx('animate-pulse rounded-sm bg-ink/[0.06]', className)}
      aria-hidden
    />
  );
}

const MIX_ROW_TONE = {
  math: { label: 'text-accent', track: 'bg-accent/[0.14]' },
  rw: { label: 'text-iris', track: 'bg-iris/[0.12]' },
  mixed: { label: 'text-ink', track: 'bg-sky-soft/30' },
};

function accuracyTone(pct) {
  if (pct >= 70) return 'text-jade';
  if (pct >= 40) return 'text-accent';
  return 'text-ink';
}

function DailyMixRow({ label, done, target, loading, tone = 'math' }) {
  const mixGoal = Math.max(1, Number(target) || 1);
  const mixDone = Math.min(Math.max(0, Number(done) || 0), mixGoal);
  const t = MIX_ROW_TONE[tone] ?? MIX_ROW_TONE.math;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={clsx(
            'text-[13px] font-semibold',
            loading ? 'text-mist' : t.label
          )}
        >
          {label}
        </span>
        <span className="text-[13px] font-medium text-ink">
          {loading ? '—' : `${mixDone}/${mixGoal}`}
        </span>
      </div>
      <DashProgressBar
        value={mixDone}
        max={mixGoal}
        height="h-1"
        palette="byPercent"
        trackClassName={loading ? undefined : t.track}
        className="mt-2"
      />
    </div>
  );
}

/**
 * Editorial intro block — left: kicker + display headline + dek.
 * Right: compact today snapshot card (stats + daily mix).
 */
export function DashboardHero({ data, loading, studentId, questionsAnswered = 0, className }) {
  const lastSession = useLastSessionCard(studentId, {
    questionsAnswered,
    responseRows: data?.responseRows,
    statsLoading: loading,
  });
  const goalRaw = Number(data?.dailyProgress?.goal);
  const doneRaw = Number(data?.dailyProgress?.completed);
  const goal = Number.isFinite(goalRaw) && goalRaw > 0 ? goalRaw : 15;
  const completed = Number.isFinite(doneRaw) ? Math.max(0, doneRaw) : 0;
  const pct = goal <= 0 ? 0 : Math.min(100, Math.round((completed / goal) * 100));
  const todayAcc = Number.isFinite(Number(data.todayAccuracyPct)) ? Number(data.todayAccuracyPct) : 0;
  const weekAcc = Number.isFinite(Number(data.weekAccuracyPct)) ? Number(data.weekAccuracyPct) : 0;
  const leftToday = Math.max(0, goal - completed);
  const plan = data?.dailyPlan ?? {};
  const progressToday = plan.progressToday ?? {};
  const mixMath = Number(plan.math) || 5;
  const mixRw = Number(plan.readingWriting) || 5;
  const mixMixed = Number(plan.mixed) || 5;

  return (
    <section className={clsx('relative', className)}>
      <div className="grid gap-4 pt-2 sm:gap-5 sm:pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,34rem)] lg:items-center lg:gap-10 xl:gap-14">
        <div className="flex flex-col">
          <div className="kicker mb-3 hidden sm:block">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <div>
            {loading ? (
            <div className="space-y-3">
              <SkeletonLine className="h-12 w-[88%] max-w-2xl" />
              <SkeletonLine className="h-12 w-[64%] max-w-xl" />
              <SkeletonLine className="mt-6 h-4 w-full max-w-lg" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-display text-balance text-3xl font-bold leading-[1.05] tracking-tight text-ink sm:text-4xl lg:text-5xl xl:text-[59.5px]">
                {data.headline}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist sm:mt-4 sm:text-[15.94px]">
                {data.subtitle}
              </p>
              {/* One obvious next step, one bigger option, and a quiet link. */}
              <div className="mt-4 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  to="/practice"
                  id="sat-nav-practice-hero"
                  className="nav-practice-tab type-nav-cta inline-flex h-12 whitespace-nowrap items-center justify-center gap-2 rounded-md px-6 text-base leading-none shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  Start practicing
                  <span aria-hidden className="leading-none">
                    →
                  </span>
                </Link>
                <Link
                  to="/full-test"
                  className="type-nav-cta inline-flex h-12 items-center justify-center whitespace-nowrap rounded-md border border-ink/20 bg-paper px-5 text-base text-ink transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  Take a full practice test
                </Link>
                <Link
                  to="/review"
                  className="type-nav-cta inline-flex h-10 items-center justify-center px-2 text-base text-accent underline decoration-brand-light decoration-2 underline-offset-4 hover:decoration-ink sm:h-12"
                >
                  Review mistakes
                </Link>
              </div>
            </motion.div>
          )}
          </div>

          {/* New students already have "Start practicing" above; only show the card when there's a session to resume. */}
          {loading || (lastSession && lastSession.variant !== 'getStarted') ? (
            <ResumeSessionCard session={lastSession} loading={loading} stacked distinct />
          ) : null}
        </div>

        <aside>
          <Card className="flex h-full flex-col border border-rule/80 bg-eased-accent-wash p-6 shadow-soft ring-1 ring-accent/[0.12] sm:p-7">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-bold tracking-tight text-ink">Today&apos;s goal</h2>
              {!loading && completed >= goal ? (
                <span className="rounded-full bg-pop-soft px-2.5 py-0.5 text-sm font-semibold text-pop-ink">Complete</span>
              ) : null}
            </div>
            {loading ? (
              <SkeletonLine className="mt-3 h-10 w-40" />
            ) : (
              <div className="mt-2 flex items-baseline gap-2">
                <span className="stat-num font-display text-4xl font-bold text-ink">{completed}</span>
                <span className="text-base text-mist">of {goal} questions</span>
              </div>
            )}
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-accent/[0.12]">
              <div className={clsx('h-2 rounded-full', !loading && completed >= goal ? 'bg-pop' : 'bg-accent')} style={{ width: `${loading ? 0 : pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-mist">
              {loading
                ? ' '
                : leftToday > 0
                  ? `${leftToday} more ${leftToday === 1 ? 'question' : 'questions'} to reach today's goal.`
                  : "You've hit today's goal. Nice work."}
            </p>

            <dl className="mt-5 grid grid-cols-3 divide-x divide-rule rounded-md border border-rule bg-paper">
              {[
                {
                  label: 'Streak',
                  value: loading ? '—' : `${data.currentStreak} ${data.currentStreak === 1 ? 'day' : 'days'}`,
                  sub: loading ? '' : `Best ${data.longestStreak}`,
                  tone: !loading && data.currentStreak > 0 ? 'text-pop-ink' : 'text-ink',
                  icon: <IconFlame className="h-3.5 w-3.5 text-pop" />,
                },
                { label: 'Today', value: loading ? '—' : `${todayAcc}%`, sub: 'correct', tone: accuracyTone(todayAcc) },
                { label: 'This week', value: loading ? '—' : `${weekAcc}%`, sub: 'correct', tone: accuracyTone(weekAcc) },
              ].map((s) => (
                <div key={s.label} className="px-3 py-3 sm:px-4">
                  <dt className="flex items-center gap-1 text-[13px] font-medium text-mist">
                    {s.icon}
                    {s.label}
                  </dt>
                  <dd className={clsx('mt-0.5 text-xl font-semibold', s.tone)}>{s.value}</dd>
                  <dd className="text-[13px] text-mist">{s.sub}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <div className="text-sm font-semibold text-ink">Today&apos;s mix</div>
              <div className="mt-3 space-y-3">
                <DailyMixRow label="Math" done={progressToday.math} target={mixMath} loading={loading} tone="math" />
                <DailyMixRow
                  label="Reading and Writing"
                  done={progressToday.readingWriting}
                  target={mixRw}
                  loading={loading}
                  tone="rw"
                />
                <DailyMixRow label="Mixed" done={progressToday.mixed} target={mixMixed} loading={loading} tone="mixed" />
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </section>
  );
}

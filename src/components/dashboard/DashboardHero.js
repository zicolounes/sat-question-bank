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

/** Headline with its last word set in pink italic, e.g. "Today's SAT *Practice*". */
function GrandHeadline({ text }) {
  const str = String(text ?? '').trim();
  const cut = str.lastIndexOf(' ');
  if (cut <= 0) return <span className="italic text-pop">{str}</span>;
  return (
    <>
      {str.slice(0, cut)}{' '}
      <span className="whitespace-nowrap italic text-pop">{str.slice(cut + 1)}</span>
    </>
  );
}

/**
 * Centered hero: big serif headline, pink flourish, actions,
 * then a wide card with today's goal, stats and daily mix.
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
    <section className={clsx('relative isolate', className)}>
      {/* Soft pink and blue glow behind the hero. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-10 -z-10 mx-auto h-[28rem] max-w-5xl opacity-90"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 50% 35%, var(--pop-soft) 0%, transparent 70%), radial-gradient(ellipse 35% 45% at 80% 20%, color-mix(in oklab, var(--pop) 10%, transparent) 0%, transparent 70%), radial-gradient(ellipse 35% 45% at 18% 30%, rgba(3,55,225,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="mx-auto flex max-w-4xl flex-col items-center pt-6 text-center sm:pt-12 lg:pt-16">
        {loading ? (
          <div className="flex w-full flex-col items-center space-y-4">
            <SkeletonLine className="h-16 w-[80%] max-w-2xl" />
            <SkeletonLine className="mt-4 h-4 w-[60%] max-w-lg" />
          </div>
        ) : (
          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-display text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.02em] text-ink sm:text-6xl lg:text-7xl xl:text-[88px]">
              <GrandHeadline text={data.headline} />
            </h1>

            {/* Pink flourish */}
            <div aria-hidden className="mt-5 flex items-center gap-3 sm:mt-7">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-pop sm:w-20" />
              <span className="h-2 w-2 rotate-45 bg-pop" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-pop sm:w-20" />
            </div>

            <p className="mt-5 max-w-xl text-balance text-base italic leading-relaxed text-mist sm:mt-6 sm:text-lg">
              {data.subtitle}
            </p>

            {/* One obvious next step, one bigger option, and a quiet link. */}
            <div className="mt-7 flex w-full flex-col items-center gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
              <Link
                to="/practice"
                id="sat-nav-practice-hero"
                className="nav-practice-tab type-nav-cta inline-flex h-14 w-full whitespace-nowrap items-center justify-center gap-2 rounded-full px-8 text-lg leading-none shadow-[0_10px_30px_-10px_rgba(3,55,225,0.55)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
              >
                Start practicing
                <span aria-hidden className="leading-none">
                  →
                </span>
              </Link>
              <Link
                to="/full-test"
                className="type-nav-cta inline-flex h-14 w-full items-center justify-center whitespace-nowrap rounded-full border-2 border-pop-ring bg-paper px-7 text-lg text-pop-ink transition-colors hover:border-pop hover:bg-pop-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
              >
                Take a full practice test
              </Link>
            </div>
            <Link
              to="/review"
              className="type-nav-cta mt-4 inline-flex items-center justify-center px-2 text-base text-ink underline decoration-pop decoration-2 underline-offset-[6px] hover:text-pop-ink"
            >
              Review mistakes
            </Link>
          </motion.div>
        )}
      </div>

      <div className="mx-auto mt-10 w-full max-w-4xl sm:mt-14">
        <Card className="relative overflow-hidden border border-pop-ring/60 bg-paper p-6 shadow-soft ring-1 ring-pop/[0.10] sm:p-8">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-pop to-accent" />
          <div className="grid gap-8 md:grid-cols-2 md:gap-10">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Today&apos;s goal</h2>
                {!loading && completed >= goal ? (
                  <span className="rounded-full bg-pop-soft px-2.5 py-0.5 text-sm font-semibold text-pop-ink">Complete</span>
                ) : null}
              </div>
              {loading ? (
                <SkeletonLine className="mt-3 h-12 w-40" />
              ) : (
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="stat-num font-display text-5xl font-semibold text-pop-ink">{completed}</span>
                  <span className="text-lg italic text-mist">of {goal} questions</span>
                </div>
              )}
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-pop-soft">
                <div
                  className="h-2.5 rounded-full bg-gradient-to-r from-accent to-pop transition-[width] duration-700"
                  style={{ width: `${loading ? 0 : pct}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-mist">
                {loading
                  ? ' '
                  : leftToday > 0
                    ? `${leftToday} more ${leftToday === 1 ? 'question' : 'questions'} to reach today's goal.`
                    : "You've hit today's goal. Nice work."}
              </p>

              <dl className="mt-6 grid grid-cols-3 divide-x divide-rule rounded-md border border-rule bg-canvas-dim">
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
                  <div key={s.label} className="px-3 py-3 text-center sm:px-4">
                    <dt className="flex items-center justify-center gap-1 text-[13px] font-medium text-mist">
                      {s.icon}
                      {s.label}
                    </dt>
                    <dd className={clsx('mt-0.5 text-xl font-semibold', s.tone)}>{s.value}</dd>
                    <dd className="text-[13px] text-mist">{s.sub}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="md:border-l md:border-pop-ring/40 md:pl-10">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Today&apos;s mix</h2>
              <div className="mt-5 space-y-5">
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
          </div>
        </Card>

        {/* New students already have "Start practicing" above; only show the card when there's a session to resume. */}
        {loading || (lastSession && lastSession.variant !== 'getStarted') ? (
          <ResumeSessionCard session={lastSession} loading={loading} stacked={false} distinct className="text-left" />
        ) : null}
      </div>
    </section>
  );
}

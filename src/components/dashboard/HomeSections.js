import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';
import { GridPattern } from '../ui/GridPattern';
import { IconFlame } from './DashIcons';
import { ResumeSessionCard } from './ResumeSessionCard';
import { useLastSessionCard } from '../../hooks/useLastSessionCard';
import { listFullTestAttempts } from '../../lib/fullTestHistory';
import { getHeadlineScore } from '../../lib/testScoring';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2';

/** Main action: deep teal fill, white text (9.7:1). */
export const BTN_PRIMARY = clsx(
  'inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-lagoon px-6',
  'text-lg font-semibold text-white transition-colors hover:bg-lagoon-hover',
  FOCUS
);

/** Lower-priority action: outlined. */
export const BTN_SECONDARY = clsx(
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rule bg-white px-5',
  'text-lg font-semibold text-ink transition-colors hover:border-lagoon/50',
  FOCUS
);

/** Small teal + blue + green mark that sits above section headings. */
export function AccentMark({ className }) {
  return (
    <div aria-hidden data-accent-mark className={clsx('flex items-center gap-1.5', className)}>
      <span className="h-1.5 w-7 rounded-full bg-lagoon" />
      <span className="h-1.5 w-3 rounded-full bg-cornflower" />
      <span className="h-1.5 w-3 rounded-full bg-sage" />
    </div>
  );
}

/** Headline with the last word in teal italic, e.g. "Today's SAT *Practice*". */
function HeroHeadline({ text }) {
  const str = String(text ?? '').trim();
  const cut = str.lastIndexOf(' ');
  if (cut <= 0) return str;
  return (
    <>
      {str.slice(0, cut)}{' '}
      <em className="whitespace-nowrap italic text-lagoon">{str.slice(cut + 1)}</em>
    </>
  );
}

export function SectionHeading({ id, title, sub, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <AccentMark className="mb-2.5" />
        <h2 id={id} className="font-display text-[1.75rem] leading-tight tracking-tight text-ink sm:text-[2rem]">
          {title}
        </h2>
        {sub ? <p className="mt-2 max-w-2xl text-base leading-relaxed text-mist">{sub}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Full-width section background; content stays in the page column. */
export function HomeBand({ tone = 'white', labelledBy, backdrop, children, className }) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={clsx(
        'band-bleed',
        backdrop && 'relative isolate overflow-hidden',
        tone === 'teal' ? 'band-teal bg-lagoon' : tone === 'tint' ? 'bg-[#F7F9FD]' : 'bg-white',
        className
      )}
    >
      {backdrop}
      <div className="relative mx-auto w-full max-w-[76rem] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">{children}</div>
    </section>
  );
}

/** Faint dashed teal grid behind the first screen, fading out toward the edges. */
export function HeroGrid() {
  return (
    <GridPattern
      width={30}
      height={30}
      x={-1}
      y={-1}
      strokeDasharray="4 2"
      className="-z-10 stroke-lagoon/[0.22] [mask-image:radial-gradient(ellipse_62%_58%_at_center,white_30%,transparent)]"
    />
  );
}

/** Card that is entirely a link: big tap target, clear hover and focus. */
function LinkCard({ to, children, className }) {
  return (
    <Link
      to={to}
      className={clsx(
        'group flex h-full flex-col rounded-2xl border border-rule bg-white p-6 transition-colors hover:border-ink/40',
        FOCUS,
        className
      )}
    >
      {children}
    </Link>
  );
}

function CardCta({ children }) {
  return (
    <span className="mt-5 inline-flex items-center gap-1 text-[17px] font-semibold text-lagoon group-hover:underline">
      {children} <span aria-hidden>→</span>
    </span>
  );
}

function SkeletonLine({ className }) {
  return <div className={clsx('animate-pulse rounded bg-ink/[0.06]', className)} aria-hidden />;
}

function formatTestDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

function rangeText(range) {
  if (!range || range.low == null || range.high == null) return '—';
  return `${range.low}–${range.high}`;
}

/** Saved practice tests for this student, newest first (stored on this device). */
export function useRecentTests(studentId) {
  return React.useMemo(() => {
    try {
      return studentId ? listFullTestAttempts({ studentId }) : [];
    } catch {
      return [];
    }
  }, [studentId]);
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function RecentScoresCard({ attempts }) {
  const recent = attempts.slice(0, 3);
  return (
    <Card className="rounded-2xl border border-rule p-6 shadow-none">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl tracking-tight text-ink">Recent scores</h2>
        {attempts.length ? (
          <Link
            to="/tests"
            className={clsx('inline-flex min-h-[44px] items-center rounded-md px-1 text-[17px] font-semibold text-lagoon hover:underline', FOCUS)}
          >
            All results
          </Link>
        ) : null}
      </div>
      {recent.length ? (
        <ul className="mt-3 divide-y divide-rule/70">
          {recent.map((a) => (
            <li key={a.id}>
              <Link
                to={`/tests/${a.id}`}
                className={clsx('flex min-h-[56px] items-center justify-between gap-4 rounded-md py-3 hover:bg-canvas-dim', FOCUS)}
              >
                <span className="text-[15px] text-mist">{formatTestDate(a.completedAt || a.createdAt)}</span>
                <span className="text-right">
                  <span className="font-display text-xl text-ink">{rangeText(getHeadlineScore(a).range)}</span>
                  <span className="ml-1.5 text-sm text-mist">{getHeadlineScore(a).label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[15px] leading-relaxed text-mist">
          No practice tests yet. Your total score will show here after your first one.
        </p>
      )}
    </Card>
  );
}

/** First screen: the headline block, centered vertically and horizontally in the viewport. */
export function HomeHero({ data }) {
  return (
    <div className="flex min-h-[calc(100svh-3.75rem-3.25rem)] flex-col items-center justify-center py-10 text-center lg:min-h-[calc(100svh-3.75rem)]">
      <AccentMark className="mb-6" />
      <h1 className="max-w-5xl text-balance font-display text-[clamp(3.25rem,2.37rem+3.75vw,6.875rem)] leading-[1] tracking-[-0.02em] text-ink">
        <HeroHeadline text={data?.headline || "Today's SAT Practice"} />
      </h1>
      <p className="mt-6 max-w-2xl text-xl leading-relaxed text-mist sm:text-[22px]">
        Take full-length, timed practice tests that adapt as you go, drill any skill from the question bank, and
        review every mistake.
      </p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
        <Link to="/full-test" id="sat-nav-practice-hero" className={clsx(BTN_PRIMARY, 'min-h-[56px] px-8 text-xl')}>
          Start a practice test <span aria-hidden>→</span>
        </Link>
        <Link to="/practice" className={clsx(BTN_SECONDARY, 'min-h-[56px] px-7 text-xl')}>
          Practice questions
        </Link>
      </div>
      <nav aria-label="More ways to study" className="mt-4 flex flex-wrap items-center justify-center gap-x-6">
        {[
          { to: '/review', label: 'Review mistakes' },
          { to: '/tests', label: 'Past results' },
          { to: '/progress', label: 'Your progress' },
        ].map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={clsx(
              'inline-flex min-h-[44px] items-center rounded-md text-lg font-medium text-mist underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-lagoon',
              FOCUS
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Resume card + recent scores, side by side, right under the first screen. */
export function ContinueAndScores({ data, loading, studentId, questionsAnswered = 0 }) {
  const lastSession = useLastSessionCard(studentId, {
    questionsAnswered,
    responseRows: data?.responseRows,
    statsLoading: loading,
  });
  const attempts = useRecentTests(studentId);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ResumeSessionCard session={lastSession} loading={loading} stacked className="h-full" />
      <RecentScoresCard attempts={attempts} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Today                                                               */
/* ------------------------------------------------------------------ */

function accuracyTone(pct) {
  if (pct >= 70) return 'text-sage-ink';
  if (pct >= 40) return 'text-lagoon';
  return 'text-ink';
}

function MixRow({ label, done, target, loading }) {
  const goal = Math.max(1, Number(target) || 1);
  const d = Math.min(Math.max(0, Number(done) || 0), goal);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[15px]">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-mist">{loading ? '—' : `${d} of ${goal}`}</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cornflower-soft">
        <div
          className={clsx('h-2 rounded-full', d >= goal ? 'bg-sage' : 'bg-cornflower')}
          style={{ width: `${loading ? 0 : (d / goal) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Daily goal, streak and accuracy, and today's mix, in one card. */
export function TodayCard({ data, loading }) {
  const goalRaw = Number(data?.dailyProgress?.goal);
  const doneRaw = Number(data?.dailyProgress?.completed);
  const goal = Number.isFinite(goalRaw) && goalRaw > 0 ? goalRaw : 15;
  const completed = Number.isFinite(doneRaw) ? Math.max(0, doneRaw) : 0;
  const pct = Math.min(100, Math.round((completed / goal) * 100));
  const leftToday = Math.max(0, goal - completed);
  const todayAcc = Number.isFinite(Number(data.todayAccuracyPct)) ? Number(data.todayAccuracyPct) : 0;
  const weekAcc = Number.isFinite(Number(data.weekAccuracyPct)) ? Number(data.weekAccuracyPct) : 0;
  const plan = data?.dailyPlan ?? {};
  const prog = plan.progressToday ?? {};
  const done = !loading && completed >= goal;

  const stats = [
    {
      label: 'Streak',
      value: loading ? '—' : `${data.currentStreak} ${data.currentStreak === 1 ? 'day' : 'days'}`,
      sub: loading ? '' : `Best ${data.longestStreak}`,
      icon: <IconFlame className="h-4 w-4 text-lagoon" />,
      tone: 'text-ink',
    },
    { label: 'Today', value: loading ? '—' : `${todayAcc}%`, sub: 'correct', tone: accuracyTone(todayAcc) },
    { label: 'This week', value: loading ? '—' : `${weekAcc}%`, sub: 'correct', tone: accuracyTone(weekAcc) },
  ];

  return (
    <Card className="rounded-2xl border border-rule p-6 shadow-none sm:p-8">
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl tracking-tight text-ink">Daily goal</h3>
            {done ? (
              <span className="rounded-full bg-sage-soft px-3 py-1 text-sm font-bold text-sage-ink">Goal met</span>
            ) : null}
          </div>
          {loading ? (
            <SkeletonLine className="mt-3 h-10 w-40" />
          ) : (
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-5xl text-ink">{Math.min(completed, goal)}</span>
              <span className="text-base text-mist">of {goal} questions</span>
            </p>
          )}
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-cornflower-soft">
            <div
              className={clsx('h-2.5 rounded-full transition-[width] duration-700', done ? 'bg-sage' : 'bg-cornflower')}
              style={{ width: `${loading ? 0 : pct}%` }}
            />
          </div>
          <p className="mt-3 text-[15px] text-mist">
            {loading
              ? ' '
              : leftToday > 0
                ? `${leftToday} more ${leftToday === 1 ? 'question' : 'questions'} to reach today's goal.`
                : "You've hit today's goal. Nice work."}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-3 self-start lg:grid-cols-1 lg:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-canvas-dim px-4 py-3 lg:flex lg:items-baseline lg:justify-between">
              <dt className="flex items-center gap-1.5 text-sm font-medium text-mist">
                {s.icon}
                {s.label}
              </dt>
              <dd className="mt-1 lg:mt-0 lg:text-right">
                <span className={clsx('block text-xl font-bold', s.tone)}>{s.value}</span>
                <span className="block text-[13px] text-mist">{s.sub}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="font-display text-xl tracking-tight text-ink">Today&apos;s mix</h3>
          <div className="mt-4 space-y-4">
            <MixRow label="Math" done={prog.math} target={Number(plan.math) || 5} loading={loading} />
            <MixRow label="Reading and Writing" done={prog.readingWriting} target={Number(plan.readingWriting) || 5} loading={loading} />
            <MixRow label="Mixed" done={prog.mixed} target={Number(plan.mixed) || 5} loading={loading} />
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Feature sections                                                    */
/* ------------------------------------------------------------------ */

export function PracticeTestsCards({ studentId }) {
  const attempts = useRecentTests(studentId);
  const n = attempts.length;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <LinkCard to="/full-test" className="border-cornflower-line bg-cornflower-soft hover:border-cornflower-ink/50">
        <h3 className="font-display text-2xl tracking-tight text-ink">Full practice test</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-mist">
          Both sections, timed like test day. The second module of each section gets harder or easier based on how
          you did on the first.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-ink">
          {['Full length', 'Timed', 'Adaptive'].map((t) => (
            <li key={t} className="rounded-full bg-white px-3 py-1">
              {t}
            </li>
          ))}
        </ul>
        <CardCta>Start a practice test</CardCta>
      </LinkCard>
      <LinkCard to="/tests">
        <h3 className="font-display text-2xl tracking-tight text-ink">Past results</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-mist">
          {n
            ? `${n} ${n === 1 ? 'test' : 'tests'} taken. Open any attempt to see your score and review the questions you missed.`
            : 'Your score history. After a test, open it here to review the questions you missed.'}
        </p>
        <CardCta>See past results</CardCta>
      </LinkCard>
    </div>
  );
}

/** Small count card for the bank and progress sections. */
export function CountCard({ loading, count, unit, detail, cta, to, tone = 'blue' }) {
  const empty = !loading && !count;
  return (
    <LinkCard to={to}>
      {loading ? (
        <div className="flex h-24 items-center">
          <Spinner />
        </div>
      ) : (
        <>
          <span
            aria-hidden
            className={clsx('mb-4 h-1.5 w-8 rounded-full', tone === 'green' ? 'bg-sage' : 'bg-cornflower')}
          />
          {count != null ? (
            <p className="flex items-baseline gap-2">
              <span className={clsx('font-display text-4xl', empty ? 'text-mist' : 'text-ink')}>{count}</span>
              <span className="text-base font-semibold text-ink">{unit}</span>
            </p>
          ) : (
            <h3 className="font-display text-xl tracking-tight text-ink">{unit}</h3>
          )}
          <p className="mt-2 flex-1 text-[15px] leading-relaxed text-mist">{detail}</p>
          <CardCta>{cta}</CardCta>
        </>
      )}
    </LinkCard>
  );
}

export function SectionLoading({ label }) {
  return (
    <div className="flex items-center gap-3 py-6 text-[15px] text-mist">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

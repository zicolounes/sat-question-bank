import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';
import { DashProgressBar } from './DashProgressBar';

/** Easy green, Medium yellow, Hard red — same as the difficulty badges. */
const DIFFICULTY_TAG = {
  Easy: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  Medium: 'border-amber-300 bg-amber-50 text-amber-900',
  Hard: 'border-red-300 bg-red-50 text-red-800',
};

function subjectDisplay(subject) {
  if (subject === 'English') return 'Reading and Writing';
  if (subject === 'Math') return 'Math';
  return subject || 'Practice';
}

function practiceHref({ subject, skill, difficulty, count }) {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (skill) params.set('skill', skill);
  if (difficulty) params.set('difficulty', difficulty);
  if (count != null) params.set('count', String(count));
  const q = params.toString();
  return q ? `/practice?${q}` : '/practice';
}

function questionHasVisual(q) {
  if (String(q?.image_url ?? '').trim()) return true;
  const t = String(q?.question_text ?? '').toLowerCase();
  return /\b(graph|table|chart|figure|diagram)\b/.test(t);
}

function whyForTopic(rec) {
  if (!rec) return '';
  if (Number(rec.pct) < 45) {
    return `${rec.pct}% accuracy across ${rec.total} attempts this week. A short, focused set is the fastest way to improve it.`;
  }
  if (Number(rec.pct) < 60) {
    return `At ${rec.pct}%, this skill is below your average. A focused set will help.`;
  }
  return `${rec.pct}% accuracy across ${rec.total} attempts this week.`;
}

/** Today's plan: a large top pick plus more ready-to-start sets beside it. */
export function TodaysPlanBlock({
  loading,
  weakTopics,
  recommendedPractice,
  pickIndex,
}) {
  const n = Array.isArray(weakTopics) ? weakTopics.length : 0;
  const safeIdx = n ? Math.min(Math.max(0, pickIndex), n - 1) : 0;
  const rec = n ? weakTopics[safeIdx] : null;

  const matchesDailyRecommended =
    Boolean(rec && recommendedPractice) &&
    String(recommendedPractice.skill) === String(rec.skill) &&
    String(recommendedPractice.subject) === String(rec.subject);

  const merged = rec
    ? {
        subject: rec.subject,
        skill: rec.skill,
        label: rec.label,
        pct: rec.pct,
        total: rec.total,
        why: matchesDailyRecommended && recommendedPractice.why ? recommendedPractice.why : whyForTopic(rec),
        suggestedDifficulty: 'Medium',
        suggestedCount: 8,
      }
    : null;

  const startHref = merged
    ? practiceHref({
        subject: merged.subject,
        skill: merged.skill,
        difficulty: merged.suggestedDifficulty || 'Medium',
        count: merged.suggestedCount ?? 8,
      })
    : '/practice';

  // New students (no attempts this week): one full-width card instead of two half-empty ones.
  if (!loading && !merged) {
    return (
      <Card className="overflow-hidden border-ink/10 border-t-4 border-t-pop">
        <div className="flex flex-col gap-5 px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <span className="mb-2 inline-block rounded-full bg-pop-soft px-2.5 py-1 text-[13px] font-semibold text-pop-ink">
              Start here
            </span>
            <h3 className="font-display text-xl font-bold tracking-tight text-ink">Build your baseline</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">
              Answer a handful of questions this week. Then you&apos;ll see a recommended skill to sharpen here,
              with your weakest skills ranked beside it.
            </p>
          </div>
          <Link
            to="/practice"
            className="inline-flex h-11 shrink-0 items-center whitespace-nowrap justify-center rounded px-5 text-[15.94px] font-medium tracking-tight bg-accent text-white hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Start practicing →
          </Link>
        </div>
      </Card>
    );
  }

  const others = n ? weakTopics.filter((_, i) => i !== safeIdx).slice(0, 3) : [];
  const alsoRecommended = [
    ...others.map((t) => ({
      key: `${t.subject}|${t.skill}`,
      subject: subjectDisplay(t.subject),
      label: t.label,
      pct: t.pct,
      detail: `8 medium questions${t.total != null ? ` · ${t.total} attempted this week` : ''}`,
      href: practiceHref({ subject: t.subject, skill: t.skill, difficulty: 'Medium', count: 8 }),
    })),
    ...(others.length < 3
      ? [
          {
            key: 'mixed',
            subject: 'Math and Reading and Writing',
            label: 'Mixed review',
            pct: null,
            detail: '10 questions from every section, like test day',
            href: practiceHref({ count: 10 }),
          },
        ]
      : []),
  ];
  const minutes = Math.round((merged?.suggestedCount ?? 8) * 1.4);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
      <div className="flex flex-col lg:col-span-7">
      <h3 className="on-band-title mb-3 font-display text-lg font-bold tracking-tight text-ink">Top pick for today</h3>
      <Card className="flex-1 overflow-hidden border-ink/10 border-t-4 border-t-pop">
        {loading ? (
          <div className="flex min-h-[22rem] items-center justify-center gap-3 px-6 text-sm text-mist">
            <Spinner />
            <span>Loading plan</span>
          </div>
        ) : merged ? (
          <div className="flex h-full flex-col justify-center px-6 py-8 sm:px-10 sm:py-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-pop-soft px-2.5 py-1 text-[13px] font-semibold text-pop-ink">
                Best next step
              </span>
              <span className="text-base font-semibold text-mist">{subjectDisplay(merged.subject)}</span>
            </div>
            <h3 className="mt-1 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
              {merged.label}
            </h3>

            <div className="mt-6 max-w-md">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-mist">Your accuracy this week</span>
                <span className="text-lg font-semibold text-ink">{merged.pct}%</span>
              </div>
              <DashProgressBar value={merged.pct} max={100} height="h-1.5" palette="byPercent" className="mt-2" />
            </div>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/80">{merged.why}</p>

            <ul className="mt-6 flex flex-wrap gap-2 text-sm font-medium text-ink">
              <li className="rounded-sm bg-canvas-deep px-3 py-1.5">{merged.suggestedCount ?? 8} questions</li>
              <li
                className={clsx(
                  'rounded-sm border px-3 py-1.5',
                  DIFFICULTY_TAG[merged.suggestedDifficulty || 'Medium'] ?? 'border-transparent bg-canvas-deep'
                )}
              >
                {merged.suggestedDifficulty || 'Medium'}
              </li>
              <li className="rounded-sm bg-canvas-deep px-3 py-1.5">About {minutes} minutes</li>
            </ul>

            <div className="mt-8">
              <Link
                to={startHref}
                className={clsx(
                  'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md px-7 text-base font-semibold tracking-tight transition-colors',
                  'bg-accent text-white hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'
                )}
              >
                Start this set →
              </Link>
            </div>
          </div>
        ) : null}
      </Card>
      </div>

      <div className="flex flex-col lg:col-span-5">
        <h3 className="on-band-title mb-3 font-display text-lg font-bold tracking-tight text-ink">Also recommended</h3>
        {loading ? (
          <Card className="flex flex-1 items-center gap-3 px-5 py-8 text-sm text-mist">
            <Spinner />
            <span>Loading sets</span>
          </Card>
        ) : (
          <ul className="flex flex-1 flex-col gap-3">
            {alsoRecommended.map((r) => (
              <li key={r.key} className="flex-1">
                <Card className="flex h-full flex-col justify-center px-5 py-4 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-mist">{r.subject}</div>
                      <div className="mt-0.5 text-lg font-semibold leading-snug text-ink">{r.label}</div>
                    </div>
                    {r.pct != null ? (
                      <span className="shrink-0 text-lg font-semibold text-ink">{r.pct}%</span>
                    ) : null}
                  </div>
                  {r.pct != null ? (
                    <DashProgressBar value={r.pct} max={100} height="h-1" palette="byPercent" className="mt-2" />
                  ) : null}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="min-w-0 text-[13px] text-mist">{r.detail}</span>
                    <Link
                      to={r.href}
                      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded border border-rule bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    >
                      Start →
                    </Link>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ContinueCard({ count, unit, detail, cta, to, loading }) {
  const empty = !loading && !count;
  return (
    <Link
      to={to}
      className={clsx(
        'group flex flex-col rounded-md border border-rule bg-paper p-5 shadow-soft transition-colors sm:p-6',
        'hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'
      )}
    >
      {loading ? (
        <div className="flex h-24 items-center">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className={clsx('font-display text-4xl font-bold', empty ? 'text-mist' : 'text-ink')}>{count}</span>
            <span className="text-base font-semibold text-ink">{unit}</span>
          </div>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-mist">{detail}</p>
          <span className="mt-4 text-sm font-semibold text-accent group-hover:underline">{cta} →</span>
        </>
      )}
    </Link>
  );
}

/** Quick paths: mistakes, hard pool, visual-heavy items. */
export function ContinueStudyingBlock({ loading, mistakeCount, hardBankCount, visualBankCount }) {
  const hardCap = Math.min(12, Math.max(1, hardBankCount || 1));
  const visualCap = Math.min(10, Math.max(1, visualBankCount || 1));

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <ContinueCard
        loading={loading}
        count={mistakeCount}
        unit={mistakeCount === 1 ? 'mistake to review' : 'mistakes to review'}
        detail={
          mistakeCount > 0
            ? 'Questions you missed recently. Retrying them is the fastest way to stop repeating errors.'
            : 'Nothing in the queue. Great work.'
        }
        cta={mistakeCount > 0 ? 'Review mistakes' : 'Open review'}
        to="/review"
      />
      <ContinueCard
        loading={loading}
        count={hardBankCount}
        unit="hard questions"
        detail={
          hardBankCount > 0
            ? `Push your ceiling with a set of ${hardCap} hard questions.`
            : 'Hard questions will show here as the bank grows.'
        }
        cta="Start a hard set"
        to={hardBankCount > 0 ? `/practice?difficulty=Hard&count=${hardCap}` : '/practice'}
      />
      <ContinueCard
        loading={loading}
        count={visualBankCount}
        unit="graph and table questions"
        detail={
          visualBankCount > 0
            ? `Practice reading graphs, tables and figures with a set of ${visualCap}.`
            : 'Visual questions will appear as they are added.'
        }
        cta="Start a visual set"
        to={visualBankCount > 0 ? `/practice?visual=1&count=${visualCap}` : '/practice'}
      />
    </div>
  );
}

export function useBankQueueCounts(questions) {
  return React.useMemo(() => {
    const list = Array.isArray(questions) ? questions : [];
    const hardBankCount = list.filter((q) => String(q?.difficulty) === 'Hard').length;
    const visualBankCount = list.filter(questionHasVisual).length;
    return { hardBankCount, visualBankCount };
  }, [questions]);
}


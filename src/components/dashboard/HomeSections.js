import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Climb, fullTestTotals } from '../Climb';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Meter } from '../ui/Meter';
import { getHeadlineScore } from '../../lib/testScoring';
import { plural, practiceHref, rangeText, sectionName, shortDate } from '../../lib/labels';

const SET_SIZE = 8;
/** Opens the set straight away instead of the setup page. */
const START_NOW = { startNow: true };

/**
 * Weakest skill first. This week's answers when there are enough of them, otherwise the last 30 days.
 */
export function rankWeakSkills(data) {
  if (data?.weakTopics?.length) return { period: 'this week', skills: data.weakTopics };
  const bySkill = new Map();
  (data?.responseRows ?? []).forEach((r) => {
    if (!r.skill) return;
    const key = `${r.subject}|${r.skill}`;
    const s = bySkill.get(key) ?? { subject: r.subject, skill: r.skill, correct: 0, total: 0 };
    s.total += 1;
    if (r.is_correct) s.correct += 1;
    bySkill.set(key, s);
  });
  const skills = [...bySkill.values()]
    .filter((s) => s.total >= 2)
    .map((s) => ({ ...s, pct: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total)
    .slice(0, 5);
  return { period: 'in the last 30 days', skills };
}

function setSize(questions, { subject, skill }) {
  const available = questions.filter((q) => q.subject === subject && q.skill === skill).length;
  return Math.min(SET_SIZE, available || SET_SIZE);
}

/** An unfinished set or test. */
export function ResumeRow({ session }) {
  if (!session?.inProgress) return null;
  const test = session.kind === 'fullTest';
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded bg-warning-bg px-4 py-3">
      <p className="min-w-0">
        <span className="font-bold">{test ? 'Your practice test is still running.' : 'You have an unfinished set.'}</span>{' '}
        {session.label}, {session.detail}.
      </p>
      <Link to={session.href} state={session.linkState} className={buttonClass({ variant: 'secondary' })}>
        {test ? 'Go back to the test' : 'Finish the set'}
      </Link>
    </div>
  );
}

/** Top of Home: the one thing to do next, beside the student's scores. */
export function NextStep({ data, loading, questions, attempts }) {
  const { period, skills } = rankWeakSkills(data);
  const weak = skills[0];
  const mistakes = data?.mistakeReviewQueueCount ?? 0;
  const last = attempts[0];
  const headline = last ? getHeadlineScore(last) : null;
  const totals = fullTestTotals(attempts).length;

  let step;
  if (loading) {
    step = (
      <div>
        <h1 className="sr-only">Home</h1>
        <p className="sr-only" role="status">
          Finding your next step
        </p>
        <div className="skeleton h-10 w-full max-w-md" />
        <div className="skeleton mt-3 h-10 w-64" />
        <div className="skeleton mt-6 h-6 w-80 max-w-full" />
        <div className="skeleton mt-8 h-[52px] w-48" />
      </div>
    );
  } else if (weak) {
    const n = setSize(questions, weak);
    step = (
      <div>
        <h1 className="text-4xl">Practice {weak.skill} next</h1>
        <p className="mt-4 max-w-prose text-lg text-ink-muted">
          This {sectionName(weak.subject)} skill is your weakest {period}: {weak.correct ?? Math.round((weak.pct * weak.total) / 100)} of{' '}
          {weak.total} right.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to={practiceHref({ subject: weak.subject, skill: weak.skill, count: n })}
            state={START_NOW}
            className={buttonClass({ size: 'lg' })}
          >
            Practice {plural(n, 'question')}
          </Link>
          {mistakes ? (
            <Link to="/review" className="link inline-flex min-h-[44px] items-center">
              Review {plural(mistakes, 'mistake')}
            </Link>
          ) : null}
        </div>
      </div>
    );
  } else {
    step = (
      <div>
        <h1 className="text-4xl">Start with 10 questions</h1>
        <p className="mt-4 max-w-prose text-lg text-ink-muted">
          A mix of Math and Reading and Writing, with the answer explained after each one. After that, this page
          points you to your weakest skill.
        </p>
        <Link to={practiceHref({ count: 10 })} state={START_NOW} className={buttonClass({ size: 'lg', className: 'mt-8' })}>
          Practice 10 questions
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-6">{step}</div>
      <section aria-labelledby="home-scores" className="lg:col-span-6">
        <h2 id="home-scores" className="text-xl">
          {headline?.range ? 'Your last score' : 'Your scores'}
        </h2>
        {headline?.range ? (
          <p className="mt-1">
            <Link to={`/tests/${last.id}`} className="rounded text-3xl font-bold underline-offset-4 hover:underline">
              {rangeText(headline.range)}
            </Link>{' '}
            <span className="text-ink-muted">
              {headline.label}, {shortDate(last.completedAt || last.createdAt)}
            </span>
          </p>
        ) : null}
        {totals > 1 || !headline?.range ? (
          <Climb attempts={attempts} className="mt-4" />
        ) : totals === 1 ? (
          // One score isn't a trend, so there's nothing to draw yet.
          <p className="mt-4 max-w-prose text-ink-muted">
            <Link to="/full-test" className="link">
              Take another full test
            </Link>{' '}
            to see which way your score is moving.
          </p>
        ) : (
          <p className="mt-4 max-w-prose text-ink-muted">
            <Link to="/full-test" className="link">
              Take a full test
            </Link>{' '}
            to get a total score out of 1600.
          </p>
        )}
      </section>
    </div>
  );
}

/** Daily goal and streak. */
export function TodayCard({ data, loading }) {
  const goalRaw = Number(data?.dailyProgress?.goal);
  const doneRaw = Number(data?.dailyProgress?.completed);
  const goal = Number.isFinite(goalRaw) && goalRaw > 0 ? goalRaw : 15;
  const completed = Number.isFinite(doneRaw) ? Math.max(0, doneRaw) : 0;
  const met = !loading && completed >= goal;
  const left = goal - completed;
  const streak = Number(data?.currentStreak) || 0;
  const best = Number(data?.longestStreak) || 0;

  if (loading) {
    return (
      <div className="rounded-card bg-page p-6 shadow-raised" aria-hidden="true">
        <div className="skeleton h-6 w-32" />
        <div className="skeleton mt-4 h-10 w-40" />
        <div className="skeleton mt-4 h-2 w-full" />
      </div>
    );
  }

  return (
    <div className="rounded-card bg-page p-6 shadow-raised">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl">Today&apos;s goal</h2>
        {met ? (
          <span className="flex items-center gap-1 font-bold text-success">
            <Icon name="check" />
            <span>Goal met</span>
          </span>
        ) : null}
      </div>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-4xl font-bold">{Math.min(completed, goal)}</span>
        <span className="text-ink-muted">of {goal} questions</span>
      </p>
      <Meter value={completed} max={goal} className="mt-3" />
      <p className="mt-3 text-ink-muted">
        {met ? 'Anything more today is extra.' : `${plural(left, 'more question')} to go.`}
      </p>
      <dl className="mt-6 flex justify-between gap-4 border-t border-line pt-4">
        <div>
          <dt className="text-sm text-ink-muted">Streak</dt>
          <dd className="font-bold tabular-nums">{plural(streak, 'day')}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">Longest streak</dt>
          <dd className="font-bold tabular-nums">{plural(best, 'day')}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">Right this week</dt>
          <dd className="font-bold tabular-nums">{Number(data?.weekAccuracyPct) || 0}%</dd>
        </div>
      </dl>
    </div>
  );
}

/** The next weakest skills, each one tap from a set. */
export function OtherSkills({ data, loading, questions }) {
  const { period, skills } = rankWeakSkills(data);
  const others = skills.slice(1, 5);
  return (
    <div>
      <h2 className="text-3xl">After that</h2>
      {loading ? (
        <div className="mt-6 space-y-4" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-14 w-full" />
          ))}
        </div>
      ) : (
        <>
          <p className="mt-2 text-ink-muted">
            {others.length ? `Your next weakest skills ${period}.` : 'Answer more questions to see your weakest skills here.'}
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {others.map((s) => (
              <li key={`${s.subject}|${s.skill}`} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{s.skill}</p>
                  <p className="text-sm text-ink-muted">
                    {sectionName(s.subject)}, {s.pct}% of {s.total} right
                  </p>
                </div>
                <Link
                  to={practiceHref({ subject: s.subject, skill: s.skill, count: setSize(questions, s) })}
                  state={START_NOW}
                  className={buttonClass({ variant: 'secondary' })}
                >
                  Practice<span className="sr-only"> {s.skill}</span>
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-bold">A bit of everything</p>
                <p className="text-sm text-ink-muted">10 questions from both sections</p>
              </div>
              <Link to={practiceHref({ count: 10 })} state={START_NOW} className={buttonClass({ variant: 'secondary' })}>
                Practice<span className="sr-only"> a mixed set</span>
              </Link>
            </li>
          </ul>
        </>
      )}
    </div>
  );
}

/** Links into parts of the bank, with how many questions each holds. */
export function MorePractice({ questions, mistakes }) {
  const hard = questions.filter((q) => q.difficulty === 'Hard').length;
  const visual = questions.filter(
    (q) =>
      String(q.image_url ?? '').trim() ||
      /\b(graph|table|chart|figure|diagram)\b/.test(String(q.question_text ?? '').toLowerCase())
  ).length;
  const rows = [
    { to: '/practice', label: 'Pick your own topics', count: questions.length },
    { to: practiceHref({ difficulty: 'Hard', count: 10 }), label: 'Hard questions', count: hard },
    { to: '/practice?visual=1&count=10', label: 'Graphs and tables', count: visual },
    { to: '/review', label: 'Mistakes to review', count: mistakes },
  ];
  return (
    <div>
      <h2 className="text-3xl">More practice</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.label}>
            <Link
              to={r.to}
              className="flex min-h-[56px] items-center justify-between gap-4 rounded px-2 py-3 transition-colors hover:bg-surface"
            >
              <span className="font-bold">{r.label}</span>
              <span className="flex items-center gap-2 tabular-nums text-ink-muted">
                {r.count.toLocaleString()}
                <Icon name="chevronRight" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Today's challenges, unfinished ones first. */
export function Challenges({ challenges, className }) {
  const list = [...(challenges ?? [])].sort((a, b) => (a.status === 'complete') - (b.status === 'complete'));
  if (!list.length) return null;
  return (
    <div className={className}>
      <h2 className="text-xl">Today&apos;s challenges</h2>
      <ul className="mt-4 space-y-4">
        {list.map((c) => {
          const done = c.status === 'complete';
          return (
            <li key={c.id}>
              <div className="flex justify-between gap-4">
                <span className={clsx(done && 'text-ink-muted')}>{c.description}</span>
                <span className={clsx('flex shrink-0 items-center gap-1 font-bold tabular-nums', done && 'text-success')}>
                  {done ? (
                    <>
                      <Icon name="check" size={16} /> Done
                    </>
                  ) : (
                    c.target === 1
                      ? 'Not yet'
                      : `${c.status === 'locked' ? 0 : Math.min(c.current, c.target)} of ${c.target}`
                  )}
                </span>
              </div>
              <Meter value={c.status === 'locked' ? 0 : c.current} max={c.target} className="mt-2" />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

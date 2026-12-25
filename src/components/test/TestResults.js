import React from 'react';
import { Link } from 'react-router-dom';
import { getAttemptScores } from '../../lib/testScoring';
import { plural, practiceHref, rangeText, sectionName, shortDate } from '../../lib/labels';
import { PageBand } from '../PageBand';
import { QuestionReview } from '../QuestionReview';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Meter } from '../ui/Meter';
import { Segmented } from '../ui/Segmented';

const MODULES = [
  ['rw1', 'Reading and Writing, Module 1'],
  ['rw2', 'Reading and Writing, Module 2'],
  ['math1', 'Math, Module 1'],
  ['math2', 'Math, Module 2'],
];

/** Every question of an attempt in test order, with the student's answer. */
function attemptRows(attempt, questionsById) {
  return MODULES.flatMap(([key, label]) =>
    (attempt.modules?.[key]?.questionIds ?? []).map((id, i) => {
      const answer = attempt.answers?.[id];
      return {
        key: `${key}-${id}`,
        question: questionsById.get(String(id)),
        module: key,
        place: `${label}, question ${i + 1}`,
        selected: answer?.selected ?? null,
        status: !answer ? 'skipped' : answer.correct ? 'right' : 'wrong',
      };
    })
  ).filter((r) => r.question);
}

/** The skill with the most wrong answers. Ties go to the lower accuracy. */
function weakestSkill(rows) {
  const skills = new Map();
  rows.forEach(({ question: q, status }) => {
    const key = `${q.subject}|${q.skill}`;
    const s = skills.get(key) ?? { subject: q.subject, skill: q.skill, wrong: 0, answered: 0 };
    if (status !== 'skipped') s.answered += 1;
    if (status === 'wrong') s.wrong += 1;
    skills.set(key, s);
  });
  return [...skills.values()]
    .filter((s) => s.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || b.wrong / b.answered - a.wrong / a.answered)[0];
}

function MissedQuestion({ row }) {
  const [open, setOpen] = React.useState(false);
  const { question: q } = row;
  const skipped = row.status === 'skipped';
  return (
    <details className="group border-b border-line" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 rounded py-3 hover:bg-surface [&::-webkit-details-marker]:hidden">
        <Icon name={skipped ? 'minus' : 'close'} className={skipped ? 'text-ink-muted' : 'text-danger'} />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{q.skill}</span>
          <span className="block text-sm text-ink-muted">
            {row.place}, {q.difficulty.toLowerCase()}
            <span className="sr-only">, {skipped ? 'skipped' : 'wrong'}</span>
          </span>
        </span>
        <Icon name="chevronDown" className="text-ink-muted transition-transform group-open:rotate-180" />
      </summary>
      {open ? (
        <div className="pb-8 pt-4">
          <QuestionReview question={q} selected={row.selected} />
        </div>
      ) : null}
    </details>
  );
}

/** What to do after this test. */
function NextStep({ weak, skippedCount }) {
  const step = weak
    ? {
        title: `Work on ${weak.skill} next`,
        text: `You missed ${weak.wrong} of the ${weak.answered} you answered, more than in any other skill.`,
        to: practiceHref({ subject: weak.subject, skill: weak.skill, count: 10 }),
        cta: 'Practice this skill',
      }
    : skippedCount
      ? {
          title: 'Go back to what you skipped',
          text: `You left ${plural(skippedCount, 'question')} blank. Try them without the clock.`,
          to: '/review',
          cta: 'Review skipped questions',
        }
      : {
          title: 'Nothing missed',
          text: 'Try hard questions to keep yourself sharp.',
          to: practiceHref({ difficulty: 'Hard', count: 10 }),
          cta: 'Practice hard questions',
        };
  return (
    <div className="on-teal self-start rounded-card bg-brand p-6 text-white lg:col-span-5">
      <h2 className="text-2xl">{step.title}</h2>
      <p className="mt-2">{step.text}</p>
      <Link to={step.to} className={buttonClass({ size: 'lg', className: 'mt-6' })}>
        {step.cta}
      </Link>
    </div>
  );
}

/** Results of one test, right after it or later. */
export function TestResults({ attempt, questions, actions }) {
  const { rw, math, total } = getAttemptScores(attempt);
  const [filter, setFilter] = React.useState('wrong');

  const rows = React.useMemo(
    () => attemptRows(attempt, new Map(questions.map((q) => [String(q.id), q]))),
    [attempt, questions]
  );
  const wrong = rows.filter((r) => r.status === 'wrong');
  const skipped = rows.filter((r) => r.status === 'skipped');
  const right = rows.length - wrong.length - skipped.length;
  const shown = filter === 'skipped' ? skipped : wrong;

  const sections = [
    rw && { subject: 'English', tone: 'reading', range: rw, modules: ['rw1', 'rw2'] },
    math && { subject: 'Math', tone: 'math', range: math, modules: ['math1', 'math2'] },
  ].filter(Boolean);

  const domains = new Map();
  rows.forEach((r) => {
    const key = `${r.question.subject}|${r.question.domain}`;
    const d = domains.get(key) ?? { subject: r.question.subject, domain: r.question.domain, right: 0, total: 0 };
    d.total += 1;
    if (r.status === 'right') d.right += 1;
    domains.set(key, d);
  });

  const moduleLine = (key, n) => {
    const inModule = rows.filter((r) => r.module === key);
    return inModule.length
      ? `Module ${n}: ${inModule.filter((r) => r.status === 'right').length} of ${inModule.length}. `
      : '';
  };

  return (
    <>
      <PageBand space="intro">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-2xl">
              {total ? 'Full practice test' : `${sectionName(math ? 'Math' : 'English')} section`}
            </h1>
            <p className="mt-1 text-ink-muted">
              {shortDate(attempt.completedAt || attempt.createdAt, { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <p className="mt-6">
              <span className="block text-ink-muted">Estimated {total ? 'total score' : 'section score'}</span>
              <span className="mt-1 block text-5xl font-bold">{rangeText(total ?? math ?? rw)}</span>
            </p>
            {total ? (
              <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
                {sections.map((s) => (
                  <div key={s.subject}>
                    <dt className="text-ink-muted">{sectionName(s.subject)}</dt>
                    <dd className="text-2xl font-bold">{rangeText(s.range)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="mt-6 max-w-prose text-sm text-ink-muted">
              This is our estimate from your answers and how hard each question was. College Board scores the real
              test its own way.
            </p>
          </div>
          <NextStep weak={weakestSkill(rows)} skippedCount={skipped.length} />
        </div>
      </PageBand>

      <PageBand tone="tint">
        <h2 className="text-3xl">Results by topic</h2>
        <p className="mt-2 text-lg text-ink-muted">
          {right} right, {wrong.length} wrong, {skipped.length} skipped.
        </p>
        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          {sections.map((s) => (
            <div key={s.subject}>
              <h3 className="text-xl">{sectionName(s.subject)}</h3>
              <ul className="mt-4 space-y-4">
                {[...domains.values()]
                  .filter((d) => d.subject === s.subject)
                  .sort((a, b) => a.right / a.total - b.right / b.total)
                  .map((d) => (
                    <li key={d.domain}>
                      <div className="flex justify-between gap-4">
                        <span>{d.domain}</span>
                        <span className="shrink-0 font-bold tabular-nums">
                          {d.right} of {d.total}
                        </span>
                      </div>
                      <Meter value={d.right} max={d.total} tone={s.tone} className="mt-2" />
                    </li>
                  ))}
              </ul>
              <p className="mt-6 text-ink-muted">
                {moduleLine(s.modules[0], 1)}
                {moduleLine(s.modules[1], 2)}
                You got the {attempt.modules?.[s.modules[1]]?.isHarder ? 'harder' : 'easier'} Module 2, based on
                Module 1.
              </p>
            </div>
          ))}
        </div>
      </PageBand>

      <PageBand>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl">Questions to go over</h2>
          <Segmented
            label="Show"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'wrong', label: `Wrong (${wrong.length})` },
              { value: 'skipped', label: `Skipped (${skipped.length})` },
            ]}
          />
        </div>
        <div className="mt-6 border-t border-line">
          {shown.length ? (
            shown.map((r) => <MissedQuestion key={r.key} row={r} />)
          ) : (
            <p className="py-6 text-ink-muted">
              {filter === 'skipped' ? 'You answered every question.' : 'Every question you answered was right.'}
            </p>
          )}
        </div>
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      </PageBand>
    </>
  );
}

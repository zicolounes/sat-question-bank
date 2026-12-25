import React from 'react';
import clsx from 'clsx';
import { filterQuestions } from '../../lib/filtering';
import { plural, sectionName } from '../../lib/labels';
import { PageIntro } from '../PageBand';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Notice } from '../ui/Notice';

const SUBJECTS = [
  { value: 'Both', label: 'Both sections' },
  { value: 'English', label: 'Reading and Writing' },
  { value: 'Math', label: 'Math' },
];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const LENGTHS = [5, 10, 15, 20];

function isVisualQuestion(q) {
  if (String(q?.image_url ?? '').trim()) return true;
  return /\b(graph|table|chart|figure|diagram)\b/.test(String(q?.question_text ?? '').toLowerCase());
}

function listPhrase(items) {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Choices({ title, hint, children }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl">
        {title}
      </h2>
      {hint ? <p className="mt-1 text-ink-muted">{hint}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

/** On/off choice. The check mark shows it's on without relying on color. */
function Choice({ active, disabled, count, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-left font-medium transition-colors',
        active
          ? 'border-brand bg-brand text-white hover:bg-brand-hover'
          : 'border-line-control bg-page hover:border-ink hover:bg-surface disabled:cursor-not-allowed disabled:border-line disabled:bg-page disabled:text-ink-faint'
      )}
    >
      {active ? <Icon name="check" size={16} /> : null}
      {children}
      {count != null ? (
        <span className={clsx('text-sm tabular-nums', !active && 'text-ink-muted')}>
          {count}
          <span className="sr-only"> questions</span>
        </span>
      ) : null}
    </button>
  );
}

/** Practice setup: choices on the left, the resulting set and its start button on the right. */
export function PracticeSetBuilder({
  questions,
  visualOnly = false,
  fixedCount = null,
  subject,
  onSubjectChange,
  domains,
  onDomainsChange,
  domainOptions,
  skills,
  onSkillsChange,
  skillOptions,
  difficulties,
  onDifficultiesChange,
  count,
  onCountChange,
  poolSize,
  onStart,
  onClear,
}) {
  const base = React.useMemo(
    () => (visualOnly ? (questions ?? []).filter(isVisualQuestion) : questions ?? []),
    [questions, visualOnly]
  );
  const countFor = React.useCallback(
    (filters) => filterQuestions(base, { subject, domains, skills, difficulties, keyword: '', ...filters }).length,
    [base, subject, domains, skills, difficulties]
  );

  const size = Math.max(1, Math.min(Number(count) || 1, poolSize || 1));
  const minutes = Math.max(1, Math.round(size * 1.4));
  const lengths = Array.from(new Set([...LENGTHS, Number(count) || 10])).sort((a, b) => a - b);
  const changed = subject !== 'Both' || domains.length || skills.length || difficulties.length || fixedCount != null || visualOnly;
  const topics = skills.length ? skills : domains;

  const facts = [
    ['Section', subject === 'Both' ? 'Both' : sectionName(subject)],
    ['Topics', topics.length ? listPhrase(topics) : 'All'],
    ['Difficulty', difficulties.length && difficulties.length < 3 ? listPhrase(difficulties) : 'Any'],
    ['Time', `About ${minutes} min`],
  ];

  return (
    <div>
      <PageIntro
        title="Practice questions"
        sub="Pick what to work on, or start with a mix. You'll see the answer explained after each question."
      />
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:mt-12 lg:grid-cols-12 lg:items-start">
        <div className="space-y-8 lg:col-span-8">
          {fixedCount != null ? (
            <Notice>{plural(fixedCount, 'question')} picked for you. Change anything below to build your own set.</Notice>
          ) : visualOnly ? (
            <Notice>Only questions with a graph, table or figure.</Notice>
          ) : null}

          <Choices title="Section">
            {SUBJECTS.map((s) => (
              <Choice key={s.value} active={subject === s.value} onClick={() => onSubjectChange(s.value)}>
                {s.label}
              </Choice>
            ))}
          </Choices>

          {subject === 'Both' ? null : (
            <Choices title="Topics" hint="Leave blank for all of them.">
              {domainOptions.map((d) => {
                const n = countFor({ domains: [d], skills: [] });
                const active = domains.includes(d);
                return (
                  <Choice key={d} active={active} count={n} disabled={!active && !n} onClick={() => onDomainsChange(toggle(domains, d))}>
                    {d}
                  </Choice>
                );
              })}
            </Choices>
          )}

          {subject !== 'Both' && domains.length ? (
            <Choices title="Skills" hint={`Leave blank for every skill in ${listPhrase(domains)}.`}>
              {skillOptions.map((s) => {
                const n = countFor({ skills: [s] });
                const active = skills.includes(s);
                return (
                  <Choice key={s} active={active} count={n} disabled={!active && !n} onClick={() => onSkillsChange(toggle(skills, s))}>
                    {s}
                  </Choice>
                );
              })}
            </Choices>
          ) : null}

          <Choices title="Difficulty">
            <Choice active={!difficulties.length} onClick={() => onDifficultiesChange([])}>
              Any
            </Choice>
            {DIFFICULTIES.map((d) => {
              const n = countFor({ difficulties: [d] });
              const active = difficulties.includes(d);
              return (
                <Choice
                  key={d}
                  active={active}
                  count={n}
                  disabled={!active && !n}
                  onClick={() => onDifficultiesChange(toggle(difficulties, d))}
                >
                  {d}
                </Choice>
              );
            })}
          </Choices>

          <Choices title="Number of questions">
            {lengths.map((n) => (
              <Choice key={n} active={Number(count) === n} disabled={n > poolSize && Number(count) !== n} onClick={() => onCountChange(n)}>
                {n}
              </Choice>
            ))}
          </Choices>
        </div>

        <aside aria-label="Your set" className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-card bg-page p-6 shadow-popover">
            {poolSize ? (
              <>
                <p className="text-2xl font-bold">{plural(size, 'question')}</p>
                <p className="mt-1 text-ink-muted" role="status">
                  Picked from {poolSize.toLocaleString()} that match
                </p>
                <dl className="mt-4 divide-y divide-line border-y border-line">
                  {facts.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 py-2">
                      <dt className="text-ink-muted">{k}</dt>
                      <dd className="text-right font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">No questions match</p>
                <p className="mt-2 text-ink-muted" role="status">
                  Remove a topic or a difficulty to see more.
                </p>
              </>
            )}
            <Button size="lg" className="mt-6 w-full" disabled={!poolSize} onClick={onStart}>
              Start practicing
            </Button>
            {changed ? (
              <Button variant="tertiary" className="mt-2 w-full" onClick={onClear}>
                Clear all choices
              </Button>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

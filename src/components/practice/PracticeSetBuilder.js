import React from 'react';
import clsx from 'clsx';
import { Card } from '../ui/Card';
import { filterQuestions } from '../../lib/filtering';
import { difficultyMultiSelectClasses } from '../ui/Badge';

const SUBJECT_CHOICES = [
  { value: 'Both', label: 'Both sections', sub: 'Math and Reading and Writing' },
  { value: 'Math', label: 'Math', sub: 'Algebra, data, geometry and more' },
  { value: 'English', label: 'Reading and Writing', sub: 'Reading, grammar and expression' },
];

const DIFFICULTY_CHOICES = ['Easy', 'Medium', 'Hard'];
const LENGTH_PRESETS = [5, 10, 15, 20];

function subjectName(subject) {
  if (subject === 'English') return 'Reading and Writing';
  if (subject === 'Math') return 'Math';
  return '';
}

function isVisualQuestion(q) {
  if (String(q?.image_url ?? '').trim()) return true;
  const t = String(q?.question_text ?? '').toLowerCase();
  return /\b(graph|table|chart|figure|diagram)\b/.test(t);
}

function listPhrase(items) {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function Step({ n, title, hint, children }) {
  return (
    <section className="py-7 first:pt-0 last:pb-0">
      <div className="flex items-baseline gap-3">
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white"
        >
          {n}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold tracking-tight text-ink">{title}</h3>
          {hint ? <p className="mt-0.5 text-sm text-mist">{hint}</p> : null}
        </div>
      </div>
      <div className="mt-4 sm:pl-10">{children}</div>
    </section>
  );
}

/** Toggle chip with an optional match count. `tone` = Easy | Medium | Hard | any for difficulty colors. */
function Chip({ active, disabled, count, onClick, tone, children }) {
  const toneClass = tone && !(disabled && !active) ? difficultyMultiSelectClasses(tone, active) : null;
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'inline-flex min-h-[2.5rem] items-center gap-2 rounded-md border px-3.5 py-2 text-left text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        toneClass
          ? toneClass
          : active
          ? 'border-accent bg-accent text-white'
          : disabled
            ? 'cursor-not-allowed border-rule bg-paper text-mist/70'
            : 'border-rule bg-paper text-ink hover:border-ink'
      )}
    >
      {active ? (
        <span aria-hidden className="text-xs">
          ✓
        </span>
      ) : null}
      <span>{children}</span>
      {count != null ? (
        <span
          className={clsx(
            'text-xs font-semibold',
            !active ? 'opacity-70' : tone === 'Medium' ? 'text-ink/65' : 'text-white/75'
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/**
 * Practice setup: four numbered steps on the left, a live summary with the Start button on the right
 * (below the steps on phones). Every option shows how many questions it would leave.
 */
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
    (filters) =>
      filterQuestions(base, { subject, domains, skills, difficulties, keyword: '', ...filters }).length,
    [base, subject, domains, skills, difficulties]
  );

  const sessionSize = Math.max(1, Math.min(Number(count) || 1, poolSize || 1));
  const minutes = Math.max(1, Math.round(sessionSize * 1.4));
  const lengthOptions = Array.from(new Set([...LENGTH_PRESETS, Number(count) || 10])).sort((a, b) => a - b);
  const hasFilters = subject !== 'Both' || domains.length || skills.length || difficulties.length;

  const topicWords = skills.length ? skills : domains;
  // Summary is three fixed lines (count, section · difficulty, topics) so the card keeps the same
  // height whichever section or filters are picked.
  const summaryTitle = `${sessionSize} ${sessionSize === 1 ? 'question' : 'questions'}`;
  const summaryMeta = [
    subject === 'Both' ? 'Both sections' : subjectName(subject),
    difficulties.length && difficulties.length < 3 ? listPhrase(difficulties) : 'Any difficulty',
  ].join(' · ');
  const summaryTopics = topicWords.length ? listPhrase(topicWords) : 'All topics';

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <Card className="px-5 py-7 sm:px-8 sm:py-8">
        {fixedCount != null ? (
          <div className="mb-7 rounded-md bg-accent-soft px-4 py-3 text-sm text-ink">
            You&apos;re set up to practice <span className="font-semibold">{fixedCount} questions picked for you</span>.
            Choose anything below to build your own set instead.
          </div>
        ) : null}

        <div className="divide-y divide-rule">
          <Step n={1} title="Pick a section">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {SUBJECT_CHOICES.map((s) => {
                const active = subject === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSubjectChange(s.value)}
                    className={clsx(
                      'rounded-md border px-4 py-3.5 text-left transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
                      active ? 'border-accent bg-accent-soft ring-1 ring-accent' : 'border-rule bg-paper hover:border-ink'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">{s.label}</span>
                      <span
                        aria-hidden
                        className={clsx(
                          'h-4 w-4 shrink-0 rounded-full border-2',
                          active ? 'border-accent bg-accent shadow-[inset_0_0_0_2px_#fff]' : 'border-ruleStrong'
                        )}
                      />
                    </div>
                    <div className="mt-1 text-[13px] leading-snug text-mist">{s.sub}</div>
                  </button>
                );
              })}
            </div>
          </Step>

          <Step
            n={2}
            title="Choose topics"
            hint={
              subject === 'Both'
                ? 'Optional. Leave blank to mix every topic, or pick a section above to narrow it down.'
                : 'Optional. Leave blank to mix every topic.'
            }
          >
            {subject === 'Both' ? (
              <p className="text-sm text-mist">All topics from both sections are included.</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {domainOptions.map((d) => {
                    const n = countFor({ domains: [d], skills: [] });
                    const active = domains.includes(d);
                    return (
                      <Chip
                        key={d}
                        active={active}
                        count={n}
                        disabled={!active && n === 0}
                        onClick={() => onDomainsChange(toggle(domains, d))}
                      >
                        {d}
                      </Chip>
                    );
                  })}
                </div>

                {domains.length ? (
                  <div className="mt-5 rounded-md bg-canvas-dim p-4">
                    <div className="text-sm font-semibold text-ink">
                      Narrow to specific skills <span className="font-normal text-mist">(optional)</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skillOptions.map((s) => {
                        const n = countFor({ skills: [s] });
                        const active = skills.includes(s);
                        return (
                          <Chip
                            key={s}
                            active={active}
                            count={n}
                            disabled={!active && n === 0}
                            onClick={() => onSkillsChange(toggle(skills, s))}
                          >
                            {s}
                          </Chip>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </Step>

          <Step n={3} title="Set the difficulty" hint="Pick one or more. Leave blank for a mix.">
            <div className="flex flex-wrap gap-2">
              <Chip
                tone="any"
                active={!difficulties.length}
                count={countFor({ difficulties: [] })}
                onClick={() => onDifficultiesChange([])}
              >
                Any
              </Chip>
              {DIFFICULTY_CHOICES.map((d) => {
                const n = countFor({ difficulties: [d] });
                const active = difficulties.includes(d);
                return (
                  <Chip
                    key={d}
                    tone={d}
                    active={active}
                    count={n}
                    disabled={!active && n === 0}
                    onClick={() => onDifficultiesChange(toggle(difficulties, d))}
                  >
                    {d}
                  </Chip>
                );
              })}
            </div>
          </Step>

          <Step n={4} title="How many questions?">
            <div className="flex flex-wrap gap-2">
              {lengthOptions.map((n) => {
                const tooMany = n > poolSize;
                return (
                  <Chip
                    key={n}
                    active={Number(count) === n}
                    disabled={tooMany && Number(count) !== n}
                    onClick={() => onCountChange(n)}
                  >
                    {n}
                  </Chip>
                );
              })}
            </div>
            {poolSize > 0 && Number(count) > poolSize ? (
              <p className="mt-3 text-sm text-mist">
                Only {poolSize} {poolSize === 1 ? 'question matches' : 'questions match'}, so your set will have{' '}
                {poolSize}.
              </p>
            ) : null}
          </Step>
        </div>
      </Card>

      <aside className="lg:sticky lg:top-24">
        <Card className="overflow-hidden">
          <div className="bg-lagoon px-6 py-5 text-white">
            <div className="text-sm font-medium text-white/75">Your set</div>
            <div className="mt-1 truncate font-display text-3xl font-bold leading-tight tracking-tight">
              {poolSize ? summaryTitle : 'No questions match'}
            </div>
            <div className="mt-1 truncate text-base font-semibold text-white" title={summaryMeta}>
              {summaryMeta}
            </div>
            <div className="mt-0.5 truncate text-sm text-white/75" title={summaryTopics}>
              {summaryTopics}
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="flex min-h-[4.25rem] flex-col justify-center">
            {poolSize ? (
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-mist">Questions that match</dt>
                  <dd className="mt-0.5 text-xl font-semibold text-ink">{poolSize}</dd>
                </div>
                <div>
                  <dt className="text-mist">Time</dt>
                  <dd className="mt-0.5 text-xl font-semibold text-ink">About {minutes} min</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm leading-relaxed text-ink">
                Nothing in the bank fits all of these choices. Remove a topic or difficulty to see more.
              </p>
            )}
            </div>
            <p className="mt-4 text-[13px] leading-snug text-mist">You&apos;ll see the answer and explanation after each question.</p>
            <button
              type="button"
              onClick={onStart}
              disabled={!poolSize}
              className={clsx(
                'mt-5 inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md text-base font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
                poolSize ? 'bg-accent text-white hover:bg-accent-hover' : 'cursor-not-allowed bg-canvas-deep text-mist'
              )}
            >
              Start practicing →
            </button>
            {/* Always takes up its space (hidden when there's nothing to reset) so the card never changes height. */}
            <button
              type="button"
              onClick={onClear}
              disabled={!hasFilters}
              aria-hidden={!hasFilters}
              tabIndex={hasFilters ? 0 : -1}
              className={clsx(
                'mt-3 w-full rounded py-1.5 text-sm font-medium text-mist underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                !hasFilters && 'invisible'
              )}
            >
              Reset choices
            </button>
          </div>
        </Card>
      </aside>
    </div>
  );
}

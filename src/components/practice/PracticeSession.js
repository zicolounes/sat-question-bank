import React from 'react';
import clsx from 'clsx';
import { splitPassage } from '../../lib/passage';
import { isFrq } from '../../lib/questionFormat';
import { sectionName } from '../../lib/labels';
import { ChoiceOptionImage } from '../ChoiceOptionImage';
import { FormattedText } from '../FormattedText';
import { QuestionImage } from '../QuestionImage';
import { MarkedChoices } from '../QuestionReview';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Meter } from '../ui/Meter';

const LETTERS = ['A', 'B', 'C', 'D'];

/** One tap answers, so these are buttons rather than the radio buttons the timed test uses. */
function PracticeChoices({ question, crossOut, eliminated, onPick, onEliminate }) {
  const text = { A: question.choice_a, B: question.choice_b, C: question.choice_c, D: question.choice_d };
  return (
    <ul className="space-y-3">
      {LETTERS.map((letter) => {
        const out = Boolean(eliminated[letter]);
        return (
          <li key={letter} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPick(letter)}
              className={clsx(
                'flex min-h-[56px] min-w-0 flex-1 items-center gap-4 rounded border bg-page px-4 py-3 text-left transition-colors hover:border-ink hover:bg-surface active:bg-brand-tint',
                out ? 'border-dashed border-line-control text-ink-muted' : 'border-line-control'
              )}
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-current font-bold"
              >
                {letter}
              </span>
              <span className={clsx('min-w-0 flex-1 text-lg', out && 'line-through decoration-2')}>
                <span className="sr-only">
                  {letter}
                  {out ? ', crossed out' : ''}:{' '}
                </span>
                <ChoiceOptionImage questionId={question.id} optionLetter={letter} />
                <FormattedText text={text[letter] ?? ''} className="whitespace-pre-wrap" />
              </span>
            </button>
            {crossOut ? (
              <button
                type="button"
                aria-pressed={out}
                aria-label={out ? `Bring back choice ${letter}` : `Cross out choice ${letter}`}
                onClick={() => onEliminate(letter)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-ink-muted hover:bg-surface-deep hover:text-ink"
              >
                <Icon name={out ? 'redo' : 'strike'} size={24} />
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** Right or wrong, and why. Takes focus so keyboard and screen-reader users land on it. */
function Feedback({ question, answered, frq }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <p
        className={clsx(
          'flex items-center gap-2 rounded px-4 py-3 text-lg font-bold',
          answered.correct ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
        )}
      >
        <Icon name={answered.correct ? 'check' : 'close'} size={24} />
        {answered.correct ? 'Correct' : 'Not quite'}
      </p>
      <div className="mt-4">
        {frq ? (
          <p>
            You wrote <strong>{answered.selected}</strong>. The answer is{' '}
            <strong>
              <FormattedText text={String(question.correct_answer ?? '').trim()} />
            </strong>
            .
          </p>
        ) : (
          <MarkedChoices question={question} selected={answered.selected} />
        )}
      </div>
      <div className="mt-6 max-w-prose">
        <h2 className="font-sans text-base font-bold">Why</h2>
        <div className="mt-1 whitespace-pre-wrap">
          <FormattedText
            text={question.explanation?.trim() || 'This question has no explanation yet. Ask your tutor about it.'}
          />
        </div>
      </div>
    </div>
  );
}

/** One question at a time, with the answer explained straight away. */
export function PracticeSession({
  question: q,
  number,
  total,
  answered,
  eliminated,
  frqInput,
  onFrqInput,
  onAnswer,
  onEliminate,
  onNext,
  onStop,
  onReport,
  showId,
}) {
  const [crossOut, setCrossOut] = React.useState(false);
  const { passage, stem } = React.useMemo(() => splitPassage(q), [q]);
  const frq = isFrq(q);

  React.useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [q.id]);

  const figure = (
    <QuestionImage
      questionId={q.id}
      imageUrl={q.image_url}
      sizing="adaptive"
      containerClassName="mb-6"
      imgClassName="bg-page"
    />
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <div>
          <h1 className="font-sans text-xl font-bold">
            Question {number} of {total}
          </h1>
          <p className="text-sm text-ink-muted">
            {sectionName(q.subject)}, {q.skill}, {q.difficulty}
            {showId ? `, id ${q.id}` : ''}
          </p>
        </div>
        <Button variant="tertiary" className="-mx-2" onClick={onStop}>
          Stop for now
        </Button>
      </div>
      <Meter value={number} max={total} className="mt-3" />

      <div className={clsx('mt-8', passage ? 'gap-x-12 lg:grid lg:grid-cols-2' : 'mx-auto max-w-3xl')}>
        {passage ? (
          <section aria-label="Passage" className="border-b border-line pb-8 lg:border-b-0 lg:pb-0">
            <div className="lg:sticky lg:top-24">
              {figure}
              <div className="max-w-prose whitespace-pre-wrap text-lg">
                <FormattedText text={passage} />
              </div>
            </div>
          </section>
        ) : null}

        <section aria-label="Question" className={clsx(passage && 'pt-8 lg:pt-0')}>
          {passage ? null : figure}
          <div className="mb-6 max-w-prose whitespace-pre-wrap text-lg font-medium">
            <FormattedText text={stem} />
          </div>

          {answered ? (
            <Feedback question={q} answered={answered} frq={frq} />
          ) : frq ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (String(frqInput).trim()) onAnswer(frqInput);
              }}
            >
              <label className="block max-w-xs">
                <span className="label mb-2 block">Your answer</span>
                <input
                  className="input text-lg"
                  value={frqInput}
                  onChange={(e) => onFrqInput(e.target.value)}
                  autoComplete="off"
                />
              </label>
              <Button type="submit" size="lg" className="mt-4" disabled={!String(frqInput).trim()}>
                Check answer
              </Button>
            </form>
          ) : (
            <PracticeChoices
              question={q}
              crossOut={crossOut}
              eliminated={eliminated}
              onPick={onAnswer}
              onEliminate={onEliminate}
            />
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="-ml-2 flex flex-wrap gap-x-4">
              {!answered && !frq ? (
                <Button variant="tertiary" aria-pressed={crossOut} onClick={() => setCrossOut((v) => !v)}>
                  {crossOut ? 'Stop crossing out' : 'Cross out answers'}
                </Button>
              ) : null}
              {onReport ? (
                <Button variant="tertiary" onClick={onReport}>
                  Report a problem
                </Button>
              ) : null}
            </div>
            {answered ? (
              <Button size="lg" onClick={onNext}>
                {number >= total ? 'See your results' : 'Next question'}
              </Button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

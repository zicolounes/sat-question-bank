import React from 'react';
import clsx from 'clsx';
import { splitPassage } from '../../lib/passage';
import { frqMatches, isFrq } from '../../lib/questionFormat';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { FormattedText } from '../FormattedText';
import { QuestionImage } from '../QuestionImage';
import { QuestionReportModal } from '../QuestionReportModal';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Icon } from '../ui/Icon';
import { Notice } from '../ui/Notice';
import { AnswerChoices } from './AnswerChoices';
import { ReferenceSheet } from './ReferenceSheet';

const CALCULATOR_URL = 'https://www.desmos.com/calculator';
const COLUMN = 'mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8';

export function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Opens Desmos in a small window at the right edge, or brings back the one already open. */
function openCalculator() {
  const width = 460;
  const height = Math.min(720, window.screen.availHeight - 80);
  const left = Math.max(0, window.screen.availWidth - width - 16);
  const win = window.open(
    CALCULATOR_URL,
    'sat-summit-calculator',
    `popup,width=${width},height=${height},left=${left},top=40`
  );
  win?.focus();
  return Boolean(win);
}

function ToolButton({ icon, active, children, className, ...props }) {
  return (
    <button
      type="button"
      className={clsx(
        'flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded px-2 font-medium transition-colors hover:bg-surface-deep sm:gap-2 sm:px-3',
        active && 'bg-brand-tint text-brand',
        className
      )}
      {...props}
    >
      <Icon name={icon} filled={active && icon === 'bookmark'} />
      {children}
    </button>
  );
}

/** Can be hidden until the last 5 minutes, like the real test. */
export function TestTimer({ seconds, hidden, onToggle, expired }) {
  const low = seconds < 300;
  const show = low || !hidden;
  return (
    <div className="flex items-center gap-1">
      <div role="timer" aria-live="off" className={clsx('text-xl font-bold tabular-nums', low && 'text-danger')}>
        {show ? formatTime(seconds) : <span className="text-base font-medium text-ink-muted">Time hidden</span>}
      </div>
      {low ? null : (
        <button
          type="button"
          onClick={onToggle}
          className="flex min-h-[44px] items-center gap-2 rounded px-2 text-sm font-medium text-ink-muted hover:bg-surface-deep hover:text-ink"
        >
          <Icon name={hidden ? 'eye' : 'eyeOff'} />
          {hidden ? 'Show' : 'Hide'}
          <span className="sr-only"> timer</span>
        </button>
      )}
      <span className="sr-only" role="status">
        {expired ? 'Time is up. Submitting this module.' : low ? (seconds < 60 ? 'Less than 1 minute left' : 'Less than 5 minutes left') : ''}
      </span>
    </div>
  );
}

/** Fixed bar at the top of a test. "Leave test" is the only way out. */
export function TestHeader({ title, timer, tools, onLeave }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className={clsx(COLUMN, 'grid min-h-[64px] grid-cols-[1fr_auto] items-center gap-x-4 py-1 lg:grid-cols-[1fr_auto_1fr]')}>
        <h1 className="font-sans text-base font-bold">{title}</h1>
        <div className="justify-self-end lg:justify-self-center">{timer}</div>
        <div className="col-span-2 flex items-center justify-between gap-1 border-t border-line lg:col-span-1 lg:justify-end lg:border-0">
          <div className="flex">{tools}</div>
          <button type="button" onClick={onLeave} className="btn btn-tertiary">
            Leave test
          </button>
        </div>
      </div>
    </header>
  );
}

const STATUS_TILE = 'relative flex h-11 w-11 items-center justify-center rounded text-base font-bold tabular-nums transition-colors';

/** Every question in the module: solid = answered, dashed = blank, flag = marked for review. */
function QuestionGrid({ questions, answers, flagged, currentIndex, onPick }) {
  return (
    <>
      <ul className="flex flex-wrap gap-3">
        {questions.map((q, i) => {
          const answered = answers[q.id] != null;
          const marked = flagged.has(q.id);
          const current = i === currentIndex;
          return (
            <li key={q.id}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={current ? 'true' : undefined}
                aria-label={`Question ${i + 1}, ${answered ? 'answered' : 'not answered'}${marked ? ', marked for review' : ''}`}
                className={clsx(
                  STATUS_TILE,
                  answered ? 'bg-brand text-white hover:bg-brand-hover' : 'border-2 border-dashed border-line-control hover:border-ink hover:bg-surface',
                  current && 'outline outline-2 outline-offset-2 outline-ink'
                )}
              >
                {i + 1}
                {marked ? (
                  <Icon name="bookmark" filled size={16} className="absolute -right-2 -top-2 rounded-full bg-page text-danger" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded bg-brand" /> Answered</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded border-2 border-dashed border-line-control" /> Not answered</li>
        <li className="flex items-center gap-2"><Icon name="bookmark" filled size={16} className="text-danger" /> Marked for review</li>
      </ul>
    </>
  );
}

function QuestionView({ question, number, answer, onAnswer, marked, onToggleMark, crossOut, onToggleCrossOut, eliminated, onEliminate, onReport, reference, wide }) {
  const { passage, stem } = React.useMemo(() => splitPassage(question), [question]);
  const frq = isFrq(question);
  const isMath = question.subject === 'Math';
  const figure = (
    <QuestionImage
      questionId={question.id}
      imageUrl={question.image_url}
      sizing="adaptive"
      containerClassName="mb-6"
      imgClassName="bg-page"
    />
  );
  const split = Boolean(passage) || Boolean(reference);

  return (
    <div className={clsx(split ? 'lg:grid lg:grid-cols-2 lg:divide-x lg:divide-line' : 'mx-auto max-w-3xl')}>
      {split ? (
        <section aria-label={reference ? 'Reference sheet' : 'Passage'} className="pb-8 lg:pb-0 lg:pr-8">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-11rem)] lg:overflow-y-auto" tabIndex={wide ? 0 : undefined}>
            {reference || (
              <>
                {figure}
                <div className="max-w-prose whitespace-pre-wrap text-lg">
                  <FormattedText text={passage} />
                </div>
              </>
            )}
          </div>
        </section>
      ) : null}

      <section aria-label={`Question ${number}`} className={clsx(split && 'border-t border-line pt-8 lg:border-t-0 lg:pl-8 lg:pt-0')}>
        <div className="mb-6 flex flex-wrap items-center rounded bg-surface sm:gap-x-2 sm:pr-1">
          <h2 className="flex h-11 min-w-[44px] items-center justify-center rounded bg-ink px-2 font-sans text-lg font-bold text-white">
            <span className="sr-only">Question </span>
            {number}
          </h2>
          <ToolButton icon="bookmark" active={marked} aria-pressed={marked} onClick={onToggleMark}>
            {marked ? 'Marked for review' : 'Mark for review'}
          </ToolButton>
          {frq ? null : (
            <ToolButton icon="strike" active={crossOut} aria-pressed={crossOut} onClick={onToggleCrossOut} className="ml-auto">
              Cross out
            </ToolButton>
          )}
        </div>

        {passage ? null : figure}
        <div className="mb-6 max-w-prose whitespace-pre-wrap text-lg">
          <FormattedText text={stem} />
        </div>

        {frq ? (
          <label className="block max-w-xs">
            <span className="label mb-2 block">Your answer</span>
            {/* Saved as the student types, so moving on or running out of time can't lose it. */}
            <input
              type="text"
              autoComplete="off"
              inputMode={isMath ? 'text' : undefined}
              className="input text-lg"
              value={answer?.selected ?? ''}
              onChange={(e) =>
                onAnswer(
                  e.target.value.trim()
                    ? { selected: e.target.value, correct: frqMatches(question.correct_answer, e.target.value) }
                    : null
                )
              }
            />
            <span className="mt-2 block text-sm text-ink-muted">Saved as you type.</span>
          </label>
        ) : (
          <AnswerChoices
            question={question}
            selected={answer?.selected}
            onSelect={(letter) =>
              onAnswer({ selected: letter, correct: letter === String(question.correct_answer).toUpperCase() })
            }
            crossOut={crossOut}
            eliminated={eliminated}
            onEliminate={onEliminate}
          />
        )}
        <button type="button" onClick={onReport} className="btn btn-tertiary -ml-2 mt-6 text-sm">
          Report a problem with this question
        </button>
      </section>
    </div>
  );
}

/** One timed module. */
export function TestScreen({
  sectionLabel,
  moduleNumber,
  questions,
  answers,
  flagged,
  eliminated,
  currentIndex,
  reviewing,
  timeRemaining,
  timeExpired,
  timerHidden,
  onToggleTimer,
  onAnswer,
  onEliminate,
  onToggleFlag,
  onNavigate,
  onReviewing,
  onSubmit,
  onLeave,
  studentEmail,
}) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const [navOpen, setNavOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [crossOut, setCrossOut] = React.useState(false);
  const [referenceOpen, setReferenceOpen] = React.useState(false);
  const [calculatorBlocked, setCalculatorBlocked] = React.useState(false);
  const [moved, setMoved] = React.useState(false);

  const q = questions[currentIndex];
  const last = currentIndex === questions.length - 1;
  const blank = questions.filter((x) => answers[x.id] == null).length;
  const marked = questions.filter((x) => flagged.has(x.id)).length;
  const isMath = q?.subject === 'Math';

  React.useEffect(() => setReportOpen(false), [q?.id]);
  React.useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [q?.id, reviewing]);

  const go = (index) => {
    setMoved(true);
    setNavOpen(false);
    onReviewing(false);
    onNavigate(index);
  };
  const openReview = () => {
    setMoved(true);
    setNavOpen(false);
    onReviewing(true);
  };

  const summary = [
    blank ? `${blank} not answered` : 'All questions answered',
    marked ? `${marked} marked for review` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex min-h-[100svh] flex-col">
      <TestHeader
        title={`${sectionLabel}, Module ${moduleNumber}`}
        onLeave={onLeave}
        timer={<TestTimer seconds={timeRemaining} hidden={timerHidden} onToggle={onToggleTimer} expired={timeExpired} />}
        tools={
          isMath ? (
            <>
              <ToolButton icon="calculator" onClick={() => setCalculatorBlocked(!openCalculator())}>
                Calculator
              </ToolButton>
              <ToolButton
                icon="reference"
                active={referenceOpen}
                aria-pressed={referenceOpen}
                onClick={() => {
                  setReferenceOpen((v) => !v);
                  onReviewing(false);
                }}
              >
                Reference
              </ToolButton>
            </>
          ) : null
        }
      />

      <div className={clsx(COLUMN, 'flex-1 py-6 lg:py-8')}>
        {calculatorBlocked ? (
          <Notice tone="warning" className="mb-6">
            Your browser blocked the calculator window.{' '}
            <a href={CALCULATOR_URL} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">
              Open Desmos in a new tab
            </a>
          </Notice>
        ) : null}
        {moduleNumber === 2 && !moved && !reviewing && currentIndex === 0 ? (
          <Notice tone="info" className="mb-6">
            Module 1 is submitted. Module 2 has started, and you can&apos;t go back to Module 1.
          </Notice>
        ) : null}

        {reviewing ? (
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl">Check your work</h2>
            <p className="mt-2 text-lg text-ink-muted">
              {summary}. Pick a number to go back to it. The timer is still running.
            </p>
            <div className="mt-8">
              <QuestionGrid questions={questions} answers={answers} flagged={flagged} onPick={go} />
            </div>
          </div>
        ) : q ? (
          <QuestionView
            key={q.id}
            question={q}
            number={currentIndex + 1}
            answer={answers[q.id]}
            onAnswer={(a) => onAnswer(q.id, a)}
            marked={flagged.has(q.id)}
            onToggleMark={() => onToggleFlag(q.id)}
            crossOut={crossOut}
            onToggleCrossOut={() => setCrossOut((v) => !v)}
            eliminated={eliminated[q.id]}
            onEliminate={(letter) => onEliminate(q.id, letter)}
            onReport={() => setReportOpen(true)}
            wide={wide}
            reference={isMath && referenceOpen && wide ? <ReferenceSheet /> : null}
          />
        ) : null}
      </div>

      <div className="sticky bottom-0 z-20 border-t border-line bg-page pb-[env(safe-area-inset-bottom)]">
        <div className={clsx(COLUMN, 'flex items-center justify-between gap-2 py-2')}>
          <Button
            variant="secondary"
            disabled={!reviewing && currentIndex === 0}
            onClick={() => (reviewing ? go(questions.length - 1) : go(currentIndex - 1))}
          >
            Back
          </Button>
          {reviewing ? (
            <Button onClick={() => setConfirming(true)}>Submit Module {moduleNumber}</Button>
          ) : (
            <>
              <button type="button" onClick={() => setNavOpen(true)} className="btn hover:bg-surface-deep" aria-haspopup="dialog">
                <span className="hidden sm:inline">Question</span>
                <span className="tabular-nums">
                  {currentIndex + 1} of {questions.length}
                </span>
                <Icon name="chevronUp" />
              </button>
              <Button onClick={() => (last ? openReview() : go(currentIndex + 1))}>{last ? 'Check your work' : 'Next'}</Button>
            </>
          )}
        </div>
      </div>

      <Dialog open={navOpen} onClose={() => setNavOpen(false)} title={`${sectionLabel}, Module ${moduleNumber}`} className="max-w-xl">
        <p className="mb-6 mt-2 text-ink-muted">{summary}.</p>
        <QuestionGrid questions={questions} answers={answers} flagged={flagged} currentIndex={currentIndex} onPick={go} />
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <Button onClick={openReview}>Check your work</Button>
          <Button variant="secondary" onClick={() => setNavOpen(false)}>
            Back to question {currentIndex + 1}
          </Button>
        </div>
      </Dialog>

      <Dialog open={confirming} onClose={() => setConfirming(false)} title={`Submit Module ${moduleNumber}?`}>
        <p className="mt-3 text-ink-muted">
          {blank
            ? `You left ${blank} ${blank === 1 ? 'question' : 'questions'} blank. A wrong answer costs nothing, so a guess can only help.`
            : 'You answered every question.'}{' '}
          You can&apos;t come back after you submit.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            onClick={() => {
              setConfirming(false);
              onSubmit();
            }}
          >
            Submit Module {moduleNumber}
          </Button>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep working
          </Button>
        </div>
      </Dialog>

      <Dialog open={isMath && referenceOpen && !wide} onClose={() => setReferenceOpen(false)} title="Reference sheet" className="max-w-xl">
        <div className="mt-4">
          <ReferenceSheet />
        </div>
        <Button variant="secondary" className="mt-6 w-full" onClick={() => setReferenceOpen(false)}>
          Back to the question
        </Button>
      </Dialog>

      <QuestionReportModal open={reportOpen} onClose={() => setReportOpen(false)} questionId={q?.id} studentEmail={studentEmail} />
    </div>
  );
}

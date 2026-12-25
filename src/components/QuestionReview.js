import clsx from 'clsx';
import { splitPassage } from '../lib/passage';
import { isFrq } from '../lib/questionFormat';
import { ChoiceOptionImage } from './ChoiceOptionImage';
import { FormattedText } from './FormattedText';
import { QuestionImage } from './QuestionImage';
import { Icon } from './ui/Icon';

/** The choices after answering: which was right, which one the student picked. */
export function MarkedChoices({ question, selected }) {
  const text = { A: question.choice_a, B: question.choice_b, C: question.choice_c, D: question.choice_d };
  const right = String(question.correct_answer ?? '').trim().toUpperCase();
  const picked = String(selected ?? '').trim().toUpperCase();
  return (
    <ul className="space-y-2">
      {['A', 'B', 'C', 'D'].map((letter) => {
        const isRight = letter === right;
        const isPick = letter === picked;
        return (
          <li
            key={letter}
            className={clsx(
              'flex gap-3 rounded border px-4 py-3',
              isRight ? 'border-success bg-success-bg' : isPick ? 'border-danger bg-danger-bg' : 'border-line'
            )}
          >
            <span className="font-bold">{letter}</span>
            <span className="min-w-0 flex-1">
              <ChoiceOptionImage questionId={question.id} optionLetter={letter} />
              <FormattedText text={text[letter] ?? ''} className="whitespace-pre-wrap" />
              {isRight || isPick ? (
                <span
                  className={clsx(
                    'mt-1 flex items-center gap-1 text-sm font-bold',
                    isRight ? 'text-success' : 'text-danger'
                  )}
                >
                  <Icon name={isRight ? 'check' : 'close'} size={16} />
                  {isRight ? (isPick ? 'Your answer, correct' : 'Correct answer') : 'Your answer'}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** A finished question: passage, question, the student's answer, the right one and why. */
export function QuestionReview({ question, selected }) {
  const { passage, stem } = splitPassage(question);
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-2">
      <div className="max-w-prose space-y-4">
        <QuestionImage questionId={question.id} imageUrl={question.image_url} sizing="adaptive" imgClassName="bg-page" />
        {passage ? (
          <div className="whitespace-pre-wrap">
            <FormattedText text={passage} />
          </div>
        ) : null}
        <div className="whitespace-pre-wrap font-medium">
          <FormattedText text={stem} />
        </div>
      </div>
      <div className="max-w-prose space-y-4">
        {isFrq(question) ? (
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-ink-muted">Your answer</dt>
              <dd className="text-lg font-bold">{selected ? <FormattedText text={selected} /> : 'Blank'}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Correct answer</dt>
              <dd className="text-lg font-bold text-success">
                <FormattedText text={question.correct_answer} />
              </dd>
            </div>
          </dl>
        ) : (
          <MarkedChoices question={question} selected={selected} />
        )}
        {question.explanation?.trim() ? (
          <div>
            <p className="font-bold">Why</p>
            <div className="mt-1 whitespace-pre-wrap">
              <FormattedText text={question.explanation} />
            </div>
          </div>
        ) : (
          <p className="text-ink-muted">This question has no explanation yet. Ask your tutor about it.</p>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import clsx from 'clsx';
import { ChoiceOptionImage } from '../ChoiceOptionImage';
import { FormattedText } from '../FormattedText';
import { Icon } from '../ui/Icon';

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Multiple choice as real radio buttons, so arrow keys work. With `crossOut` on, each choice gets
 * its own cross-out button.
 */
export function AnswerChoices({ question, selected, onSelect, crossOut = false, eliminated = [], onEliminate }) {
  const text = { A: question.choice_a, B: question.choice_b, C: question.choice_c, D: question.choice_d };
  return (
    <fieldset>
      <legend className="sr-only">Answer choices</legend>
      <div className="space-y-3">
        {LETTERS.map((letter) => {
          const checked = String(selected ?? '').toUpperCase() === letter;
          const out = eliminated.includes(letter);
          return (
            <div key={letter} className="flex items-center gap-2">
              <label
                className={clsx(
                  'flex min-h-[56px] min-w-0 flex-1 cursor-pointer items-center gap-4 rounded border px-4 py-3 transition-colors',
                  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                  checked ? 'border-brand bg-brand-tint ring-1 ring-brand' : 'border-line-control bg-page hover:border-ink hover:bg-surface',
                  out && 'border-dashed text-ink-muted'
                )}
              >
                <input
                  type="radio"
                  name={`choice-${question.id}`}
                  value={letter}
                  checked={checked}
                  onChange={() => onSelect(letter)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={clsx(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold',
                    checked ? 'border-brand bg-brand text-white' : 'border-current'
                  )}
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
              </label>
              {crossOut ? (
                <button
                  type="button"
                  onClick={() => onEliminate(letter)}
                  aria-pressed={out}
                  aria-label={out ? `Bring back choice ${letter}` : `Cross out choice ${letter}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-ink-muted hover:bg-surface-deep hover:text-ink"
                >
                  <Icon name={out ? 'redo' : 'strike'} size={24} />
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

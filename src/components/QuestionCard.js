import React from 'react';
import { Link } from 'react-router-dom';
import { sectionName } from '../lib/labels';
import { isFrq } from '../lib/questionFormat';
import { FormattedText } from './FormattedText';
import { QuestionImage } from './QuestionImage';
import { MarkedChoices } from './QuestionReview';
import { DifficultyBadge } from './ui/Badge';
import { Button, buttonClass } from './ui/Button';
import { Dialog } from './ui/Dialog';

/** One question in the instructor's bank: a preview that opens to the whole thing. */
export function QuestionCard({ question, onDelete, defaultExpanded, canEdit }) {
  const [expanded, setExpanded] = React.useState(Boolean(defaultExpanded));
  const [deleting, setDeleting] = React.useState(false);
  const bodyId = React.useId();
  const frq = isFrq(question);

  return (
    <article className="py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h3 className="font-sans text-base font-bold">
            {question.id}. {question.skill}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            {sectionName(question.subject)}, {question.domain}, {frq ? 'typed answer' : 'multiple choice'}
          </p>
        </div>
        <DifficultyBadge difficulty={question.difficulty} />
      </div>
      {question.needs_image ? (
        <p className="mt-3 rounded bg-warning-bg px-3 py-2 text-sm font-medium text-warning">
          Hidden from students until it has a picture. Missing: {question.needs_image}
        </p>
      ) : null}

      <div id={bodyId} className="mt-3">
        {expanded ? (
          <div className="space-y-6">
            <QuestionImage
              questionId={question.id}
              imageUrl={question.image_url}
              containerClassName="flex justify-start"
              imgClassName="max-h-64 w-auto max-w-full bg-page object-contain"
            />
            <div className="max-w-prose whitespace-pre-wrap text-lg">
              <FormattedText text={question.question_text} />
            </div>
            {frq ? (
              <p>
                Answer: <strong>{question.correct_answer?.trim() || 'missing'}</strong>
              </p>
            ) : (
              <MarkedChoices question={question} />
            )}
            <div className="max-w-prose">
              <h4 className="font-sans text-base font-bold">Explanation</h4>
              <div className="mt-1 whitespace-pre-wrap">
                <FormattedText text={question.explanation?.trim() || 'None yet.'} />
              </div>
            </div>
          </div>
        ) : (
          <div className="line-clamp-2 max-w-prose text-ink-muted">
            <FormattedText text={question.question_text} />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Hide' : 'Show'}
          <span className="sr-only"> question {question.id}</span>
        </Button>
        {canEdit ? (
          <>
            <Link to={`/edit/${question.id}`} className={buttonClass({ variant: 'tertiary' })}>
              Edit<span className="sr-only"> question {question.id}</span>
            </Link>
            <Button variant="tertiary" className="!text-danger" onClick={() => setDeleting(true)}>
              Delete<span className="sr-only"> question {question.id}</span>
            </Button>
          </>
        ) : null}
      </div>

      {deleting ? (
        <Dialog open onClose={() => setDeleting(false)} title={`Delete question ${question.id}?`}>
          <p className="mt-3 text-ink-muted">Students won&apos;t see it again. You can&apos;t undo this.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
            <Button
              variant="danger"
              onClick={() => {
                setDeleting(false);
                onDelete?.(question);
              }}
            >
              Delete question
            </Button>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              Keep it
            </Button>
          </div>
        </Dialog>
      ) : null}
    </article>
  );
}

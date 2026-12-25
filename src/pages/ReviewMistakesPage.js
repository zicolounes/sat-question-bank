import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageBand, PageIntro } from '../components/PageBand';
import { QuestionReview } from '../components/QuestionReview';
import { Button, buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { LoadError } from '../components/ui/LoadError';
import { Segmented } from '../components/ui/Segmented';
import { useQuestions } from '../context/QuestionsContext';
import { listResponsesForStudentSince } from '../lib/firebase';
import { useResponsesVersion } from '../lib/fullTestResponses';
import { plural, sectionName } from '../lib/labels';
import { buildMistakeReviewSessionQuestions } from '../lib/mistakeReviewSession';
import { buildReviewQueue } from '../lib/reviewQueue';

const PAGE_SIZE = 30;

function formatWhen(d) {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  const days = Math.floor((Date.now() - date) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

function ReviewItem({ item, question, onRetry, onSimilar }) {
  const [open, setOpen] = React.useState(false);
  const skipped = !item.selectedAnswer;
  return (
    <details className="group border-b border-line" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 rounded py-3 hover:bg-surface [&::-webkit-details-marker]:hidden">
        <Icon name={skipped ? 'minus' : 'close'} className={skipped ? 'text-ink-muted' : 'text-danger'} />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{question.skill}</span>
          <span className="block text-sm text-ink-muted">
            {sectionName(question.subject)}, {question.difficulty.toLowerCase()}, {formatWhen(item.ts).replace(/^(Today|Yesterday)/, (w) => w.toLowerCase())}
          </span>
        </span>
        <Icon name="chevronDown" className="text-ink-muted transition-transform group-open:rotate-180" />
      </summary>
      {open ? (
        <div className="pb-8 pt-4">
          <QuestionReview question={question} selected={item.selectedAnswer} />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={onRetry}>
              Try this question again
            </Button>
            <Button variant="tertiary" onClick={onSimilar}>
              Practice similar questions
            </Button>
          </div>
        </div>
      ) : null}
    </details>
  );
}

export function ReviewMistakesPage({ studentId }) {
  const navigate = useNavigate();
  const responsesVersion = useResponsesVersion();
  const { questions, loading: questionsLoading, error: questionsError } = useQuestions();
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [queue, setQueue] = React.useState({ wrong: [], skipped: [] });
  const [filter, setFilter] = React.useState('wrong');
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const items = queue[filter];
  const byId = React.useMemo(() => new Map(questions.map((q) => [Number(q.id), q])), [questions]);

  React.useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!studentId) {
        setLoading(false);
        setQueue({ wrong: [], skipped: [] });
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const since = new Date();
        since.setDate(since.getDate() - 30);
        const res = await listResponsesForStudentSince(studentId, since.toISOString(), 2500);
        if (cancelled) return;
        setQueue(buildReviewQueue(res));
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [studentId, responsesVersion]);

  const start = (ids) => navigate('/practice', { state: { reviewAuto: { ids } } });
  const setFrom = (subset) =>
    buildMistakeReviewSessionQuestions(questions, subset, 10)
      .map((q) => Number(q.id))
      .filter(Number.isFinite);

  if (questionsError || error) {
    return (
      <PageBand space="intro">
        <LoadError title="We couldn't load your mistakes" />
      </PageBand>
    );
  }

  const busy = questionsLoading || loading;
  const nextIds = busy || !items.length || !questions.length ? [] : setFrom(items);
  const known = items.filter((it) => byId.has(it.questionId));

  return (
    <>
      <PageBand space="intro">
        <PageIntro
          title="Review mistakes"
          sub="Questions you missed in the last 30 days. A review set starts with your misses, then adds similar ones."
          actions={
            nextIds.length ? (
              <Button size="lg" onClick={() => start(nextIds)}>
                Review {plural(nextIds.length, 'question')}
              </Button>
            ) : null
          }
        />
      </PageBand>

      <PageBand space="tight">
        {busy ? (
          <div className="space-y-4">
            <p className="sr-only" role="status">
              Loading your mistakes
            </p>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 w-full" />
            ))}
          </div>
        ) : (
          <>
            <Segmented
              label="Show"
              className="sm:inline-flex"
              value={filter}
              onChange={(v) => {
                setFilter(v);
                setShown(PAGE_SIZE);
              }}
              options={[
                { value: 'wrong', label: `Mistakes (${queue.wrong.length})` },
                { value: 'skipped', label: `Skipped (${queue.skipped.length})` },
              ]}
            />
            {known.length ? (
              <div className="mt-6 border-t border-line">
                {known.slice(0, shown).map((it) => (
                  <ReviewItem
                    key={it.questionId}
                    item={filter === 'skipped' ? { ...it, selectedAnswer: null } : it}
                    question={byId.get(it.questionId)}
                    onRetry={() => start([it.questionId])}
                    onSimilar={() => start(setFrom([it]))}
                  />
                ))}
                {known.length > shown ? (
                  <Button variant="secondary" className="mt-6" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                    Show {Math.min(PAGE_SIZE, known.length - shown)} more
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="mt-8 max-w-prose">
                <h2 className="text-2xl">{filter === 'skipped' ? 'Nothing skipped' : 'No mistakes to review'}</h2>
                <p className="mt-2 text-ink-muted">
                  {filter === 'skipped'
                    ? 'Questions you leave blank in a practice test show up here.'
                    : 'When you miss a question, it shows up here with the answer explained.'}
                </p>
                <Link to="/practice" className={buttonClass({ className: 'mt-6' })}>
                  Practice questions
                </Link>
              </div>
            )}
          </>
        )}
      </PageBand>
    </>
  );
}

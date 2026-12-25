import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Climb } from '../components/Climb';
import { PageBand, PageIntro } from '../components/PageBand';
import { TestResults } from '../components/test/TestResults';
import { Button, buttonClass } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { useQuestions } from '../context/QuestionsContext';
import { deleteFullTestAttempt, getFullTestAttempt, listFullTestAttempts } from '../lib/fullTestHistory';
import { rangeText, shortDate } from '../lib/labels';
import { getAttemptScores } from '../lib/testScoring';

function rightCount(attempt) {
  return Object.values(attempt.answers ?? {}).filter((a) => a?.correct).length;
}

function PastTestsIndex({ studentId }) {
  const attempts = React.useMemo(() => listFullTestAttempts({ studentId }), [studentId]);

  return (
    <>
      <PageBand space="intro">
        <PageIntro
          title="Practice tests"
          sub="Every test you finish on this device, with its score and the questions to go over."
          actions={
            <Link to="/full-test" className={buttonClass({ size: 'lg' })}>
              Take a practice test
            </Link>
          }
        />
        <Climb attempts={attempts} className="mt-12" />
      </PageBand>

      {attempts.length ? (
        <PageBand tone="tint">
          <h2 className="text-3xl">All tests</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {attempts.map((a) => {
              const { rw, math, total } = getAttemptScores(a);
              const max = a.results?.total?.maxRaw;
              return (
                <li key={a.id}>
                  <Link
                    to={`/tests/${a.id}`}
                    className="grid gap-x-8 gap-y-1 rounded px-2 py-4 transition-colors hover:bg-surface-deep sm:grid-cols-[9rem_1fr_auto] sm:items-center"
                  >
                    <span className="text-ink-muted">
                      {shortDate(a.completedAt || a.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span>
                      <span className="block font-bold">
                        {total ? 'Full test' : math ? 'Math section' : 'Reading and Writing section'}
                      </span>
                      <span className="block text-sm text-ink-muted">
                        {total ? `Reading and Writing ${rangeText(rw)}, Math ${rangeText(math)}. ` : ''}
                        {max ? `${rightCount(a)} of ${max} right.` : ''}
                      </span>
                    </span>
                    <span className="text-xl font-bold tabular-nums">{rangeText(total ?? math ?? rw)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </PageBand>
      ) : null}
    </>
  );
}

function PastTestDetail({ studentId, attemptId }) {
  const navigate = useNavigate();
  const { questions, loading } = useQuestions();
  const [confirming, setConfirming] = React.useState(false);
  const attempt = React.useMemo(() => getFullTestAttempt({ studentId, attemptId }), [studentId, attemptId]);

  if (!attempt) {
    return (
      <PageBand space="intro">
        <PageIntro
          title="We can't find that test"
          sub="It may have been deleted, or taken on another device. Tests are saved only where you took them."
        />
        <Link to="/tests" className={buttonClass({ className: 'mt-6' })}>
          See all your tests
        </Link>
      </PageBand>
    );
  }

  if (loading) {
    return (
      <PageBand space="intro">
        <p className="sr-only" role="status">
          Loading your results
        </p>
        <div className="skeleton h-8 w-56" />
        <div className="skeleton mt-8 h-16 w-80 max-w-full" />
        <div className="skeleton mt-8 h-40 w-full" />
      </PageBand>
    );
  }

  return (
    <>
      <TestResults
        attempt={attempt}
        questions={questions}
        actions={
          <>
            <Link to="/tests" className={buttonClass({ variant: 'secondary' })}>
              See all your tests
            </Link>
            <Button variant="tertiary" onClick={() => setConfirming(true)}>
              Delete this test
            </Button>
          </>
        }
      />
      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Delete this test?">
        <p className="mt-3 text-ink-muted">
          Its score and results are removed for good. Your answers still count in Progress and Review.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            variant="danger"
            onClick={() => {
              deleteFullTestAttempt({ studentId, attemptId: attempt.id });
              navigate('/tests');
            }}
          >
            Delete test
          </Button>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      </Dialog>
    </>
  );
}

export function PastTestsPage({ studentId }) {
  const { attemptId } = useParams();
  return attemptId ? (
    <PastTestDetail key={attemptId} studentId={studentId} attemptId={attemptId} />
  ) : (
    <PastTestsIndex studentId={studentId} />
  );
}

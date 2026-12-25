import React from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { QuestionForm } from '../components/QuestionForm';
import { PageIntro } from '../components/PageBand';
import { buttonClass } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { Notice } from '../components/ui/Notice';
import { useIsAdmin } from '../context/AdminContext';
import { useQuestions } from '../context/QuestionsContext';

export function EditQuestionPage() {
  const isAdmin = useIsAdmin();
  const { id } = useParams();
  const numericId = Number(id);
  const navigate = useNavigate();
  const { questions, loading, error, updateQuestion } = useQuestions();
  const [submitting, setSubmitting] = React.useState(false);
  const [saveError, setSaveError] = React.useState(null);

  const existing = React.useMemo(
    () => questions.find((q) => Number(q.id) === numericId),
    [questions, numericId]
  );

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (loading) {
    return (
      <div>
        <p role="status" className="text-ink-muted">
          Loading the question
        </p>
        <div className="skeleton mt-6 h-96 max-w-4xl" aria-hidden="true" />
      </div>
    );
  }

  if (error) return <LoadError title="We couldn't load this question" />;

  if (!existing) {
    return (
      <PageIntro
        title={`There's no question ${id}`}
        sub="It may have been deleted."
        actions={
          <Link to="/browse" className={buttonClass({ variant: 'secondary' })}>
            Go to the question bank
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <PageIntro title={`Edit question ${existing.id}`} sub="Students see your changes as soon as you save." />
      {saveError ? (
        <Notice tone="danger">Your changes weren&apos;t saved. Check your connection and try again. ({saveError.message})</Notice>
      ) : null}
      <QuestionForm
        initialValue={existing}
        submitLabel="Save changes"
        submitting={submitting}
        onSubmit={async (draft) => {
          setSubmitting(true);
          setSaveError(null);
          try {
            await updateQuestion(existing, draft);
            navigate(`/browse?highlight=${existing.id}`);
          } catch (e) {
            setSaveError(e);
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </div>
  );
}

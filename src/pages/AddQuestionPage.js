import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { QuestionForm } from '../components/QuestionForm';
import { PageIntro } from '../components/PageBand';
import { Notice } from '../components/ui/Notice';
import { useIsAdmin } from '../context/AdminContext';
import { useQuestions } from '../context/QuestionsContext';

export function AddQuestionPage() {
  const isAdmin = useIsAdmin();
  const { addQuestion } = useQuestions();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-8">
      <PageIntro title="Add a question" sub="Students can get it in practice and in tests as soon as you save it." />
      {error ? (
        <Notice tone="danger">The question wasn&apos;t saved. Check your connection and try again. ({error.message})</Notice>
      ) : null}
      <QuestionForm
        submitLabel="Add question"
        submitting={submitting}
        onSubmit={async (draft) => {
          setSubmitting(true);
          setError(null);
          try {
            const created = await addQuestion(draft);
            navigate(`/browse?highlight=${created.id}`);
          } catch (e) {
            setError(e);
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </div>
  );
}

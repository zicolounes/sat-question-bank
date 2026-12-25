import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PageIntro } from '../components/PageBand';
import { LoadError } from '../components/ui/LoadError';
import { canViewQuestionReports, fetchQuestionReports } from '../lib/firebase';

export function QuestionReportsDevPage({ viewerEmail }) {
  const allowed = canViewQuestionReports(viewerEmail);
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState(null);

  React.useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const list = await fetchQuestionReports(300);
        if (!cancelled) setRows(list);
      } catch (e) {
        if (!cancelled) setErr(e?.message || 'Failed to load reports.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  if (!allowed) {
    return <Navigate to="/" replace />;
  }

  if (err) return <LoadError title="We couldn't load the reports" />;

  const kind = (r) =>
    [r.missing_image && 'Missing picture', r.looks_weird && 'Looks wrong'].filter(Boolean).join(', ') || 'Other';

  return (
    <div className="space-y-8">
      <PageIntro
        title="Question reports"
        sub={
          loading
            ? 'Loading reports'
            : rows.length
              ? 'Problems students found, newest first.'
              : 'No reports yet. When a student reports a problem with a question, it shows up here.'
        }
      />
      {loading ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-24 w-full" />
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-x-8 gap-y-2 py-4 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <Link to={`/edit/${r.question_id}`} className="link font-bold">
                  Question {r.question_id}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">
                  {kind(r)}
                  {r.created_at ? `, ${new Date(r.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}` : ''}
                </p>
                <p className="truncate text-sm text-ink-muted">{r.student_email || 'No email'}</p>
              </div>
              <p className="max-w-prose whitespace-pre-wrap break-words lg:col-span-8">{r.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

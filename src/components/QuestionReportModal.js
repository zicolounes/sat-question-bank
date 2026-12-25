import React from 'react';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Field } from './ui/Field';
import { Textarea } from './ui/Textarea';
import { submitQuestionReport } from '../lib/firebase';

export function QuestionReportModal({
  open,
  onClose,
  questionId,
  studentEmail,
}) {
  const [reason, setReason] = React.useState('');
  const [missingImage, setMissingImage] = React.useState(false);
  const [looksWeird, setLooksWeird] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setReason('');
    setMissingImage(false);
    setLooksWeird(false);
    setSending(false);
    setError(null);
    setDone(false);
  }, [open, questionId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const r = String(reason ?? '').trim();
    if (r.length < 4) {
      setError('Add a few words so your tutor knows what to look for.');
      return;
    }
    setSending(true);
    setError(null);
    try {
      await submitQuestionReport({
        studentEmail,
        questionId,
        reason: r,
        missingImage,
        looksWeird,
      });
      setDone(true);
    } catch (err) {
      const msg = String(err?.message ?? '');
      const permissionDenied =
        err?.code === 'permission-denied' || /insufficient permissions/i.test(msg);
      setError(
        permissionDenied
          ? 'Your report wasn’t saved. Log out, log back in and try again.'
          : 'Your report wasn’t sent. Check your connection and try again.'
      );
    } finally {
      setSending(false);
    }
  }

  const box = (checked, setChecked, label) => (
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="h-5 w-5 accent-brand" />
      {label}
    </label>
  );

  return (
    <Dialog open={open} onClose={onClose} title={done ? 'Report sent' : 'Report this question'}>
      {done ? (
        <>
          <p className="mt-3 text-ink-muted">Your tutor will look at question {questionId}.</p>
          <Button className="mt-6 w-full" onClick={onClose}>
            Back to the question
          </Button>
        </>
      ) : (
        <form className="mt-3 space-y-4" onSubmit={handleSubmit}>
          <p className="text-ink-muted">This goes to your tutor. It doesn&apos;t change your answer.</p>
          <div>
            {box(missingImage, setMissingImage, 'A picture or graph is missing')}
            {box(looksWeird, setLooksWeird, 'The text or math looks wrong')}
          </div>
          <Field label="What's wrong?" error={error}>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={2000} />
          </Field>
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <Button type="submit" loading={sending}>
              Send report
            </Button>
            <Button variant="secondary" onClick={onClose} disabled={sending}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

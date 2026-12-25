import React from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { resendVerificationEmail, reloadCurrentUser } from '../lib/firebase';

export function VerifyEmailPage({ email, isAdmin, isVerified, onVerified }) {
  const [sending, setSending] = React.useState(false);
  const [checking, setChecking] = React.useState(false);
  const [status, setStatus] = React.useState(null);

  if (isAdmin) return <Navigate to="/" replace />;
  if (isVerified) return <Navigate to="/" replace />;

  async function handleResend() {
    setSending(true);
    setStatus(null);
    try {
      await resendVerificationEmail();
      setStatus({ tone: 'success', text: 'Sent. It can take a minute to arrive.' });
    } catch (e) {
      setStatus({ tone: 'danger', text: 'That didn’t work. Wait a minute and try again.' });
    } finally {
      setSending(false);
    }
  }

  async function handleIVerified() {
    setChecking(true);
    setStatus(null);
    try {
      const user = await reloadCurrentUser();
      if (user?.emailVerified) {
        onVerified?.(user);
        setStatus({ tone: 'success', text: 'You’re verified.' });
      } else {
        setStatus({ tone: 'warning', text: 'We can’t see it yet. Open the link in the email, then try again.' });
      }
    } catch (e) {
      setStatus({ tone: 'danger', text: 'That didn’t work. Wait a minute and try again.' });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-4xl">Check your email</h1>
      <p className="mt-3 text-lg text-ink-muted">
        We sent a link to <strong className="break-words text-ink">{email}</strong>. Open it, then come back
        here to start practicing.
      </p>
      {status ? <Notice tone={status.tone} className="mt-6">{status.text}</Notice> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" loading={checking} onClick={handleIVerified}>
          I opened the link
        </Button>
        <Button size="lg" variant="secondary" loading={sending} onClick={handleResend}>
          Send the email again
        </Button>
      </div>
      <p className="mt-8 text-ink-muted">
        Can&apos;t find it? Look in spam. If the link isn&apos;t clickable, copy the whole address into your
        browser.
      </p>
    </div>
  );
}

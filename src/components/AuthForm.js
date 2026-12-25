import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Button } from './ui/Button';
import { Field } from './ui/Field';
import { Input } from './ui/Input';
import { Notice } from './ui/Notice';
import { ADMIN_EMAIL, signInWithEmail, signInWithGoogle, signUpWithEmail } from '../lib/firebase';

const TRY_AGAIN = 'Check your connection and try again.';

/** Firebase error code → which field it belongs to and what to do about it. */
function explain(err, mode) {
  const code = String(err?.code ?? '');
  const has = (s) => code.includes(s);
  if (has('email-already-in-use')) return { email: 'This email already has an account. Log in instead, or use Continue with Google.' };
  if (has('weak-password')) return { password: 'Use at least 8 characters.' };
  if (has('user-not-found')) return { email: 'No account uses this email. Check for a typo, or create an account.' };
  if (has('wrong-password') || has('invalid-credential')) return { password: 'That email and password don’t match.' };
  if (has('invalid-email')) return { email: 'Enter a full email address, like name@example.com.' };
  if (has('user-disabled')) return { form: 'This account is turned off. Ask your tutor to turn it back on.' };
  if (has('too-many-requests')) return { form: 'Too many tries. Wait a few minutes, then try again.' };
  if (has('popup-closed') || has('cancelled-popup')) return {};
  if (has('popup-blocked')) return { form: 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' };
  return { form: `${mode === 'signup' ? 'We couldn’t create your account.' : 'We couldn’t log you in.'} ${TRY_AGAIN}` };
}

/** Log in and sign up. */
export function AuthForm({ onAuthenticated, initialMode = 'login', mode: controlled, onModeChange, headingLevel: H = 'h2' }) {
  const [own, setOwn] = React.useState(initialMode);
  const mode = controlled ?? own;
  const setMode = onModeChange ?? setOwn;
  const signup = mode === 'signup';
  const [busy, setBusy] = React.useState('');
  const [errors, setErrors] = React.useState({});
  const [values, setValues] = React.useState({ first: '', last: '', email: '', password: '' });
  const formRef = React.useRef(null);

  React.useEffect(() => setErrors({}), [mode]);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  function fail(next) {
    setErrors(next);
    const first = ['first', 'last', 'email', 'password'].find((k) => next[k]);
    if (first) formRef.current?.elements[first]?.focus();
  }

  async function run(kind, action) {
    setErrors({});
    setBusy(kind);
    try {
      onAuthenticated(await action());
    } catch (err) {
      fail(explain(err, mode));
    } finally {
      setBusy('');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const email = values.email.trim().toLowerCase();
    const first = values.first.trim();
    const missing = {};
    if (signup && !first) missing.first = 'Enter your first name.';
    if (signup && !values.last.trim()) missing.last = 'Enter your last name.';
    if (!email) missing.email = 'Enter your email.';
    if (!values.password) missing.password = 'Enter your password.';
    else if (signup && values.password.length < 8) missing.password = 'Use at least 8 characters.';
    if (Object.keys(missing).length) return fail(missing);
    if (email === ADMIN_EMAIL) return fail({ email: 'This account logs in with Google.' });

    return run('email', () =>
      signup
        ? signUpWithEmail({ email, password: values.password, firstName: first })
        : signInWithEmail({ email, password: values.password })
    );
  }

  const field = (name, label, props) => (
    <Field label={label} error={errors[name]} hint={props.hint}>
      <Input name={name} value={values[name]} onChange={set(name)} {...props} hint={undefined} />
    </Field>
  );

  return (
    <div>
      <H className="text-2xl">{signup ? 'Create your free account' : 'Log in'}</H>
      <form ref={formRef} noValidate className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {errors.form ? <Notice tone="danger">{errors.form}</Notice> : null}
        <Button
          variant="secondary"
          className="w-full"
          loading={busy === 'google'}
          disabled={Boolean(busy)}
          onClick={() => run('google', signInWithGoogle)}
        >
          Continue with Google
        </Button>
        <p className="flex items-center gap-3 text-sm text-ink-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          or use your email
        </p>
        {signup ? (
          <div className={clsx('grid gap-4 sm:grid-cols-2')}>
            {field('first', 'First name', { autoComplete: 'given-name' })}
            {field('last', 'Last name', { autoComplete: 'family-name' })}
          </div>
        ) : null}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {field('password', 'Password', {
          type: 'password',
          autoComplete: signup ? 'new-password' : 'current-password',
          hint: signup ? 'At least 8 characters.' : undefined,
        })}
        <Button type="submit" className="w-full" loading={busy === 'email'} disabled={Boolean(busy)}>
          {signup ? 'Create account' : 'Log in'}
        </Button>
        {signup ? (
          <p className="text-sm text-ink-muted">
            By creating an account you agree to the <Link className="link" to="/terms">terms</Link> and{' '}
            <Link className="link" to="/privacy">privacy policy</Link>.
          </p>
        ) : null}
      </form>
      <p className="mt-6 border-t border-line pt-4 text-ink-muted">
        {signup ? 'Already have an account?' : 'New here?'}
        <button type="button" className="btn btn-tertiary" onClick={() => setMode(signup ? 'login' : 'signup')}>
          {signup ? 'Log in' : 'Create a free account'}
        </button>
      </p>
    </div>
  );
}

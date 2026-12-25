import { Link } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { Brand } from '../components/Brand';
import { SiteFooter } from '../components/SiteFooter';

/** Shown when someone logged out opens a student page. Logging in takes them straight to it. */
export function LoginPage({ onAuthenticated }) {
  return (
    <div className="flex min-h-full flex-col">
      <main id="main" className="on-teal flex flex-1 flex-col items-center bg-brand px-4 py-12 lg:justify-center">
        <Link to="/" className="rounded text-white" aria-label="SAT Summit home">
          <Brand onTeal sub="by Lounes Learning" />
        </Link>
        <div className="off-teal mt-8 w-full max-w-md rounded-card bg-page p-6 text-ink shadow-dialog sm:p-8">
          <AuthForm onAuthenticated={onAuthenticated} headingLevel="h1" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

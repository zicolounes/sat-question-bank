import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Brand } from './Brand';
import { PAGE_COLUMN } from './PageBand';

const linkClass = 'inline-flex min-h-[32px] items-center text-ink-muted underline-offset-4 hover:text-ink hover:underline';

const STUDENT_LINKS = [
  ['/practice', 'Practice questions'],
  ['/full-test', 'Take a practice test'],
  ['/review', 'Review mistakes'],
  ['/leaderboard', 'Leaderboard'],
];

export function SiteFooter({ loggedIn = false, className }) {
  return (
    <footer className={clsx('border-t border-line bg-page', className)}>
      <div className={clsx(PAGE_COLUMN, 'grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-12')}>
        <div className="sm:col-span-2 lg:col-span-6">
          <Brand sub="by Lounes Learning" />
          <p className="mt-4 max-w-sm text-ink-muted">
            Digital SAT practice from the tutors at Lounes Learning.
          </p>
          <p className="mt-4 max-w-sm text-sm text-ink-muted">
            SAT is a trademark of College Board, which isn&apos;t affiliated with SAT Summit.
          </p>
        </div>
        {loggedIn ? (
          <nav aria-label="Practice" className="lg:col-span-3">
            <ul>
              {STUDENT_LINKS.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <nav aria-label="About" className="lg:col-span-3">
          <ul>
            <li><a href="https://louneslearning.com" className={linkClass}>Tutoring at louneslearning.com</a></li>
            <li><a href="mailto:info@louneslearning.com" className={linkClass}>info@louneslearning.com</a></li>
            <li><Link to="/privacy" className={linkClass}>Privacy</Link></li>
            <li><Link to="/terms" className={linkClass}>Terms</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

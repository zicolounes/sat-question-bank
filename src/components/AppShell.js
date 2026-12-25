import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { AdminProvider } from '../context/AdminContext';
import { useUserProfile } from '../context/UserProfileContext';
import { fontLabNavVisible } from '../fontLab/fontLabPrefs';
import { useFullTestLockOptional } from '../context/FullTestLockContext';
import { Brand } from './Brand';
import { MobileBottomNav } from './MobileBottomNav';
import { PAGE_COLUMN } from './PageBand';
import { SiteFooter } from './SiteFooter';
import { StudentAvatar } from './StudentAvatar';
import { buttonClass } from './ui/Button';

const MAIN_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/tests', label: 'Practice tests' },
  { to: '/review', label: 'Review' },
  { to: '/progress', label: 'Progress' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

function NavItem({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        clsx(
          'inline-flex min-h-[44px] items-center whitespace-nowrap rounded px-3 font-medium transition-colors',
          isActive ? 'bg-brand-tint text-brand' : 'text-ink-muted hover:bg-surface-deep hover:text-ink'
        )
      }
    >
      {children}
    </NavLink>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="btn btn-primary fixed left-4 top-2 z-50 -translate-y-20 focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}

export function AppShell({ children, studentFirstName, isAdmin, questionReportsNavVisible = false, onLogout }) {
  const { publicProfile } = useUserProfile();
  const testLocked = Boolean(useFullTestLockOptional()?.locked);
  const displayName = String(studentFirstName ?? '').trim() || 'Profile';

  const adminNav = [
    ...(isAdmin
      ? [
          { to: '/students', label: 'Students' },
          { to: '/browse', label: 'Question bank' },
          { to: '/add', label: 'Add question' },
        ]
      : []),
    ...(questionReportsNavVisible ? [{ to: '/question-reports', label: 'Reports' }] : []),
    ...(isAdmin && fontLabNavVisible() ? [{ to: '/font-lab', label: 'Fonts' }] : []),
  ];

  return (
    <div className="flex min-h-full flex-col">
      {/* A test in progress brings its own header, with the only way out. Keep <main> in the same
          place either way: moving it would restart the test inside it. */}
      {testLocked ? null : <SkipLink />}
      {testLocked ? null : (
        <header className="sticky top-0 z-40 border-b border-line bg-page">
          <div className={clsx(PAGE_COLUMN, 'flex min-h-[64px] items-center gap-4')}>
            <Link to="/" className="rounded" aria-label="SAT Summit home">
              <Brand />
            </Link>
            <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
              {MAIN_NAV.map((item) => (
                <NavItem key={item.to} to={item.to} end={item.end}>{item.label}</NavItem>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <NavLink to="/practice" className={buttonClass({ className: 'hidden sm:inline-flex' })}>
                Practice questions
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  clsx('flex min-h-[44px] items-center gap-2 rounded px-2 font-medium hover:bg-surface-deep', isActive && 'bg-brand-tint')
                }
              >
                <StudentAvatar avatarColor={publicProfile?.avatarColor} avatarSymbol={publicProfile?.avatarSymbol} size={32} rounded="rounded-full" />
                <span className="sr-only max-w-[8rem] truncate md:not-sr-only xl:max-w-[12rem]">{displayName}</span>
              </NavLink>
              <button type="button" onClick={onLogout} className={buttonClass({ variant: 'tertiary' })}>
                Log out
              </button>
            </div>
          </div>
          {adminNav.length ? (
            <nav className="border-t border-line bg-surface" aria-label="Instructor tools">
              <div className={clsx(PAGE_COLUMN, 'flex gap-1 overflow-x-auto py-1')}>
                {adminNav.map((item) => (
                  <NavItem key={item.to} to={item.to}>{item.label}</NavItem>
                ))}
              </div>
            </nav>
          ) : null}
        </header>
      )}

      <main id="main" tabIndex={-1} className={clsx('w-full flex-1 outline-none', !testLocked && 'app-main')}>
        <AdminProvider isAdmin={isAdmin}>{children}</AdminProvider>
      </main>

      {testLocked ? null : <SiteFooter loggedIn className="pb-16 lg:pb-0" />}
      {testLocked ? null : <MobileBottomNav />}
    </div>
  );
}

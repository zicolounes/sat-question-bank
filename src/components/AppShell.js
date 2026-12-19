import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { AdminProvider } from '../context/AdminContext';
import { useUserProfile } from '../context/UserProfileContext';
import { fontLabNavVisible } from '../fontLab/fontLabPrefs';
import { useFullTestLockOptional } from '../context/FullTestLockContext';
import { MobileBottomNav } from './MobileBottomNav';
import { StudentAvatar } from './StudentAvatar';

/** Main links. Profile is the avatar + name button on the right. */
const CORE_NAV = [
  { to: '/tests', label: 'Practice tests' },
  { to: '/progress', label: 'Progress' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/** One content band site-wide — wide enough to avoid empty side gutters on desktop. */
/** Content column: capped and centered so wide screens don't push everything to the left edge. */
const APP_CONTENT_MAX = 'max-w-[84rem]';

function ChromeSecondaryStrip({ ariaLabel, children, className }) {
  return (
    <div className={clsx('border-t border-rule/70 bg-canvas-dim', className)}>
      <nav
        className={clsx(
          'mx-auto flex items-center gap-x-4 overflow-x-auto px-4 py-2 sm:px-6 xl:gap-x-5',
          APP_CONTENT_MAX
        )}
        aria-label={ariaLabel}
      >
        {children}
      </nav>
    </div>
  );
}

/** Nav link for the light header: muted navy, full navy + blue underline when active. */
function NavItem({ to, children, end = false, subdued = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className="inline-flex min-h-[44px] items-center rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
    >
      {({ isActive }) => (
        <span
          data-active={isActive ? 'true' : 'false'}
          className={clsx(
            'nav-underline relative whitespace-nowrap py-1 type-nav-cta transition-colors',
            subdued && 'text-[13px]',
            isActive ? 'text-ink' : 'text-mist hover:text-ink'
          )}
        >
          {children}
        </span>
      )}
    </NavLink>
  );
}

/** Primary nav tab — only accent-filled control besides the logo tile. */
function PracticeNavTab({ id, className }) {
  return (
    <NavLink
      id={id}
      to="/practice"
      className={({ isActive }) =>
        clsx(
          'nav-practice-tab inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-lg px-4',
          'type-nav-cta leading-none preserve-brand-colors transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2',
          isActive && 'ring-2 ring-ink/20',
          className
        )
      }
    >
      Practice
      <span aria-hidden>
        →
      </span>
    </NavLink>
  );
}

export function AppShell({
  children,
  studentFirstName,
  isAdmin,
  questionReportsNavVisible = false,
  onLogout,
}) {
  const { publicProfile } = useUserProfile();
  const fullTestLock = useFullTestLockOptional();
  const testLocked = Boolean(fullTestLock?.locked);
  const activeTitle = publicProfile?.activeTitle;
  const displayName = String(studentFirstName ?? '').trim();
  const showAdminStrip =
    isAdmin || questionReportsNavVisible || (isAdmin && fontLabNavVisible());
  const brandKicker = isAdmin ? 'Instructor console' : 'by Lounes Learning';

  return (
    <div className="min-h-full overflow-x-clip">
      <header className="app-header sticky top-0 z-40">
        {/* Primary chrome row */}
        <div
          className={clsx(
            'mx-auto flex w-full items-center gap-3 px-4 py-2 sm:gap-5 sm:px-6 lg:gap-6',
            APP_CONTENT_MAX
          )}
        >
          <NavLink
            to="/"
            className="flex min-h-[44px] min-w-0 shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:gap-3"
          >
            <img
              src={`${process.env.PUBLIC_URL}/ss-logo-96.png`}
              alt=""
              width="40"
              height="40"
              className="h-10 w-10 shrink-0 rounded-lg"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-display text-[16px] leading-none tracking-tight text-ink sm:text-[18px]">
                SAT Summit
              </span>
              <span className="hidden text-[12px] font-medium leading-none text-mist sm:block">{brandKicker}</span>
            </div>
          </NavLink>

          {testLocked ? (
            <nav
              className="hidden min-w-0 flex-1 items-center gap-4 lg:flex"
              aria-label="Test lock"
            >
              <span className="type-nav-cta text-mist">
                Practice test in progress
              </span>
              <button
                type="button"
                onClick={() => fullTestLock?.promptLeaveTest?.()}
                className="chrome-ghost-btn"
              >
                Leave test…
              </button>
            </nav>
          ) : (
            <nav
              className="hidden min-w-0 flex-1 items-center gap-x-4 gap-y-1 lg:flex xl:gap-x-5"
              aria-label="Main"
            >
              <NavItem to="/" end>
                Home
              </NavItem>
              <PracticeNavTab id="sat-nav-practice" />
              {CORE_NAV.map(({ to, label }) => (
                <NavItem key={to} to={to}>
                  {label}
                </NavItem>
              ))}
            </nav>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            {!testLocked ? (
              <NavLink
                to="/profile"
                title="Your profile"
                aria-label="Your profile"
                className={({ isActive }) =>
                  clsx(
                    'inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg px-1.5 text-[15px] font-semibold leading-tight text-ink transition-colors sm:px-2',
                    'hover:bg-lagoon-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink',
                    isActive && 'bg-lagoon-soft'
                  )
                }
              >
                <StudentAvatar
                  avatarColor={publicProfile?.avatarColor}
                  avatarSymbol={publicProfile?.avatarSymbol}
                  size={30}
                  rounded="rounded-md"
                />
                <span className="hidden max-w-[9rem] truncate md:block">{displayName || 'Profile'}</span>
                {activeTitle ? (
                  <span className="chrome-title-badge hidden whitespace-nowrap xl:inline-block">{activeTitle}</span>
                ) : null}
              </NavLink>
            ) : null}

            <button type="button" onClick={onLogout} className="chrome-ghost-btn">
              Log out
            </button>
          </div>
        </div>

        {!testLocked && showAdminStrip ? (
          <ChromeSecondaryStrip ariaLabel="Instructor tools" className="hidden lg:block">
            {isAdmin ? (
              <>
                <NavItem to="/students" subdued>
                  Students
                </NavItem>
                <NavItem to="/browse" subdued>
                  Browse
                </NavItem>
                <NavItem to="/add" subdued>
                  Add
                </NavItem>
              </>
            ) : null}
            {questionReportsNavVisible ? (
              <NavItem to="/question-reports" subdued>
                Reports
              </NavItem>
            ) : null}
            {isAdmin && fontLabNavVisible() ? (
              <NavItem to="/font-lab" subdued>
                Fonts
              </NavItem>
            ) : null}
          </ChromeSecondaryStrip>
        ) : null}

        {testLocked ? (
          <nav className="border-t border-rule/70 lg:hidden" aria-label="Test lock">
            <div
              className={clsx(
                'mx-auto flex w-full items-center justify-between gap-3 px-4 py-2 sm:px-6',
                APP_CONTENT_MAX
              )}
            >
              <span className="text-sm text-mist">Practice test in progress</span>
              <button
                type="button"
                onClick={() => fullTestLock?.promptLeaveTest?.()}
                className="chrome-ghost-btn shrink-0"
              >
                Leave test…
              </button>
            </div>
          </nav>
        ) : showAdminStrip ? (
          <ChromeSecondaryStrip ariaLabel="Instructor tools" className="lg:hidden">
            {isAdmin ? (
              <>
                <NavItem to="/students" subdued>
                  Students
                </NavItem>
                <NavItem to="/browse" subdued>
                  Browse
                </NavItem>
                <NavItem to="/add" subdued>
                  Add
                </NavItem>
              </>
            ) : null}
            {questionReportsNavVisible ? (
              <NavItem to="/question-reports" subdued>
                Reports
              </NavItem>
            ) : null}
            {isAdmin && fontLabNavVisible() ? (
              <NavItem to="/font-lab" subdued>
                Fonts
              </NavItem>
            ) : null}
          </ChromeSecondaryStrip>
        ) : null}

      </header>

      <main className="app-main app-main--with-mobile-nav w-full bg-canvas-dim">
        <AdminProvider isAdmin={isAdmin}>{children}</AdminProvider>
      </main>

      {!testLocked ? <MobileBottomNav /> : null}

      <footer className="band-bleed hidden border-t border-rule/70 bg-white lg:block">
        <div
          className={clsx(
            'mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6',
            APP_CONTENT_MAX
          )}
        >
          <div className="kicker">SAT Summit · Lounes Learning · {new Date().getFullYear()}</div>
          <div className="kicker">
            {isAdmin ? 'Built for focused reps · Firebase' : 'Built for focused SAT practice'}
          </div>
        </div>
      </footer>
    </div>
  );
}

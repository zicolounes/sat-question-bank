import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { Icon } from './ui/Icon';

const TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/practice', label: 'Practice', icon: 'pencil' },
  { to: '/tests', label: 'Tests', icon: 'clipboard' },
  { to: '/review', label: 'Review', icon: 'redo' },
  { to: '/progress', label: 'Progress', icon: 'chart' },
];

/** Phones and tablets. Leaderboard is in the footer, Profile in the header. */
export function MobileBottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-page pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Main"
    >
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ to, label, icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex min-h-[56px] flex-col items-center justify-center gap-1 text-sm',
                  isActive ? 'bg-brand-tint font-bold text-brand' : 'font-medium text-ink-muted'
                )
              }
            >
              <Icon name={icon} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

const TABS = [
  { to: '/', label: 'Home', end: true },
  { to: '/practice', label: 'Practice', accent: true },
  { to: '/tests', label: 'Tests' },
  { to: '/progress', label: 'Progress' },
  { to: '/profile', label: 'Profile' },
];

/** Thumb-friendly nav — mobile / tablet only; desktop uses header chrome. */
export function MobileBottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Main"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map(({ to, label, end, accent }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex min-h-[3.25rem] flex-col items-center justify-center gap-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink"
          >
            {({ isActive }) => (
              <>
                <span
                  className={clsx(
                    'text-[12px] font-semibold',
                    isActive ? 'text-ink' : accent ? 'text-cornflower-ink' : 'text-mist'
                  )}
                >
                  {label}
                </span>
                <span
                  className={clsx(
                    'h-1 w-6 rounded-full transition-opacity',
                    isActive ? 'bg-cornflower opacity-100' : 'opacity-0'
                  )}
                  aria-hidden
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

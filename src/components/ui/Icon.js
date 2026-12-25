import clsx from 'clsx';

/* One set, one stroke weight (1.75 on a 24 grid). Use at 16, 20 or 24px. */
const PATHS = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chevronLeft: <path d="M14.5 6l-6 6 6 6" />,
  chevronRight: <path d="M9.5 6l6 6-6 6" />,
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  chevronUp: <path d="M6 14.5l6-6 6 6" />,
  bookmark: <path d="M7 4h10v16l-5-4-5 4z" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M9.9 5.8A9 9 0 0112 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 01-2.7 3.4M6.2 7.4A16.6 16.6 0 002.500 12S6 18.500 12 18.500a9 9 0 004-.9" />
      <path d="M4 4l16 16" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01" />
    </>
  ),
  reference: (
    <>
      <path d="M4 20L20 20 4 4z" />
      <path d="M8 16h4l-4-4z" />
    </>
  ),
  strike: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M3 12h18" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v4.500M12 17.250v.01" />
    </>
  ),
  minus: <path d="M6 12h12" />,
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  pencil: <path d="M4 20l1-4.500L16 4.500 19.500 8 8.500 19z" />,
  clipboard: (
    <>
      <path d="M6 5h12v16H6z" />
      <path d="M9 3h6v4H9zM9 12h6M9 16h4" />
    </>
  ),
  redo: <path d="M19 12a7 7 0 11-2.300-5.200M19 4v4h-4" />,
  chart: <path d="M4 20h16M4 16h4v-4h5V8h4V5h3" />,
};

export function Icon({ name, size = 20, className, filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={clsx('shrink-0', className)}
    >
      {PATHS[name]}
    </svg>
  );
}

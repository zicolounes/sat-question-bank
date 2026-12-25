import clsx from 'clsx';

export const PAGE_COLUMN = 'mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8';

/** Centered page column (use on standard pages). */
export function PageContent({ children, className }) {
  return <div className={clsx(PAGE_COLUMN, 'py-8 lg:py-12', className)}>{children}</div>;
}

/** Page title, one line of explanation, and the page's main action beside it. */
export function PageIntro({ title, sub, actions, children }) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-prose">
          <h1 className="text-4xl">{title}</h1>
          {sub ? <p className="mt-3 text-lg text-ink-muted">{sub}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}

const TONES = {
  light: 'bg-page',
  tint: 'bg-surface',
  teal: 'on-teal bg-brand text-white',
};
const SPACE = {
  intro: 'pb-8 pt-8 lg:pb-8 lg:pt-12',
  normal: 'py-12',
  roomy: 'py-16 lg:py-24',
  tight: 'pb-12 pt-0',
};

/** Full-width background row with its content in the page column. At most one teal band per page. */
export function PageBand({ tone = 'light', space, flushTop = false, children, className, ...props }) {
  return (
    <section className={clsx('band-bleed', TONES[tone] ?? TONES.tint, className)} {...props}>
      <div className={clsx(PAGE_COLUMN, SPACE[space ?? (flushTop ? 'intro' : 'normal')])}>{children}</div>
    </section>
  );
}

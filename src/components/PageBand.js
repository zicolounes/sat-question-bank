import clsx from 'clsx';
import { GridPattern } from './ui/GridPattern';

/** Content column: capped and centered so wide screens don't push everything to the left edge. */
export const PAGE_CONTENT_MAX = 'max-w-[76rem]';

/** Centered page column (use on standard pages). */
export function PageContent({ children, className }) {
  return (
    <div
      className={clsx(
        'mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-8',
        PAGE_CONTENT_MAX,
        className
      )}
    >
      {children}
    </div>
  );
}

/** Teal + blue + green mark above headings (same as Home). */
export function AccentMark({ className }) {
  return (
    <div aria-hidden data-accent-mark className={clsx('flex items-center gap-1.5', className)}>
      <span className="h-1.5 w-7 rounded-full bg-lagoon" />
      <span className="h-1.5 w-3 rounded-full bg-cornflower" />
      <span className="h-1.5 w-3 rounded-full bg-sage" />
    </div>
  );
}

/** Page masthead: accent mark, big serif title, optional subtitle and trailing actions. (`kicker` is accepted but not shown.) */
// eslint-disable-next-line no-unused-vars
export function PageIntro({ kicker, title, sub, actions, children }) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <AccentMark className="mb-4" />
          {title ? (
            <h1 className="text-balance font-display text-[2.5rem] leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              {title}
            </h1>
          ) : null}
          {sub ? <p className="mt-3 max-w-2xl text-lg leading-relaxed text-mist">{sub}</p> : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}

/**
 * Full-viewport background row; inner content stays in the page column.
 * Same look as Home: white or a very light tint, no dark bands. The top band of a page
 * (`flushTop`) gets the faint dashed teal grid. `navy` is kept as a name for the top band.
 */
export function PageBand({ tone = 'light', children, className, flushTop = false }) {
  const tint = tone === 'dark' || tone === 'deep';
  const green = tone === 'green';
  return (
    <section
      className={clsx(
        'band-bleed',
        flushTop && 'relative isolate overflow-hidden',
        green ? 'band-green bg-sage' : tint ? 'bg-[#F7F9FD]' : 'bg-white',
        className
      )}
    >
      {flushTop ? (
        <GridPattern
          width={30}
          height={30}
          x={-1}
          y={-1}
          strokeDasharray="4 2"
          className="-z-10 stroke-lagoon/[0.18] [mask-image:radial-gradient(ellipse_70%_90%_at_30%_30%,white_20%,transparent)]"
        />
      ) : null}
      <div
        className={clsx(
          'relative mx-auto w-full px-4 sm:px-6 lg:px-8',
          PAGE_CONTENT_MAX,
          flushTop ? 'pb-8 pt-10 sm:pb-10 sm:pt-14' : 'py-8 sm:py-10'
        )}
      >
        {children}
      </div>
    </section>
  );
}

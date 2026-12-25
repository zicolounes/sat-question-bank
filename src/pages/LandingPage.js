import React from 'react';
import clsx from 'clsx';
import { AuthForm } from '../components/AuthForm';
import { Brand } from '../components/Brand';
import { PAGE_COLUMN, PageBand } from '../components/PageBand';
import { SiteFooter } from '../components/SiteFooter';
import { Button } from '../components/ui/Button';

/** Off until there is real student proof to show. Replace the placeholder text, then turn it on. */
const SHOW_PROOF = false;

function Shot({ name, alt, width, height, eager = false, className }) {
  return (
    <picture>
      <source media="(max-width: 639px)" srcSet={`/landing/${name}-phone.webp`} width={390} height={640} />
      <img
        src={`/landing/${name}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        className={clsx('h-auto w-full rounded-card border border-line bg-page', className)}
      />
    </picture>
  );
}

/** How Module 1 decides Module 2, drawn with the logo's foot-and-slope line. */
function ModuleFork() {
  return (
    <svg viewBox="0 0 520 250" className="w-full" role="img" aria-label="Module 1 leads up to a harder Module 2 or along to an easier Module 2.">
      <g fill="none" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M250 180H500" className="stroke-line-control" />
        <path d="M10 180H250L320 70H500" className="stroke-brand" />
      </g>
      <g className="fill-ink" fontWeight="700" fontSize="20">
        <text x="10" y="156">Module 1</text>
        <text x="330" y="48">Harder Module 2</text>
        <text x="330" y="218">Easier Module 2</text>
      </g>
    </svg>
  );
}

const FAQ = [
  [
    'Who can use it?',
    'Anyone 13 or older. It’s free, and you don’t need to be tutored by Lounes Learning. If you do have a Lounes Learning tutor, they can see your practice and plan sessions around it.',
  ],
  [
    'Are these real SAT scores?',
    'No. After a test you get an estimated range, worked out from your answers and how hard each question was. Only College Board can give you a real score.',
  ],
  [
    'Can I use it on my phone?',
    'Yes. Short sets work well on a phone. Take full tests on a laptop or tablet, because that’s what you’ll use on test day.',
  ],
  [
    'What happens if I close a test halfway?',
    'Open it again on the same device and you’re back on the question you left. The clock keeps running, so don’t wait long.',
  ],
];

/** Logged-out home page, with log in and sign up on it. */
export function LandingPage({ onAuthenticated }) {
  const [mode, setMode] = React.useState('login');
  const formRef = React.useRef(null);

  function openForm(next) {
    setMode(next);
    window.setTimeout(() => {
      const field = formRef.current?.querySelector('input');
      field?.scrollIntoView({ block: 'center' });
      field?.focus({ preventScroll: true });
    }, 0);
  }

  return (
    <div className="flex min-h-full flex-col">
      <a href="#main" className="btn btn-primary fixed left-4 top-2 z-50 -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>
      <header className="on-teal bg-brand text-white">
        <div className={clsx(PAGE_COLUMN, 'flex min-h-[72px] items-center justify-between gap-4')}>
          <Brand onTeal sub="by Lounes Learning" />
          <a
            href="#account"
            className="btn text-white underline underline-offset-4 hover:bg-brand-hover lg:hidden"
            onClick={() => openForm('login')}
          >
            Log in
          </a>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <section className="on-teal bg-brand text-white">
          <div className={clsx(PAGE_COLUMN, 'grid gap-x-16 gap-y-12 pb-32 pt-8 lg:grid-cols-12 lg:items-center lg:pt-12')}>
            <div className="lg:col-span-7">
              <h1 className="text-5xl">Find the SAT skill that&apos;s costing you points</h1>
              <p className="mt-6 max-w-xl text-xl">
                Take a timed test that adapts like the real one. SAT Summit shows you your weakest skill, then gives
                you questions on exactly that. Free, from the tutors at Lounes Learning.
              </p>
              <Button size="lg" className="mt-8" onClick={() => openForm('signup')}>
                Create a free account
              </Button>
            </div>
            <div ref={formRef} id="account" className="off-teal rounded-card bg-page p-6 text-ink shadow-dialog sm:p-8 lg:col-span-5">
              <AuthForm onAuthenticated={onAuthenticated} mode={mode} onModeChange={setMode} />
            </div>
          </div>
        </section>

        {/* flow-root keeps the negative margin inside, so the screenshot rides up over the teal. */}
        <PageBand space="tight" className="flow-root">
          <figure className="relative -mt-20">
            <Shot
              name="test"
              eager
              width={1280}
              height={760}
              className="shadow-popover"
              alt="A Reading and Writing question in a practice test: passage on the left, question and four answers on the right, countdown at the top."
            />
            <figcaption className="mt-4 max-w-prose text-ink-muted">
              A question in a practice test. You can hide the timer, cross out answers and mark questions for later,
              the way you will on test day.
            </figcaption>
          </figure>
        </PageBand>

        <PageBand tone="tint" space="roomy">
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <h2 className="text-4xl">Your first module decides your second</h2>
              <p className="mt-4 text-lg">
                Reading and Writing has 2 modules, and so does Math. Get 18 of 27 right in the first Reading and
                Writing module, or 15 of 22 in Math, and the second one is harder.
              </p>
              <p className="mt-4 text-lg">
                That&apos;s good news. The harder module is how you reach the highest scores, so careful work early
                on pays off twice.
              </p>
              <p className="mt-4 text-sm text-ink-muted">
                These cutoffs are ours. College Board doesn&apos;t publish the real ones.
              </p>
            </div>
            <div className="lg:col-span-7">
              <ModuleFork />
            </div>
          </div>
        </PageBand>

        <PageBand space="roomy">
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:items-center">
            <figure className="lg:col-span-8">
              <Shot
                name="practice"
                width={1040}
                height={760}
                alt="A Math practice question after answering, with the right answer marked and the steps explained."
              />
            </figure>
            <div className="lg:col-span-4">
              <h2 className="text-3xl">See why, right after you answer</h2>
              <p className="mt-4 text-lg">
                Practice sets explain each answer as you go. Choose from more than 450 questions by section, topic,
                skill and difficulty.
              </p>
              <p className="mt-4 text-lg">Miss one and it waits for you in Review for 30 days.</p>
            </div>
          </div>
        </PageBand>

        {SHOW_PROOF ? (
          <PageBand space="tight">
            {/* TODO(zico): real proof goes here, such as a named student's words or result, shared with consent. */}
            <div className="border-y-2 border-dashed border-line-control py-8">
              <p className="text-lg text-ink-muted">
                TODO(zico): real proof from a student goes here. First name, grade, and what changed.
              </p>
            </div>
          </PageBand>
        ) : null}

        <PageBand tone="tint">
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
            <h2 className="text-3xl lg:col-span-4">Questions students and parents ask</h2>
            <dl className="divide-y divide-line lg:col-span-8">
              {FAQ.map(([q, a]) => (
                <div key={q} className="py-6 first:pt-0 last:pb-0">
                  <dt className="text-xl font-bold">{q}</dt>
                  <dd className="mt-2 max-w-prose text-ink-muted">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </PageBand>
      </main>
      <SiteFooter />
    </div>
  );
}

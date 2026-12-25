import { PageBand, PageIntro } from '../components/PageBand';

const EMAIL = 'info@louneslearning.com';
const Mail = () => (
  <a className="link" href={`mailto:${EMAIL}`}>
    {EMAIL}
  </a>
);

function Legal({ title, sub, sections }) {
  return (
    <>
      <PageBand space="intro">
        <PageIntro title={title} sub={sub} />
        {/* TODO(zico): have these pages checked before launch, then delete this line and add the date. */}
        <p className="mt-6 text-ink-muted">TODO(zico): draft. Check this page and add the date it takes effect.</p>
      </PageBand>
      <PageBand space="tight">
        <div className="space-y-8">
          {sections.map(([heading, body]) => (
            <section key={heading} className="grid gap-x-12 gap-y-2 border-t border-line pt-6 lg:grid-cols-12">
              <h2 className="text-xl lg:col-span-4">{heading}</h2>
              <div className="max-w-prose space-y-3 lg:col-span-8">{body}</div>
            </section>
          ))}
        </div>
      </PageBand>
    </>
  );
}

/** Written from what the code stores. Keep it in step with src/lib/firebase.js and userProfile.js. */
export function PrivacyPage() {
  return (
    <Legal
      title="Privacy"
      sub="What SAT Summit stores about you, who can see it, and how to have it removed."
      sections={[
        [
          'What we store',
          <>
            <p>Your name and email. If you log in with Google, also the link to your Google profile picture.</p>
            <p>
              Each question you answer: what you picked, whether it was right, when, and how long it took. We use it
              to show your progress and choose what to practice next.
            </p>
            <p>Your avatar, XP, level and badges, and any problem you report with a question.</p>
          </>,
        ],
        [
          'What stays on your device',
          <p>
            Practice test scores and results are saved in the browser you took the test in. Clearing your browser
            data deletes them. The answers themselves are also saved to your account.
          </p>,
        ],
        [
          'Who can see it',
          <>
            <p>The Lounes Learning instructor account can see your name, email, answers and results.</p>
            <p>
              Other students can see your display name, avatar, title, level, XP and practice totals. You can change your
              display name in your profile.
            </p>
          </>,
        ],
        [
          'Other companies involved',
          <>
            <p>Accounts and data are kept with Google Firebase.</p>
            <p>
              The Calculator button in Math tests opens Desmos, a separate website with its own privacy policy. We
              don&apos;t send it anything about you.
            </p>
          </>,
        ],
        [
          'Having your data removed',
          <>
            <p>
              Email <Mail /> from the address on your account and ask.
            </p>
            <p className="text-ink-muted">
              TODO(zico): how long you keep data, how fast you delete it, and your rule for students under 13.
            </p>
          </>,
        ],
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <Legal
      title="Terms"
      sub="The short version: practice honestly, keep the questions here, and treat scores as estimates."
      sections={[
        [
          'Your account',
          <p>Use your own name or a nickname that isn&apos;t offensive, and keep your password to yourself.</p>,
        ],
        [
          'The questions',
          <p>Use them for your own practice. Don&apos;t copy, post or sell them.</p>,
        ],
        [
          'Scores',
          <p>
            Scores here are our estimates. They don&apos;t predict or guarantee what College Board will give you.
          </p>,
        ],
        [
          'College Board',
          <p>
            SAT is a trademark of College Board, which isn&apos;t affiliated with SAT Summit and doesn&apos;t endorse
            it.
          </p>,
        ],
        [
          'Questions about these terms',
          <>
            <p>
              Email <Mail />.
            </p>
            <p className="text-ink-muted">TODO(zico): add the business’s legal name and which state’s law applies.</p>
          </>,
        ],
      ]}
    />
  );
}

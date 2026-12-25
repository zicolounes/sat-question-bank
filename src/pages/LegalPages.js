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
        <p className="mt-6 text-ink-muted">Takes effect TODO(zico): launch date.</p>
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
          'Who runs SAT Summit',
          <p>
            Zachariah Lounes, a tutor at Lounes Learning. “We” on this page means Zachariah. Write to <Mail /> with any
            question about your data.
          </p>,
        ],
        [
          'Children under 13',
          <p>
            SAT Summit isn&apos;t for children under 13. Everyone has to confirm they&apos;re 13 or older to make an
            account, and we don&apos;t knowingly collect data from anyone younger. If you think a child under 13 has an
            account, email us and we&apos;ll delete it.
          </p>,
        ],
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
          <>
            <p>
              Practice test scores and results are saved in the browser you took the test in. Clearing your browser
              data deletes them. The answers themselves are also saved to your account.
            </p>
            <p>
              To load faster, your browser also keeps a copy of the questions and of your last 30 days of answers.
              Logging out deletes the copy of your answers.
            </p>
          </>,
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
          'How long we keep it, and deleting it',
          <>
            <p>
              We keep your data until you ask us to delete it. Email <Mail /> from the address on your account, and
              we&apos;ll delete your account and its data within 30 days.
            </p>
            <p>Practice tests saved in your own browser are yours to clear.</p>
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
          'Who you’re agreeing with',
          <p>
            SAT Summit is run by Zachariah Lounes. These terms are an agreement between you and Zachariah. Lounes
            Learning is the name Zachariah tutors under, not a registered company.
          </p>,
        ],
        ['Who can use it', <p>Anyone 13 or older. It&apos;s free.</p>],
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
          'Law and contact',
          <p>
            Virginia law applies to these terms. Email <Mail /> with any questions.
          </p>,
        ],
      ]}
    />
  );
}

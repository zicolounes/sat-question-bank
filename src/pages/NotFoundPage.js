import { Link } from 'react-router-dom';
import { PageBand, PageIntro } from '../components/PageBand';
import { buttonClass } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <PageBand space="intro">
      <PageIntro title="We can't find that page" sub="The link may be old or mistyped." />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className={buttonClass()}>
          Go to Home
        </Link>
        <Link to="/practice" className={buttonClass({ variant: 'secondary' })}>
          Practice questions
        </Link>
      </div>
    </PageBand>
  );
}

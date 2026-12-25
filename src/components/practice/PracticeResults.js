import { plural, sectionName } from '../../lib/labels';
import { Button } from '../ui/Button';
import { Meter } from '../ui/Meter';
import { Notice } from '../ui/Notice';

/** End of a set: the score, what to do next, and accuracy by topic. */
export function PracticeResults({ correct, total, domains, xp, levelUp, missCount, onRetryMisses, onPracticeWeakest, onNewSet }) {
  const ranked = [...domains].sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
  const weakest = ranked[0] && ranked[0].correct < ranked[0].total ? ranked[0] : null;

  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="text-5xl">
          {correct} of {total} right
        </h1>
        <p className="mt-4 max-w-prose text-lg text-ink-muted">
          {missCount
            ? `Try the ${missCount === 1 ? 'question' : `${missCount} questions`} you missed again while the explanations are fresh.`
            : 'You got every question right. Try a harder set next.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {missCount ? (
            <Button size="lg" onClick={onRetryMisses}>
              Retry what you missed
            </Button>
          ) : null}
          <Button size="lg" variant={missCount ? 'secondary' : 'primary'} onClick={onNewSet}>
            Pick a new set
          </Button>
        </div>
        {levelUp ? (
          <Notice tone="success" className="mt-8">
            You reached level {levelUp.to}.
          </Notice>
        ) : null}
        {xp ? <p className="mt-6 text-ink-muted">You earned {xp.toLocaleString()} XP.</p> : null}
      </div>

      <div className="lg:col-span-5">
        <h2 className="text-xl">By topic</h2>
        <ul className="mt-4 space-y-4">
          {ranked.map((d) => (
            <li key={`${d.subject}|${d.domain}`}>
              <div className="flex justify-between gap-4">
                <span>
                  {d.domain}
                  <span className="block text-sm text-ink-muted">{sectionName(d.subject)}</span>
                </span>
                <span className="shrink-0 font-bold tabular-nums">
                  {d.correct} of {d.total}
                </span>
              </div>
              <Meter value={d.correct} max={d.total} tone={d.subject === 'Math' ? 'math' : 'reading'} className="mt-2" />
            </li>
          ))}
        </ul>
        {weakest ? (
          <Button variant="tertiary" className="-mx-2 mt-4 !whitespace-normal text-left" onClick={() => onPracticeWeakest(weakest)}>
            Practice {plural(Math.min(10, Math.max(1, total)), 'more question')} on {weakest.domain}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

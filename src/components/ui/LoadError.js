import { Button } from './Button';

/** Something didn't load. The browser console has the technical reason. */
export function LoadError({ title }) {
  return (
    <div role="alert" className="max-w-prose">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-3 text-lg text-ink-muted">
        Check your connection and try again. If it keeps happening, tell your tutor.
      </p>
      <Button className="mt-6" onClick={() => window.location.reload()}>
        Reload the page
      </Button>
    </div>
  );
}

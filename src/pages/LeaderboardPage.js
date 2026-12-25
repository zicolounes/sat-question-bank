import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { PageBand, PageIntro } from '../components/PageBand';
import { StudentAvatar } from '../components/StudentAvatar';
import { buttonClass } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { Meter } from '../components/ui/Meter';
import { practiceHref } from '../lib/labels';
import { fetchLeaderboardTop, syncProgressionFromXp } from '../lib/userProfile';

export function LeaderboardPage({ studentId }) {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        if (studentId) {
          await syncProgressionFromXp(studentId).catch(() => {});
        }
        const list = await fetchLeaderboardTop(60);
        if (!cancelled) setRows(list);
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  return <LeaderboardView rows={rows} loading={loading} error={error} studentId={studentId} />;
}

/** Leaderboard body; takes loaded rows so it can render without Firestore. */
export function LeaderboardView({ rows, loading, error, studentId }) {
  const list = rows ?? [];
  const topXp = Math.max(1, Number(list[0]?.xp) || 0);
  const myIndex = list.findIndex((r) => r.id === studentId);
  const me = myIndex >= 0 ? list[myIndex] : null;
  const ahead = myIndex > 0 ? list[myIndex - 1] : null;
  const gap = me && ahead ? Math.max(0, (Number(ahead.xp) || 0) - (Number(me.xp) || 0)) : 0;
  const fmt = (n) => (Number(n) || 0).toLocaleString();
  const name = (r) => r.displayName || 'Student';

  if (error) {
    return (
      <PageBand space="intro">
        <LoadError title="We couldn't load the leaderboard" />
      </PageBand>
    );
  }

  return (
    <>
      <PageBand space="intro">
        <PageIntro
          title={me ? `You're number ${myIndex + 1} of ${list.length}` : 'Leaderboard'}
          sub={
            !me
              ? 'Students ranked by XP, which you earn by answering questions right and finishing practice sets.'
              : ahead
                ? `${fmt(gap)} XP to catch ${name(ahead)}. You earn XP by answering questions right and finishing practice sets.`
                : 'You have the most XP. You earn it by answering questions right and finishing practice sets.'
          }
          actions={
            <Link to={practiceHref({ count: 10 })} state={{ startNow: true }} className={buttonClass()}>
              Practice 10 questions
            </Link>
          }
        />
      </PageBand>
      <PageBand space="tight">
        {loading ? (
          <div className="space-y-3">
            <p className="sr-only" role="status">
              Loading the leaderboard
            </p>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-16 w-full" />
            ))}
          </div>
        ) : list.length ? (
          <ol className="divide-y divide-line border-y border-line">
            {list.map((r, i) => {
              const isYou = r.id === studentId;
              return (
                <li
                  key={r.id}
                  className={clsx(
                    'grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-4 px-2 py-3 md:grid-cols-[3rem_minmax(0,5fr)_minmax(0,4fr)_8rem] md:px-4',
                    isYou && 'bg-brand-tint'
                  )}
                >
                  <span className={clsx('tabular-nums', i < 3 ? 'text-2xl font-bold' : 'text-ink-muted')}>{i + 1}</span>
                  <span className="flex min-w-0 items-center gap-3">
                    <StudentAvatar avatarColor={r.avatarColor} avatarSymbol={r.avatarSymbol} size={40} rounded="rounded-full" />
                    <span className="min-w-0">
                      <span className="block truncate font-bold">
                        {name(r)}
                        {isYou ? ' (you)' : ''}
                      </span>
                      <span className="block truncate text-sm text-ink-muted">
                        Level {r.level ?? 1}
                        {r.activeTitle ? `, ${r.activeTitle}` : ''}
                      </span>
                    </span>
                  </span>
                  <span className="hidden md:block">
                    <Meter value={Number(r.xp) || 0} max={topXp} />
                  </span>
                  <span className="text-right font-bold tabular-nums">{fmt(r.xp)} XP</span>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-lg text-ink-muted">No one is ranked yet. Answer a question to be first.</p>
        )}
      </PageBand>
    </>
  );
}

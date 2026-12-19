import React from 'react';
import clsx from 'clsx';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { PageBand, PageIntro } from '../components/PageBand';
import { SectionHeading } from '../components/dashboard/HomeSections';
import { fetchLeaderboardTop, syncProgressionFromXp } from '../lib/userProfile';
import { StudentAvatar } from '../components/StudentAvatar';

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
  const podium = list.slice(0, 3);
  const rest = list.slice(3);
  const fmt = (n) => (Number(n) || 0).toLocaleString();
  const name = (r) => r.displayName || 'Student';

  return (
    <div className="pb-0">
      <PageBand tone="navy" flushTop>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-12">
          <PageIntro
            title="Leaderboard"
            sub="Students ranked by total XP. Earn XP by answering questions and finishing challenges."
          />
          {me ? (
            <div className="rounded-2xl border border-rule bg-white px-6 py-5">
              <div className="text-sm font-medium text-mist">Your rank</div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-display text-5xl leading-none text-lagoon">#{myIndex + 1}</span>
                <span className="text-sm text-mist">
                  of {list.length} · {fmt(me.xp)} XP · Level {me.level ?? 1}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink">
                {ahead
                  ? `${fmt(gap)} XP to pass ${name(ahead)} for #${myIndex}.`
                  : "You're in first place. Keep it up."}
              </p>
            </div>
          ) : null}
        </div>
      </PageBand>

      {loading || error || !list.length ? (
      <PageBand tone="dark">
        {loading ? (
          <Card className="p-8">
            <div className="flex items-center gap-3 text-sm text-mist">
              <Spinner />
              <span>Loading ranks</span>
            </div>
          </Card>
        ) : error ? (
          <Card className="p-6">
            <div className="font-semibold text-ink">Couldn&apos;t load the leaderboard</div>
            <div className="mt-2 text-sm text-mist">{String(error?.message ?? error)}</div>
          </Card>
        ) : (
          <Card className="px-6 py-10 text-center text-base text-mist">
            No one is ranked yet. Answer a question to appear here.
          </Card>
        )}
      </PageBand>
      ) : (
        <>
          <PageBand tone="teal">
            <SectionHeading title="Top three" />
            <ol className="grid gap-4 sm:grid-cols-3 sm:items-end">
              {podium.map((r, i) => {
                const isYou = r.id === studentId;
                return (
                  <li
                    key={r.id}
                    className={clsx(
                      // On wider screens show 2nd, 1st, 3rd with 1st raised in the middle.
                      i === 0 ? 'sm:order-2' : i === 1 ? 'sm:order-1' : 'sm:order-3'
                    )}
                  >
                    <Card
                      className={clsx(
                        'flex items-center gap-4 px-5 py-4 sm:flex-col sm:gap-0 sm:text-center',
                        i === 0 ? 'ring-2 ring-pop sm:py-8' : 'sm:py-6',
                        isYou && 'bg-accent-soft'
                      )}
                    >
                      <span
                        className={clsx(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold sm:mb-3',
                          i === 0 ? 'bg-pop text-pop-on' : 'bg-lagoon text-white'
                        )}
                      >
                        {i + 1}
                      </span>
                      <StudentAvatar
                        avatarColor={r.avatarColor}
                        avatarSymbol={r.avatarSymbol}
                        size={i === 0 ? 72 : 56}
                        rounded="rounded-md"
                        title={name(r)}
                      />
                      <div className="min-w-0 flex-1 sm:w-full sm:flex-none">
                      <div className="max-w-full truncate font-display text-xl text-ink sm:mt-3">
                        {name(r)}
                        {isYou ? <span className="ml-1.5 text-sm font-semibold text-accent">(you)</span> : null}
                      </div>
                      <div className="text-sm font-medium text-pop-ink sm:mt-0.5 sm:h-5">{r.activeTitle || ''}</div>
                      </div>
                      <div className="shrink-0 text-right sm:mt-3 sm:text-center">
                        <div className={clsx('font-display text-xl sm:text-[1.75rem]', i === 0 ? 'text-pop-ink' : 'text-ink')}>{fmt(r.xp)} XP</div>
                        <div className="text-sm text-mist">Level {r.level ?? 1}</div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ol>
          </PageBand>

          {rest.length ? (
            <PageBand tone="dark">
              <SectionHeading title="Everyone else" sub="Fourth place and down, by total XP." />
              <Card className="overflow-hidden">
                <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_5.5rem] items-center gap-4 border-b border-rule px-5 py-3 text-[13px] font-semibold text-mist sm:grid-cols-[2.5rem_minmax(0,16rem)_minmax(0,1fr)_4rem_5.5rem] sm:px-6">
                  <span>Rank</span>
                  <span>Student</span>
                  <span className="hidden sm:block">XP compared with first place</span>
                  <span className="hidden text-right sm:block">Level</span>
                  <span className="text-right">XP</span>
                </div>
                <ol className="divide-y divide-rule">
                  {rest.map((r, j) => {
                    const rank = j + 4;
                    const isYou = r.id === studentId;
                    return (
                      <li
                        key={r.id}
                        className={clsx(
                          'grid grid-cols-[2.5rem_minmax(0,1fr)_5.5rem] items-center gap-4 px-5 py-3 sm:grid-cols-[2.5rem_minmax(0,16rem)_minmax(0,1fr)_4rem_5.5rem] sm:px-6',
                          isYou ? 'bg-accent-soft' : 'hover:bg-canvas-dim'
                        )}
                      >
                        <span className="text-base font-semibold text-mist">{rank}</span>
                        <div className="flex min-w-0 items-center gap-3">
                          <StudentAvatar
                            avatarColor={r.avatarColor}
                            avatarSymbol={r.avatarSymbol}
                            size={36}
                            rounded="rounded"
                            title={name(r)}
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-ink">
                              {name(r)}
                              {isYou ? <span className="ml-1.5 text-sm text-accent">(you)</span> : null}
                            </div>
                            {r.activeTitle ? <div className="truncate text-[13px] font-medium text-pop-ink">{r.activeTitle}</div> : null}
                          </div>
                        </div>
                        <div className="hidden h-1.5 overflow-hidden rounded-full bg-canvas-deep sm:block">
                          <div
                            className={clsx('h-1.5 rounded-full', isYou ? 'bg-accent' : 'bg-accent-muted')}
                            style={{ width: `${Math.min(100, ((Number(r.xp) || 0) / topXp) * 100)}%` }}
                          />
                        </div>
                        <span className="hidden text-right text-sm text-ink sm:block">{r.level ?? 1}</span>
                        <span className="text-right text-base font-semibold text-ink">{fmt(r.xp)}</span>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            </PageBand>
          ) : null}
        </>
      )}
    </div>
  );
}

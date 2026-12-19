import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Field } from '../components/ui/Field';
import { Spinner } from '../components/ui/Spinner';
import { DashProgressBar } from '../components/dashboard/DashProgressBar';
import { useUserProfile } from '../context/UserProfileContext';
import { useStudentDashboardStats } from '../hooks/useStudentDashboardStats';
import { levelFromTotalXp, levelProgressFromTotalXp } from '../lib/xpLevel';
import { BADGE_DEFS } from '../lib/badges';
import { pickClosestAchievementOrChallenge } from '../lib/nextFocus';
import {
  setActiveTitle,
  setAvatarAppearance,
  setDisplayName,
  setStrongestSubject,
  syncBadgesFromMetrics,
} from '../lib/userProfile';
import { AVATAR_PRESET_COLORS, AVATAR_SYMBOL_IDS } from '../lib/studentAvatar';
import { StudentAvatar } from '../components/StudentAvatar';
import { MilestoneShareCard } from '../components/MilestoneShareCard';
import { AccentMark, PageBand } from '../components/PageBand';
import { BTN_SECONDARY, SectionHeading } from '../components/dashboard/HomeSections';

/** Column span for the badge summary tile, keyed by (badge count % columns), so the last row is full. */
const SUMMARY_SPAN = {
  sm: ['sm:col-span-2', 'sm:col-span-1'],
  lg: ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-1'],
  xl: ['xl:col-span-4', 'xl:col-span-3', 'xl:col-span-2', 'xl:col-span-1'],
};

export function ProfilePage({ studentId }) {
  const { publicProfile, loading, error } = useUserProfile();
  const { stats } = useStudentDashboardStats({
    studentId,
    streakGraceDayKey: publicProfile?.streakGraceDayKey,
  });
  return (
    <ProfileView studentId={studentId} publicProfile={publicProfile} loading={loading} error={error} stats={stats} />
  );
}

/** Profile page body; takes loaded data so it can render without Firestore. */
export function ProfileView({ studentId, publicProfile, loading, error, stats }) {
  const cardRef = React.useRef(null);
  const [shareBusy, setShareBusy] = React.useState(false);
  const [captureMilestone, setCaptureMilestone] = React.useState(10);
  const [nameDraft, setNameDraft] = React.useState('');
  const [nameSaving, setNameSaving] = React.useState(false);

  React.useEffect(() => {
    if (publicProfile?.displayName != null) setNameDraft(String(publicProfile.displayName));
  }, [publicProfile?.displayName]);

  const computedLevel = levelFromTotalXp(Number(publicProfile?.xp) || 0);

  React.useEffect(() => {
    if (!studentId || !stats || !publicProfile) return;
    const t = setTimeout(() => {
      syncBadgesFromMetrics(studentId, {
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        activeDaysLast30: stats.practiceDaysLast30 ?? 0,
        questionsAnswered: Number(publicProfile.questionsAnswered) || 0,
        level: computedLevel,
        correctTotal: Number(publicProfile.correctTotal) || 0,
        correctMath: Number(publicProfile.correctMath) || 0,
        correctEnglish: Number(publicProfile.correctEnglish) || 0,
      }).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [studentId, stats, publicProfile, computedLevel]);

  React.useEffect(() => {
    if (!studentId || !stats?.bestTopics?.length) return;
    const top = stats.bestTopics[0];
    if (top?.subject) setStrongestSubject(studentId, top.subject).catch(() => {});
  }, [studentId, stats?.bestTopics]);

  const closestFocus = React.useMemo(() => {
    const badgeMetrics = {
      currentStreak: stats?.currentStreak ?? 0,
      longestStreak: stats?.longestStreak ?? 0,
      activeDaysLast30: stats?.practiceDaysLast30 ?? 0,
      questionsAnswered: Number(publicProfile?.questionsAnswered) || 0,
      level: computedLevel,
      correctTotal: Number(publicProfile?.correctTotal) || 0,
      correctMath: Number(publicProfile?.correctMath) || 0,
      correctEnglish: Number(publicProfile?.correctEnglish) || 0,
    };
    return pickClosestAchievementOrChallenge({
      badgesEarned: publicProfile?.badges ?? [],
      badgeMetrics,
      challenges: stats?.challenges ?? [],
    });
  }, [stats, publicProfile, computedLevel]);

  async function downloadMilestonePng(milestone) {
    setShareBusy(true);
    try {
      setCaptureMilestone(milestone);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { default: html2canvas } = await import('html2canvas');
      const el = cardRef.current;
      if (!el) return;
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#F5F8FF', logging: false });
      const a = document.createElement('a');
      a.download = `sat-bank-milestone-${milestone}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    } finally {
      setShareBusy(false);
    }
  }

  async function saveDisplayName() {
    const next = String(nameDraft ?? '').trim();
    if (!next) {
      window.alert('Enter a name (or use “Student”).');
      return;
    }
    setNameSaving(true);
    try {
      await setDisplayName(studentId, next);
    } catch (e) {
      window.alert(e?.message ?? String(e));
    } finally {
      setNameSaving(false);
    }
  }

  if (loading && !publicProfile) {
    return (
      <div className="pb-0">
        <PageBand tone="light" flushTop>
          <Card className="p-8">
            <div className="flex items-center gap-3 text-sm text-mist">
              <Spinner />
              <span className="text-[11.69px]">Loading profile</span>
            </div>
          </Card>
        </PageBand>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pb-0">
        <PageBand tone="light" flushTop>
          <Card className="p-6">
            <div className="kicker text-accent">Profile error</div>
            <div className="mt-2 text-xs text-mist">{String(error?.message ?? error)}</div>
          </Card>
        </PageBand>
      </div>
    );
  }

  const xp = Number(publicProfile?.xp) || 0;
  const prog = levelProgressFromTotalXp(xp);
  // The XP curve produces fractions (e.g. 1200.0000000000002); always show whole numbers.
  const xpInto = Math.floor(prog.xpIntoLevel);
  const xpNeed = Math.round(prog.xpToNextLevel);
  const earned = new Set(publicProfile?.badges ?? []);
  const earnedCount = BADGE_DEFS.filter((b) => earned.has(b.id)).length;
  const sortedBadges = [...BADGE_DEFS].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id)));
  const displayName = String(publicProfile?.displayName ?? '').trim() || 'Student';

  return (
    <div className="pb-0">
      <PageBand tone="navy" flushTop>
        <div className="grid gap-8 py-2 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center lg:gap-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <StudentAvatar
              avatarColor={publicProfile?.avatarColor}
              avatarSymbol={publicProfile?.avatarSymbol}
              size={112}
              rounded="rounded-2xl"
              title="Your avatar"
            />
            <div className="min-w-0 flex-1">
              <AccentMark className="mb-3" />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="max-w-full break-words font-display text-[2.5rem] leading-[1.05] tracking-tight text-ink sm:text-5xl">
                  {displayName}
                </h1>
                {publicProfile?.activeTitle ? (
                  <span className="rounded-full bg-lagoon-soft px-3 py-1 text-sm font-semibold text-lagoon">
                    {publicProfile.activeTitle}
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-display text-2xl text-lagoon">Level {prog.level}</span>
                <span className="text-sm text-mist">{xp.toLocaleString()} XP total</span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-lagoon-soft"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={xpNeed}
                aria-valuenow={xpInto}
                aria-label={`XP toward level ${prog.level + 1}`}
              >
                <div
                  className="h-2 rounded-full bg-lagoon"
                  style={{ width: `${Math.min(100, (xpInto / Math.max(1, xpNeed)) * 100)}%` }}
                />
              </div>
              <div className="mt-1.5 text-sm text-mist">
                {xpInto.toLocaleString()} / {xpNeed.toLocaleString()} XP to Level {prog.level + 1}
              </div>
              <Link to="/leaderboard" className={clsx(BTN_SECONDARY, 'mt-5')}>
                See the leaderboard <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <Card className="p-6">
            <div className="text-sm font-semibold text-mist">
              {closestFocus?.kind === 'challenge' ? "Today's closest goal" : 'Closest badge'}
            </div>
            {closestFocus ? (
              <>
                <div className="mt-1 font-display text-2xl tracking-tight text-ink">{closestFocus.title}</div>
                <p className="mt-1 text-sm leading-snug text-mist line-clamp-2">{closestFocus.description}</p>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <span className="text-sm text-mist">Progress</span>
                  <span className="text-lg font-semibold text-ink">
                    {closestFocus.current.toLocaleString()}
                    <span className="text-sm font-normal text-mist"> / {closestFocus.target.toLocaleString()}</span>
                  </span>
                </div>
                <div className="mt-1.5">
                  <DashProgressBar
                    value={closestFocus.current}
                    max={Math.max(1, closestFocus.target)}
                    height="h-2"
                    className="rounded-full"
                    palette="jade"
                  />
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink">
                You&apos;ve earned every badge in reach for now. Keep practicing from{' '}
                <Link to="/" className="font-semibold text-accent underline-offset-2 hover:underline">
                  Home
                </Link>{' '}
                to level up.
              </p>
            )}
          </Card>
        </div>
      </PageBand>

      <PageBand tone="light">
        <section>
          <SectionHeading
            title="Badges"
            sub="Earned from streaks, total questions, correct answers and levels. Each one unlocks a title for your name."
          />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedBadges.map((b) => {
              const has = earned.has(b.id);
              return (
                <li
                  key={b.id}
                  className={clsx(
                    'flex gap-3 rounded-2xl border p-5',
                    has ? 'border-sage-line bg-sage-soft' : 'border-rule bg-paper'
                  )}
                >
                  <span
                    aria-hidden
                    className={clsx(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                      has ? 'bg-sage text-ink' : 'border border-dashed border-ruleStrong text-mist'
                    )}
                  >
                    {has ? '✓' : b.title.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-semibold text-ink">{b.title}</span>
                      <span className={clsx('text-xs font-semibold', has ? 'text-sage-ink' : 'text-mist')}>
                        {has ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] leading-snug text-mist">{b.description}</p>
                  </div>
                </li>
              );
            })}
            {/* Summary tile fills out the last row so the grid never ends on a lone badge. */}
            <li
              className={clsx(
                'flex flex-col justify-center rounded-2xl border border-lagoon-line bg-lagoon-soft p-5 text-ink',
                SUMMARY_SPAN.sm[BADGE_DEFS.length % 2],
                SUMMARY_SPAN.lg[BADGE_DEFS.length % 3],
                SUMMARY_SPAN.xl[BADGE_DEFS.length % 4]
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-2xl">
                  {earnedCount} of {BADGE_DEFS.length} earned
                </span>
                <span className="text-sm text-mist">{BADGE_DEFS.length - earnedCount} to go</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-2 rounded-full bg-lagoon"
                  style={{ width: `${(earnedCount / Math.max(1, BADGE_DEFS.length)) * 100}%` }}
                />
              </div>
            </li>
          </ul>
        </section>
      </PageBand>

      <PageBand tone="teal">
        <section>
          <SectionHeading title="Edit profile" sub="Your name, title and avatar, as other students see them on the leaderboard." />
          <Card className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-6">
              <div>
                <Field label="Display name" hint="Shown on the leaderboard">
                  <div className="flex gap-3">
                    <Input
                      className="!rounded-lg !text-base"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      maxLength={80}
                      placeholder="Your name"
                      autoComplete="nickname"
                    />
                    <Button type="button" disabled={nameSaving} onClick={() => saveDisplayName()}>
                      {nameSaving ? 'Saving…' : 'Save'}
                    </Button>
                  </div>
                </Field>
              </div>
              <div>
                <Field label="Title" hint="Shown next to your name">
                  <select
                    className="block min-h-[44px] w-full rounded-lg border border-rule bg-paper px-3 py-2 text-base font-medium text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
                    value={publicProfile?.activeTitle ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setActiveTitle(studentId, v || null).catch(() => {});
                    }}
                  >
                    <option value="">None</option>
                    {BADGE_DEFS.filter((b) => earned.has(b.id)).map((b) => (
                      <option key={b.id} value={b.title}>
                        {b.title}
                      </option>
                    ))}
                  </select>
                </Field>
                <p className="mt-1.5 text-[13px] text-mist">Earn badges to unlock more titles.</p>
              </div>
            </div>

            <div>
              <div className="kicker">Avatar</div>
              <div className="mt-3 flex gap-5">
                <StudentAvatar
                  avatarColor={publicProfile?.avatarColor}
                  avatarSymbol={publicProfile?.avatarSymbol}
                  size={72}
                  rounded="rounded-md"
                  title="Avatar preview"
                />
                <div className="min-w-0 flex-1 space-y-4">
                  <div>
                    <div className="text-[13px] font-medium text-mist">Color</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {AVATAR_PRESET_COLORS.map((c) => {
                        const active = String(publicProfile?.avatarColor || '').toUpperCase() === c.toUpperCase();
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-label={`Avatar color ${c}`}
                            aria-pressed={active}
                            onClick={() =>
                              setAvatarAppearance(studentId, {
                                avatarColor: c,
                                avatarSymbol: publicProfile?.avatarSymbol,
                              }).catch(() => {})
                            }
                            className={clsx(
                              'h-8 w-8 rounded-full border-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
                              active ? 'scale-110 border-white ring-2 ring-ink' : 'border-transparent hover:scale-105'
                            )}
                            style={{ backgroundColor: c }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-mist">Symbol</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {AVATAR_SYMBOL_IDS.map((sym) => {
                        const active = String(publicProfile?.avatarSymbol || '').toLowerCase() === sym;
                        return (
                          <button
                            key={sym}
                            type="button"
                            aria-label={`Avatar symbol ${sym}`}
                            aria-pressed={active}
                            onClick={() =>
                              setAvatarAppearance(studentId, {
                                avatarColor: publicProfile?.avatarColor,
                                avatarSymbol: sym,
                              }).catch(() => {})
                            }
                            className={clsx(
                              'rounded-md border-2 p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
                              active ? 'border-ink' : 'border-transparent hover:border-rule'
                            )}
                          >
                            <StudentAvatar
                              avatarColor={publicProfile?.avatarColor}
                              avatarSymbol={sym}
                              size={36}
                              rounded="rounded"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>
      </PageBand>
      {prog.level >= 10 ? (
        <PageBand tone="light">
        <section>
          <SectionHeading title="Share a milestone" sub="Download a card for each level milestone you have reached." />
          <Card className="p-6">
            <div className="flex flex-wrap gap-2">
              {[10, 25, 50].map((m) =>
                prog.level >= m ? (
                  <Button
                    key={m}
                    size="sm"
                    disabled={shareBusy}
                    onClick={() => downloadMilestonePng(m)}
                  >
                    Lv {m} card
                  </Button>
                ) : null
              )}
            </div>
          </Card>
        </section>
        </PageBand>
      ) : null}

      <div className="pointer-events-none fixed -left-[9999px] top-0 opacity-0" aria-hidden>
        <MilestoneShareCard
          ref={cardRef}
          milestone={captureMilestone}
          username={publicProfile?.displayName}
          level={prog.level}
          activeTitle={publicProfile?.activeTitle}
          strongestSubject={publicProfile?.strongestSubject}
        />
      </div>
    </div>
  );
}

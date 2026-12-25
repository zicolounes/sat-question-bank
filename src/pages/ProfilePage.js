import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { MilestoneShareCard } from '../components/MilestoneShareCard';
import { PageBand } from '../components/PageBand';
import { StudentAvatar } from '../components/StudentAvatar';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { Input } from '../components/ui/Input';
import { LoadError } from '../components/ui/LoadError';
import { Meter } from '../components/ui/Meter';
import { Select } from '../components/ui/Select';
import { useUserProfile } from '../context/UserProfileContext';
import { useStudentDashboardStats } from '../hooks/useStudentDashboardStats';
import { BADGE_DEFS } from '../lib/badges';
import { pickClosestAchievementOrChallenge } from '../lib/nextFocus';
import { AVATAR_PRESET_COLORS, AVATAR_SYMBOL_IDS } from '../lib/studentAvatar';
import {
  setActiveTitle,
  setAvatarAppearance,
  setDisplayName,
  setStrongestSubject,
  syncBadgesFromMetrics,
} from '../lib/userProfile';
import { levelFromTotalXp, levelProgressFromTotalXp } from '../lib/xpLevel';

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
  const [nameStatus, setNameStatus] = React.useState({});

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
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#FFFFFF', logging: false });
      const a = document.createElement('a');
      a.download = `sat-summit-level-${milestone}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    } finally {
      setShareBusy(false);
    }
  }

  async function saveDisplayName(e) {
    e.preventDefault();
    const next = String(nameDraft ?? '').trim();
    if (!next) {
      setNameStatus({ error: 'Enter a name.' });
      return;
    }
    setNameSaving(true);
    setNameStatus({});
    try {
      await setDisplayName(studentId, next);
      setNameStatus({ saved: true });
    } catch {
      setNameStatus({ error: 'Your name wasn’t saved. Check your connection and try again.' });
    } finally {
      setNameSaving(false);
    }
  }

  if (loading && !publicProfile) {
    return (
      <PageBand space="intro">
        <p className="sr-only" role="status">
          Loading your profile
        </p>
        <div className="flex items-center gap-6" aria-hidden="true">
          <div className="skeleton h-24 w-24 !rounded-full" />
          <div className="skeleton h-12 w-64" />
        </div>
        <div className="skeleton mt-8 h-64 w-full" aria-hidden="true" />
      </PageBand>
    );
  }

  if (error) {
    return (
      <PageBand space="intro">
        <LoadError title="We couldn't load your profile" />
      </PageBand>
    );
  }

  const xp = Number(publicProfile?.xp) || 0;
  const prog = levelProgressFromTotalXp(xp);
  // The XP curve produces fractions (e.g. 1200.0000000000002); always show whole numbers.
  const xpInto = Math.floor(prog.xpIntoLevel);
  const xpNeed = Math.round(prog.xpToNextLevel);
  const earned = new Set(publicProfile?.badges ?? []);
  const got = BADGE_DEFS.filter((b) => earned.has(b.id));
  const toGet = BADGE_DEFS.filter((b) => !earned.has(b.id));
  const displayName = String(publicProfile?.displayName ?? '').trim() || 'Student';

  const color = String(publicProfile?.avatarColor || '').toUpperCase();
  const symbol = String(publicProfile?.avatarSymbol || '').toLowerCase();

  return (
    <>
      <PageBand space="intro">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-6 lg:col-span-7">
            <StudentAvatar
              avatarColor={publicProfile?.avatarColor}
              avatarSymbol={publicProfile?.avatarSymbol}
              size={96}
              rounded="rounded-full"
            />
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-4xl">{displayName}</h1>
              {publicProfile?.activeTitle ? <p className="mt-1 text-lg">{publicProfile.activeTitle}</p> : null}
              <p className="mt-3">
                <strong>Level {prog.level}</strong>{' '}
                <span className="text-ink-muted">
                  {xpInto.toLocaleString()} of {xpNeed.toLocaleString()} XP to level {prog.level + 1}
                </span>
              </p>
              <Meter value={xpInto} max={Math.max(1, xpNeed)} className="mt-2" />
            </div>
          </div>
          {closestFocus ? (
            <div className="border-t border-line pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <h2 className="text-xl">Almost there: {closestFocus.title}</h2>
              <p className="mt-1 text-ink-muted">{closestFocus.description}</p>
              <p className="mt-3 font-bold tabular-nums">
                {closestFocus.current.toLocaleString()} of {closestFocus.target.toLocaleString()}
              </p>
              <Meter value={closestFocus.current} max={Math.max(1, closestFocus.target)} className="mt-2" />
            </div>
          ) : null}
        </div>
      </PageBand>

      <PageBand tone="tint">
        <h2 className="text-3xl">Edit your profile</h2>
        <p className="mt-2 text-lg text-ink-muted">
          Other students see your name, title and avatar on the <Link to="/leaderboard" className="link">leaderboard</Link>.
        </p>
        <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <form onSubmit={saveDisplayName} noValidate>
              <Field label="Name" error={nameStatus.error}>
                <Input
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value);
                    setNameStatus({});
                  }}
                  maxLength={80}
                  autoComplete="nickname"
                />
              </Field>
              <div className="mt-3 flex items-center gap-4">
                <Button type="submit" loading={nameSaving}>
                  Save name
                </Button>
                <span role="status" className="font-medium text-success">
                  {nameStatus.saved ? 'Saved' : ''}
                </span>
              </div>
            </form>
            <Field label="Title" hint="Each badge you earn unlocks a title.">
              <Select
                value={publicProfile?.activeTitle ?? ''}
                onChange={(e) => setActiveTitle(studentId, e.target.value || null).catch(() => {})}
              >
                <option value="">None</option>
                {got.map((b) => (
                  <option key={b.id} value={b.title}>
                    {b.title}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <fieldset>
              <legend className="label">Avatar color</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {AVATAR_PRESET_COLORS.map((c, i) => {
                  const active = color === c.toUpperCase();
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Color ${i + 1}`}
                      aria-pressed={active}
                      onClick={() =>
                        setAvatarAppearance(studentId, { avatarColor: c, avatarSymbol: publicProfile?.avatarSymbol }).catch(() => {})
                      }
                      className={clsx(
                        'flex h-11 w-11 items-center justify-center rounded-full text-white hover:ring-2 hover:ring-line-control hover:ring-offset-2',
                        active && 'ring-2 ring-ink ring-offset-2'
                      )}
                      style={{ backgroundColor: c }}
                    >
                      {active ? <Icon name="check" size={24} /> : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset>
              <legend className="label">Avatar symbol</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {AVATAR_SYMBOL_IDS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    aria-label={sym}
                    aria-pressed={symbol === sym}
                    onClick={() =>
                      setAvatarAppearance(studentId, { avatarColor: publicProfile?.avatarColor, avatarSymbol: sym }).catch(() => {})
                    }
                    className={clsx(
                      'rounded-full hover:ring-2 hover:ring-line-control hover:ring-offset-2',
                      symbol === sym && 'ring-2 ring-ink ring-offset-2'
                    )}
                  >
                    <StudentAvatar avatarColor={publicProfile?.avatarColor} avatarSymbol={sym} size={44} rounded="rounded-full" />
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </PageBand>

      <PageBand>
        <h2 className="text-3xl">
          {got.length} of {BADGE_DEFS.length} badges
        </h2>
        <ul className="mt-6 grid gap-x-12 sm:grid-cols-2">
          {[...got, ...toGet].map((b) => {
            const has = earned.has(b.id);
            return (
              <li key={b.id} className="flex items-start justify-between gap-4 border-t border-line py-3">
                <span>
                  <span className={clsx('block font-bold', !has && 'text-ink-muted')}>{b.title}</span>
                  <span className="block text-sm text-ink-muted">{b.description}</span>
                </span>
                {has ? (
                  <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-success">
                    <Icon name="check" size={16} /> Earned
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </PageBand>

      {prog.level >= 10 ? (
        <PageBand tone="tint">
          <h2 className="text-3xl">Share a milestone</h2>
          <p className="mt-2 text-lg text-ink-muted">Download a picture for each milestone you&apos;ve reached.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[10, 25, 50]
              .filter((m) => prog.level >= m)
              .map((m) => (
                <Button key={m} variant="secondary" loading={shareBusy && captureMilestone === m} disabled={shareBusy} onClick={() => downloadMilestonePng(m)}>
                  Download level {m}
                </Button>
              ))}
          </div>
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
    </>
  );
}

import React from 'react';
import { PageIntro } from '../components/PageBand';
import { LoadError } from '../components/ui/LoadError';
import { Notice } from '../components/ui/Notice';
import { plural } from '../lib/labels';
import { listResponsesForAdminSince } from '../lib/firebase';
import { isSkippedResponse } from '../lib/fullTestResponses';
import { coerceFirestoreDate } from '../lib/firestoreDates';
import { computeCurrentStreak, formatDayKey } from '../lib/practiceStreaks';

function toPct(n, d) {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}

function computeWeekAccuracy(responses, now) {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - 7);
  const week = responses.filter((r) => r.ts >= cutoff);
  const correct = week.filter((r) => r.isCorrect).length;
  return { pct: toPct(correct, week.length), total: week.length, wrong: week.length - correct };
}

function formatLastActive(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const now = new Date();
  const sameDay = formatDayKey(d) === formatDayKey(now);
  if (sameDay) return 'Today';
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  if (formatDayKey(d) === formatDayKey(y)) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function AdminStudentsPage() {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [rows, setRows] = React.useState([]);
  const [hitLimit, setHitLimit] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError(null);
      setHitLimit(false);
      try {
        const now = new Date();
        const since = new Date(now);
        since.setDate(since.getDate() - 30);
        const res = await listResponsesForAdminSince(since.toISOString(), 10000);
        if (cancelled) return;

        if (res.length >= 10000) setHitLimit(true);

        const parsed = res
          .filter((r) => !isSkippedResponse(r))
          .map((r) => {
            const ts = coerceFirestoreDate(r.timestamp);
            if (!ts) return null;
            const studentId = String(r.student_id ?? '');
            if (!studentId) return null;
            return {
              studentId,
              email: String(r.student_email ?? '').toLowerCase(),
              name: String(r.student_name ?? ''),
              isCorrect: Boolean(r.is_correct),
              qid: Number(r.question_id),
              ts,
            };
          })
          .filter(Boolean);

        const byStudent = new Map();
        for (const r of parsed) {
          const prev = byStudent.get(r.studentId) ?? [];
          prev.push(r);
          byStudent.set(r.studentId, prev);
        }

        const today = formatDayKey(now);
        const out = Array.from(byStudent.entries()).map(([studentId, attempts]) => {
          const days = new Set(attempts.map((a) => formatDayKey(a.ts)));
          const streak = computeCurrentStreak(days, now);
          const todayAttempts = attempts.filter((a) => formatDayKey(a.ts) === today);
          const todayUnique = new Set(todayAttempts.map((a) => a.qid).filter((n) => Number.isFinite(n)));
          const todayDone = todayUnique.size;
          const todayWrongAttempts = todayAttempts.filter((a) => !a.isCorrect).length;
          const todayRight = todayAttempts.filter((a) => a.isCorrect).length;
          const todayAcc = toPct(todayRight, todayAttempts.length);
          const week = computeWeekAccuracy(attempts, now);
          const monthWrong = attempts.filter((a) => !a.isCorrect).length;
          const monthRight = attempts.filter((a) => a.isCorrect).length;
          const lastTs = Math.max(...attempts.map((a) => a.ts.getTime()));

          const sorted = [...attempts].sort((a, b) => b.ts - a.ts);
          const latest = sorted.find((x) => x.email || x.name) ?? sorted[0];
          const email = latest?.email || '(missing email)';
          const name = latest?.name || email.split('@')[0] || 'Student';

          return {
            studentId,
            name,
            email,
            streak,
            todayDone,
            todayAttempts: todayAttempts.length,
            todayWrong: todayWrongAttempts,
            todayAcc,
            weekAcc: week.pct,
            weekTotal: week.total,
            weekWrong: week.wrong,
            totalAttempts: attempts.length,
            monthWrong,
            monthRight,
            lastActive: lastTs,
          };
        });

        out.sort((a, b) => b.lastActive - a.lastActive);
        setRows(out);
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <LoadError title="We couldn't load the student list" />;

  const num = 'px-3 py-4 text-right tabular-nums';
  return (
    <div className="space-y-8">
      <PageIntro
        title="Students"
        sub={
          loading
            ? 'Loading the last 30 days'
            : rows.length
              ? `${plural(rows.length, 'student')} practiced in the last 30 days. Most recent first.`
              : 'No one has practiced in the last 30 days. Students show up here after their first answer.'
        }
      />
      {hitLimit ? (
        <Notice tone="warning">Only the latest 10,000 answers are counted, so older totals may be low.</Notice>
      ) : null}

      {loading ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-16 w-full" />
          ))}
        </div>
      ) : rows.length ? (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- lets keyboard users scroll the table sideways
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Students">
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b border-line-control text-sm text-ink-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">Student</th>
                <th scope="col" className="px-3 py-2 font-medium">Last practiced</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Streak</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Today</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Last 7 days</th>
                <th scope="col" className="py-2 pl-3 text-right font-medium">Last 30 days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.studentId} className="align-top hover:bg-surface">
                  <th scope="row" className="max-w-[280px] py-4 pr-3 font-normal">
                    <span className="block truncate font-bold">{r.name}</span>
                    <span className="block truncate text-sm text-ink-muted">{r.email}</span>
                  </th>
                  <td className="px-3 py-4">{formatLastActive(r.lastActive)}</td>
                  <td className={num}>{plural(r.streak, 'day')}</td>
                  <td className={num}>
                    {r.todayAttempts ? `${r.todayAcc}%` : 'None'}
                    {r.todayAttempts ? <span className="block text-sm text-ink-muted">{r.todayAttempts - r.todayWrong} of {r.todayAttempts} right</span> : null}
                  </td>
                  <td className={num}>
                    {r.weekTotal ? `${r.weekAcc}%` : 'None'}
                    {r.weekTotal ? <span className="block text-sm text-ink-muted">{r.weekTotal - r.weekWrong} of {r.weekTotal} right</span> : null}
                  </td>
                  <td className="py-4 pl-3 text-right tabular-nums">
                    {toPct(r.monthRight, r.totalAttempts)}%
                    <span className="block text-sm text-ink-muted">{r.monthRight} of {r.totalAttempts} right</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

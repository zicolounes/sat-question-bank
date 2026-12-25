import React from 'react';
import clsx from 'clsx';

/**
 * Off-screen-friendly card captured with html2canvas for milestones (levels 10, 25, 50).
 */
export const MilestoneShareCard = React.forwardRef(function MilestoneShareCard(
  { username, level, activeTitle, strongestSubject, milestone },
  ref
) {
  return (
    <div
      ref={ref}
      className={clsx(
        'box-border w-[540px] rounded-card border border-ink/10 border-t-8 border-t-brand bg-page p-12 text-ink shadow-popover'
      )}
    >
      <div className="font-display text-sm font-bold text-ink-muted">SAT Summit by Lounes Learning</div>
      <div className="mt-6 font-display text-4xl font-extrabold text-brand">Level {milestone}</div>
      <div className="mt-2 text-lg font-semibold text-ink-muted">Milestone reached</div>
      <div className="mt-8 border-t border-ink/10 pt-8">
        <div className="text-sm font-semibold text-ink-muted">Student</div>
        <div className="mt-1 font-display text-2xl text-ink">{username || 'Student'}</div>
        {activeTitle ? (
          <div className="mt-2 inline-flex rounded-full border border-line-control bg-brand-tint px-3 py-1 text-sm font-bold text-brand">
            {activeTitle}
          </div>
        ) : null}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4">
        <div className="rounded-card bg-ink p-4 text-page">
          <div className="text-sm font-bold text-page">Current level</div>
          <div className="mt-1 font-display text-3xl font-bold tabular-nums">{level}</div>
        </div>
        <div className="rounded-card border border-success/25 bg-success-bg p-4">
          <div className="text-sm font-bold text-success">Strongest subject</div>
          <div className="mt-1 text-lg font-bold text-ink">{strongestSubject === 'English' ? 'Reading and Writing' : strongestSubject || 'Not enough answers yet'}</div>
        </div>
      </div>
      <div className="mt-12 text-center text-sm text-ink-muted">ll-sat-project.web.app</div>
    </div>
  );
});

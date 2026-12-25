import React from 'react';
import { Link } from 'react-router-dom';
import {
  Challenges,
  MorePractice,
  NextStep,
  OtherSkills,
  ResumeRow,
  TodayCard,
} from '../components/dashboard/HomeSections';
import { PageBand } from '../components/PageBand';
import { buttonClass } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { Notice } from '../components/ui/Notice';
import { useQuestions } from '../context/QuestionsContext';
import { useUserProfile } from '../context/UserProfileContext';
import { emptyStudentDashboard } from '../data/studentDashboardDefaults';
import { useLastSessionCard } from '../hooks/useLastSessionCard';
import { useStudentDashboardStats } from '../hooks/useStudentDashboardStats';
import { listFullTestAttempts } from '../lib/fullTestHistory';

/** Home: what to do next, then today, then a full test, then everything else. */
export function DashboardPage({ studentId }) {
  const { questions, loading: bankLoading, error: bankError } = useQuestions();
  const { publicProfile } = useUserProfile();
  const { loading: statsLoading, stats, error: statsError } = useStudentDashboardStats({
    studentId,
    streakGraceDayKey: publicProfile?.streakGraceDayKey,
  });
  const loading = bankLoading || (Boolean(studentId) && statsLoading);
  const data = stats ?? emptyStudentDashboard;
  const attempts = React.useMemo(() => listFullTestAttempts({ studentId }), [studentId]);
  const lastSession = useLastSessionCard(studentId, {
    questionsAnswered: Number(publicProfile?.questionsAnswered) || 0,
    responseRows: data.responseRows,
    statsLoading,
  });

  if (bankError) {
    return (
      <PageBand space="intro">
        <LoadError title="We couldn't load the questions" />
      </PageBand>
    );
  }

  return (
    <>
      <PageBand space="intro">
        <ResumeRow session={lastSession} />
        {statsError ? (
          <Notice tone="warning" className="mb-8">
            We couldn&apos;t load your latest answers, so these numbers may be out of date. Refresh to try again.
          </Notice>
        ) : null}
        <NextStep data={data} loading={loading} questions={questions} attempts={attempts} />
      </PageBand>

      <PageBand tone="tint">
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <TodayCard data={data} loading={loading} />
          </div>
          <div className="lg:col-span-7">
            <OtherSkills data={data} loading={loading} questions={questions} />
          </div>
        </div>
      </PageBand>

      <PageBand tone="teal">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 className="text-3xl">Take a full practice test</h2>
            <p className="mt-3 max-w-prose text-lg">
              Set aside 2 hours 24 minutes. Both sections are timed, and Module 2 gets harder or easier based on
              Module 1, like the real one.
            </p>
            <Link to="/full-test" className={buttonClass({ size: 'lg', className: 'mt-6' })}>
              Set up a practice test
            </Link>
          </div>
          <dl className="divide-y divide-white/30 border-y border-white/30 lg:col-span-5">
            {[
              ['Reading and Writing', '54 questions, 64 min'],
              ['Break', '10 min'],
              ['Math', '44 questions, 70 min'],
            ].map(([name, detail]) => (
              <div key={name} className="flex justify-between gap-4 py-3">
                <dt className="font-bold">{name}</dt>
                <dd className="tabular-nums">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </PageBand>

      <PageBand>
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MorePractice questions={questions} mistakes={data.mistakeReviewQueueCount ?? 0} />
          </div>
          {loading ? null : <Challenges challenges={data.challenges} className="lg:col-span-5" />}
        </div>
      </PageBand>
    </>
  );
}

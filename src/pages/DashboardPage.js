import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { useQuestions } from '../context/QuestionsContext';
import { useIsAdmin } from '../context/AdminContext';
import { emptyStudentDashboard } from '../data/studentDashboardDefaults';
import { ChallengesSection } from '../components/dashboard/ChallengesSection';
import { QuestionBankSummaryCard } from '../components/dashboard/QuestionBankSummaryCard';
import { TodaysPlanBlock, useBankQueueCounts } from '../components/dashboard/StudyCommandSections';
import {
  BTN_SECONDARY,
  ContinueAndScores,
  CountCard,
  HomeBand,
  HeroGrid,
  HomeHero,
  PracticeTestsCards,
  SectionHeading,
  TodayCard,
} from '../components/dashboard/HomeSections';
import { useStudentDashboardStats } from '../hooks/useStudentDashboardStats';
import { useUserProfile } from '../context/UserProfileContext';
import { PageContent } from '../components/PageBand';

/**
 * Home. Order: what to do next (hero, with resume + recent scores) → today →
 * practice tests → question bank → progress → challenges.
 */
export function DashboardPage({ studentId }) {
  const { questions, loading, error } = useQuestions();
  const isAdmin = useIsAdmin();
  const { publicProfile } = useUserProfile();
  const { loading: statsLoading, stats, error: statsError } = useStudentDashboardStats({
    studentId,
    streakGraceDayKey: publicProfile?.streakGraceDayKey,
  });
  const { hardBankCount, visualBankCount } = useBankQueueCounts(questions);

  const showStatsLoading = Boolean(studentId) && statsLoading;
  const dashboard = stats ?? emptyStudentDashboard;

  const weakTopicsKey = (dashboard.weakTopics ?? []).map((t) => `${t.subject}:${t.skill}`).join('|');
  const commandCenterDayKey = dashboard.commandCenterDayKey ?? '';
  const dailyRecommendedWeakIndex = Number(dashboard.dailyRecommendedWeakIndex) || 0;
  const [planPickIdx, setPlanPickIdx] = React.useState(0);
  React.useEffect(() => {
    setPlanPickIdx(dailyRecommendedWeakIndex >= 0 ? dailyRecommendedWeakIndex : 0);
  }, [weakTopicsKey, commandCenterDayKey, dailyRecommendedWeakIndex]);

  const mistakeCount = dashboard.mistakeReviewQueueCount ?? 0;
  const hardCap = Math.min(12, Math.max(1, hardBankCount || 1));
  const visualCap = Math.min(10, Math.max(1, visualBankCount || 1));

  return (
    <div className="pb-0">
      {isAdmin ? (
        <PageContent className="!py-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-white px-5 py-3">
            <div className="text-sm font-semibold text-mist">Instructor console</div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/browse" className={BTN_SECONDARY}>
                Browse bank
              </Link>
              <Link to="/add" className={BTN_SECONDARY}>
                Add question
              </Link>
            </div>
          </div>
        </PageContent>
      ) : null}

      {loading ? (
        <PageContent>
          <Card className="rounded-2xl p-8">
            <div className="flex flex-col items-center justify-center gap-3 text-[15px] text-mist">
              <Spinner />
              <span>Loading your practice</span>
            </div>
          </Card>
        </PageContent>
      ) : error ? (
        <PageContent>
          <Card className="rounded-2xl p-6">
            <h1 className="font-display text-xl text-ink">Couldn&apos;t load questions</h1>
            <div className="mt-2 text-[15px] text-ink">{error.message}</div>
            {isAdmin ? (
              <div className="mt-3 text-sm text-mist">
                Check your <span>.env</span> Firebase web app config and that Firestore rules allow reads for
                signed-in users.
              </div>
            ) : (
              <div className="mt-3 text-[15px] text-mist">
                Try refreshing the page. If this keeps happening, ask your teacher or whoever runs this site for help.
              </div>
            )}
          </Card>
        </PageContent>
      ) : (
        <>
          <HomeBand className="[&>div]:py-0" backdrop={<HeroGrid />}>
            <HomeHero data={dashboard} />
          </HomeBand>

          <HomeBand tone="tint" labelledBy="home-continue">
            <SectionHeading id="home-continue" title="Pick up where you left off" />
            <ContinueAndScores
              data={dashboard}
              loading={showStatsLoading}
              studentId={studentId}
              questionsAnswered={Number(publicProfile?.questionsAnswered) || 0}
            />
          </HomeBand>

          <HomeBand labelledBy="home-today">
            <SectionHeading id="home-today" title="Today" sub={showStatsLoading ? undefined : dashboard.subtitle} />
            <TodayCard data={dashboard} loading={showStatsLoading} />
            <div className="mt-8">
              <TodaysPlanBlock
                loading={showStatsLoading}
                weakTopics={dashboard.weakTopics}
                recommendedPractice={dashboard.recommendedPractice}
                pickIndex={planPickIdx}
              />
            </div>
          </HomeBand>

          <HomeBand tone="green" labelledBy="home-tests">
            <SectionHeading
              id="home-tests"
              title="Practice tests"
              sub="Full-length, timed and adaptive, so practice feels like test day."
            />
            <PracticeTestsCards studentId={studentId} />
          </HomeBand>

          <HomeBand labelledBy="home-bank">
            <SectionHeading
              id="home-bank"
              title="Question bank"
              sub="Filter by section, domain, skill and difficulty, then practice at your own pace."
              action={
                <Link to="/practice" className={BTN_SECONDARY}>
                  Open the question bank <span aria-hidden>→</span>
                </Link>
              }
            />
            <QuestionBankSummaryCard questions={questions} isAdmin={isAdmin} />
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <CountCard
                loading={showStatsLoading}
                count={hardBankCount}
                unit="hard questions"
                detail={
                  hardBankCount > 0
                    ? `Push your ceiling with a set of ${hardCap} hard questions.`
                    : 'Hard questions will show here as the bank grows.'
                }
                cta="Start a hard set"
                to={hardBankCount > 0 ? `/practice?difficulty=Hard&count=${hardCap}` : '/practice'}
              />
              <CountCard
                loading={showStatsLoading}
                count={visualBankCount}
                unit="graph and table questions"
                detail={
                  visualBankCount > 0
                    ? `Practice reading graphs, tables and figures with a set of ${visualCap}.`
                    : 'Visual questions will appear as they are added.'
                }
                cta="Start a visual set"
                to={visualBankCount > 0 ? `/practice?visual=1&count=${visualCap}` : '/practice'}
                tone="green"
              />
            </div>
          </HomeBand>

          <HomeBand tone="tint" labelledBy="home-progress">
            <SectionHeading
              id="home-progress"
              title="Progress"
              sub="Your scores, accuracy by skill, and the mistakes worth another look."
            />
            {statsError ? (
              <Card className="mb-4 rounded-2xl border border-rule p-5 shadow-none">
                <div className="text-[15px] font-semibold text-ink">
                  Couldn&apos;t load your responses, so the numbers here may stay at zero.
                </div>
                <div className="mt-1 text-sm text-mist">{String(statsError?.message ?? statsError)}</div>
                {isAdmin ? (
                  <div className="mt-2 text-sm text-mist">
                    Publish <span>firestore.rules</span> so students can read their own <span>responses</span>{' '}
                    collection.
                  </div>
                ) : null}
              </Card>
            ) : null}
            <div className="grid gap-4 md:grid-cols-3">
              <CountCard
                loading={showStatsLoading}
                count={mistakeCount}
                unit={mistakeCount === 1 ? 'mistake to review' : 'mistakes to review'}
                detail={
                  mistakeCount > 0
                    ? 'Questions you missed recently. Retrying them is the fastest way to stop repeating errors.'
                    : 'Nothing in the queue. Great work.'
                }
                cta={mistakeCount > 0 ? 'Review mistakes' : 'Open review'}
                to="/review"
              />
              <CountCard
                unit="Accuracy by skill"
                detail="Accuracy for every skill over the last 30 days, plus your lifetime totals."
                cta="See your progress"
                to="/progress"
                tone="green"
              />
              <CountCard
                unit="Leaderboard"
                detail="See where you stand among other students."
                cta="Open leaderboard"
                to="/leaderboard"
              />
            </div>
          </HomeBand>

          <HomeBand>
            <ChallengesSection challenges={dashboard.challenges} loading={showStatsLoading} />
          </HomeBand>
        </>
      )}
    </div>
  );
}

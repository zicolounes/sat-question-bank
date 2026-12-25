import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { SiteFooter } from './components/SiteFooter';
import { Brand } from './components/Brand';
import { PAGE_COLUMN, PageContent } from './components/PageBand';
import { FullTestLockProvider } from './context/FullTestLockContext';
import { QuestionsProvider, useQuestions } from './context/QuestionsContext';
import { UserProfileProvider } from './context/UserProfileContext';
import { fontLabNavVisible } from './fontLab/fontLabPrefs';
import {
  buildStudentSession,
  canViewQuestionReports,
  isAdminEmail,
  logOut,
  observeAuthState,
} from './lib/firebase';
import { syncFullTests } from './lib/fullTestResponses';
import { usePageMeta } from './lib/usePageMeta';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

/** Each page is its own download, so logged-out visitors don't load the whole app. */
const page = (load, name) => React.lazy(() => load().then((m) => ({ default: m[name] })));

const DashboardPage = page(() => import('./pages/DashboardPage'), 'DashboardPage');
const PracticePage = page(() => import('./pages/PracticePage'), 'PracticePage');
const FullTestPage = page(() => import('./pages/FullTestPage'), 'FullTestPage');
const PastTestsPage = page(() => import('./pages/PastTestsPage'), 'PastTestsPage');
const ReviewMistakesPage = page(() => import('./pages/ReviewMistakesPage'), 'ReviewMistakesPage');
const ProgressPage = page(() => import('./pages/ProgressPage'), 'ProgressPage');
const ProfilePage = page(() => import('./pages/ProfilePage'), 'ProfilePage');
const LeaderboardPage = page(() => import('./pages/LeaderboardPage'), 'LeaderboardPage');
const VerifyEmailPage = page(() => import('./pages/VerifyEmailPage'), 'VerifyEmailPage');
const NotFoundPage = page(() => import('./pages/NotFoundPage'), 'NotFoundPage');
const PrivacyPage = page(() => import('./pages/LegalPages'), 'PrivacyPage');
const TermsPage = page(() => import('./pages/LegalPages'), 'TermsPage');
const AddQuestionPage = page(() => import('./pages/AddQuestionPage'), 'AddQuestionPage');
const BrowsePage = page(() => import('./pages/BrowsePage'), 'BrowsePage');
const EditQuestionPage = page(() => import('./pages/EditQuestionPage'), 'EditQuestionPage');
const AdminStudentsPage = page(() => import('./pages/AdminStudentsPage'), 'AdminStudentsPage');
const FontLabPage = page(() => import('./pages/FontLabPage'), 'FontLabPage');
const QuestionReportsDevPage = page(() => import('./pages/QuestionReportsDevPage'), 'QuestionReportsDevPage');

/** Copies full tests finished on this device into the student's Progress and Review. */
function FullTestSync({ session }) {
  const { questions } = useQuestions();
  React.useEffect(() => {
    void syncFullTests({
      studentId: session.student_id,
      studentEmail: session.email,
      studentName: session.first_name,
      questions,
    });
  }, [session.student_id, session.email, session.first_name, questions]);
  return null;
}

function PageMeta() {
  usePageMeta();
  return null;
}

function PublicPage({ children }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-line">
        <div className={`${PAGE_COLUMN} flex min-h-[72px] items-center`}>
          <a href="/" className="rounded" aria-label="SAT Summit home">
            <Brand sub="by Lounes Learning" />
          </a>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

function LoggedOutRoutes({ onAuthenticated }) {
  return (
    <Routes>
      <Route path="/" element={<LandingPage onAuthenticated={onAuthenticated} />} />
      <Route path="/privacy" element={<PublicPage><PrivacyPage /></PublicPage>} />
      <Route path="/terms" element={<PublicPage><TermsPage /></PublicPage>} />
      {/* The address stays the same, so logging in opens the page they asked for. */}
      <Route path="*" element={<LoginPage onAuthenticated={onAuthenticated} />} />
    </Routes>
  );
}

function StudentRoutes({ session, onVerified }) {
  const studentId = session.student_id;
  const admin = isAdminEmail(session.email);
  const verified = admin || Boolean(session.is_verified);

  const student = (element) => (verified ? element : <Navigate to="/verify" replace />);
  const padded = (element) => <PageContent>{element}</PageContent>;
  const only = (allowed, element) => (allowed ? padded(element) : <Navigate to="/" replace />);
  const account = { studentId, studentEmail: session.email, studentName: session.first_name };

  return (
    <Routes>
      <Route path="/" element={student(<DashboardPage studentId={studentId} />)} />
      <Route path="/practice" element={student(padded(<PracticePage {...account} />))} />
      <Route path="/full-test" element={student(<FullTestPage {...account} />)} />
      <Route path="/tests" element={student(<PastTestsPage studentId={studentId} />)} />
      <Route path="/tests/:attemptId" element={student(<PastTestsPage studentId={studentId} />)} />
      <Route path="/review" element={student(<ReviewMistakesPage studentId={studentId} />)} />
      <Route path="/progress" element={student(<ProgressPage studentId={studentId} />)} />
      <Route path="/profile" element={student(<ProfilePage studentId={studentId} />)} />
      <Route path="/leaderboard" element={student(<LeaderboardPage studentId={studentId} />)} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route
        path="/verify"
        element={padded(
          <VerifyEmailPage email={session.email} isAdmin={admin} isVerified={Boolean(session.is_verified)} onVerified={onVerified} />
        )}
      />

      <Route path="/add" element={only(admin, <AddQuestionPage />)} />
      <Route path="/browse" element={only(admin, <BrowsePage canEdit />)} />
      <Route path="/edit/:id" element={only(admin, <EditQuestionPage />)} />
      <Route path="/students" element={only(admin, <AdminStudentsPage />)} />
      <Route path="/font-lab" element={only(admin && fontLabNavVisible(), <FontLabPage />)} />
      <Route
        path="/question-reports"
        element={only(canViewQuestionReports(session.email), <QuestionReportsDevPage viewerEmail={session.email} />)}
      />
      <Route path="/dev/question-reports" element={<Navigate to="/question-reports" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function App() {
  const [studentSession, setStudentSession] = React.useState(null);
  const [authBooting, setAuthBooting] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = observeAuthState((user) => {
      setStudentSession(buildStudentSession(user));
      setAuthBooting(false);
    });
    return () => unsubscribe();
  }, []);

  const setUser = (user) => setStudentSession(buildStudentSession(user));

  if (authBooting) return null;

  // Holds the page's height while its code loads, so the footer doesn't jump.
  const loading = <div className="app-main" />;

  return (
    <BrowserRouter>
      <PageMeta />
      {studentSession ? (
        <QuestionsProvider includeNeedsImage={isAdminEmail(studentSession.email)}>
          <UserProfileProvider uid={studentSession.student_id}>
            <FullTestLockProvider>
              <FullTestSync session={studentSession} />
              <AppShell
                studentFirstName={studentSession.first_name}
                isAdmin={isAdminEmail(studentSession.email)}
                questionReportsNavVisible={canViewQuestionReports(studentSession.email)}
                onLogout={() => logOut()}
              >
                <React.Suspense fallback={loading}>
                  <StudentRoutes session={studentSession} onVerified={setUser} />
                </React.Suspense>
              </AppShell>
            </FullTestLockProvider>
          </UserProfileProvider>
        </QuestionsProvider>
      ) : (
        <React.Suspense fallback={loading}>
          <LoggedOutRoutes onAuthenticated={setUser} />
        </React.Suspense>
      )}
    </BrowserRouter>
  );
}

export default App;

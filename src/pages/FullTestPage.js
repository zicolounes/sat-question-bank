import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TestHeader, TestScreen, TestTimer } from '../components/test/TestScreen';
import { TestResults } from '../components/test/TestResults';
import { PageBand, PageContent } from '../components/PageBand';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { Spinner } from '../components/ui/Spinner';
import { useQuestions } from '../context/QuestionsContext';
import { TEST_CONFIG, generateModule1, generateModule2, checkPoolSufficiency } from '../lib/testGenerator';
import { scorePracticeTest } from '../lib/testScoring';
import { saveFullTestAttempt } from '../lib/fullTestHistory';
import { syncFullTests } from '../lib/fullTestResponses';
import { saveLastFullTest } from '../lib/lastSession';
import { useFullTestLock, isFullTestLockedMode } from '../context/FullTestLockContext';

export const STORAGE_KEY = 'sat-full-test-session';

const TEST_SCOPE_LABELS = {
  full: 'Full practice test',
  rw: 'Reading and Writing section',
  math: 'Math section',
};

/**
 * Countdown timer persisted in localStorage.
 * If `initialSeconds <= 0`, the hook is inert: it does not read/write storage and never calls `onExpire`.
 * (Prevents stale keys like `sat-timer-break` from firing while you are in RW/Math.)
 */
function useCountdown(initialSeconds, onExpire, storageKey) {
  const [remaining, setRemaining] = React.useState(() =>
    initialSeconds > 0 ? initialSeconds : 0
  );
  const startTimeRef = React.useRef(Date.now());
  const initialRef = React.useRef(initialSeconds);
  const onExpireRef = React.useRef(onExpire);
  const expiredFiredRef = React.useRef(false);

  onExpireRef.current = onExpire;

  const fireExpireOnce = React.useCallback(() => {
    if (expiredFiredRef.current) return;
    expiredFiredRef.current = true;
    onExpireRef.current?.();
  }, []);

  React.useEffect(() => {
    expiredFiredRef.current = false;
  }, [storageKey, initialSeconds]);

  React.useEffect(() => {
    if (!initialSeconds || initialSeconds <= 0) {
      setRemaining(0);
      return;
    }

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const { startTime, initial } = JSON.parse(saved);
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const left = Math.max(0, Number(initial) - elapsed);
        setRemaining(left);
        startTimeRef.current = startTime;
        initialRef.current = Number(initial);
        if (left === 0) fireExpireOnce();
      } catch {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ startTime: Date.now(), initial: initialSeconds })
        );
        startTimeRef.current = Date.now();
        initialRef.current = initialSeconds;
        setRemaining(initialSeconds);
      }
    } else {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ startTime: Date.now(), initial: initialSeconds })
      );
      startTimeRef.current = Date.now();
      initialRef.current = initialSeconds;
      setRemaining(initialSeconds);
    }
  }, [storageKey, initialSeconds, fireExpireOnce]);

  React.useEffect(() => {
    if (!initialSeconds || initialSeconds <= 0) return;
    if (remaining <= 0) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const left = Math.max(0, initialRef.current - elapsed);
      setRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        fireExpireOnce();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [remaining, initialSeconds, fireExpireOnce]);

  return remaining;
}

function clearAllPhaseTimers() {
  ['rw-1', 'rw-2', 'break', 'math-1', 'math-2'].forEach((m) => {
    try {
      localStorage.removeItem(`sat-timer-${m}`);
    } catch {
      /* ignore */
    }
  });
}

/** Owns the break countdown so it never runs during a module. */
function BreakScreen({ onBreakDone, onLeave, timerHidden, onToggleTimer }) {
  const seconds = useCountdown(TEST_CONFIG.breakMinutes * 60, onBreakDone, 'sat-timer-break');
  return (
    <div className="flex min-h-[100svh] flex-col">
      <TestHeader
        title="Break"
        onLeave={onLeave}
        timer={<TestTimer seconds={seconds} hidden={timerHidden} onToggle={onToggleTimer} />}
      />
      <div className="mx-auto w-full max-w-xl px-4 py-16">
        <h2 className="text-4xl">Take your break</h2>
        <p className="mt-3 text-lg text-ink-muted">
          Reading and Writing is submitted. Math starts when the timer runs out, or sooner if you&apos;re ready.
        </p>
        <Button size="lg" className="mt-8" onClick={onBreakDone}>
          Start Math
        </Button>
      </div>
    </div>
  );
}

const RULES = [
  [
    'Module 2 depends on Module 1',
    'Each section has 2 modules. Do well on the first and the second gets harder, which is what makes the top scores possible. You’ll find out which one you got after the test, not during it.',
  ],
  [
    'The clock doesn’t stop',
    'A module submits itself when time runs out. If your browser closes, open this page again on the same device to pick up where you were.',
  ],
  [
    'You can skip around inside a module',
    'Mark questions for review, cross out answers, and check everything on one page before you submit. After that you can’t go back.',
  ],
  ['Leaving deletes the test', 'You can leave at any point, but your answers go with it and you won’t get a score.'],
];

function IntroScreen({ onStart, poolCheck, loading }) {
  const ready = !loading;
  return (
    <>
      <PageBand space="intro">
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-4xl">Take a full practice test</h1>
            <p className="mt-3 max-w-prose text-lg text-ink-muted">
              98 questions in 2 hours 14 minutes, plus a 10-minute break. It&apos;s timed and adaptive, like the
              digital SAT.
            </p>
            <Button size="lg" className="mt-8" loading={!ready} disabled={!poolCheck?.canGenerate} onClick={() => onStart('full')}>
              Start the full test
            </Button>
            {ready && !poolCheck?.canGenerate ? (
              <Notice tone="danger" className="mt-6">
                We couldn&apos;t load enough questions for a full test. Refresh the page to try again.
              </Notice>
            ) : null}
            {ready && poolCheck?.canGenerate && poolCheck.warnings?.length ? (
              <Notice tone="warning" className="mt-6">
                The question bank is short on some topics, so the mix may differ a little from the real test.
              </Notice>
            ) : null}
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-xl">Short on time? Take one section.</h2>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {[
                ['rw', 'Reading and Writing', '54 questions, 64 minutes', poolCheck?.canGenerateRw],
                ['math', 'Math', '44 questions, 70 minutes', poolCheck?.canGenerateMath],
              ].map(([scope, name, detail, can]) => (
                <div key={scope} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-bold">{name}</p>
                    <p className="text-ink-muted">{detail}</p>
                  </div>
                  <Button variant="secondary" disabled={!ready || !can} onClick={() => onStart(scope)}>
                    Start<span className="sr-only"> {name}</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageBand>
      <PageBand tone="tint">
        <h2 className="text-3xl">Before you start</h2>
        <dl className="mt-6 divide-y divide-line border-t border-line">
          {RULES.map(([title, text]) => (
            <div key={title} className="grid gap-x-12 gap-y-1 py-4 lg:grid-cols-12">
              <dt className="text-lg font-bold lg:col-span-4">{title}</dt>
              <dd className="max-w-prose text-ink-muted lg:col-span-8">{text}</dd>
            </div>
          ))}
        </dl>
      </PageBand>
    </>
  );
}

/** Main test page component */
export function FullTestPage({ studentId, studentEmail, studentName }) {
  const { questions, loading } = useQuestions();
  const { setLocked, registerTestActions, promptLeaveTest } = useFullTestLock();
  const navigate = useNavigate();
  
  // Test state
  const [mode, setMode] = React.useState('intro'); // intro, starting, rw-1, rw-2, break, math-1, math-2, results
  const [testScope, setTestScope] = React.useState('full'); // full | rw | math
  const [modules, setModules] = React.useState({});
  const [answers, setAnswers] = React.useState({});
  const [flagged, setFlagged] = React.useState(new Set());
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [finished, setFinished] = React.useState(null);
  const [reviewing, setReviewing] = React.useState(false);
  const [eliminated, setEliminated] = React.useState({}); // question id -> crossed-out letters
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [timerKey, setTimerKey] = React.useState(0);
  const [attemptId, setAttemptId] = React.useState(null);
  const [attemptCreatedAt, setAttemptCreatedAt] = React.useState(null);
  const [timeExpired, setTimeExpired] = React.useState(false);
  const submittingRef = React.useRef(false);
  
  // Check pool on load
  const poolCheck = React.useMemo(
    () => (!loading && questions.length ? checkPoolSufficiency(questions) : null),
    [loading, questions]
  );
  
  // Restore session from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.mode && data.mode !== 'intro' && data.mode !== 'results') {
          setMode(data.mode);
          setTestScope(data.testScope || 'full');
          setModules(data.modules || {});
          setAnswers(data.answers || {});
          setFlagged(new Set(data.flagged || []));
          setCurrentIndex(data.currentIndex || 0);
          setEliminated(data.eliminated || {});
          setTimerHidden(Boolean(data.timerHidden));
          setAttemptId(data.attemptId || null);
          setAttemptCreatedAt(data.attemptCreatedAt || null);
        }
      } catch (e) {
        console.error('Failed to restore test session', e);
      }
    }
  }, []);
  
  // Save session to localStorage
  React.useEffect(() => {
    if (mode !== 'intro' && mode !== 'results') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mode,
        testScope,
        modules,
        answers,
        flagged: Array.from(flagged),
        currentIndex,
        eliminated,
        timerHidden,
        attemptId,
        attemptCreatedAt,
        savedAt: Date.now(),
      }));
    }
  }, [mode, testScope, modules, answers, flagged, currentIndex, eliminated, timerHidden, attemptId, attemptCreatedAt]);

  React.useEffect(() => {
    setLocked(isFullTestLockedMode(mode));
    return () => setLocked(false);
  }, [mode, setLocked]);

  React.useEffect(() => {
    submittingRef.current = false;
    setTimeExpired(false);
    setReviewing(false);
  }, [mode]);
  
  // Get current module config
  const getCurrentModule = React.useCallback(() => {
    switch (mode) {
      case 'rw-1': return { key: 'rw1', questions: modules.rw1?.questions || [], minutes: TEST_CONFIG.rw.module1Minutes };
      case 'rw-2': return { key: 'rw2', questions: modules.rw2?.questions || [], minutes: TEST_CONFIG.rw.module2Minutes };
      case 'math-1': return { key: 'math1', questions: modules.math1?.questions || [], minutes: TEST_CONFIG.math.module1Minutes };
      case 'math-2': return { key: 'math2', questions: modules.math2?.questions || [], minutes: TEST_CONFIG.math.module2Minutes };
      default: return null;
    }
  }, [mode, modules]);
  
  // Use ref to store submit handler so timer callback always has latest version
  const submitRef = React.useRef(null);
  
  // Get time remaining for current module
  const currentModule = getCurrentModule();
  
  // Timer expiry handler - uses ref to avoid stale closures
  const handleTimerExpire = React.useCallback(() => {
    setTimeExpired(true);
    if (submitRef.current) submitRef.current();
  }, []);
  
  const timeRemaining = useCountdown(
    currentModule ? currentModule.minutes * 60 : 0,
    handleTimerExpire,
    `sat-timer-${mode}`
  );
  
  // Start test (full, rw-only, or math-only)
  function handleStartTest(scope = 'full') {
    clearAllPhaseTimers();
    setTestScope(scope);
    const id = `ft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    setAttemptId(id);
    setAttemptCreatedAt(new Date().toISOString());
    const usedIds = new Set();
    setAnswers({});
    setFlagged(new Set());
    setCurrentIndex(0);
    setEliminated({});
    setMode('starting');
    setTimerKey((k) => k + 1);

    if (scope === 'math') {
      const math1 = generateModule1(questions, 'Math', usedIds);
      math1.questions.forEach((q) => usedIds.add(q.id));
      setModules({
        math1: { questions: math1.questions, warnings: math1.warnings },
        usedIds: Array.from(usedIds),
      });
      window.setTimeout(() => setMode('math-1'), 650);
      return;
    }

    const rw1 = generateModule1(questions, 'English', usedIds);
    rw1.questions.forEach((q) => usedIds.add(q.id));

    if (scope === 'rw') {
      setModules({
        rw1: { questions: rw1.questions, warnings: rw1.warnings },
        usedIds: Array.from(usedIds),
      });
      window.setTimeout(() => setMode('rw-1'), 650);
      return;
    }

    const math1 = generateModule1(questions, 'Math', usedIds);
    math1.questions.forEach((q) => usedIds.add(q.id));
    setModules({
      rw1: { questions: rw1.questions, warnings: rw1.warnings },
      math1: { questions: math1.questions, warnings: math1.warnings },
      usedIds: Array.from(usedIds),
    });
    window.setTimeout(() => setMode('rw-1'), 650);
  }

  function finishTest(modulesSnapshot = modules) {
    const testResults = scorePracticeTest({ modules: modulesSnapshot, answers });
    const saved = (key) => ({
      questionIds: (modulesSnapshot?.[key]?.questions || []).map((q) => q.id),
      isHarder: Boolean(modulesSnapshot?.[key]?.isHarder),
    });
    const attempt = {
      id: attemptId,
      createdAt: attemptCreatedAt,
      completedAt: new Date().toISOString(),
      meta: {
        testScope,
        route: { rw2Harder: saved('rw2').isHarder, math2Harder: saved('math2').isHarder },
      },
      results: testResults,
      modules: { rw1: saved('rw1'), rw2: saved('rw2'), math1: saved('math1'), math2: saved('math2') },
      answers,
      flagged: Array.from(flagged),
    };
    setFinished(attempt);
    setMode('results');
    localStorage.removeItem(STORAGE_KEY);
    clearAllPhaseTimers();

    try {
      const stored = saveFullTestAttempt({ studentId, attempt });
      void syncFullTests({ studentId, studentEmail, studentName, questions });
      // The saved result has its own address, so it survives a refresh.
      navigate(`/tests/${stored.id}`, { replace: true });
    } catch (e) {
      // Storage is full or off: the result still shows on this page.
      console.error('Failed to save test', e);
    }

    if (studentId) {
      const correct = testResults?.total?.raw ?? 0;
      const total = testResults?.total?.maxRaw ?? 0;
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const est = testResults.total.range ?? (testResults.math ?? testResults.rw)?.range;
      const range = est ? ` · Estimated ${est.low}–${est.high}` : '';
      saveLastFullTest(studentId, {
        scoreLabel: TEST_SCOPE_LABELS[testScope] || 'Practice test',
        detail: `${correct}/${total} correct (${pct}%)${range} · Just now`,
        href: '/tests',
      });
    }
  }
  
  // Submit current module (RW/Math only; break uses `handleBreakDone`)
  function handleSubmitModule() {
    if (submittingRef.current) return;
    const currentMod = getCurrentModule();
    if (!currentMod) return;
    submittingRef.current = true;

    localStorage.removeItem(`sat-timer-${mode}`);

    if (mode === 'rw-1') {
      // Calculate RW M1 score and generate RW M2
      const m1Correct = currentMod.questions.filter(q => answers[q.id]?.correct).length;
      const usedIds = new Set(modules.usedIds || []);
      const rw2 = generateModule2(questions, 'English', m1Correct, usedIds);
      rw2.questions.forEach(q => usedIds.add(q.id));
      
      setModules(prev => ({
        ...prev,
        rw2: { questions: rw2.questions, isHarder: rw2.isHarder, warnings: rw2.warnings },
        usedIds: Array.from(usedIds),
      }));
      setCurrentIndex(0);
      setMode('rw-2');
    } else if (mode === 'rw-2') {
      if (testScope === 'rw') {
        finishTest(modules);
        return;
      }
      setMode('break');
    } else if (mode === 'math-1') {
      // Calculate Math M1 score and generate Math M2
      const m1Correct = currentMod.questions.filter(q => answers[q.id]?.correct).length;
      const usedIds = new Set(modules.usedIds || []);
      const math2 = generateModule2(questions, 'Math', m1Correct, usedIds);

      setModules(prev => ({
        ...prev,
        math2: { questions: math2.questions, isHarder: math2.isHarder, warnings: math2.warnings },
      }));
      setCurrentIndex(0);
      setMode('math-2');
    } else if (mode === 'math-2') {
      finishTest();
    }
  }
  
  // Keep ref updated for timer callback
  React.useEffect(() => {
    submitRef.current = handleSubmitModule;
  });

  const handleForfeitTest = React.useCallback(() => {
    clearAllPhaseTimers();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setAttemptId(null);
    setAttemptCreatedAt(null);
    setTestScope('full');
    setMode('intro');
    setModules({});
    setAnswers({});
    setFlagged(new Set());
    setCurrentIndex(0);
    setFinished(null);
    setEliminated({});
    setTimeExpired(false);
    submittingRef.current = false;
  }, []);

  React.useEffect(() => {
    registerTestActions({
      exitTest: handleForfeitTest,
    });
  }, [registerTestActions, handleForfeitTest]);
  
  function handleAnswer(questionId, answer) {
    setAnswers(prev => {
      const next = { ...prev };
      if (answer) next[questionId] = answer;
      else delete next[questionId];
      return next;
    });
  }
  
  function handleToggleFlag(questionId) {
    setFlagged(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  }
  
  function handleEliminate(questionId, letter) {
    setEliminated((prev) => {
      const out = prev[questionId] ?? [];
      return {
        ...prev,
        [questionId]: out.includes(letter) ? out.filter((l) => l !== letter) : [...out, letter],
      };
    });
  }

  const handleBreakDone = React.useCallback(() => {
    localStorage.removeItem('sat-timer-break');
    setCurrentIndex(0);
    setMode('math-1');
  }, []);

  const toggleTimer = () => setTimerHidden((v) => !v);

  if (mode === 'intro') {
    return <IntroScreen onStart={handleStartTest} poolCheck={poolCheck} loading={loading} />;
  }

  if (mode === 'break') {
    return (
      <BreakScreen
        onBreakDone={handleBreakDone}
        onLeave={promptLeaveTest}
        timerHidden={timerHidden}
        onToggleTimer={toggleTimer}
      />
    );
  }

  if (mode === 'results' && finished) {
    return (
      <TestResults
        attempt={finished}
        questions={questions}
        actions={
          <Button variant="secondary" onClick={handleForfeitTest}>
            Take another test
          </Button>
        }
      />
    );
  }

  const mod = getCurrentModule();
  if (!mod || mod.questions.length === 0) {
    return (
      <PageContent>
        <p role="status" className="flex items-center gap-3 text-lg">
          <Spinner label="" /> Picking your questions
        </p>
      </PageContent>
    );
  }

  return (
    <TestScreen
      key={`${mode}-${timerKey}`}
      sectionLabel={mode.startsWith('rw') ? 'Reading and Writing' : 'Math'}
      moduleNumber={mode.endsWith('2') ? 2 : 1}
      questions={mod.questions}
      answers={answers}
      flagged={flagged}
      eliminated={eliminated}
      currentIndex={currentIndex}
      reviewing={reviewing}
      timeRemaining={timeRemaining}
      timeExpired={timeExpired}
      timerHidden={timerHidden}
      onToggleTimer={toggleTimer}
      onAnswer={handleAnswer}
      onEliminate={handleEliminate}
      onToggleFlag={handleToggleFlag}
      onNavigate={setCurrentIndex}
      onReviewing={setReviewing}
      onSubmit={handleSubmitModule}
      onLeave={promptLeaveTest}
      studentEmail={studentEmail}
    />
  );
}

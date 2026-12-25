import React from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { PracticeResults } from '../components/practice/PracticeResults';
import { PracticeSession } from '../components/practice/PracticeSession';
import { PracticeSetBuilder } from '../components/practice/PracticeSetBuilder';
import { QuestionReportModal } from '../components/QuestionReportModal';
import { LoadError } from '../components/ui/LoadError';
import {
  SAT_TAXONOMY,
  findDomainForSkill,
  findSubjectAndDomainForSkill,
  findSubjectForDomain,
  getDomainsForSubject,
  getSkillsForSubjectDomain,
} from '../constants/satTaxonomy';
import { useIsAdmin } from '../context/AdminContext';
import { useQuestions } from '../context/QuestionsContext';
import { useUserProfile } from '../context/UserProfileContext';
import { filterQuestions, uniq } from '../lib/filtering';
import { appendResponseLog } from '../lib/firebase';
import { practiceHref } from '../lib/labels';
import { loadLastSession, saveInProgressPractice, saveLastPracticeRound } from '../lib/lastSession';
import { frqMatches, isFrq } from '../lib/questionFormat';
import {
  awardXp,
  baseXpForCorrect,
  recordPracticeAnswer,
  tryGrantDailyFirstCorrectBonus,
} from '../lib/userProfile';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Up to `targetSize` questions: missed items first, then same domain (+ difficulty when known) from the bank. */
function buildRetryMissSet(missedQuestions, allQuestions, targetSize = 5) {
  const m = missedQuestions.filter(Boolean);
  if (!m.length) return [];
  const used = new Set(m.map((q) => Number(q.id)));
  const shuffledMisses = shuffle([...m]);
  const out = [...shuffledMisses];
  if (out.length >= targetSize) return out.slice(0, targetSize);

  const domains = uniq(m.map((q) => String(q.domain ?? '').trim()).filter(Boolean));
  const difficulties = uniq(m.map((q) => String(q.difficulty ?? '').trim()).filter(Boolean));
  const extraPool = filterQuestions(allQuestions ?? [], {
    subject: 'Both',
    domains,
    skills: [],
    difficulties: difficulties.length ? difficulties : [],
    keyword: '',
  }).filter((q) => !used.has(Number(q.id)));

  for (const q of shuffle(extraPool)) {
    if (out.length >= targetSize) break;
    out.push(q);
    used.add(Number(q.id));
  }
  return out.slice(0, Math.min(targetSize, out.length));
}

function getDomainsBySubject(subject) {
  if (subject === 'Both') {
    return uniq([
      ...Object.keys(SAT_TAXONOMY.Math),
      ...Object.keys(SAT_TAXONOMY.English),
    ]);
  }
  if (!SAT_TAXONOMY[subject]) return [];
  return Object.keys(SAT_TAXONOMY[subject]);
}

function getSkillsBySubjectsAndDomains(subject, domains) {
  const pickedDomains = domains ?? [];
  if (!pickedDomains.length) return [];
  const subjects = subject === 'Both' ? ['Math', 'English'] : [subject];
  return uniq(
    subjects.flatMap((s) =>
      pickedDomains.flatMap((d) => getSkillsForSubjectDomain(s, d))
    )
  );
}

/** Parse `scoreByDomain` keys shaped like `Math • Advanced Math`. */
function parseScoreDomainKey(fullKey) {
  const sep = ' • ';
  const i = fullKey.indexOf(sep);
  if (i === -1) return null;
  const subject = fullKey.slice(0, i);
  const domain = fullKey.slice(i + sep.length);
  if (subject !== 'Math' && subject !== 'English') return null;
  return { subject, domain };
}

export function PracticePage({ studentId, studentEmail, studentName }) {
  const { questions, loading, error } = useQuestions();
  const isAdmin = useIsAdmin();
  const { publicProfile } = useUserProfile();
  /** Avoid double session bonus under React Strict Mode (ref resets on remount). */
  const lastSessionBonusIdRef = React.useRef(null);
  /** Profile level when the current session started (for end-of-session level-up banner). */
  const practiceSessionStartLevelRef = React.useRef(1);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const lastAppliedFilterKey = React.useRef('');
  const lastAppliedIdsParam = React.useRef('');
  const reviewAutoHandledRef = React.useRef(false);
  const resumePracticeHandledRef = React.useRef(false);
  const [retryMissesBooting, setRetryMissesBooting] = React.useState(false);
  const [fixedIdsPool, setFixedIdsPool] = React.useState(null); // null or Question[]

  const [subject, setSubject] = React.useState('Both');
  const [domains, setDomains] = React.useState([]);
  const [skills, setSkills] = React.useState([]);
  const [difficulties, setDifficulties] = React.useState([]);
  const [count, setCount] = React.useState(10);
  const [reportOpen, setReportOpen] = React.useState(false);

  const clearAllFilters = React.useCallback(() => {
    setFixedIdsPool(null);
    setSubject('Both');
    setDomains([]);
    setSkills([]);
    setDifficulties([]);
    setCount(10);
    navigate('/practice', { replace: true });
  }, [navigate]);

  const domainOptions = React.useMemo(
    () => getDomainsBySubject(subject),
    [subject]
  );
  const skillOptions = React.useMemo(
    () => getSkillsBySubjectsAndDomains(subject, domains),
    [subject, domains]
  );

  React.useEffect(() => {
    setDomains((prev) => prev.filter((d) => domainOptions.includes(d)));
  }, [domainOptions]);
  React.useEffect(() => {
    setSkills((prev) => prev.filter((s) => skillOptions.includes(s)));
  }, [skillOptions]);

  React.useEffect(() => {
    const idsParam = searchParams.get('ids');
    if (!idsParam) {
      if (lastAppliedIdsParam.current !== '') {
        lastAppliedIdsParam.current = '';
        setFixedIdsPool(null);
      }
      return;
    }
    if (lastAppliedIdsParam.current === idsParam) return;
    lastAppliedIdsParam.current = idsParam;
    const ids = String(idsParam)
      .split(',')
      .map((x) => Number(String(x).trim()))
      .filter((n) => Number.isFinite(n));
    if (!ids.length) return;
    const byId = new Map(questions.map((q) => [Number(q.id), q]));
    const picked = ids.map((id) => byId.get(Number(id))).filter(Boolean);
    if (!picked.length) return;
    setFixedIdsPool(picked);
    setCount(Math.min(10, Math.max(1, picked.length)));
  }, [searchParams, questions]);

  React.useEffect(() => {
    const subj = searchParams.get('subject');
    const skill = searchParams.get('skill');
    const domainParam = searchParams.get('domain');
    const diffParam = searchParams.get('difficulty');
    const countParam = searchParams.get('count');

    const key = `${subj ?? ''}|${skill ?? ''}|${domainParam ?? ''}|${diffParam ?? ''}|${countParam ?? ''}`;
    if (lastAppliedFilterKey.current === key) return;
    lastAppliedFilterKey.current = key;

    if (countParam != null && countParam !== '') {
      const n = Number(countParam);
      if (Number.isFinite(n)) setCount(Math.max(1, Math.min(50, Math.floor(n))));
    }

    if (diffParam && ['Easy', 'Medium', 'Hard'].includes(diffParam)) {
      setDifficulties([diffParam]);
    }

    if (skill) {
      if (subj === 'Math' || subj === 'English') {
        const domain = findDomainForSkill(subj, skill);
        if (domain) {
          setSubject(subj);
          setDomains([domain]);
          setSkills([skill]);
        } else {
          setSubject(subj);
          setSkills([skill]);
        }
      } else {
        const resolved = findSubjectAndDomainForSkill(skill);
        if (resolved) {
          setSubject(resolved.subject);
          setDomains([resolved.domain]);
          setSkills([skill]);
        } else {
          setSkills([skill]);
        }
      }
      return;
    }

    if (domainParam) {
      const decoded = decodeURIComponent(domainParam);
      const inferred =
        subj === 'Math' || subj === 'English' ? subj : findSubjectForDomain(decoded);
      if (inferred && getDomainsForSubject(inferred).includes(decoded)) {
        setSubject(inferred);
        setDomains([decoded]);
        setSkills([]);
      }
      return;
    }

    if (subj === 'Math' || subj === 'English') {
      setSubject(subj);
      if (!domainParam) {
        setDomains([]);
        setSkills([]);
      }
    }
  }, [searchParams]);

  const visualOnly = searchParams.get('visual') === '1';

  const pool = React.useMemo(() => {
    if (Array.isArray(fixedIdsPool)) return fixedIdsPool;
    let list = filterQuestions(questions, {
      subject,
      domains,
      skills,
      difficulties,
      keyword: '',
    });
    if (visualOnly) {
      list = list.filter((q) => {
        if (String(q?.image_url ?? '').trim()) return true;
        const t = String(q?.question_text ?? '').toLowerCase();
        return /\b(graph|table|chart|figure|diagram)\b/.test(t);
      });
    }
    return list;
  }, [questions, subject, domains, skills, difficulties, fixedIdsPool, visualOnly]);

  const [mode, setMode] = React.useState('config'); // config | session | results
  const [session, setSession] = React.useState(null);
  /** Set when session-end XP bonus causes a level increase (from → to). */
  const [sessionLevelUp, setSessionLevelUp] = React.useState(null);

  React.useEffect(() => {
    if (mode !== 'results' || !session || !studentId) return;
    const sid = session.session_id;
    if (!sid || lastSessionBonusIdRef.current === sid) return;
    lastSessionBonusIdRef.current = sid;
    setSessionLevelUp(null);
    const correct = Object.values(session.answers).filter((a) => a.correct).length;
    const bonus = 25 + correct * 2;
    awardXp(studentId, bonus)
      .then((r) => {
        const started = practiceSessionStartLevelRef.current;
        if (r?.newLevel > started) {
          setSessionLevelUp({ from: started, to: r.newLevel });
        }
      })
      .catch(() => {});
  }, [mode, session, studentId]);
  const [questionStartMs, setQuestionStartMs] = React.useState(Date.now());
  const [frqDraftChanged, setFrqDraftChanged] = React.useState(false);

  const startFromQuestionList = React.useCallback(
    (pickedQuestions) => {
      const picked = Array.isArray(pickedQuestions) ? pickedQuestions.filter(Boolean) : [];
      if (!picked.length) return;
      practiceSessionStartLevelRef.current = Number(publicProfile?.level) || 1;
      setSession({
        session_id: crypto.randomUUID(),
        questions: picked,
        idx: 0,
        answers: {},
        scoreByDomain: {},
        eliminated: {},
      });
      setFrqInput('');
      setFrqDraftChanged(false);
      setQuestionStartMs(Date.now());
      lastSessionBonusIdRef.current = null;
      setSessionLevelUp(null);
      setMode('session');
    },
    [publicProfile?.level]
  );

  React.useEffect(() => {
    if (mode !== 'results' || !session || !studentId) return;
    saveLastPracticeRound(studentId, session);
  }, [mode, session, studentId]);

  React.useEffect(() => {
    if (mode !== 'session' || !session || !studentId) return;
    saveInProgressPractice(studentId, session);
  }, [mode, session, studentId]);

  React.useEffect(() => {
    if (!location.state?.resumePractice || !studentId) {
      resumePracticeHandledRef.current = false;
      return;
    }
    if (loading) return;

    const stored = loadLastSession(studentId);
    const snap = stored?.inProgress ? stored.session : null;
    if (!snap?.questionIds?.length) {
      navigate('.', { replace: true, state: {} });
      return;
    }
    if (resumePracticeHandledRef.current) return;
    resumePracticeHandledRef.current = true;

    const byId = new Map(questions.map((q) => [Number(q.id), q]));
    const picked = snap.questionIds.map((id) => byId.get(Number(id))).filter(Boolean);
    if (!picked.length) {
      navigate('.', { replace: true, state: {} });
      return;
    }

    const idx = Math.min(Math.max(0, Number(snap.idx) || 0), picked.length - 1);
    practiceSessionStartLevelRef.current = Number(publicProfile?.level) || 1;
    setSession({
      session_id: snap.session_id || crypto.randomUUID(),
      questions: picked,
      idx,
      answers: snap.answers ?? {},
      scoreByDomain: snap.scoreByDomain ?? {},
      eliminated: snap.eliminated ?? {},
    });
    setFrqInput('');
    setFrqDraftChanged(false);
    setQuestionStartMs(Date.now());
    lastSessionBonusIdRef.current = null;
    setSessionLevelUp(null);
    setMode('session');
    navigate('.', { replace: true, state: {} });
  }, [location.state, studentId, loading, questions, navigate, publicProfile?.level]);

  // "Practice 8 questions" on Home opens the set itself, not the setup page.
  React.useEffect(() => {
    if (!location.state?.startNow || loading || !questions.length) return;
    const subj = searchParams.get('subject');
    const skill = searchParams.get('skill');
    const matching = filterQuestions(questions, {
      subject: subj || 'Both',
      domains: [],
      skills: skill ? [skill] : [],
      difficulties: [],
      keyword: '',
    });
    const n = Math.max(1, Math.min(50, Number(searchParams.get('count')) || 10));
    navigate('/practice', { replace: true, state: {} });
    startFromQuestionList(shuffle(matching).slice(0, n));
  }, [location.state, loading, questions, searchParams, navigate, startFromQuestionList]);

  function start() {
    const n = Math.max(1, Math.min(Number(count) || 1, pool.length || 1));
    startFromQuestionList(shuffle(pool).slice(0, n));
  }

  React.useEffect(() => {
    const ids = location.state?.reviewAuto?.ids;
    if (!Array.isArray(ids) || !ids.length) {
      reviewAutoHandledRef.current = false;
      return;
    }
    if (loading) return;
    const byId = new Map(questions.map((q) => [Number(q.id), q]));
    const picked = ids.map((id) => byId.get(Number(id))).filter(Boolean);
    if (!picked.length) {
      navigate('.', { replace: true, state: {} });
      return;
    }
    if (reviewAutoHandledRef.current) return;
    reviewAutoHandledRef.current = true;
    const n = Math.min(10, picked.length);
    setFixedIdsPool(picked);
    setCount(n);
    navigate('.', { replace: true, state: {} });
    startFromQuestionList(shuffle(picked).slice(0, n));
  }, [location.state, questions, loading, navigate, startFromQuestionList]);

  React.useEffect(() => {
    const payload = location.state?.retryMissesAuto;
    if (!payload?.ids?.length) return;
    if (loading) return;

    const ids = payload.ids.map((x) => Number(x)).filter((n) => Number.isFinite(n));
    if (!ids.length) {
      navigate('.', { replace: true, state: {} });
      setRetryMissesBooting(false);
      return;
    }

    const sessionQs = session?.questions ?? [];
    const byBank = new Map((questions ?? []).map((q) => [Number(q.id), q]));
    const missed = ids
      .map((id) => byBank.get(id) ?? sessionQs.find((q) => Number(q.id) === id))
      .filter(Boolean);
    if (!missed.length) {
      navigate('.', { replace: true, state: {} });
      setRetryMissesBooting(false);
      return;
    }

    const picked = buildRetryMissSet(missed, questions, 5);
    if (!picked.length) {
      navigate('.', { replace: true, state: {} });
      setRetryMissesBooting(false);
      return;
    }

    let cancelled = false;
    const delayMs = 650;
    const t = window.setTimeout(() => {
      if (cancelled) return;
      setFixedIdsPool(null);
      navigate('.', { replace: true, state: {} });
      startFromQuestionList(picked);
      setRetryMissesBooting(false);
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [location.state, questions, loading, session, navigate, startFromQuestionList]);

  function currentQuestion() {
    if (!session) return null;
    return session.questions[session.idx] ?? null;
  }

  const q = currentQuestion();
  const frq = isFrq(q);
  const [frqInput, setFrqInput] = React.useState('');
  const questionId = q?.id;

  React.useEffect(() => {
    if (questionId == null) return;
    setQuestionStartMs(Date.now());
    setFrqDraftChanged(false);
  }, [questionId]);

  function toggleEliminate(choice) {
    if (!session || !q) return;
    const key = String(choice).toUpperCase();
    setSession((s) => {
      const perQ = s.eliminated?.[q.id] ?? {};
      const nextPerQ = { ...perQ, [key]: !perQ[key] };
      return { ...s, eliminated: { ...s.eliminated, [q.id]: nextPerQ } };
    });
  }

  function answer(choice) {
    if (!session || !q) return;
    if (session.answers[q.id]) return;

    const selected = String(choice);
    const correct = frq
      ? frqMatches(q.correct_answer, selected)
      : String(selected).toUpperCase() === String(q.correct_answer).toUpperCase();

    setSession((s) => {
      const nextAnswers = { ...s.answers, [q.id]: { selected, correct } };
      const domainKey = `${q.subject} • ${q.domain}`;
      const prev = s.scoreByDomain[domainKey] ?? { correct: 0, total: 0 };
      const nextScoreByDomain = {
        ...s.scoreByDomain,
        [domainKey]: {
          correct: prev.correct + (correct ? 1 : 0),
          total: prev.total + 1,
        },
      };
      return { ...s, answers: nextAnswers, scoreByDomain: nextScoreByDomain };
    });

    const timeSpentSeconds = Math.max(
      1,
      Math.round((Date.now() - questionStartMs) / 1000)
    );

    const answerChanged = frq && frqDraftChanged;

    const responseRow = {
      student_id: studentId,
      student_email: studentEmail ?? '',
      student_name: studentName ?? '',
      session_id: session.session_id,
      question_id: q.id,
      subject: q.subject,
      domain: q.domain,
      skill: q.skill,
      difficulty: q.difficulty,
      selected_answer: selected,
      correct_answer: q.correct_answer,
      is_correct: correct,
      time_spent_seconds: timeSpentSeconds,
      answer_changed: answerChanged,
      timestamp: new Date().toISOString(),
    };

    appendResponseLog(responseRow).catch((e) => {
      console.error('Failed to append response log', e);
    });

    if (studentId) {
      void recordPracticeAnswer(studentId, { subject: q.subject, correct })
        .then(() => {
          if (!correct) return undefined;
          return tryGrantDailyFirstCorrectBonus(studentId).then(() =>
            awardXp(studentId, baseXpForCorrect(q.difficulty))
          );
        })
        .catch((e) => console.error('Practice stats / XP failed', e));
    }
  }

  function next() {
    if (!session) return;
    const isLast = session.idx >= session.questions.length - 1;
    if (isLast) {
      setMode('results');
      return;
    }
    setFrqInput('');
    setFrqDraftChanged(false);
    setSession((s) => ({ ...s, idx: s.idx + 1 }));
  }

  if (loading || retryMissesBooting) {
    return (
      <div>
        <p role="status" className="text-lg text-ink-muted">
          {retryMissesBooting ? 'Picking up to 5 questions from what you missed' : 'Loading questions'}
        </p>
        <div className="mt-8 grid gap-12 lg:grid-cols-12" aria-hidden="true">
          <div className="skeleton h-64 lg:col-span-8" />
          <div className="skeleton h-64 lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error) return <LoadError title="We couldn't load the questions" />;

  if (mode === 'config') {
    // Any change to the set clears a pre-picked list (e.g. "retry misses") so the filters take over.
    const edit = (setter) => (value) => {
      setFixedIdsPool(null);
      setter(value);
    };
    return (
      <PracticeSetBuilder
        questions={questions}
        visualOnly={visualOnly}
        fixedCount={Array.isArray(fixedIdsPool) ? fixedIdsPool.length : null}
        subject={subject}
        onSubjectChange={edit(setSubject)}
        domains={domains}
        onDomainsChange={edit(setDomains)}
        domainOptions={domainOptions}
        skills={skills}
        onSkillsChange={edit(setSkills)}
        skillOptions={skillOptions}
        difficulties={difficulties}
        onDifficultiesChange={edit(setDifficulties)}
        count={count}
        onCountChange={setCount}
        poolSize={pool.length}
        onStart={start}
        onClear={clearAllFilters}
      />
    );
  }

  if (mode === 'results' && session) {
    const total = session.questions.length;
    const correct = Object.values(session.answers).filter((a) => a.correct).length;
    /** XP from this set: per correct answer plus the end-of-set bonus (same math as the awards above). */
    const xpEarned =
      session.questions.reduce(
        (sum, q) => sum + (session.answers[q.id]?.correct ? baseXpForCorrect(q.difficulty) : 0),
        0
      ) +
      25 +
      correct * 2;
    const missIds = session.questions
      .filter((q) => session.answers[q.id] && !session.answers[q.id].correct)
      .map((q) => q.id);

    const resetToConfig = (path) => {
      setSession(null);
      setSessionLevelUp(null);
      setFixedIdsPool(null);
      setSubject('Both');
      setDomains([]);
      setSkills([]);
      setDifficulties([]);
      setMode('config');
      navigate(path ?? '/practice', { replace: true });
    };

    return (
      <PracticeResults
        correct={correct}
        total={total}
        domains={Object.entries(session.scoreByDomain).flatMap(([key, s]) => {
          const parsed = parseScoreDomainKey(key);
          return parsed && s.total ? [{ ...parsed, ...s }] : [];
        })}
        xp={studentId ? xpEarned : 0}
        levelUp={sessionLevelUp && sessionLevelUp.to > sessionLevelUp.from ? sessionLevelUp : null}
        missCount={missIds.length}
        onRetryMisses={() => {
          setRetryMissesBooting(true);
          navigate('/practice', { replace: true, state: { retryMissesAuto: { ids: missIds } } });
        }}
        onPracticeWeakest={({ subject: subj, domain }) =>
          resetToConfig(practiceHref({ subject: subj, domain, count: Math.min(10, Math.max(1, total)) }))
        }
        onNewSet={() => resetToConfig('/practice')}
      />
    );
  }

  if (!session || !q) return null;

  return (
    <>
      <PracticeSession
        key={q.id}
        question={q}
        number={session.idx + 1}
        total={session.questions.length}
        answered={session.answers[q.id]}
        eliminated={session.eliminated?.[q.id] ?? {}}
        frqInput={frqInput}
        onFrqInput={(value) => {
          if (frqInput && frqInput !== value) setFrqDraftChanged(true);
          setFrqInput(value);
        }}
        onAnswer={answer}
        onEliminate={toggleEliminate}
        onNext={next}
        // The set is already saved, so there is nothing to confirm: Home offers to finish it.
        onStop={() => {
          setSession(null);
          setFixedIdsPool(null);
          setMode('config');
          navigate('/');
        }}
        onReport={studentId ? () => setReportOpen(true) : null}
        showId={isAdmin}
      />
      <QuestionReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        questionId={q.id}
        studentEmail={studentEmail}
      />
    </>
  );
}

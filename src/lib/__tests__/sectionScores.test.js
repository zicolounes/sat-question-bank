import { getAttemptScores, scorePracticeTest } from '../testScoring';
import { getLastSessionCard } from '../lastSession';

const q = (id, subject) => ({
  id,
  subject,
  domain: subject === 'Math' ? 'Algebra' : 'Craft and Structure',
  difficulty: 'Medium',
  choice_a: 'a',
  correct_answer: 'A',
});
const mod = (from, subject, isHarder) => ({
  isHarder,
  questions: Array.from({ length: 4 }, (_, i) => q(from + i, subject)),
});
const allCorrect = (modules) =>
  Object.fromEntries(
    Object.values(modules).flatMap((m) => m.questions.map((x) => [x.id, { selected: 'A', correct: true }]))
  );

const math = { math1: mod(1, 'Math', false), math2: mod(11, 'Math', true) };
const rw = { rw1: mod(21, 'English', false), rw2: mod(31, 'English', true) };

test('a Math-only test reports Math only', () => {
  const r = scorePracticeTest({ modules: math, answers: allCorrect(math) });
  expect(r.math.range.low).toBeGreaterThan(200);
  expect(r.rw).toBeNull();
  expect(r.total.range).toBeNull();
  expect(r.total.raw).toBe(8);
  expect(r.total.maxRaw).toBe(8);
});

test('a Reading and Writing-only test reports no Math score', () => {
  const r = scorePracticeTest({ modules: rw, answers: allCorrect(rw) });
  expect(r.rw.range.low).toBeGreaterThan(200);
  expect(r.math).toBeNull();
  expect(r.total.range).toBeNull();
});

test('a full test still reports both sections and a total', () => {
  const modules = { ...math, ...rw };
  const r = scorePracticeTest({ modules, answers: allCorrect(modules) });
  expect(r.total.range.low).toBe(r.rw.range.low + r.math.range.low);
});

test('a Math-only test saved before the fix no longer shows the invented scores', () => {
  const saved = {
    modules: {
      rw1: { questionIds: [] },
      rw2: { questionIds: [] },
      math1: { questionIds: [1, 2] },
      math2: { questionIds: [3, 4] },
    },
    results: {
      rw: { range: { low: 460, high: 540 } },
      math: { range: { low: 200, high: 240 } },
      total: { range: { low: 660, high: 780 } },
    },
  };
  expect(getAttemptScores(saved)).toEqual({
    rw: null,
    math: { low: 200, high: 240 },
    total: null,
  });
});

test('the Home resume card drops an invented total saved before the fix', () => {
  localStorage.setItem(
    'sat-last-session-s1',
    JSON.stringify({
      version: 1,
      kind: 'fullTest',
      inProgress: false,
      label: 'Math section',
      detail: '30/44 correct (68%) · Est. 1040–1200 · Just now',
      savedAt: Date.now(),
    })
  );
  const card = getLastSessionCard('s1');
  expect(card.detail).toContain('30/44 correct');
  expect(card.detail).not.toContain('1040');
});

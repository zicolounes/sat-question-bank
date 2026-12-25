import { buildReviewQueue } from '../reviewQueue';
import { buildFullTestResponses, isSkippedResponse } from '../fullTestResponses';

jest.mock('../firebase', () => ({}));

const row = (id, day, { selected = 'B', correct = false, session = 'practice' } = {}) => ({
  question_id: String(id), session_id: session, selected_answer: selected, is_correct: correct,
  timestamp: `2026-12-${day}T10:00:00.000Z`,
});
const skip = (id, day) => row(id, day, { selected: '', session: 'ft_1' });
const ids = (list) => list.map((x) => x.questionId);

test('skipped questions are kept apart from mistakes', () => {
  const { wrong, skipped } = buildReviewQueue([row(1, '10'), skip(2, '11'), row(3, '12', { correct: true })]);
  expect(ids(wrong)).toEqual([1]);
  expect(ids(skipped)).toEqual([2]);
});

test('a skipped question leaves the list once it is answered', () => {
  const { skipped } = buildReviewQueue([skip(1, '10'), row(1, '11', { correct: true }), skip(2, '10')]);
  expect(ids(skipped)).toEqual([2]);
});

test('a question both missed and skipped is listed once, as a mistake', () => {
  const { wrong, skipped } = buildReviewQueue([row(1, '10'), skip(1, '12')]);
  expect(ids(wrong)).toEqual([1]);
  expect(skipped).toEqual([]);
});

test('a blank test adds no mistakes and no activity', () => {
  const questions = [1, 2, 3].map((id) => ({ id, subject: 'Math', correct_answer: 'A' }));
  const rows = buildFullTestResponses(
    { id: 'ft_blank', completedAt: '2026-12-20T10:00:00.000Z', modules: { math1: { questionIds: [1, 2, 3] } }, answers: {} },
    questions,
    { studentId: 's1' }
  );
  expect(buildReviewQueue(rows).wrong).toEqual([]);
  expect(buildReviewQueue(rows).skipped).toHaveLength(3);
  // Streaks, goals, accuracy and badges all read what is left after this filter.
  expect(rows.filter((r) => !isSkippedResponse(r))).toEqual([]);
});

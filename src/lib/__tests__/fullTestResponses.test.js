import { hasResponsesForSession, saveResponseLogs } from '../firebase';
import { getFullTestAttempt, saveFullTestAttempt } from '../fullTestHistory';
import { buildFullTestResponses, isSkippedResponse, syncFullTests } from '../fullTestResponses';

jest.mock('../firebase', () => ({
  hasResponsesForSession: jest.fn(),
  saveResponseLogs: jest.fn(),
}));

const questions = [1, 2, 3].map((id) => ({
  id, subject: 'Math', domain: 'Algebra', skill: 'Linear equations', difficulty: 'Easy', correct_answer: 'A',
}));
const student = { studentId: 's1', studentEmail: 's1@example.test', studentName: 'Sam' };
const attempt = {
  id: 'ft_1',
  completedAt: '2026-12-20T15:00:00.000Z',
  modules: { math1: { questionIds: [1, 2] }, math2: { questionIds: [3, 99] } },
  answers: { 1: { selected: 'A', correct: true }, 2: { selected: 'B', correct: false } },
};

beforeEach(() => {
  localStorage.clear();
  hasResponsesForSession.mockReset().mockResolvedValue(false);
  saveResponseLogs.mockReset().mockResolvedValue(undefined);
});

test('one row per question, dated when the test was finished', () => {
  const rows = buildFullTestResponses(attempt, questions, student);
  // 99 is no longer in the bank.
  expect(rows.map((r) => [r.question_id, r.is_correct, isSkippedResponse(r)])).toEqual([
    [1, true, false],
    [2, false, false],
    [3, false, true],
  ]);
  expect(rows.every((r) => r.timestamp.startsWith('2026-12-20T14:59:59'))).toBe(true);
  expect(rows[0].timestamp < rows[1].timestamp).toBe(true);
});

test('a test already in this browser is copied once', async () => {
  saveFullTestAttempt({ studentId: 's1', attempt });
  await syncFullTests({ ...student, questions });
  await syncFullTests({ ...student, questions });
  expect(saveResponseLogs).toHaveBeenCalledTimes(1);
  expect(getFullTestAttempt({ studentId: 's1', attemptId: 'ft_1' }).responsesSavedAt).toBeTruthy();
});

test('a test saved from another tab is not copied again', async () => {
  hasResponsesForSession.mockResolvedValue(true);
  saveFullTestAttempt({ studentId: 's1', attempt });
  await syncFullTests({ ...student, questions });
  expect(saveResponseLogs).not.toHaveBeenCalled();
});

test('a failed copy is tried again next time', async () => {
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => {});
  saveResponseLogs.mockRejectedValueOnce(new Error('offline'));
  saveFullTestAttempt({ studentId: 's1', attempt });
  await syncFullTests({ ...student, questions });
  await syncFullTests({ ...student, questions });
  expect(saveResponseLogs).toHaveBeenCalledTimes(2);
  quiet.mockRestore();
});

test('blank practice rows without a full-test id are not treated as skipped', () => {
  expect(isSkippedResponse({ session_id: 'abc', selected_answer: '' })).toBe(false);
});

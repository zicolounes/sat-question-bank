import { getMissedQuestions } from '../testScoring';

test('skipped questions are listed with the wrong ones', () => {
  const questions = [1, 2, 3].map((id) => ({ id, subject: 'Math', correct_answer: 'A' }));
  const answers = {
    1: { selected: 'A', correct: true },
    2: { selected: 'B', correct: false },
  };
  const missed = getMissedQuestions(questions, answers);
  expect(missed.map((q) => q.id)).toEqual([2, 3]);
  expect(missed[0]).toMatchObject({ studentAnswer: 'B', skipped: false });
  expect(missed[1]).toMatchObject({ studentAnswer: null, skipped: true });
});

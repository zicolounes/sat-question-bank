import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FullTestPage, STORAGE_KEY } from '../FullTestPage';
import { FullTestLockProvider } from '../../context/FullTestLockContext';

const mockQuestions = [
  { id: 1, subject: 'Math', domain: 'Algebra', skill: 'Linear equations', difficulty: 'Easy', question_text: 'What is 2 + 4?', correct_answer: '6' },
  { id: 2, subject: 'Math', domain: 'Algebra', skill: 'Linear equations', difficulty: 'Easy', question_text: 'What is 3 + 4?', correct_answer: '7' },
];

jest.mock('../../lib/firebase', () => ({ submitQuestionReport: jest.fn() }));
jest.mock('../../context/QuestionsContext', () => ({
  useQuestions: () => ({ questions: mockQuestions, loading: false }),
}));

/** Opens a Math module already under way, the way the app restores one. */
function openTest() {
  localStorage.clear();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ mode: 'math-1', testScope: 'math', modules: { math1: { questions: mockQuestions } }, answers: {}, flagged: [], currentIndex: 0 })
  );
  render(
    <MemoryRouter>
      <FullTestLockProvider>
        <FullTestPage studentId="s1" studentEmail="s1@example.test" />
      </FullTestLockProvider>
    </MemoryRouter>
  );
}
const savedAnswer = (id) => JSON.parse(localStorage.getItem(STORAGE_KEY)).answers[id];
const type = (value) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });
const next = () => act(() => screen.getByRole('button', { name: /next/i }).click());
const previous = () => act(() => screen.getByRole('button', { name: /previous|back/i }).click());

test('a typed answer is kept when the student moves on', () => {
  openTest();
  type('6');
  next();
  previous();
  expect(screen.getByRole('textbox')).toHaveValue('6');
  expect(savedAnswer(1)).toEqual({ selected: '6', correct: true });
});

test('changing a typed answer changes what gets scored', () => {
  openTest();
  type('5');
  const submit = screen.queryByRole('button', { name: /submit answer/i });
  if (submit) fireEvent.click(submit);
  expect(savedAnswer(1).correct).toBe(false);
  type('6');
  next();
  expect(savedAnswer(1)).toEqual({ selected: '6', correct: true });
});

test('clearing a typed answer makes the question unanswered again', () => {
  openTest();
  type('6');
  type('');
  next();
  expect(savedAnswer(1)).toBeUndefined();
});

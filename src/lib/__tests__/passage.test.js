import raw from '../../../data/questions.json';
import { splitPassage } from '../passage';

const bank = Array.isArray(raw) ? raw : raw.questions;
const english = bank.filter((q) => q.subject === 'English');
const bare = (s) => s.replace(/\s+/g, '');

test('every Reading and Writing question splits without losing text', () => {
  const bad = english.filter((q) => {
    const { passage, stem } = splitPassage(q);
    return (
      !passage || !stem.endsWith('?') || stem.length > 260 || bare(passage + stem) !== bare(q.question_text)
    );
  });
  expect(bad.map((q) => q.id)).toEqual([]);
});

test('Math questions are left whole', () => {
  expect(splitPassage({ subject: 'Math', question_text: 'If x = 2, what is 3x?' })).toEqual({
    passage: '',
    stem: 'If x = 2, what is 3x?',
  });
});

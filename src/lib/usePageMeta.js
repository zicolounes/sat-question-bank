import React from 'react';
import { useLocation } from 'react-router-dom';

const DEFAULT = ['SAT Summit: free digital SAT practice by Lounes Learning', 'Timed, adaptive SAT practice tests and questions sorted by skill, with explanations, from the tutors at Lounes Learning.'];

const PAGES = [
  [/^\/practice/, 'Practice questions', 'Pick a section, topic and difficulty, and see each answer explained.'],
  [/^\/full-test/, 'Take a practice test', 'A timed, adaptive digital SAT practice test: 98 questions in 2 hours 14 minutes.'],
  [/^\/tests\/./, 'Test results', 'Your score, results by topic and the questions to go over.'],
  [/^\/tests/, 'Practice tests', 'Every practice test you have finished, with its score.'],
  [/^\/review/, 'Review mistakes', 'Questions you missed or skipped, with explanations.'],
  [/^\/progress/, 'Progress', 'Your scores and accuracy by topic and skill.'],
  [/^\/profile/, 'Profile', 'Your name, avatar, level and badges.'],
  [/^\/leaderboard/, 'Leaderboard', 'Students ranked by XP.'],
  [/^\/verify/, 'Check your email', 'Confirm your email to start practicing.'],
  [/^\/privacy/, 'Privacy', 'What SAT Summit stores about you and who can see it.'],
  [/^\/terms/, 'Terms', 'The terms for using SAT Summit.'],
  [/^\/students/, 'Students', ''],
  [/^\/browse/, 'Question bank', ''],
  [/^\/add/, 'Add a question', ''],
  [/^\/edit/, 'Edit question', ''],
  [/^\/question-reports/, 'Question reports', ''],
];

/** Sets the tab title and description for the current page. */
export function usePageMeta() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    const page = PAGES.find(([re]) => re.test(pathname));
    document.title = page ? `${page[1]} | SAT Summit` : DEFAULT[0];
    document.querySelector('meta[name="description"]')?.setAttribute('content', page?.[2] || DEFAULT[1]);
  }, [pathname]);
}

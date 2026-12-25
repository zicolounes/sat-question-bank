/**
 * Keeps the question bank on the device for a day. Loading it costs one database read per question,
 * and the free plan allows 50,000 reads a day.
 */
const KEY = 'sat-question-bank-v1';
const MAX_AGE = 24 * 3600e3;

/** `fresh` is false once the copy is over a day old: refetch, and use this only if that fails. */
export function readQuestionCache(now = Date.now()) {
  try {
    const { savedAt, questions } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    if (!questions?.length) return null;
    const age = now - savedAt;
    return { questions, fresh: age >= 0 && age < MAX_AGE };
  } catch {
    return null;
  }
}

export function writeQuestionCache(questions, now = Date.now()) {
  if (!questions?.length) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ savedAt: now, questions }));
  } catch {
    // Storage is full or turned off: the next visit reads the bank again.
  }
}

export function clearQuestionCache() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}

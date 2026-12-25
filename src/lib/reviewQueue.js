import { isSkippedResponse } from './fullTestResponses';

function isTrue(v) {
  return v === true || v === 1 || ['true', '1', 'yes'].includes(String(v).toLowerCase());
}

function isoTime(v) {
  return v instanceof Date ? v.toISOString() : String(v ?? '');
}

/**
 * Splits practice records into the two Review lists, newest first, one entry per question.
 * Home counts `wrong` and Review shows both, so the numbers always agree.
 * - wrong: answered incorrectly at least once.
 * - skipped: left blank in a full test and not answered since. Never counted as a mistake.
 */
export function buildReviewQueue(rows) {
  const wrong = new Map();
  const skipped = new Map();
  const lastAnswered = new Map();
  const keepLatest = (map, item) => {
    const prev = map.get(item.questionId);
    if (!prev || item.ts > prev.ts) map.set(item.questionId, item);
  };

  for (const r of rows ?? []) {
    const questionId = Number(r.question_id ?? r.questionId);
    if (!Number.isFinite(questionId)) continue;
    const item = {
      questionId,
      ts: isoTime(r.timestamp),
      selectedAnswer: String(r.selected_answer ?? r.selectedAnswer ?? '').trim(),
      correctAnswer: String(r.correct_answer ?? r.correctAnswer ?? '').trim(),
    };
    if (isSkippedResponse(r)) {
      keepLatest(skipped, item);
      continue;
    }
    if (item.ts > (lastAnswered.get(questionId) ?? '')) lastAnswered.set(questionId, item.ts);
    if (!isTrue(r.is_correct)) keepLatest(wrong, item);
  }

  const newestFirst = (list) => list.sort((a, b) => b.ts.localeCompare(a.ts));
  return {
    wrong: newestFirst([...wrong.values()]),
    skipped: newestFirst(
      [...skipped.values()].filter(
        (s) => !wrong.has(s.questionId) && !(lastAnswered.get(s.questionId) > s.ts)
      )
    ),
  };
}

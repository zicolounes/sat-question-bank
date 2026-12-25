import React from 'react';
import { hasResponsesForSession, saveResponseLogs } from './firebase';
import { listFullTestAttempts, markFullTestSynced } from './fullTestHistory';

/**
 * Full tests live in this browser's localStorage. Progress, Review and Home read the `responses`
 * collection, so finished tests are copied there, one row per question. That includes tests
 * finished before this existed. Each attempt is copied once.
 */

const MODULE_KEYS = ['rw1', 'rw2', 'math1', 'math2'];

/** A question left blank in a full test. It goes to Review mistakes and counts toward nothing else. */
export function isSkippedResponse(r) {
  return String(r?.session_id ?? '').startsWith('ft_') && String(r?.selected_answer ?? '').trim() === '';
}

/** One row per question, in test order. Questions no longer in the bank are left out. */
export function buildFullTestResponses(attempt, questions, student) {
  const byId = new Map((questions ?? []).map((q) => [String(q.id), q]));
  const ids = MODULE_KEYS.flatMap((k) => attempt?.modules?.[k]?.questionIds ?? []);
  const end = new Date(attempt?.completedAt ?? '').getTime();
  if (!Number.isFinite(end)) return [];

  return ids
    .map((id, i) => {
      const q = byId.get(String(id));
      if (!q) return null;
      const answer = attempt.answers?.[id];
      return {
        student_id: student.studentId,
        student_email: student.studentEmail ?? '',
        student_name: student.studentName ?? '',
        session_id: attempt.id,
        question_id: q.id,
        subject: q.subject,
        domain: q.domain,
        skill: q.skill,
        difficulty: q.difficulty,
        selected_answer: String(answer?.selected ?? '').trim(),
        correct_answer: q.correct_answer,
        is_correct: Boolean(answer?.correct),
        // Full tests don't record time per question.
        time_spent_seconds: '',
        answer_changed: false,
        // A millisecond apart, so "in a row" challenges see the real order.
        timestamp: new Date(end - (ids.length - i)).toISOString(),
      };
    })
    .filter(Boolean);
}

let version = 0;
const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Changes when full-test answers are saved, so pages already open can refetch. */
export function useResponsesVersion() {
  return React.useSyncExternalStore(subscribe, () => version);
}

let queue = Promise.resolve();

/** Copies every full test in this browser that hasn't been copied yet. Safe to call repeatedly. */
export function syncFullTests({ questions, ...student }) {
  queue = queue.then(() => runSync(questions, student));
  return queue;
}

async function runSync(questions, student) {
  const { studentId } = student;
  if (!studentId || !questions?.length) return;
  let changed = false;
  for (const attempt of listFullTestAttempts({ studentId })) {
    if (!attempt?.id || attempt.responsesSavedAt) continue;
    try {
      const rows = buildFullTestResponses(attempt, questions, student);
      if (!rows.length) continue;
      if (!(await hasResponsesForSession(studentId, attempt.id))) {
        await saveResponseLogs(rows);
        changed = true;
      }
      markFullTestSynced({ studentId, attemptId: attempt.id });
    } catch (e) {
      // Not marked, so it is tried again on the next visit.
      console.error('Could not save full test answers', e);
    }
  }
  if (changed) {
    version += 1;
    listeners.forEach((fn) => fn());
  }
}

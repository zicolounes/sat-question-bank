import { addCachedResponses, clearResponseCache, loadRecentResponses } from '../responseCache';
import { readQuestionCache, writeQuestionCache } from '../questionCache';

const HOUR = 3600e3;
const NOW = new Date('2026-12-25T12:00:00Z').getTime();
const row = (id, hoursAgo) => ({ id, question_id: id, timestamp: new Date(NOW - hoursAgo * HOUR).toISOString() });
const ids = (rows) => rows.map((r) => r.id);

/** Pretend database: returns rows at or after `since`, newest first, and counts what was read. */
function database(rows) {
  const db = { rows, read: 0, calls: 0, offline: false };
  db.fetch = async (_student, since) => {
    db.calls += 1;
    if (db.offline) return { rows: [], fromCache: true };
    const found = db.rows.filter((r) => r.timestamp >= since).sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
    db.read += found.length;
    return { rows: found, fromCache: false };
  };
  return db;
}

beforeEach(() => {
  localStorage.clear();
  clearResponseCache();
});

test('later visits read only new answers', async () => {
  const db = database([row('a', 200), row('b', 100), row('c', 50)]);
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW }))).toEqual(['c', 'b', 'a']);
  expect(db.read).toBe(3);

  const later = NOW + 24 * HOUR;
  db.rows.push(row('d', -20));
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: later }))).toEqual(['d', 'c', 'b', 'a']);
  expect(db.read).toBe(4);
});

test('pages opened together share one read', async () => {
  const db = database([row('a', 1)]);
  await Promise.all([1, 2, 3].map(() => loadRecentResponses('s1', { fetch: db.fetch, now: NOW })));
  await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + 60e3 });
  expect(db.calls).toBe(1);
});

test('an answer just saved shows up without a read, and only once', async () => {
  const db = database([row('a', 5)]);
  await loadRecentResponses('s1', { fetch: db.fetch, now: NOW });
  addCachedResponses('s1', [row('b', 0)]);
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + 1000 }))).toEqual(['b', 'a']);
  expect(db.calls).toBe(1);
  db.rows.push(row('b', 0));
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + HOUR }))).toEqual(['b', 'a']);
});

test('answers older than 30 days drop off, and students never see each other’s', async () => {
  const db = database([row('old', 24 * 29), row('new', 1)]);
  await loadRecentResponses('s1', { fetch: db.fetch, now: NOW });
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + 48 * HOUR }))).toEqual(['new']);
  expect(await loadRecentResponses('s2', { fetch: database([]).fetch, now: NOW })).toEqual([]);
});

test('being offline does not mark the saved copy as up to date', async () => {
  const db = database([row('a', 5)]);
  await loadRecentResponses('s1', { fetch: db.fetch, now: NOW });
  db.offline = true;
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + 5 * HOUR }))).toEqual(['a']);
  db.offline = false;
  db.rows.push(row('b', -2));
  expect(ids(await loadRecentResponses('s1', { fetch: db.fetch, now: NOW + 6 * HOUR }))).toEqual(['b', 'a']);
});

test('the question bank is kept for a day, and an empty one is never kept', () => {
  writeQuestionCache([], NOW);
  expect(readQuestionCache(NOW)).toBeNull();
  writeQuestionCache([{ id: 1 }], NOW);
  expect(readQuestionCache(NOW + 23 * HOUR)).toEqual({ questions: [{ id: 1 }], fresh: true });
  expect(readQuestionCache(NOW + 25 * HOUR)).toEqual({ questions: [{ id: 1 }], fresh: false });
});

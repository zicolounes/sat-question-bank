/**
 * Keeps a student's last 30 days of answers on the device. Home, Progress and Review all need them,
 * and reading them from the database each time costs one read per answer.
 */
const PREFIX = 'sat-answers-v1:';
const KEEP = 30 * 24 * 3600e3;
/** Pages opened within this long of each other share one read. */
const REUSE = 5 * 60e3;
/** Re-read this far back, in case another device saved something late or its clock is off. */
const OVERLAP = 3600e3;
/** Re-read everything this often, to catch what the overlap can't. */
const FULL_EVERY = 7 * 24 * 3600e3;

const memory = new Map();
const pending = new Map();

function read(studentId) {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + studentId));
    if (saved && Array.isArray(saved.rows)) return saved;
  } catch {
    /* fall through to this visit's copy */
  }
  return memory.get(studentId) ?? null;
}

function write(studentId, entry) {
  memory.set(studentId, entry);
  try {
    localStorage.setItem(PREFIX + studentId, JSON.stringify(entry));
  } catch {
    // Storage is full or off. Drop the old copy so it can't be mistaken for this one.
    try {
      localStorage.removeItem(PREFIX + studentId);
    } catch {
      /* nothing to drop */
    }
  }
}

/** Newest first, one row per id, nothing older than 30 days. */
function merge(rows, now) {
  const oldest = new Date(now - KEEP).toISOString();
  const byId = new Map(rows.filter((r) => String(r.timestamp) >= oldest).map((r) => [r.id, r]));
  return [...byId.values()].sort((a, b) => (a.timestamp < b.timestamp ? 1 : a.timestamp > b.timestamp ? -1 : 0));
}

/**
 * @param {(studentId: string, sinceIso: string) => Promise<{ rows: object[], fromCache: boolean }>} opts.fetch
 *   `fromCache` means the database couldn't be reached.
 */
export function loadRecentResponses(studentId, { fetch, now = Date.now() }) {
  const id = String(studentId);
  if (pending.has(id)) return pending.get(id);

  const saved = read(id);
  const age = saved ? now - saved.fetchedAt : Infinity;
  if (saved && age >= 0 && age < REUSE) return Promise.resolve(merge(saved.rows, now));

  const partial = saved && age >= 0 && now - saved.fullAt < FULL_EVERY;
  const since = partial ? saved.fetchedAt - OVERLAP : now - KEEP;
  const run = (async () => {
    const { rows, fromCache } = await fetch(id, new Date(since).toISOString());
    // Read again: an answer may have been saved while this was loading.
    const current = read(id);
    const all = merge([...(partial || fromCache ? current?.rows ?? [] : []), ...rows], now);
    if (!fromCache) write(id, { fetchedAt: now, fullAt: partial ? saved.fullAt : now, rows: all });
    return all;
  })().finally(() => pending.delete(id));
  pending.set(id, run);
  return run;
}

/** Adds answers this device just saved. Does nothing until the history has been loaded once. */
export function addCachedResponses(studentId, rows) {
  const id = String(studentId);
  const saved = read(id);
  if (saved) write(id, { ...saved, rows: [...saved.rows, ...rows] });
}

export function clearResponseCache() {
  memory.clear();
  pending.clear();
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* nothing to clear */
  }
}

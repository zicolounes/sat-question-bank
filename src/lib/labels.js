/** Wording shared across pages. */
export function sectionName(subject) {
  return subject === 'English' ? 'Reading and Writing' : subject || 'Mixed';
}

export function rangeText(range) {
  return range?.low == null || range?.high == null ? 'No score' : `${range.low}–${range.high}`;
}

export function shortDate(iso, options = { month: 'short', day: 'numeric' }) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, options);
}

export function plural(n, one, many = `${one}s`) {
  return `${Number(n).toLocaleString()} ${n === 1 ? one : many}`;
}

/** Link to the practice page with these choices already made. */
export function practiceHref({ subject, domain, skill, difficulty, count } = {}) {
  const params = new URLSearchParams();
  Object.entries({ subject, domain, skill, difficulty, count }).forEach(([k, v]) => {
    if (v != null && v !== '') params.set(k, String(v));
  });
  const q = params.toString();
  return q ? `/practice?${q}` : '/practice';
}

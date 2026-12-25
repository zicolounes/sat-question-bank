const STEM_START =
  /(Which |The text makes|As used in|According to|Based on the|What |How |Why |The student wants|The function of|It can )/g;

/**
 * Splits stored question text into the passage and the question that follows it, so they can sit
 * side by side. The bank stores both in one field and every Reading and Writing item ends with its
 * question. Returns an empty passage when there is nothing to split. Never drops any text.
 */
export function splitPassage(question) {
  const text = String(question?.question_text ?? '').trim();
  if (question?.subject !== 'English') return { passage: '', stem: text };

  const lastBreak = text.lastIndexOf('\n');
  const lastPara = text.slice(lastBreak + 1);
  const cut = (at) => ({ passage: text.slice(0, at).trim(), stem: text.slice(at).trim() });

  // Look for a question opener that starts a sentence in the last paragraph.
  const starts = [...lastPara.matchAll(STEM_START)]
    .map((m) => m.index)
    .filter((i) => i === 0 || /[.!?”"’)_]\s*$/.test(lastPara.slice(0, i)));
  if (starts.length) {
    let at = starts[starts.length - 1];
    // "The student wants to… Which choice…" is one question.
    const wants = starts.find((i) => lastPara.startsWith('The student wants', i));
    if (wants != null) at = wants;
    const pos = lastBreak + 1 + at;
    if (pos > 0) return cut(pos);
  }
  if (lastBreak > 0 && lastPara.length < 400) return cut(lastBreak + 1);
  return { passage: '', stem: text };
}

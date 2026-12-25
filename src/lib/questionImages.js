import files from '../data/questionImages.json';

/** Address of the picture for a question ("105") or a choice ("105A"), or null when there isn't one. */
export function questionImageSrc(name) {
  const file = files[name];
  return file ? `${process.env.PUBLIC_URL || ''}/question-images/${file}` : null;
}

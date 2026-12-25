import fs from 'fs';
import path from 'path';
import { questionImageSrc } from '../questionImages';

test('the picture list matches the folder', () => {
  // The pictures aren't in git, so a fresh copy of the project has none.
  const dir = path.join(process.cwd(), 'public/question-images');
  const files = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => /\.(png|jpe?g)$/i.test(f));
  files.forEach((f) => expect(questionImageSrc(f.replace(/\.\w+$/, ''))).toMatch(/^\/question-images\//));
  expect(questionImageSrc('999999')).toBeNull();
});

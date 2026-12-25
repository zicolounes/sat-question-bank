// Lists public/question-images so the app only asks for pictures that exist.
// Runs before every start, test and build.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'public', 'question-images');
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort() : [];
const list = {};
// png wins over jpg when a question has both, as before.
for (const ext of [/\.jpe?g$/i, /\.png$/i]) {
  files.filter((f) => ext.test(f)).forEach((f) => { list[f.replace(/\.\w+$/, '')] = f; });
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'questionImages.json'), `${JSON.stringify(list, null, 1)}\n`);
console.log(`${files.length} question pictures listed`);

// Syntax-checks every inline script of a built bundle. A typo here is a blank game.
// Run: node tools/check-syntax.mjs path/to/index.html
import fs from 'node:fs';
const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/check-syntax.mjs BUNDLE.html');
  process.exit(2);
}
const html = fs.readFileSync(file, 'utf8');
const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
let m,
  n = 0,
  bad = 0;
while ((m = re.exec(html))) {
  n++;
  try {
    new Function(m[1]);
  } catch (e) {
    bad++;
    console.log('inline script ' + n + ': ' + e.message);
  }
}
const left = html.match(/<script[^>]*\bsrc=["'](?!https?:)[^"']+/g) || [];
if (left.length) {
  bad++;
  console.log('not inlined by tools/bundle.py: ' + left.join(', '));
}
console.log(n + ' inline scripts, ' + bad + ' problems');
process.exit(bad || !n ? 1 : 0);

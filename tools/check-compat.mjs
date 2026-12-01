// Flags features that Safari on iOS 12 (Stefan's iPad) does not have, unless the line guards for them.
// Run: node tools/check-compat.mjs   Exit code 1 if anything is found.
import fs from 'fs';
const files = ['index.html', ...['js', 'learn'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => d + '/' + f))];
const RULES = [
  [/\?\.[A-Za-z_$\[(]/, 'optional chaining (?.)'], [/[^?]\?\?[^?]/, 'nullish coalescing (??)'], [/\.replaceAll\(/, 'String.replaceAll'], [/\.matchAll\(/, 'String.matchAll'], [/\.at\(/, '.at()'],
  [/Object\.fromEntries/, 'Object.fromEntries'], [/Promise\.allSettled|Promise\.any/, 'Promise.allSettled / any'], [/structuredClone|queueMicrotask|globalThis/, 'structuredClone / queueMicrotask / globalThis'],
  [/getFloatTimeDomainData/, 'AnalyserNode.getFloatTimeDomainData (Safari 14.1)', /getByteTimeDomainData|if \(k\.an\.getFloatTimeDomainData\)/],
  [/\.roundRect\(/, 'canvas roundRect'], [/replaceChildren\(/, 'replaceChildren'], [/new ResizeObserver|new IntersectionObserver/, 'Resize/IntersectionObserver', /window\.(Resize|Intersection)Observer/],
  [/[;{\s]inset\s*:/, 'CSS inset'], [/aspect-ratio\s*:/, 'CSS aspect-ratio'], [/conic-gradient/, 'CSS conic-gradient'], [/:\s*(?:clamp|min|max)\([^)]*(?:px|vw|vh|%|rem)/, 'CSS clamp()/min()/max()'],
  [/\b(?:static|#)[a-zA-Z_]+\s*=\s*[^=]/, 'class fields', /const |let |var |=>/], [/\|\|=|&&=|\?\?=/, 'logical assignment'], [/\d_\d/, 'numeric separators', /['"`]/],
  [/navigator\.clipboard\.writeText/, 'async clipboard', /navigator\.clipboard &&|try \{/], [/\.decodeAudioData\([^,)]*\)\s*\.then|await\s+[a-z.]*decodeAudioData/, 'promise form of decodeAudioData'],
  [/getContext\('2d'\)\.filter|g2\.filter\s*=|\.filter\s*=\s*'(?:blur|gray)/, 'canvas 2D filter'], [/\(\?<[=!]/, 'regex lookbehind'], [/import\(/, 'dynamic import'], [/for await|async \*/, 'async iteration'], [/BigInt|\d+n\b(?![a-z])/, 'BigInt', /[a-zA-Z]\d+n|['"`]/]
];
let bad = 0;
for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => { for (const [re, what, ok] of RULES) if (re.test(line) && !(ok && ok.test(line))) { bad++; const m = line.match(re); console.log(`${f}:${i + 1}  ${what}  …${line.slice(Math.max(0, m.index - 30), m.index + 50)}…`); } });
console.log(bad ? `${bad} possible old-Safari problem(s)` : 'old-Safari scan: nothing found');
process.exit(bad ? 1 : 0);

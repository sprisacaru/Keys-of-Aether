// The files in js/ are plain scripts sharing one top-level scope. Two top-level declarations of one name in two
// files stop the second file loading (a blank game), or with two functions the later one silently replaces the
// first. And a top-level const or let must not reuse a name the browser fixes on the page (top, location, ...).
// Three checks: all files compiled together as one script (V8 itself reports a let/const/class declared twice or
// clashing with a function); duplicate top-level functions; and top-level const/let names against the page's
// fixed names. Top-level means column 0, which the enforced Prettier formatting guarantees.
// Run: node tools/check-names.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
/* the load order is the order of the script tags in index.html */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script[^>]+src="(js\/[^"]+\.js)"/g)].map((m) => m[1]);
const onDisk = fs
  .readdirSync(path.join(ROOT, 'js'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => 'js/' + f);
const problems = [];
onDisk
  .filter((f) => !files.includes(f))
  .forEach((f) => problems.push(f + ' has no script tag in index.html'));
const FIXED = new Set(
  'top self parent window document location history navigator screen name status length origin frames opener closed event external performance crypto caches indexedDB localStorage sessionStorage alert confirm prompt print close stop open focus blur scroll fetch'.split(
    ' ',
  ),
);
const fns = new Map();
let all = '',
  names = 0;
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  all += '\n' + src.replace(/^'use strict';/m, '');
  const L = src.split('\n');
  L.forEach((l, i) => {
    let m = /^(?:async )?function\*? ?([A-Za-z_$][\w$]*)/.exec(l);
    if (m) {
      names++;
      if (fns.has(m[1]))
        problems.push(`function ${m[1]} is declared at the top of ${fns.get(m[1])} and of ${f}`);
      else fns.set(m[1], f);
      return;
    }
    m = /^(const|let|class) ([A-Za-z_$][\w$]*)/.exec(l);
    if (!m) return;
    const list = [m[2]];
    /* a declaration list continues on indented lines "  name = ..." until a line ends with ';' */
    if (m[1] !== 'class' && !/;\s*$/.test(l))
      for (let j = i + 1; j < L.length && !/^\S/.test(L[j]); j++) {
        const c = /^ {2}([A-Za-z_$][\w$]*) =/.exec(L[j]);
        if (c && /,\s*(\/\*.*\*\/)?\s*$/.test(L[j - 1])) list.push(c[1]);
      }
    list.forEach((nm) => {
      names++;
      if (m[1] !== 'class' && FIXED.has(nm))
        problems.push(`${f}: top-level ${m[1]} ${nm} clashes with a name the browser fixes on the page`);
    });
  });
}
try {
  new vm.Script('"use strict";' + all, { filename: 'js (all files as one script)' });
} catch (e) {
  problems.push('compiling all of js/ as one script: ' + e.message);
}
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(problems.length + ' problem' + (problems.length > 1 ? 's' : ''));
  process.exit(1);
}
console.log(`${files.length} files in load order, ${names} top-level names, no clashes`);

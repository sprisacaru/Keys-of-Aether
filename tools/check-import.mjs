// Song import, checked in node with the same code the game runs: public-domain fixtures in three formats must give the same song.
// Run: node tools/check-import.mjs [extra files to describe...]
import fs from 'fs';
import zlib from 'zlib';
global.window = global;
await import(new URL('../import/koa-import.js', import.meta.url));
const I = global.KOA_IMPORT,
  F = new URL('./tests/fixtures/', import.meta.url);
let bad = 0;
const ok = (c, m) => {
  if (!c) {
    bad++;
    console.log('FAIL', m);
  }
};
// the built-in unzip must agree with zlib on real deflate data
{
  const src = fs.readFileSync(new URL('../index.html', import.meta.url)),
    out = I.inflate(new Uint8Array(zlib.deflateRawSync(src, { level: 9 })));
  ok(Buffer.compare(Buffer.from(out), src) === 0, 'inflate (level 9) differs from zlib');
  const o2 = I.inflate(new Uint8Array(zlib.deflateRawSync(src, { level: 1 })));
  ok(Buffer.compare(Buffer.from(o2), src) === 0, 'inflate (level 1) differs');
  const o3 = I.inflate(new Uint8Array(zlib.deflateRawSync(src, { strategy: zlib.constants.Z_FIXED })));
  ok(Buffer.compare(Buffer.from(o3), src) === 0, 'inflate (fixed codes) differs');
  const o4 = I.inflate(new Uint8Array(zlib.deflateRawSync(src, { level: 0 })));
  ok(Buffer.compare(Buffer.from(o4), src) === 0, 'inflate (stored) differs');
}
const songs = {};
for (const f of ['ode-voice.musicxml', 'ode-voice.mxl', 'ode-voice.mid']) {
  const R = I.parse(new Uint8Array(fs.readFileSync(new URL(f, F))), f),
    S = I.build(R, R.roles, {}),
    U = I.unpack(JSON.parse(JSON.stringify(I.pack(S))));
  songs[f] = S;
  ok(R.parts.length === 3, f + ': expected 3 lines, got ' + R.parts.length);
  ok(R.roles.join() === 'guide,R,L', f + ': roles guessed ' + R.roles.join());
  ok(R.bars === 16, f + ': the repeat should give 16 bars, got ' + R.bars);
  ok(
    R.tempo === 96 && R.timeSig.join() === '4,4' && R.key === 'C',
    f + ': tempo/time/key ' + [R.tempo, R.timeSig, R.key],
  );
  ok(
    S.stats.g === 60 && S.stats.r === 56 && S.stats.l === 18,
    f +
      ': note counts ' +
      JSON.stringify(S.stats) +
      ' (want guide 60, right 56, left 18: the tie joins two left-hand notes)',
  );
  ok(S.sing, f + ': should be sing-and-play');
  ok(
    S.stats.words === 60 && S.lyr.length >= 4,
    f + ': words ' + S.stats.words + ' in ' + S.lyr.length + ' lines',
  );
  ok(
    S.lyr[0].w
      .map((x) => x[1])
      .join('')
      .indexOf('Freude schöner Götterfunken') === 0,
    f + ': first line reads "' + S.lyr[0].w.map((x) => x[1]).join('') + '"',
  );
  ok(
    U.levels[0].notes.every((n) => n.hand === 'R') &&
      U.levels[2].notes.length === 74 &&
      U.levels[0].tempo === 67,
    f + ': levels',
  );
  ok(U.guide.length === 60 && U.lyr.length === S.lyr.length, f + ': storage round trip');
  const tie = S.notes.find((n) => n.hand === 'L' && n.start === 8);
  ok(
    tie && Math.abs(tie.len - 6) < 0.05,
    f + ': tied left-hand note should last 6 beats, got ' + (tie && tie.len),
  );
  console.log(
    f.padEnd(20),
    R.fmt,
    '·',
    R.bars,
    'bars · roles',
    R.roles.join('/'),
    '· notes',
    JSON.stringify(S.stats),
    '·',
    S.lyr.length,
    'lines of words',
  );
}
{
  const a = songs['ode-voice.musicxml'],
    b = songs['ode-voice.mxl'],
    c = songs['ode-voice.mid'],
    sig = (S) => S.notes.map((n) => n.pitch + '@' + n.start + n.hand).join(' ');
  ok(sig(a) === sig(b), 'compressed and plain MusicXML differ');
  ok(sig(a) === sig(c), 'MIDI and MusicXML give different notes');
}
{
  const R = I.parse(new Uint8Array(fs.readFileSync(new URL('ode-voice.musicxml', F))), 'x.musicxml');
  const S = I.build(R, ['skip', 'guide', 'spread'], { split: 60 });
  ok(
    S.stats.g === 56 && S.stats.l === 18 && S.stats.r === 0,
    'spread/guide roles: ' + JSON.stringify(S.stats),
  );
  let threw = false;
  try {
    I.build(R, ['guide', 'skip', 'skip'], {});
  } catch (e) {
    threw = true;
  }
  ok(threw, 'a song with no hand line should be refused');
}
for (const [bytes, name, want] of [
  [new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]), 'score.pdf', /PDF/],
  [new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]), 'x.bin', /cannot read/],
  [new Uint8Array(Buffer.from('<html><body>hello</body></html>')), 'x.xml', /No music/],
]) {
  let msg = '';
  try {
    I.parse(bytes, name);
  } catch (e) {
    msg = e.message;
  }
  ok(want.test(msg), name + ': expected a plain refusal, got "' + msg + '"');
}
{
  /* pedal marks in a score: start, change, stop, and a repeat that plays them twice; packed and unpacked */
  const note = (st, step, oct, dur) =>
      `<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>${dur}</duration><staff>${st}</staff></note>`,
    ped = (k) =>
      `<direction><direction-type><pedal type="${k}"/></direction-type><staff>2</staff></direction>`;
  const bar = (n, extra, end) =>
    `<measure number="${n}">${extra || ''}${note(1, 'E', 4, 4)}<backup><duration>4</duration></backup>${ped(n === 1 ? 'start' : 'change')}${note(2, 'C', 3, 2)}${n === 2 ? ped('change') : ''}${note(2, 'G', 2, 2)}${n === 2 ? ped('stop') : ''}${end || ''}</measure>`;
  const xml = `<?xml version="1.0"?><score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bar(1, '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>')}${bar(2, '', '<barline location="right"><repeat direction="backward"/></barline>')}</part></score-partwise>`;
  const R = I.parse(new Uint8Array(Buffer.from(xml)), 'ped.musicxml'),
    S = I.build(R, R.roles, {}),
    U = I.unpack(I.pack(S)),
    want = '[[0,3.875],[4,5.875],[6,7.875],[8,11.875],[12,13.875],[14,16]]';
  ok(JSON.stringify(S.pedal) === want, 'pedal marks: ' + JSON.stringify(S.pedal));
  ok(JSON.stringify(U.levels[2].pedal) === want && U.pedalFrom === 'source', 'pedal marks lost in storage');
}
for (const f of process.argv.slice(2)) {
  try {
    const R = I.parse(new Uint8Array(fs.readFileSync(f)), f.split('/').pop()),
      S = I.build(R, R.roles, {});
    console.log(
      '\n' +
        f +
        '\n  ' +
        R.fmt +
        ' · ' +
        R.title +
        ' · ' +
        R.bars +
        ' bars ' +
        R.timeSig.join('/') +
        ' · key ' +
        R.key +
        ' · tempo ' +
        R.tempo +
        '\n' +
        R.parts
          .map((p, i) => '  ' + R.roles[i].padEnd(6) + p.name + ' · ' + p.n + ' notes · ' + p.range)
          .join('\n') +
        '\n  ' +
        JSON.stringify(S.stats) +
        R.warn.map((w) => '\n  ! ' + w).join(''),
    );
  } catch (e) {
    console.log('\n' + f + '\n  refused: ' + e.message);
  }
}
console.log(bad ? bad + ' import check(s) FAILED' : 'Song import: all checks pass');
process.exit(bad ? 1 : 0);

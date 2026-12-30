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
/* The order of the bars, speed changes, loudness and pedal, on made-up scores: bar 1 is a C, bar 2 a D, and so on. */
{
  const score = (bars) =>
      `<score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bars
        .map(
          (b, i) =>
            `<measure>${i ? '' : '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>'}${b[0] || ''}<note><pitch><step>${'CDEFGAB'[i % 7]}</step><octave>${4 + Math.floor(i / 7)}</octave></pitch><duration>4</duration></note>${b[1] || ''}</measure>`,
        )
        .join('')}</part></score-partwise>`,
    read = (bars) => I.parse(new TextEncoder().encode(score(bars)), 'made-up.musicxml'),
    order = (bars) =>
      read(bars)
        .parts[0].notes.map(
          (n) => [0, 2, 4, 5, 7, 9, 11].indexOf(n.p % 12) + 7 * (Math.floor(n.p / 12) - 5) + 1,
        )
        .join(' '),
    E = (n, t) => `<barline><ending number="${n}" type="${t}"/></barline>`,
    R = '<barline><repeat direction="backward"/></barline>',
    F = '<barline><repeat direction="forward"/></barline>',
    snd = (a) => `<sound ${a}/>`,
    say = (t) => `<direction><direction-type><words>${t}</words></direction-type></direction>`,
    is = (name, bars, want) => ok(order(bars) === want, `${name}: played ${order(bars)}, want ${want}`),
    n = [];
  is('plain repeat', [[F], ['', R], n], '1 2 1 2 3');
  is(
    'one-bar endings',
    [n, [E(1, 'start'), E(1, 'stop') + R], [E(2, 'start'), E(2, 'stop')], n],
    '1 2 1 3 4',
  );
  is(
    'two-bar endings',
    [n, [E(1, 'start')], ['', E(1, 'stop') + R], [E(2, 'start')], ['', E(2, 'discontinue')], n],
    '1 2 3 1 4 5 6',
  );
  is(
    'endings 1 and 2, then 3',
    [n, [E('1, 2', 'start'), E('1, 2', 'stop') + R], [E(3, 'start'), E(3, 'stop')], n],
    '1 2 1 2 1 3 4',
  );
  is(
    'a second repeat after endings',
    [n, [E(1, 'start'), E(1, 'stop') + R], [E(2, 'start'), E(2, 'stop')], [F], ['', R]],
    '1 2 1 3 4 5 4 5',
  );
  is(
    'D.S. al Coda',
    [n, [snd('segno="s"')], ['', snd('tocoda="c"')], ['', snd('dalsegno="s"')], [snd('coda="c"')]],
    '1 2 3 4 2 3 5',
  );
  is('D.C. al Fine, in words', [n, ['', say('Fine')], ['', say('D.C. al Fine')]], '1 2 3 1 2');
  is(
    'after a jump only the last ending',
    [n, [E(1, 'start'), E(1, 'stop') + R], [E(2, 'start'), E(2, 'stop') + snd('dacapo="yes"')], n],
    '1 2 1 3 1 3 4',
  );
  const T = read([[snd('tempo="60"')], [snd('tempo="120"')], n, n, [snd('tempo="90"')]]);
  ok(
    T.tempo === 120 && T.tempo0 === 60 && JSON.stringify(T.tm) === '[[0,0.5],[4,1],[16,0.75]]',
    'speed changes: ' + JSON.stringify([T.tempo, T.tm]),
  );
  const mark = (m) => `<direction><direction-type><dynamics><${m}/></dynamics></direction-type></direction>`,
    wedge = (t) => `<direction><direction-type><wedge type="${t}"/></direction-type></direction>`,
    D = read([[mark('p')], [wedge('crescendo')], n, [wedge('stop') + mark('f')], n]);
  ok(
    D.parts[0].notes.map((x) => Math.round(x.v)).join() === '49,49,73,96,96',
    'loudness marks and a hairpin: ' + D.parts[0].notes.map((x) => x.v),
  );
  const U = I.unpack(JSON.parse(JSON.stringify(I.pack(I.build(T, ['R'], {})))));
  ok(
    U.levels.every((l) => l.tm.length === 3),
    'the speed changes survive storage',
  );
  /* a MIDI file with a slow opening bar, then its real speed, and the pedal down for a bar */
  const ev = [
      [0, 0xff, 0x51, 3, 0x0f, 0x42, 0x40],
      [0, 0xb0, 64, 127],
      [0, 0x90, 60, 90],
      [96, 0x80, 60, 0],
      [96, 0xff, 0x51, 3, 0x07, 0xa1, 0x20],
      [0, 0xb0, 64, 0],
      [0, 0x90, 62, 40],
      [127, 0x80, 62, 0],
      [127, 0x90, 64, 90],
      [127, 0x80, 64, 0],
      [0, 0xff, 0x2f, 0],
    ].flat(),
    M = I.parse(
      new Uint8Array([
        ...[0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 48],
        ...[0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, ev.length],
        ...ev,
      ]),
      'made-up.mid',
    );
  ok(
    M.tempo === 120 && M.tempo0 === 60 && JSON.stringify(M.tm) === '[[0,0.5],[4,1]]',
    'MIDI speed: ' + JSON.stringify([M.tempo, M.tm]),
  );
  ok(JSON.stringify(M.pedal) === '[[0,4]]', 'MIDI pedal: ' + JSON.stringify(M.pedal));
}
console.log(bad ? bad + ' import check(s) FAILED' : 'Song import: all checks pass');
process.exit(bad ? 1 : 0);

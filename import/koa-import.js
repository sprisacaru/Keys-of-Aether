/* Keys of Aether: song import. Reads a MusicXML (.musicxml, .xml, .mxl) or MIDI (.mid) file the player owns and turns it into an Arcade song.
   Everything happens on the device: the file is never uploaded and never becomes part of the game's own files.
   Pure functions, no page access, so tools/check-import.mjs can run the same code in node. */
(function (root) {
  'use strict';
  /* ---------- raw deflate (for .mxl, which is a zip) ---------- */
  var LB = [
      3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195,
      227, 258,
    ],
    LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  var DB = [
      1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073,
      4097, 6145, 8193, 12289, 16385, 24577,
    ],
    DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  function inflate(u8, hint) {
    var ip = 0,
      bb = 0,
      bk = 0,
      out = new Uint8Array(hint || u8.length * 8 + 1024),
      op = 0;
    function bits(n) {
      while (bk < n) {
        if (ip >= u8.length) throw new Error('The compressed file ends early');
        bb |= u8[ip++] << bk;
        bk += 8;
      }
      var v = bb & ((1 << n) - 1);
      bb >>>= n;
      bk -= n;
      return v;
    }
    function grow(n) {
      if (op + n > out.length) {
        var o = new Uint8Array(Math.max(out.length * 2, op + n));
        o.set(out);
        out = o;
      }
    }
    function build(lens, n) {
      var count = new Uint16Array(16),
        sym = new Uint16Array(n),
        offs = new Uint16Array(16),
        i;
      for (i = 0; i < n; i++) count[lens[i]]++;
      count[0] = 0;
      for (i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
      for (i = 0; i < n; i++) if (lens[i]) sym[offs[lens[i]]++] = i;
      return { count: count, sym: sym };
    }
    function decode(h) {
      var code = 0,
        first = 0,
        index = 0,
        len,
        c;
      for (len = 1; len < 16; len++) {
        code |= bits(1);
        c = h.count[len];
        if (code - c < first) return h.sym[index + (code - first)];
        index += c;
        first += c;
        first <<= 1;
        code <<= 1;
      }
      throw new Error('The compressed file is damaged');
    }
    var fin,
      type,
      i,
      lit,
      dist,
      lens,
      sym,
      len,
      d,
      ds,
      hl,
      hd,
      hc,
      order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15],
      cl,
      ch,
      prev,
      rep;
    do {
      fin = bits(1);
      type = bits(2);
      if (type === 0) {
        bb = 0;
        bk = 0;
        len = u8[ip] | (u8[ip + 1] << 8);
        ip += 4;
        grow(len);
        out.set(u8.subarray(ip, ip + len), op);
        op += len;
        ip += len;
        continue;
      }
      if (type === 3) throw new Error('The compressed file is damaged');
      if (type === 1) {
        lens = new Uint8Array(288);
        for (i = 0; i < 288; i++) lens[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
        lit = build(lens, 288);
        lens = new Uint8Array(30);
        for (i = 0; i < 30; i++) lens[i] = 5;
        dist = build(lens, 30);
      } else {
        hl = bits(5) + 257;
        hd = bits(5) + 1;
        hc = bits(4) + 4;
        cl = new Uint8Array(19);
        for (i = 0; i < hc; i++) cl[order[i]] = bits(3);
        ch = build(cl, 19);
        lens = new Uint8Array(hl + hd);
        i = 0;
        while (i < hl + hd) {
          sym = decode(ch);
          if (sym < 16) {
            lens[i++] = sym;
            continue;
          }
          prev = 0;
          if (sym === 16) {
            if (!i) throw new Error('The compressed file is damaged');
            prev = lens[i - 1];
            rep = 3 + bits(2);
          } else if (sym === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          while (rep-- && i < hl + hd) lens[i++] = prev;
        }
        lit = build(lens.subarray(0, hl), hl);
        dist = build(lens.subarray(hl), hd);
      }
      for (;;) {
        sym = decode(lit);
        if (sym < 256) {
          grow(1);
          out[op++] = sym;
          continue;
        }
        if (sym === 256) break;
        sym -= 257;
        if (sym > 28) throw new Error('The compressed file is damaged');
        len = LB[sym] + bits(LE[sym]);
        ds = decode(dist);
        d = DB[ds] + bits(DE[ds]);
        if (d > op) throw new Error('The compressed file is damaged');
        grow(len);
        for (i = 0; i < len; i++) {
          out[op] = out[op - d];
          op++;
        }
      }
    } while (!fin);
    return out.subarray(0, op);
  }
  var u16 = function (b, o) {
      return b[o] | (b[o + 1] << 8);
    },
    u32 = function (b, o) {
      return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
    };
  function utf8(b) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(b);
    var s = '',
      i;
    for (i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    try {
      return decodeURIComponent(escape(s));
    } catch (e) {
      return s;
    }
  }
  function mtext(b) {
    /* MIDI text is UTF-8 in newer files and Latin-1 in older ones */ var i,
      s = '';
    if (typeof TextDecoder !== 'undefined') {
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(b);
      } catch (e) {}
    }
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return s;
  }
  function unzip(b) {
    /* name -> bytes */
    var e = b.length - 22,
      n,
      i,
      o,
      files = {};
    while (e >= 0 && u32(b, e) !== 0x06054b50) e--;
    if (e < 0) throw new Error('This does not look like a compressed MusicXML file');
    n = u16(b, e + 10);
    o = u32(b, e + 16);
    for (i = 0; i < n && u32(b, o) === 0x02014b50; i++) {
      var method = u16(b, o + 10),
        cs = u32(b, o + 20),
        us = u32(b, o + 24),
        nl = u16(b, o + 28),
        xl = u16(b, o + 30),
        ml = u16(b, o + 32),
        lo = u32(b, o + 42),
        name = utf8(b.subarray(o + 46, o + 46 + nl)),
        ds = lo + 30 + u16(b, lo + 26) + u16(b, lo + 28),
        data = b.subarray(ds, ds + cs);
      files[name] = { method: method, data: data, size: us };
      o += 46 + nl + xl + ml;
    }
    return {
      names: Object.keys(files),
      read: function (name) {
        var f = files[name];
        if (!f) return null;
        if (f.method === 0) return f.data;
        if (f.method === 8) return inflate(f.data, f.size + 16);
        throw new Error('This file uses a kind of compression the game cannot open');
      },
    };
  }
  /* ---------- a small XML reader: MusicXML is regular enough that a tag scanner does the job everywhere ---------- */
  var ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  function unent(s) {
    return s.indexOf('&') < 0
      ? s
      : s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, function (m, k) {
          if (k.charAt(0) === '#') {
            var c = k.charAt(1) === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
            return c < 65536 ? String.fromCharCode(c) : m;
          }
          return ENT[k] || m;
        });
  }
  function xmlTree(s) {
    var re =
        /<!\[CDATA\[([\s\S]*?)\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE(?:[^>\[]|\[[^\]]*\])*>|<(\/?)([\w:.\-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g,
      top = { n: '#', a: '', c: [], t: '' },
      stack = [top],
      cur = top,
      m,
      node;
    while ((m = re.exec(s))) {
      if (m[1] !== undefined) {
        cur.t += m[1];
        continue;
      }
      if (m[3] !== undefined && m[2] === '/') {
        if (stack.length > 1) {
          stack.pop();
          cur = stack[stack.length - 1];
        }
        continue;
      }
      if (m[3] !== undefined) {
        node = { n: m[3], a: m[4] || '', c: [], t: '' };
        cur.c.push(node);
        if (m[5] !== '/') {
          stack.push(node);
          cur = node;
        }
        continue;
      }
      if (m[6] !== undefined) cur.t += m[6];
    }
    return top;
  }
  function kid(n, name) {
    if (!n) return null;
    for (var i = 0; i < n.c.length; i++) if (n.c[i].n === name) return n.c[i];
    return null;
  }
  function kids(n, name) {
    var o = [],
      i;
    if (n) for (i = 0; i < n.c.length; i++) if (n.c[i].n === name) o.push(n.c[i]);
    return o;
  }
  function txt(n) {
    return n ? unent(n.t).replace(/^\s+|\s+$/g, '') : '';
  }
  function attr(n, k) {
    if (!n || !n.a) return null;
    var m = new RegExp('(?:^|\\s)' + k + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')').exec(n.a);
    return m ? unent(m[2] !== undefined ? m[2] : m[3]) : null;
  }
  function find(n, name) {
    if (!n) return null;
    if (n.n === name) return n;
    for (var i = 0; i < n.c.length; i++) {
      var r = find(n.c[i], name);
      if (r) return r;
    }
    return null;
  }
  var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
    KEYN = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'],
    UNITQ = { whole: 4, half: 2, quarter: 1, eighth: 0.5, '16th': 0.25 };
  var r96 = function (x) {
      return Math.round(x * 96) / 96;
    },
    r4 = function (x) {
      return Math.round(x * 1e4) / 1e4;
    };
  /* Speed changes. ev: [beat, quarter notes a minute] in order. The song's own speed is the one it spends most of its
     beats at (the middle value by beats, so a slow opening or a long rit. does not set it); map holds the changes
     as [beat, how many times faster or slower than that]. Changes under 3% are dropped. */
  function speeds(ev, end) {
    ev = ev.filter(function (e, i) {
      return e[1] > 0 && !(ev[i + 1] && ev[i + 1][0] <= e[0] + 1e-6);
    });
    if (!ev.length) return { q: null, map: [] };
    var w = ev.map(function (e, i) {
        var from = i ? e[0] : 0;
        return [e[1], Math.max(0, (ev[i + 1] ? Math.min(end, ev[i + 1][0]) : end) - from)];
      }),
      all = 0,
      sum = 0,
      q = ev[0][1];
    w.sort(function (a, b) {
      return a[0] - b[0];
    });
    w.forEach(function (x) {
      all += x[1];
    });
    for (var i = 0; i < w.length; i++) {
      sum += w[i][1];
      if (sum >= all / 2) {
        q = w[i][0];
        break;
      }
    }
    var map = [],
      cur = 1;
    ev.forEach(function (e, j) {
      var k = Math.max(0.2, Math.min(5, e[1] / q));
      if (Math.abs(k / cur - 1) < 0.03) return;
      map.push([j ? r96(e[0]) : 0, r4(k)]);
      cur = k;
    });
    return { q: q, map: map };
  }
  /* The order the bars are played in: repeats, first and second endings of any length, and the jumps
     (D.C., D.S., To Coda, Fine). After a jump the repeats are not taken again and only the last ending is played. */
  function barOrder(st, n) {
    var i,
      ends = [],
      top = [],
      on = null;
    for (i = 0; i < n; i++) {
      var S = st[i] || (st[i] = {});
      if (S.ends) {
        on = null;
        for (var j = i; j < n && !on; j++) {
          if (j > i && st[j] && st[j].ends) break;
          if (st[j] && (st[j].endStop || st[j].back)) on = j;
        }
        var to = on === null ? i : on;
        for (j = i; j <= to; j++) ends[j] = S.ends;
        on = null;
      }
    }
    for (i = 0; i < n;) {
      if (!ends[i]) {
        i++;
        continue;
      }
      var a = i,
        m = 0;
      for (; i < n && ends[i] && !(i > a && st[i].fwd); i++) m = Math.max(m, Math.max.apply(null, ends[i]));
      for (; a < i; a++) top[a] = m;
    }
    var seq = [],
      start = 0,
      pass = 1,
      jumped = false,
      done = {},
      find = function (key, name) {
        var any = -1;
        for (var x = 0; x < n; x++)
          if (st[x][key] != null) {
            if (st[x][key] === name) return x;
            if (any < 0) any = x;
          }
        return any;
      };
    i = 0;
    while (i < n) {
      if (seq.length >= 5000) return null;
      var B = st[i];
      if (B.fwd && start !== i) {
        start = i;
        pass = 1;
      }
      if (ends[i] && (jumped ? ends[i].indexOf(top[i]) < 0 : ends[i].indexOf(pass) < 0)) {
        i++;
        continue;
      }
      seq.push(i);
      if (B.back && !jumped) {
        var here = ends[i] ? Math.max.apply(null, ends[i]) : 0,
          times = here ? (here < top[i] ? here + 1 : here) : B.back;
        if (pass < times) {
          pass++;
          i = start;
          continue;
        }
        pass = 1;
        start = i + 1;
      } else if (ends[i] && ends[i + 1] !== ends[i]) {
        pass = 1;
        start = i + 1;
      }
      if (jumped && B.fine) break;
      if (jumped && B.toCoda != null) {
        var c = find('coda', B.toCoda);
        if (c > i) {
          i = c;
          continue;
        }
      }
      if (B.jump && !done[i]) {
        var g = B.jump === 'dc' ? 0 : find('segno', B.segnoTo);
        if (g >= 0 && g <= i) {
          done[i] = 1;
          jumped = true;
          i = g;
          continue;
        }
      }
      i++;
    }
    return seq;
  }
  /* loudness marks as key speeds, 0 to 127 (the values common score programs play them at) */
  var MARKV = { pppp: 10, ppp: 16, pp: 33, p: 49, mp: 64, mf: 80, f: 96, ff: 112, fff: 126, ffff: 127 };
  function parseXml(text) {
    var doc = xmlTree(text),
      score = find(doc, 'score-partwise'),
      warn = [];
    if (!score) {
      if (find(doc, 'score-timewise'))
        throw new Error(
          'This MusicXML file is in the rare "timewise" layout. Export it again as ordinary MusicXML.',
        );
      throw new Error('No music found in this file. Is it a MusicXML score?');
    }
    var names = {},
      order = [];
    kids(kid(score, 'part-list'), 'score-part').forEach(function (sp) {
      names[attr(sp, 'id')] = unent(txt(kid(sp, 'part-name'))) || 'Part';
    });
    var title = txt(kid(kid(score, 'work'), 'work-title')) || txt(kid(score, 'movement-title')),
      alts = [txt(kid(score, 'movement-title'))],
      by = '';
    kids(score, 'credit')
      .slice(0, 4)
      .forEach(function (c) {
        var w = kids(c, 'credit-words').map(txt).join(' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
        if (w && w.length < 70) alts.push(w);
      });
    kids(kid(score, 'identification'), 'creator').forEach(function (c) {
      if (!by || attr(c, 'type') === 'composer') by = txt(c);
    });
    var ts = null,
      tsChanges = 0,
      fifths = null,
      structure = [],
      partsRaw = [],
      graces = 0;
    kids(score, 'part').forEach(function (part, pi) {
      var div = 1,
        measures = [],
        shift = 0,
        staves = 1;
      kids(part, 'measure').forEach(function (me, mi) {
        var cur = 0,
          maxc = 0,
          last = 0,
          M = { notes: [], len: 0, ped: [], dyn: [], wedge: [] },
          st = structure[mi] || (structure[mi] = { fwd: false, back: 0, ends: null, speed: [] });
        me.c.forEach(function (el) {
          if (el.n === 'attributes') {
            var d = kid(el, 'divisions');
            if (d) div = +txt(d) || 1;
            var sv = kid(el, 'staves');
            if (sv) staves = Math.max(staves, +txt(sv) || 1);
            var t = kid(el, 'time');
            if (t) {
              var nt = [+txt(kid(t, 'beats')) || 4, +txt(kid(t, 'beat-type')) || 4];
              if (!ts) ts = nt;
              else if (pi === 0 && (nt[0] !== ts[0] || nt[1] !== ts[1])) tsChanges++;
            }
            var tr = kid(el, 'transpose');
            if (tr) shift = (+txt(kid(tr, 'chromatic')) || 0) + 12 * (+txt(kid(tr, 'octave-change')) || 0);
            var k = kid(el, 'key');
            if (k && fifths === null) fifths = +txt(kid(k, 'fifths')) || 0;
          } else if (el.n === 'direction' || el.n === 'sound') {
            var pd = el.n === 'direction' && find(el, 'pedal');
            if (pd && attr(pd, 'type')) M.ped.push({ t: cur, k: attr(pd, 'type') });
            var snd = el.n === 'sound' ? el : kid(el, 'sound'),
              tq = snd && attr(snd, 'tempo');
            var mt = find(el, 'metronome');
            if (!tq && mt) {
              var pm = parseFloat(txt(kid(mt, 'per-minute'))),
                bu = UNITQ[txt(kid(mt, 'beat-unit'))] || 1;
              if (kid(mt, 'beat-unit-dot')) bu *= 1.5;
              if (pm > 0) tq = pm * bu;
            }
            if (+tq > 0) st.speed.push([cur, +tq]);
            var dy = el.n === 'direction' && find(el, 'dynamics'),
              dv = snd && attr(snd, 'dynamics') ? +attr(snd, 'dynamics') * 0.9 : 0;
            if (dy)
              dy.c.forEach(function (x) {
                if (!dv && MARKV[x.n]) dv = MARKV[x.n];
              });
            if (dv > 0) M.dyn.push([cur, Math.min(127, dv)]);
            var we = el.n === 'direction' && find(el, 'wedge');
            if (we) M.wedge.push([cur, attr(we, 'type')]);
            /* jumps: from the playback hints where the file has them, else from the sign or the words */
            var words =
              el.n === 'direction'
                ? kids(el, 'direction-type')
                    .map(function (x) {
                      return kids(x, 'words').map(txt).join(' ');
                    })
                    .join(' ')
                    .replace(/\s+/g, ' ')
                    .trim()
                : '';
            if (snd && attr(snd, 'segno')) st.segno = attr(snd, 'segno');
            else if (el.n === 'direction' && find(el, 'segno') && st.segno == null) st.segno = '';
            if (snd && attr(snd, 'tocoda')) st.toCoda = attr(snd, 'tocoda');
            else if (/^to coda\b/i.test(words) && st.toCoda == null) st.toCoda = '';
            else if (snd && attr(snd, 'coda')) st.coda = attr(snd, 'coda');
            else if (el.n === 'direction' && find(el, 'coda') && st.coda == null && !words) st.coda = '';
            if ((snd && attr(snd, 'fine')) || /^fine\.?$/i.test(words)) st.fine = true;
            if ((snd && attr(snd, 'dacapo') === 'yes') || /^(d\. ?c\.|da capo)/i.test(words)) st.jump = 'dc';
            else if ((snd && attr(snd, 'dalsegno')) || /^(d\. ?s\.|dal segno)/i.test(words)) {
              st.jump = 'ds';
              st.segnoTo = (snd && attr(snd, 'dalsegno')) || '';
            }
          } else if (el.n === 'barline') {
            var rp = kid(el, 'repeat'),
              en = kid(el, 'ending');
            if (rp) {
              if (attr(rp, 'direction') === 'forward') st.fwd = true;
              else st.back = Math.max(st.back, +(attr(rp, 'times') || 2));
            }
            if (en && attr(en, 'type') !== 'start') st.endStop = true;
            if (en && attr(en, 'type') === 'start')
              st.ends = (attr(en, 'number') || '1')
                .split(/[\s,]+/)
                .map(Number)
                .filter(function (x) {
                  return x > 0;
                });
          } else if (el.n === 'backup') {
            cur -= (+txt(kid(el, 'duration')) || 0) / div;
            if (cur < 0) cur = 0;
          } else if (el.n === 'forward') {
            cur += (+txt(kid(el, 'duration')) || 0) / div;
            maxc = Math.max(maxc, cur);
          } else if (el.n === 'note') {
            if (kid(el, 'grace')) {
              graces++;
              return;
            }
            var dur = (+txt(kid(el, 'duration')) || 0) / div,
              chord = !!kid(el, 'chord'),
              start = chord ? last : cur;
            if (!chord) {
              last = cur;
              cur += dur;
              maxc = Math.max(maxc, cur);
            }
            var p = kid(el, 'pitch');
            if (!p || kid(el, 'rest')) return;
            var midi =
                12 * ((+txt(kid(p, 'octave')) || 0) + 1) +
                (STEP[txt(kid(p, 'step'))] || 0) +
                Math.round(+txt(kid(p, 'alter')) || 0) +
                shift,
              ties = kids(el, 'tie').map(function (t) {
                return attr(t, 'type');
              }),
              N = {
                p: midi,
                s: start,
                l: dur,
                st: +txt(kid(el, 'staff')) || 1,
                ts: ties.indexOf('start') >= 0,
                te: ties.indexOf('stop') >= 0,
              };
            var ly = kids(el, 'lyric');
            if (ly.length) {
              ly.sort(function (a, b) {
                return (+attr(a, 'number') || 1) - (+attr(b, 'number') || 1);
              });
              var tx = kids(ly[0], 'text').map(txt).join(''),
                sy = txt(kid(ly[0], 'syllabic'));
              if (tx) N.ly = { t: tx, j: sy === 'begin' || sy === 'middle' };
            }
            M.notes.push(N);
          }
        });
        M.len = maxc;
        measures.push(M);
      });
      partsRaw.push({
        name: (names[attr(part, 'id')] || 'Part').replace(/\s+/g, ' ').replace(/^ | $/g, ''),
        staves: staves,
        measures: measures,
      });
    });
    if (!partsRaw.length) throw new Error('No music found in this file.');
    ts = ts || [4, 4];
    var nMeas = Math.max.apply(
        null,
        partsRaw.map(function (p) {
          return p.measures.length;
        }),
      ),
      i,
      seq = barOrder(structure, nMeas);
    if (!seq) {
      seq = [];
      for (i = 0; i < nMeas; i++) seq.push(i);
      warn.push('The repeats in this score could not be followed, so it is played straight through once.');
    }
    var full = (ts[0] * 4) / ts[1],
      lens = [];
    for (i = 0; i < nMeas; i++) {
      var L = 0;
      partsRaw.forEach(function (p) {
        if (p.measures[i]) L = Math.max(L, p.measures[i].len);
      });
      lens[i] = L || full;
    }
    var f = ts[1] === 2 ? 1 : ts[1] / 4,
      tsOut = ts[1] === 2 ? [ts[0] * 2, 4] : ts,
      parts = [],
      lead = lens[seq[0]] < full - 1e-6 && seq.length > 2 ? full - lens[seq[0]] : 0;
    /* what is in force when each bar begins, in written order, then laid out in playing order */
    var sp0 = [],
      spNow = null,
      ev = [],
      t0 = lead;
    for (i = 0; i < nMeas; i++) {
      sp0[i] = spNow;
      structure[i].speed.sort(function (a, b) {
        return a[0] - b[0];
      });
      if (structure[i].speed.length) spNow = structure[i].speed[structure[i].speed.length - 1][1];
    }
    seq.forEach(function (mi) {
      if (sp0[mi]) ev.push([t0 * f, sp0[mi]]);
      structure[mi].speed.forEach(function (x) {
        ev.push([(t0 + x[0]) * f, x[1]]);
      });
      t0 += lens[mi];
    });
    var SPD = speeds(ev, t0 * f),
      first = ev.length ? ev[0][1] : null;
    /* loudness of one part over time: steps at the marks, straight lines along the hairpins */
    function loud(P) {
      var at0 = [],
        now = null,
        pts = [],
        wed = [],
        open = null,
        T = lead,
        n = 0;
      P.measures.forEach(function (M, mi) {
        at0[mi] = now;
        if (M.dyn.length) now = M.dyn[M.dyn.length - 1][1];
        n += M.dyn.length;
      });
      if (!n) return null;
      seq.forEach(function (mi) {
        var M = P.measures[mi];
        if (M) {
          if (at0[mi]) pts.push([T, at0[mi]]);
          M.dyn.forEach(function (x) {
            pts.push([T + x[0], x[1]]);
          });
          M.wedge.forEach(function (x) {
            if (x[1] === 'crescendo' || x[1] === 'diminuendo')
              open = { a: T + x[0], up: x[1] === 'crescendo' };
            else if (x[1] === 'stop' && open) {
              open.b = T + x[0];
              if (open.b > open.a) wed.push(open);
              open = null;
            }
          });
        }
        T += lens[mi];
      });
      var step = function (t) {
        var v = null;
        for (var x = 0; x < pts.length && pts[x][0] <= t + 1e-6; x++) v = pts[x][1];
        return v === null ? 80 : v;
      };
      wed.forEach(function (w) {
        w.from = step(w.a);
        var to = step(w.b + 0.26); /* the mark a hairpin leads to stands at its end */
        w.to = (w.up ? to > w.from : to < w.from)
          ? to
          : Math.max(20, Math.min(120, w.from + (w.up ? 16 : -16)));
      });
      return function (t) {
        for (var x = 0; x < wed.length; x++) {
          var w = wed[x];
          if (t >= w.a - 1e-6 && t < w.b) return w.from + ((w.to - w.from) * (t - w.a)) / (w.b - w.a);
        }
        return step(t);
      };
    }
    /* sustain pedal marks, where the score has them: the part with the most marks, unrolled through the repeats like the notes */
    var pedal = [],
      pbest = null;
    partsRaw.forEach(function (P) {
      var n = 0;
      P.measures.forEach(function (M) {
        n += M.ped.length;
      });
      if (n > 1 && (!pbest || n > pbest.n)) pbest = { P: P, n: n };
    });
    if (pbest) {
      var pT = lead,
        down = null;
      seq.forEach(function (mi) {
        var M = pbest.P.measures[mi];
        if (M)
          M.ped.forEach(function (e) {
            var t = pT + e.t;
            if (e.k === 'start') {
              if (down === null) down = t;
            } else if (e.k === 'stop' || e.k === 'change') {
              if (down !== null && t - down > 0.2)
                pedal.push([r96(down * f), r96((e.k === 'change' ? t - 0.125 : t) * f)]);
              down = e.k === 'change' ? t : null;
            }
          });
        pT += lens[mi];
      });
      pedal.forEach(function (x, i) {
        var nx = pedal[i + 1];
        if (nx && x[1] > nx[0] - 0.125) x[1] = Math.max(x[0] + 0.125, nx[0] - 0.125);
      }); /* the foot lifts briefly at every change */
    }
    partsRaw.forEach(function (P) {
      var level = loud(P);
      for (var sn = 1; sn <= P.staves; sn++) {
        var T = lead,
          notes = [],
          lyr = [],
          open = {};
        seq.forEach(function (mi) {
          var M = P.measures[mi];
          if (M)
            M.notes.forEach(function (n) {
              if (n.st !== sn && !(sn === P.staves && n.st > P.staves)) return;
              var s = T + n.s,
                o = open[n.p];
              if (n.te && o && Math.abs(o.s + o.l - s) < 1e-4) {
                o.l += n.l;
                if (!n.ts) delete open[n.p];
              } else {
                var N = { p: n.p, s: s, l: n.l };
                if (level) N.v = level(s);
                notes.push(N);
                if (n.ts) open[n.p] = N;
                else delete open[n.p];
              }
              if (n.ly) lyr.push({ s: r96(s * f), t: n.ly.t, j: n.ly.j });
            });
          T += lens[mi];
        });
        notes.forEach(function (n) {
          n.s = r96(n.s * f);
          n.l = Math.max(0.0625, r96(n.l * f));
        });
        if (notes.length)
          parts.push({
            name:
              P.staves > 2
                ? P.name + ': staff ' + sn
                : P.staves > 1
                  ? P.name + (sn === 1 ? ': upper staff' : ': lower staff')
                  : P.name,
            notes: notes,
            lyr: lyr,
            staff: P.staves > 1 ? sn : 0,
            dyn: !!level,
            marks: !!level,
          });
      }
    });
    if (tsChanges)
      warn.push(
        'The time signature changes during this piece. The notes are placed correctly, but the bar lines and the count-in follow the opening time signature.',
      );
    if (graces)
      warn.push(
        graces + ' grace note' + (graces === 1 ? ' was' : 's were') + ' left out (tiny ornament notes).',
      );
    var bars = 0;
    seq.forEach(function () {
      bars++;
    });
    by = by.replace(/\s+/g, ' ').replace(/^ | $/g, '');
    if (by.length > 60) by = by.slice(0, 57) + '…';
    return {
      fmt: 'MusicXML',
      title: title,
      alts: alts,
      by: by,
      timeSig: tsOut,
      key: KEYN[(fifths || 0) + 7] || 'C',
      tempo: Math.round((SPD.q || 120) * f),
      tempo0: Math.round((first || 120) * f),
      tempoKnown: SPD.q !== null,
      tm: SPD.map,
      bars: bars,
      parts: parts,
      pedal: pedal,
      warn: warn,
    };
  }
  /* ---------- MIDI ---------- */
  function parseMidi(b) {
    if (u32be(b, 0) !== 0x4d546864) throw new Error('This does not look like a MIDI file.');
    var ntr = (b[10] << 8) | b[11],
      tpq = (b[12] << 8) | b[13],
      o = 8 + u32be(b, 4),
      warn = [],
      tempos = [],
      feet = {},
      ts = null,
      fifths = null,
      groups = {},
      order = [],
      lyr = [],
      t,
      title = '',
      tss = [],
      pick = 0;
    if (tpq & 0x8000) throw new Error('This MIDI file uses film-style timing, which the game cannot read.');
    for (t = 0; t < ntr && o + 8 <= b.length; t++) {
      if (u32be(b, o) !== 0x4d54726b) {
        o += 8 + u32be(b, o + 4);
        t--;
        ntr--;
        continue;
      }
      var end = o + 8 + u32be(b, o + 4),
        p = o + 8,
        tick = 0,
        run = 0,
        tname = '',
        onNow = {},
        progs = {},
        words = [];
      while (p < end) {
        var dv = 0,
          c;
        do {
          c = b[p++];
          dv = (dv << 7) | (c & 127);
        } while (c & 128 && p < end);
        tick += dv;
        var s = b[p];
        if (s & 128) {
          p++;
          if (s < 0xf0) run = s;
        } else s = run;
        if (s === 0xff) {
          var mt = b[p++],
            ml = 0;
          do {
            c = b[p++];
            ml = (ml << 7) | (c & 127);
          } while (c & 128);
          var md = b.subarray(p, p + ml);
          p += ml;
          if (mt === 0x51 && ml === 3)
            tempos.push([tick, 6e7 / ((md[0] << 16) | (md[1] << 8) | md[2] || 5e5)]);
          else if (mt === 0x58) {
            tss.push({ k: tick, n: md[0], d: 1 << md[1] });
            if (!ts) ts = [md[0], 1 << md[1]];
          } else if (mt === 0x59 && fifths === null) fifths = md[0] > 127 ? md[0] - 256 : md[0];
          else if (mt === 0x03 && !tname) tname = utf8(md).replace(/\0/g, '');
          else if (mt === 0x05 || mt === 0x01) {
            var w = mtext(md);
            if (w && w.charAt(0) !== '@' && (tick > 0 || mt === 0x05))
              words.push({ k: tick, t: w, lyric: mt === 0x05 });
          }
          continue;
        }
        if (s === 0xf0 || s === 0xf7) {
          var sl = 0;
          do {
            c = b[p++];
            sl = (sl << 7) | (c & 127);
          } while (c & 128);
          p += sl;
          continue;
        }
        var hi = s & 0xf0,
          ch = s & 15,
          d1 = b[p++],
          d2 = hi === 0xc0 || hi === 0xd0 ? 0 : b[p++],
          key = t + ':' + ch,
          G;
        if (hi === 0xc0) {
          progs[ch] = d1;
          continue;
        }
        if (hi === 0xb0 && d1 === 64) (feet[key] || (feet[key] = [])).push([tick, d2 >= 64]);
        if (hi === 0x90 && d2 > 0) {
          G = groups[key];
          if (!G) {
            G = groups[key] = { t: t, ch: ch, notes: [], vmin: 127, vmax: 0 };
            order.push(key);
          }
          var N = { p: d1, k: tick, e: -1, v: d2 };
          G.notes.push(N);
          G.vmin = Math.min(G.vmin, d2);
          G.vmax = Math.max(G.vmax, d2);
          (onNow[ch + ':' + d1] || (onNow[ch + ':' + d1] = [])).push(N);
        } else if (hi === 0x80 || (hi === 0x90 && d2 === 0)) {
          var q = onNow[ch + ':' + d1];
          if (q && q.length) q.shift().e = tick;
        }
      }
      order.forEach(function (k) {
        var g = groups[k];
        if (g.t === t) {
          g.name = tname;
          g.prog = progs[g.ch];
        }
      });
      if (words.length > lyr.length) lyr = words;
      if (t === 0 && tname) title = tname;
      o = end;
    }
    tss.sort(function (a, b) {
      return a.k - b.k;
    });
    tss = tss.filter(function (x, i) {
      return i === tss.length - 1 || tss[i + 1].k > x.k;
    });
    if (
      tss.length > 1 &&
      tss[1].k > 0 &&
      tss[1].k < ((tss[1].n * 4) / tss[1].d) * tpq - 1 &&
      (tss.length === 2 || tss[2].k - tss[1].k > tss[1].k * 4)
    ) {
      pick = tss[1].k;
      ts = [tss[1].n, tss[1].d];
    } /* a short first bar, then the real time signature: a pickup */
    else if (tss.length > 2)
      warn.push(
        'The time signature changes during this piece. The notes are placed correctly, but the bar lines follow the opening time signature.',
      );
    ts = ts || [4, 4];
    if (ts[0] < 2 || ts[0] > 12) {
      warn.push(
        'The file gives an unusual time signature (' + ts[0] + '/' + ts[1] + '), so the game counts it in 4.',
      );
      ts = [4, 4];
    }
    var f = ts[1] === 2 ? 1 : ts[1] / 4,
      tsOut = ts[1] === 2 ? [ts[0] * 2, 4] : ts,
      conv = function (k) {
        return r96((k / tpq) * f);
      },
      parts = [],
      drums = 0,
      early = false,
      shiftK = 0;
    if (pick) {
      order.forEach(function (k) {
        if (
          groups[k].ch !== 9 &&
          groups[k].notes.some(function (n) {
            return n.k < pick - 2;
          })
        )
          early = true;
      });
      shiftK = early ? Math.round(((ts[0] * 4) / ts[1]) * tpq) - pick : -pick;
      conv = function (k) {
        return r96((Math.max(0, k + shiftK) / tpq) * f);
      };
    }
    order.forEach(function (k, i) {
      var g = groups[k];
      if (g.ch === 9) {
        drums++;
        return;
      }
      var notes = g.notes.map(function (n) {
        var s = conv(n.k);
        var l = Math.max(0.0625, conv(n.e < 0 ? n.k + tpq : n.e) - s),
          q = Math.round(l * 4) / 4;
        if (q > 0 && Math.abs(l - q) < 0.06) l = q;
        return { p: n.p, s: s, l: l, v: n.v };
      });
      parts.push({
        name:
          (g.name || 'Track ' + (g.t + 1)).replace(/\s+/g, ' ') +
          (order.filter(function (x) {
            return groups[x].t === g.t;
          }).length > 1
            ? ' (channel ' + (g.ch + 1) + ')'
            : ''),
        notes: notes,
        lyr: [],
        prog: g.prog,
        dyn: g.vmax - g.vmin > 20,
      });
    });
    if (!parts.length) throw new Error('This MIDI file has no notes to play.');
    if (drums) warn.push('The drum track was left out.');
    if (drums || parts.length > 3)
      warn.push(
        'This file has several instruments in it, so it is probably a band or karaoke arrangement, not a piano score. Check below which lines the hands should play.',
      );
    /* duplicate tracks (karaoke files often carry a second copy of each line) */
    var sig = function (pt) {
        return (
          pt.notes.length +
          ':' +
          pt.notes
            .slice(0, 40)
            .map(function (n) {
              return n.p + '@' + n.s;
            })
            .join(',')
        );
      },
      seen = {},
      dups = 0;
    parts = parts.filter(function (pt) {
      var k = sig(pt);
      if (seen[k]) {
        dups++;
        return false;
      }
      seen[k] = 1;
      return true;
    });
    if (dups) warn.push(dups + ' duplicate track' + (dups === 1 ? ' was' : 's were') + ' left out.');
    var syl = [];
    lyr.forEach(function (w) {
      var tx = w.t,
        brk = false;
      if (/^[\\\/]/.test(tx)) {
        brk = true;
        tx = tx.slice(1);
      }
      if (/[\r\n]/.test(tx)) {
        brk = true;
        tx = tx.replace(/[\r\n]+/g, '');
      }
      if (!tx.replace(/\s/g, '')) return;
      if (syl.length && !/^\s/.test(tx) && !brk && !/\s$/.test(syl[syl.length - 1].raw))
        syl[syl.length - 1].j = true;
      syl.push({
        s: conv(w.k),
        t: tx.replace(/^\s+|\s+$/g, '').replace(/-$/, ''),
        j: /-$/.test(tx),
        b: brk,
        raw: tx,
      });
    });
    syl.forEach(function (x) {
      delete x.raw;
    });
    if (syl.length > 8) {
      var mono = parts.filter(function (pt) {
        return poly(pt.notes) === 1;
      })[0];
      (mono || parts[0]).lyr = syl;
    }
    var all = 0,
      on = 0;
    parts.forEach(function (pt) {
      pt.notes.forEach(function (n) {
        all++;
        var x = n.s * 4;
        if (Math.abs(x - Math.round(x)) < 0.09 || Math.abs(n.s * 3 - Math.round(n.s * 3)) < 0.07) on++;
      });
    });
    if (all && on / all < 0.8)
      warn.push(
        'Only ' +
          Math.round((100 * on) / all) +
          '% of the notes sit on the beat grid. This looks like a recorded performance or a machine transcription, not a written score, so the timing in the game will feel loose. A score file (MusicXML) of the same song will play much better.',
      );
    var endB = 0;
    parts.forEach(function (pt) {
      pt.notes.forEach(function (n) {
        endB = Math.max(endB, n.s + n.l);
      });
    });
    tempos.sort(function (a, b) {
      return a[0] - b[0];
    });
    var first = tempos.length ? tempos[0][1] : null,
      SPD = speeds(
        tempos.map(function (x) {
          return [conv(x[0]), x[1]];
        }),
        endB,
      ),
      pedal = [],
      foot = Object.keys(feet).sort(function (a, b) {
        return feet[b].length - feet[a].length;
      })[0]; /* the pedal: the line that uses it most */
    if (foot && +foot.split(':')[1] !== 9) {
      var down = null;
      feet[foot].forEach(function (x) {
        if (x[1] && down === null) down = conv(x[0]);
        else if (!x[1] && down !== null) {
          var up = conv(x[0]);
          if (up - down > 0.2) pedal.push([down, up]);
          down = null;
        }
      });
      if (down !== null && endB - down > 0.2) pedal.push([down, endB]);
    }
    return {
      fmt: 'MIDI',
      pedal: pedal,
      title:
        title &&
        !/^(track|piano|untitled)/i.test(title) &&
        parts.every(function (p) {
          return p.name !== title;
        })
          ? title
          : '',
      by: '',
      timeSig: tsOut,
      key: fifths === null ? null : KEYN[fifths + 7] || 'C',
      tempo: Math.round((SPD.q || 120) * f),
      tempo0: Math.round((first || 120) * f),
      tempoKnown: SPD.q !== null,
      tm: SPD.map,
      bars: Math.ceil(endB / tsOut[0] - 1e-6),
      parts: parts,
      warn: warn,
    };
  }
  function u32be(b, o) {
    return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
  }
  function poly(notes) {
    var c = {},
      m = 0;
    notes.forEach(function (n) {
      c[n.s] = (c[n.s] || 0) + 1;
      if (c[n.s] > m) m = c[n.s];
    });
    return m;
  }
  var NN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    nname = function (m) {
      return NN[m % 12] + (Math.floor(m / 12) - 1);
    };
  /* ---------- entry point: bytes + file name -> a description of what is in the file ---------- */
  function parse(bytes, name) {
    var b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes),
      R,
      low = (name || '').toLowerCase();
    if (b.length > 12e6)
      throw new Error(
        'This file is very large for a score. If it is a package with audio in it, open the package and bring in just the .musicxml or .mid file.',
      );
    if (b[0] === 0x4d && b[1] === 0x54 && b[2] === 0x68 && b[3] === 0x64) R = parseMidi(b);
    else if (b[0] === 0x50 && b[1] === 0x4b) {
      var z = unzip(b),
        pick = null,
        cont = z.read('META-INF/container.xml'),
        m = cont && /full-path\s*=\s*"([^"]+)"/.exec(utf8(cont));
      if (
        z.names.some(function (n) {
          return /\.mscx$/i.test(n);
        }) &&
        !z.names.some(function (n) {
          return /\.(xml|musicxml)$/i.test(n) && n.indexOf('META-INF') < 0;
        })
      )
        throw new Error(
          "This is MuseScore's own project file (.mscz). The game reads the MusicXML download of the same score: on the score's page choose Download, then MusicXML.",
        );
      if (m && /\.(xml|musicxml)$/i.test(m[1]) && z.names.indexOf(m[1]) >= 0) pick = m[1];
      if (!pick)
        pick = z.names.filter(function (n) {
          return /\.(xml|musicxml)$/i.test(n) && n.indexOf('META-INF') < 0;
        })[0];
      if (!pick)
        throw new Error('There is no score inside this file. The game reads .mxl, .musicxml and .mid files.');
      R = parseXml(utf8(z.read(pick)));
    } else {
      var head = utf8(b.subarray(0, 600));
      if (head.indexOf('<') < 0)
        throw new Error(
          /\.pdf$/.test(low) || head.indexOf('%PDF') === 0
            ? 'This is a PDF: a picture of the page. The game needs the notes themselves, as a MusicXML (.mxl) or MIDI (.mid) file.'
            : 'The game cannot read this kind of file. It reads .mxl, .musicxml and .mid files.',
        );
      R = parseXml(utf8(b));
    }
    R.file = name || '';
    if (R.alts) {
      /* a file can carry a wrong work title and the right one in its heading: trust the one that matches the file's own name */ var words =
          function (t) {
            return t
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, ' ')
              .split(' ')
              .filter(function (w) {
                return w.length > 2;
              });
          },
        fw = words(low),
        hits = function (t) {
          return words(t).filter(function (w) {
            return fw.indexOf(w) >= 0;
          }).length;
        },
        pick = null;
      if (R.title && !hits(R.title))
        R.alts.forEach(function (t) {
          if (t && t.length <= 40 && hits(t) >= 2 && (!pick || t.length < pick.length)) pick = t;
        });
      if (pick) R.title = pick;
      delete R.alts;
    }
    if (!R.title)
      R.title = (name || 'My song')
        .replace(/^[0-9a-f]{8}-/, '')
        .replace(/(\.(mxl|musicxml|xml|midi?|kar))+$/i, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, function (c) {
          return c.toUpperCase();
        });
    R.parts.forEach(function (p, i) {
      var lo = 127,
        hi = 0,
        sum = 0;
      p.notes.sort(function (a, b) {
        return a.s - b.s || a.p - b.p;
      });
      p.notes.forEach(function (n) {
        lo = Math.min(lo, n.p);
        hi = Math.max(hi, n.p);
        sum += n.p;
      });
      p.n = p.notes.length;
      p.lo = lo;
      p.hi = hi;
      p.mean = sum / p.n;
      p.poly = poly(p.notes);
      p.range = nname(lo) + ' to ' + nname(hi);
      p.words = p.lyr.length;
    });
    if (!R.key) {
      /* no key in the file: pick the key signature that fits the most notes */ var pc = [
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ],
        best = -1,
        bf = 0,
        sc = [0, 2, 4, 5, 7, 9, 11];
      R.parts.forEach(function (p) {
        p.notes.forEach(function (n) {
          pc[n.p % 12]++;
        });
      });
      [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6].forEach(function (fi) {
        var tonic = (((fi * 7) % 12) + 12) % 12,
          tot = 0;
        sc.forEach(function (d) {
          tot += pc[(tonic + d) % 12];
        });
        if (tot > best) {
          best = tot;
          bf = fi;
        }
      });
      R.key = KEYN[bf + 7];
    }
    var endB = 0;
    R.parts.forEach(function (p) {
      p.notes.forEach(function (n) {
        if (n.s + n.l > endB) endB = n.s + n.l;
      });
    });
    if (endB / R.tempo > 12)
      R.warn.push(
        'This is a very long file: about ' +
          Math.round(endB / R.tempo) +
          ' minutes. It will work, but a single movement or a shorter arrangement is easier to practise and to get stars on.',
      );
    R.roles = guess(R.parts);
    return R;
  }
  /* which line is which hand: a first guess the player can change */
  function guess(parts) {
    var n = parts.length,
      roles = parts.map(function () {
        return 'skip';
      }),
      i;
    if (n === 1) {
      roles[0] = 'auto';
      return roles;
    }
    var staffed = parts.filter(function (p) {
      return p.staff;
    });
    if (staffed.length >= 2) {
      var up = parts.indexOf(
          staffed.filter(function (p) {
            return p.staff === 1;
          })[0],
        ),
        lw = parts.indexOf(
          staffed.filter(function (p) {
            return p.staff === 2;
          })[0],
        );
      if (up >= 0 && lw >= 0) {
        var low = staffed.slice().sort(function (a, b) {
          return a.mean - b.mean;
        })[0];
        staffed.forEach(function (p) {
          roles[parts.indexOf(p)] = p === low ? 'L' : 'R';
        }); /* three staves: the lowest is the left hand, the rest the right */
        var cand = parts
            .map(function (p, j) {
              return j;
            })
            .filter(function (j) {
              return roles[j] === 'skip';
            }),
          sung = cand
            .filter(function (j) {
              return parts[j].words;
            })
            .sort(function (a, b) {
              return parts[b].words - parts[a].words;
            })[0];
        cand = cand.filter(function (j) {
          return parts[j].poly === 1;
        }); /* the line with the most words is the voice */
        if (sung === undefined && cand.length === 1) sung = cand[0];
        if (sung !== undefined) roles[sung] = 'guide';
        return roles;
      }
    }
    if (n === 2) {
      var a = parts[0].mean >= parts[1].mean ? 0 : 1;
      roles[a] = 'R';
      roles[1 - a] = 'L';
      return roles;
    }
    var idx = parts.map(function (p, j) {
        return j;
      }),
      g = idx.filter(function (j) {
        return parts[j].poly === 1 && parts[j].words;
      })[0];
    if (g === undefined)
      g = idx
        .filter(function (j) {
          return parts[j].poly === 1 && parts[j].prog >= 8;
        })
        .sort(function (x, y) {
          return parts[y].n - parts[x].n;
        })[0];
    if (g !== undefined) roles[g] = 'guide';
    var rest = idx.filter(function (j) {
        return j !== g;
      }),
      piano = rest.filter(function (j) {
        return (parts[j].prog || 0) < 8;
      });
    if (piano.length >= 2) rest = piano;
    rest.sort(function (x, y) {
      return parts[y].n - parts[x].n;
    });
    if (rest.length >= 2) {
      var x = rest[0],
        y = rest[1];
      if (parts[x].mean < parts[y].mean) {
        var tmp = x;
        x = y;
        y = tmp;
      }
      roles[x] = 'R';
      roles[y] = 'L';
    } else if (rest.length === 1) roles[rest[0]] = 'auto';
    return roles;
  }
  /* ---------- which hand plays each note, when the file does not say ----------
     Goes through the music chord by chord and, for each, tries every way of cutting it into a lower part (left)
     and an upper part (right). A cut costs more when a hand jumps away from where it has been playing, when one
     hand would stretch past an octave (counting notes it is still holding), when the left hand ends up above the
     right, when a note sits on the far side of middle C from its hand, and when a hand gets more than five notes.
     The twelve cheapest histories are kept at each chord and the cheapest one at the end wins. The weights were
     tuned on the built-in Arcade scores, whose hands are known: about 90% of notes land in the written hand,
     against about 76% for a plain split at middle C. They are not tuned to any one song. */
  var HW = { move: 0.71, span: 10.04, cross: 42.5, prior: 0.66, alpha: 0.12, SPAN: 10, K: 12 };
  function hands(notes, w) {
    w = w || HW;
    var byS = {},
      keys = [];
    notes.forEach(function (n, i) {
      var k = Math.round(n.s * 96);
      if (!byS[k]) {
        byS[k] = [];
        keys.push(k);
      }
      byS[k].push(i);
    });
    keys.sort(function (a, b) {
      return a - b;
    });
    var mean = function (a) {
        var t = 0;
        a.forEach(function (i) {
          t += notes[i].p;
        });
        return t / a.length;
      },
      states = [{ c: 0, cL: 48, cR: 67, hL: [], hR: [], hist: null }];
    keys.forEach(function (k) {
      var t = k / 96,
        grp = byS[k].slice().sort(function (a, b) {
          return notes[a].p - notes[b].p;
        }),
        next = [];
      states.forEach(function (S) {
        var on = function (i) {
            return notes[i].s + notes[i].l > t + 1e-3;
          },
          hL = S.hL.filter(on),
          hR = S.hR.filter(on);
        for (var cut = 0; cut <= grp.length; cut++) {
          var L = grp.slice(0, cut),
            R = grp.slice(cut),
            aL = L.concat(hL).map(function (i) {
              return notes[i].p;
            }),
            aR = R.concat(hR).map(function (i) {
              return notes[i].p;
            }),
            c = 0;
          [
            ['L', L, S.cL, aL],
            ['R', R, S.cR, aR],
          ].forEach(function (x) {
            var arr = x[1],
              all = x[3];
            if (!arr.length) return;
            c += w.move * Math.abs(mean(arr) - x[2]);
            var span = Math.max.apply(null, all) - Math.min.apply(null, all);
            if (span > w.SPAN) c += w.span * (span - w.SPAN) * arr.length;
            arr.forEach(function (i) {
              c += w.prior * (x[0] === 'R' ? Math.max(0, 60 - notes[i].p) : Math.max(0, notes[i].p - 60));
            });
          });
          if (aL.length && aR.length) {
            var over = Math.max.apply(null, aL) - Math.min.apply(null, aR);
            if (over > 0) c += w.cross * over;
          }
          if (L.length > 5 || R.length > 5) c += 100;
          next.push({
            c: S.c + c,
            cL: L.length ? S.cL + w.alpha * (mean(L) - S.cL) : S.cL,
            cR: R.length ? S.cR + w.alpha * (mean(R) - S.cR) : S.cR,
            hL: hL.concat(L),
            hR: hR.concat(R),
            hist: { cut: cut, prev: S.hist },
          });
        }
      });
      next.sort(function (a, b) {
        return a.c - b.c;
      });
      states = next.slice(0, w.K);
    });
    var out = new Array(notes.length),
      h = states[0].hist;
    for (var j = keys.length - 1; j >= 0; j--, h = h.prev) {
      var grp = byS[keys[j]].slice().sort(function (a, b) {
        return notes[a].p - notes[b].p;
      });
      grp.forEach(function (i, x) {
        out[i] = x < h.cut ? 'L' : 'R';
      });
    }
    return out;
  }
  /* ---------- build the Arcade song from the chosen roles ---------- */
  function lines(syl, bar) {
    var out = [],
      cur = null,
      chars = 0,
      prev = null;
    syl.forEach(function (x) {
      var wordStart = !prev || !prev.j;
      if (
        !cur ||
        x.b ||
        (wordStart && (chars + x.t.length > 34 || x.s - prev.s > bar * 1.25 || x.s - cur.a >= bar * 4))
      ) {
        cur = { a: x.s, w: [] };
        out.push(cur);
        chars = 0;
      }
      cur.w.push([x.s, x.t + (x.j ? '' : ' ')]);
      chars += x.t.length + 1;
      prev = x;
    });
    return out;
  }
  function build(R, roles, opt) {
    opt = opt || {};
    var split = opt.split || 60,
      notes = [],
      guide = [],
      syl = [],
      bar = R.timeSig[0],
      seen = {},
      anyDyn = false;
    R.parts.forEach(function (p, i) {
      var role = roles[i];
      if (role === 'skip') return;
      if (p.lyr.length > syl.length && (role === 'guide' || !syl.length)) syl = p.lyr;
      if (role === 'guide') {
        p.notes.forEach(function (n) {
          guide.push([n.p, n.s, n.l]);
        });
        return;
      }
      var byStart = {};
      if (role === 'spread')
        p.notes.forEach(function (n) {
          (byStart[n.s] || (byStart[n.s] = [])).push(n);
        });
      p.notes.forEach(function (n) {
        var h =
            role === 'R'
              ? 'R'
              : role === 'L'
                ? 'L'
                : role === 'split' || role === 'auto'
                  ? n.p >= split
                    ? 'R'
                    : 'L'
                  : (byStart[n.s].length > 1 && n === byStart[n.s][0]) ||
                      (byStart[n.s].length === 1 && n.p < split)
                    ? 'L'
                    : 'R',
          k = n.p + '@' + n.s,
          old = seen[k];
        if (old) {
          if (n.l > old.len) old.len = n.l;
          return;
        }
        var N = { pitch: n.p, start: n.s, len: n.l, hand: h, finger: 0, vel: h === 'R' ? 0.7 : 0.5 };
        if (p.dyn && n.v) {
          /* a printed mark is for the whole piano, and the left hand keeps under the tune */
          N.vel = Math.max(0.2, Math.min(1, (n.v / 110) * (p.marks && h === 'L' ? 0.8 : 1)));
          anyDyn = true;
          N._dv = 1;
        }
        if (role === 'auto') N._auto = 1;
        seen[k] = N;
        notes.push(N);
      });
    });
    /* lines set to "follow each hand": the hand of every note is worked out over all of them together */
    var auto = notes.filter(function (N) {
      return N._auto;
    });
    if (auto.length) {
      var H = hands(
        auto.map(function (N) {
          return { p: N.pitch, s: N.start, l: N.len };
        }),
      );
      auto.forEach(function (N, i) {
        N.hand = H[i];
        N.vel = N._dv ? N.vel : H[i] === 'R' ? 0.7 : 0.5;
        delete N._auto;
        delete N._dv;
      });
    }
    if (!notes.length)
      throw new Error(
        'No line is set to a hand, so there is nothing to play. Set at least one line to Right hand, Left hand or Split.',
      );
    notes.sort(function (a, b) {
      return a.start - b.start || a.pitch - b.pitch;
    });
    var lastOf = {};
    notes.forEach(function (n) {
      var k = n.hand + n.pitch,
        p = lastOf[k];
      if (p && p.start + p.len > n.start + 1e-6) p.len = Math.max(0.0625, n.start - p.start);
      lastOf[k] = n;
    });
    notes.forEach(function (n) {
      var b = Math.floor(n.start / bar + 1e-6) % 8;
      if (b === 2 || b === 3 || b === 6) n.sp = Math.floor(n.start / bar / 8 + 1e-6) * 2 + (b === 6 ? 1 : 0);
    });
    var tempo = Math.max(30, Math.min(600, Math.round(opt.tempo || R.tempo))),
      rh = notes.filter(function (n) {
        return n.hand === 'R';
      }),
      lh = notes.length - rh.length;
    return {
      id: opt.id || 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      m: opt.m || opt.at || Date.now(),
      mine: true,
      slot: opt.slot || '',
      title: opt.title || R.title,
      by: opt.by || R.by || '',
      ver: opt.ver || '',
      timeSig: R.timeSig,
      key: R.key,
      tempo: tempo,
      tm: R.tm || [],
      bars: R.bars,
      src: { file: R.file, fmt: R.fmt },
      at: opt.at || 0,
      sing: guide.length > 0,
      guide: guide,
      lyr: lines(syl, bar),
      stats: { r: rh.length, l: lh, g: guide.length, words: syl.length, ped: (R.pedal || []).length },
      pedal: lh ? R.pedal || [] : [],
      notes: notes,
    };
  }
  /* compact form for storage, and back to the shape the Arcade plays */
  /* which reader a stored song came through. 2 (30 Dec 2026): second endings, jumps, speed changes, loudness marks,
     the pedal in MIDI files, transposing parts. Songs with none were read before that. */
  var READER = 2;
  function pack(S) {
    var P = {
      id: S.id,
      slot: S.slot,
      title: S.title,
      by: S.by,
      ver: S.ver,
      timeSig: S.timeSig,
      key: S.key,
      tempo: S.tempo,
      bars: S.bars,
      src: S.src,
      at: S.at,
      m: S.m || S.at || 0,
      sing: S.sing,
      n: S.notes.map(function (n) {
        return [
          n.pitch,
          r4(n.start),
          r4(n.len),
          n.hand === 'R' ? 1 : 0,
          Math.round(n.vel * 100),
          n.sp == null ? -1 : n.sp,
        ];
      }),
      g: S.guide.map(function (a) {
        return [a[0], r4(a[1]), r4(a[2])];
      }),
      ly: S.lyr.map(function (L) {
        return [L.a, L.w];
      }),
      pd: (S.pedal || []).map(function (a) {
        return [r4(a[0]), r4(a[1])];
      }),
    };
    P.rv = READER;
    if (S.tm && S.tm.length) P.tm = S.tm; /* speed changes, see speeds() */
    return P;
  }
  function unpack(P) {
    var notes = P.n.map(function (a) {
        var n = { pitch: a[0], start: a[1], len: a[2], hand: a[3] ? 'R' : 'L', finger: 0, vel: a[4] / 100 };
        if (a[5] >= 0) n.sp = a[5];
        return n;
      }),
      rh = notes.filter(function (n) {
        return n.hand === 'R';
      }),
      lo = rh.length ? rh : notes,
      slow = Math.round(P.tempo * 0.7),
      guide = P.g || [],
      lyr = (P.ly || []).map(function (a) {
        return { a: a[0], w: a[1] };
      });
    return {
      id: P.id,
      mine: true,
      slot: P.slot || '',
      tier: -1,
      title: P.title + (P.ver ? ' · ' + P.ver : ''),
      name: P.title,
      ver: P.ver || '',
      by: P.by || 'your file',
      year: '',
      timeSig: P.timeSig,
      key: P.key,
      blurb: '',
      real: true,
      sing: !!P.sing,
      guide: guide,
      lyr: lyr,
      src: P.src,
      bars: P.bars,
      hands: { r: rh.length, l: notes.length - rh.length },
      levels: [
        { tempo: slow, notes: lo, tm: P.tm },
        { tempo: P.tempo, notes: lo, tm: P.tm },
        { tempo: P.tempo, notes: notes, pedal: P.pd || [], tm: P.tm },
      ],
      pedalFrom: P.pd && P.pd.length ? 'source' : '',
    };
  }
  root.KOA_IMPORT = {
    READER: READER,
    parse: parse,
    build: build,
    pack: pack,
    unpack: unpack,
    guess: guess,
    hands: hands,
    inflate: inflate,
    nname: nname,
  };
})(typeof window !== 'undefined' ? window : global);

// Loads the game's scripts into a Node sandbox with a do-nothing page, so its plain rules (merging saves, scoring,
// difficulty, the timing rule, the road) can be tested in a second or two, without a browser and without playing
// in real time. Every page element is a stand-in that accepts anything; nothing is drawn and no timer runs.
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..');
/* a stand-in for any page object: every property is another stand-in, calling it returns one, and it reads as '' */
function stub() {
  const f = function () {};
  const p = new Proxy(f, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => '';
      if (k === 'then') return undefined; /* not a promise */
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length') return 0;
      if (k in t && typeof k === 'symbol') return t[k];
      if (!(k in store)) store[k] = stub();
      return store[k];
    },
    set(t, k, v) {
      store[k] = v;
      return true;
    },
    apply: () => stub(),
    construct: () => stub(),
    has: () => true,
  });
  const store = {};
  return p;
}
/* seed: what the storage already holds. opts.full: refuse writes of more than this many characters in all.
   opts.unread(key): refuse to read that key. opts.fetch: a simulated network. opts.refuse(key): refuse to write that key. */
export function load(seed = {}, opts = {}) {
  const mem = new Map(Object.entries(seed));
  const localStorage = {
    getItem: (k) => {
      if (opts.unread && opts.unread(k)) throw new Error('SecurityError');
      return mem.has(k) ? mem.get(k) : null;
    },
    setItem: (k, v) => {
      if (opts.refuse && opts.refuse(k)) throw new Error('QuotaExceededError');
      let n = String(v).length;
      for (const [q, t] of mem) if (q !== k) n += t.length;
      if (opts.full && n > opts.full) throw new Error('QuotaExceededError');
      mem.set(k, String(v));
    },
    removeItem: (k) => mem.delete(k),
    clear: () => mem.clear(),
    key: (i) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size;
    },
  };
  const el = () => {
    const e = stub();
    e.classList = { contains: () => false, add() {}, remove() {}, toggle() {} };
    e.style = { setProperty() {}, removeProperty() {} };
    e.children = [];
    return e;
  };
  const document = stub();
  const byId = {}; /* the same stand-in each time, so a test can press the button the game wired up */
  document.getElementById = (id) => byId[id] || (byId[id] = el());
  document.querySelector = () => null;
  document.querySelectorAll = () => [];
  document.createElement = () => el();
  document.addEventListener = () => {};
  document.documentElement = el();
  document.hidden = false;
  const sb = {
    console,
    Math,
    Date,
    JSON,
    localStorage,
    document,
    navigator: { userAgent: 'node', requestMIDIAccess: undefined, mediaDevices: undefined },
    screen: { width: 1112, height: 834 },
    innerWidth: 1112,
    innerHeight: 834,
    devicePixelRatio: 2,
    location: { href: 'file:///index.html', search: '', hash: '' },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    fetch: opts.fetch || (() => new Promise(() => {})),
    Image: function () {
      return stub();
    },
    AudioContext: undefined,
    performance: { now: () => Date.now() },
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    TextEncoder,
    TextDecoder,
    URL,
    Blob: function () {},
    ResizeObserver: function () {
      return { observe() {}, disconnect() {} };
    },
    queueMicrotask,
    koaLog() {},
  };
  sb.window = sb;
  sb.self = sb;
  sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  /* the Journey's lesson list, as the bundle would hand it over */
  sb.KOA_BUNDLE = { index: JSON.parse(fs.readFileSync(path.join(ROOT, 'lessons/index.json'), 'utf8')) };
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const srcs = [...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)]
    .map((m) => m[1])
    .filter((f) => !/vexflow|samples/.test(f));
  /* one script, as the page has one top-level scope; then a door out for the tests */
  const code =
    srcs.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n') +
    '\n;globalThis.__get = (n) => eval(n);';
  vm.runInContext(code, ctx, { filename: 'game.js' });
  return { get: (n) => sb.__get(n), run: (src) => sb.__get(src), sb, mem };
}

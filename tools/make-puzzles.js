#!/usr/bin/env node
// Builds dated Tailspin and Crossword puzzles from the word lists in tools/words/.
// Usage: node tools/make-puzzles.js [--days 14] [--today YYYY-MM-DD]
// Only ADDS missing dates, from tomorrow through today + days. It never changes an existing date,
// and drops dates more than 45 days old.
// To freshen the games, add lines to tools/words/*.txt, then run this and tools/check-puzzles.js.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const today = opt('--today', new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()));
const days = Number(opt('--days', 14));
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

function words(name) {
  const map = new Map();
  for (const line of fs.readFileSync(path.join(__dirname, 'words', name), 'utf8').split('\n')) {
    if (!line.trim() || line[0] === '#') continue;
    const cut = line.indexOf('|');
    const w = line.slice(0, cut).trim(), clue = line.slice(cut + 1).trim();
    if (cut < 0 || !/^[A-Z]{3,12}$/.test(w) || !clue) throw new Error(`${name}: bad line: ${line}`);
    if (map.has(w)) throw new Error(`${name}: ${w} is listed twice`);
    map.set(w, clue);
  }
  return map;
}
function existing(rel, key) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return {};
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), box);
  return box.window[key];
}
function write(rel, key, sched, note) {
  const rows = Object.keys(sched).sort().map((d) => `  ${JSON.stringify(d)}: ${JSON.stringify(sched[d])}`);
  fs.writeFileSync(path.join(root, rel), `${note}\n// Made by tools/make-puzzles.js. Never edit today or past days (players may be mid-puzzle).\nwindow.${key} = {\n${rows.join(',\n')}\n};\n`);
}
function rng(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

const trivia = words('trivia.txt');
const plain = words('crossword.txt');
for (const w of plain.keys()) if (trivia.has(w)) throw new Error(`${w} is in both word lists`);
const clueOf = new Map([...plain, ...trivia]);
const dayNum = (iso) => Date.parse(iso + 'T00:00:00Z') / 86400000;

// ---------- Tailspin: five questions; each answer starts with the last letter of the one before ----------
function makeChain(date, last) {
  const rand = rng(dayNum(date) * 101 + 5);
  const n = dayNum(date);
  const age = (w) => (last.has(w) ? n - last.get(w) : 999);
  let best = null;
  for (let tries = 0; tries < 4000; tries++) {
    const all = [...trivia.keys()];
    const chain = [all[Math.floor(rand() * all.length)]];
    while (chain.length < 5) {
      const end = chain[chain.length - 1].slice(-1);
      const next = all.filter((w) => w[0] === end && !chain.includes(w));
      if (!next.length) break;
      chain.push(next[Math.floor(rand() * next.length)]);
    }
    if (chain.length < 5) continue;
    // Prefer the least recently used answers, then chains whose link letters vary.
    const score = Math.min(...chain.map(age)) * 10 + chain.reduce((s, w) => s + Math.min(age(w), 60), 0) / 60
      + new Set(chain.map((w) => w[0])).size;
    if (!best || score > best.score) best = { chain, score };
  }
  return best.chain;
}

// ---------- Crossword: interlocking grid, every word crosses another ----------
const SIZES = { s: { n: 7, max: 6, want: 9 }, m: { n: 11, max: 9, want: 20 }, l: { n: 15, max: 12, want: 36 } };
function layout(size, pool, rand) {
  const { n, want } = SIZES[size];
  const g = Array.from({ length: n }, () => Array(n).fill(''));
  const at = (r, c) => (r < 0 || c < 0 || r >= n || c >= n ? '' : g[r][c]);
  const used = [new Set(), new Set()]; // squares already in an across or a down word
  const placed = [];
  function fit(w, r, c, down) {
    const dr = down ? 1 : 0, dc = down ? 0 : 1;
    if (r < 0 || c < 0 || r + dr * (w.length - 1) >= n || c + dc * (w.length - 1) >= n) return -1;
    if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1;
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const y = r + dr * i, x = c + dc * i, ch = g[y][x];
      if (ch) { if (ch !== w[i] || used[dr].has(y * n + x)) return -1; cross++; }
      else if (at(y + dc, x + dr) || at(y - dc, x - dr)) return -1;
    }
    return cross;
  }
  function put(w, r, c, down) {
    for (let i = 0; i < w.length; i++) {
      const y = r + (down ? i : 0), x = c + (down ? 0 : i);
      g[y][x] = w[i];
      used[down ? 1 : 0].add(y * n + x);
    }
    placed.push([w, r, c, down ? 1 : 0]);
  }
  const first = pool.find((w) => w.length >= Math.min(n - 2, 6)) || pool[0];
  put(first, Math.floor(n / 2) - (rand() < .5 ? 1 : 0), Math.floor((n - first.length) / 2), false);
  let crossings = 0;
  for (let pass = 0; pass < 2; pass++) for (const w of pool) {
    if (placed.length >= want) break;
    if (placed.some((p) => p[0] === w)) continue;
    let best = null;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!g[r][c]) continue;
      for (let i = 0; i < w.length; i++) if (w[i] === g[r][c]) for (const down of [true, false]) {
        const y = r - (down ? i : 0), x = c - (down ? 0 : i);
        const k = fit(w, y, x, down);
        if (k > 0) { const s = k * 10 + rand() * 3; if (!best || s > best.s) best = { s, k, y, x, down }; }
      }
    }
    if (best) { put(w, best.y, best.x, best.down); crossings += best.k; }
  }
  return { placed, score: placed.length * 2 + crossings * 3 };
}
function makeCrossword(date, size, last, ban) {
  const conf = SIZES[size], n = dayNum(date);
  const rand = rng(n * 17 + size.charCodeAt(0));
  const source = size === 's' ? [...plain.keys()] : [...clueOf.keys()];
  const age = (w) => (last.has(w) ? n - last.get(w) : 40);
  // A word rests at least 5 days before it can come back.
  const ok = source.filter((w) => w.length <= conf.max && !ban.has(w) && age(w) > 5);
  let best = null;
  const rounds = { s: 500, m: 160, l: 60 }[size];
  for (let t = 0; t < rounds; t++) {
    // Freshest words go first, shuffled; longer words get a small head start.
    const pool = ok.map((w) => [w, Math.min(age(w), 40) + w.length * (size === 's' ? 0 : 1.5) + rand() * 14]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    const L = layout(size, pool, rand);
    const stale = L.placed.filter((p) => age(p[0]) < 10).length;
    L.score -= stale * 3;
    if (!best || L.score > best.score) best = L;
  }
  return best.placed.map(([w, r, c, d]) => [w, r, c, d, clueOf.get(w)]);
}

const T = existing('play/tailspin/schedule.js', 'TAILSPIN_SCHEDULE');
const X = existing('play/crossword/schedule.js', 'CROSSWORD_SCHEDULE');
const lastT = new Map(), lastX = new Map();
for (const d of Object.keys(T).sort()) for (const [w] of T[d]) lastT.set(w, dayNum(d));
for (const d of Object.keys(X).sort()) for (const s of 'sml') for (const [w] of X[d][s]) lastX.set(w, dayNum(d));
// Nobody can reach old puzzles, so drop dates over 45 days old to keep the downloads small.
for (const S of [T, X]) for (const d of Object.keys(S)) if (d < addDays(today, -45)) delete S[d];
let addedT = 0, addedX = 0;
for (let i = 1; i <= days; i++) {
  const d = addDays(today, i);
  if (!T[d]) {
    const chain = makeChain(d, lastT);
    T[d] = chain.map((w) => [w, trivia.get(w)]);
    chain.forEach((w) => lastT.set(w, dayNum(d)));
    addedT++;
  }
  if (!X[d]) {
    X[d] = {};
    const ban = new Set(T[d].map((r) => r[0])); // no spoilers for the same day's Tailspin
    for (const s of ['s', 'm', 'l']) {
      X[d][s] = makeCrossword(d, s, lastX, ban);
      X[d][s].forEach(([w]) => { ban.add(w); lastX.set(w, dayNum(d)); });
    }
    addedX++;
  }
}
write('play/tailspin/schedule.js', 'TAILSPIN_SCHEDULE', T, '// Tailspin daily schedule: "YYYY-MM-DD": five [answer, question] rows.');
write('play/crossword/schedule.js', 'CROSSWORD_SCHEDULE', X, '// Crossword daily schedule: "YYYY-MM-DD": { s, m, l } lists of [answer, row, column, down?, clue].');
console.log(`Added ${addedT} Tailspin days and ${addedX} Crossword days (through ${addDays(today, days)}).`);

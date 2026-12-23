#!/usr/bin/env node
// Checks the daily puzzle files before they go live.
// Usage: node tools/check-puzzles.js [--today YYYY-MM-DD]
// Exits non-zero on any error. Prints how many days each game has queued.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const todayArg = args.indexOf('--today');
const today = todayArg >= 0 ? args[todayArg + 1]
  : new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function load(rel) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return null;
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: rel });
  return sandbox.window;
}
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);

function queuedThrough(dates) {
  let d = today, n = 0;
  while (dates.has(addDays(d, 1))) { d = addDays(d, 1); n++; }
  return n;
}

// ---------- Bridge ----------
function checkBridge() {
  const bank = (load('play/bridge/bridges.js') || {}).BRIDGES;
  const sched = (load('play/bridge/schedule.js') || {}).BRIDGE_SCHEDULE;
  if (!bank) return err('Bridge: play/bridge/bridges.js missing or empty');
  if (!sched) { warn('Bridge: no schedule.js yet (bank only)'); return; }

  const word = /^[A-Z]{2,10}$/;
  const seenTriple = new Map();
  const lastAnswer = new Map();
  const dates = Object.keys(sched);
  const sorted = dates.slice().sort();
  if (dates.join() !== sorted.join()) err('Bridge: schedule dates are out of order');

  for (const tier of [1, 2, 3]) for (const r of bank[tier] || []) seenTriple.set(r.join('+'), 'bank');

  for (const d of sorted) {
    if (!isDate(d)) { err(`Bridge ${d}: bad date`); continue; }
    const rows = sched[d];
    if (!Array.isArray(rows) || rows.length !== 5) { err(`Bridge ${d}: needs exactly 5 rows`); continue; }
    const answersToday = new Set();
    rows.forEach((r, i) => {
      const where = `Bridge ${d} row ${i + 1}`;
      if (!Array.isArray(r) || r.length !== 3 || !r.every((w) => typeof w === 'string' && word.test(w))) {
        return err(`${where}: must be 3 single UPPERCASE words, got ${JSON.stringify(r)}`);
      }
      const [left, ans, right] = r;
      if (left === ans || ans === right || left === right) err(`${where}: repeated word ${r.join(' ')}`);
      const key = r.join('+');
      if (seenTriple.has(key)) err(`${where}: ${r.join(' / ')} already used (${seenTriple.get(key)})`);
      seenTriple.set(key, d);
      if (answersToday.has(ans)) err(`${where}: answer ${ans} used twice today`);
      answersToday.add(ans);
      if (lastAnswer.has(ans) && daysBetween(lastAnswer.get(ans), d) < 60) {
        err(`${where}: answer ${ans} was used on ${lastAnswer.get(ans)} (wait 60 days)`);
      }
      lastAnswer.set(ans, d);
    });
  }
  const ahead = queuedThrough(new Set(dates));
  console.log(`Bridge: ${dates.length} scheduled days, ${ahead} queued after ${today}`);
  if (ahead < 7) warn(`Bridge: only ${ahead} days queued ahead`);
}

// Retired terms. A row that uses one is an error, unless it says the term was replaced/retired.
const RETIRED = [
  [/\b(ERB|SRB)\b|Enlisted Record Brief|Soldier Record Brief/i, 'ERB/SRB; use STP (Soldier Talent Profile)'],
  [/\bACFT\b|Army Combat Fitness Test/i, 'ACFT; the AFT (Army Fitness Test) replaced it June 1, 2025'],
  [/\bAPFT\b|Army Physical Fitness Test/i, 'APFT; use AFT (Army Fitness Test)'],
  [/Army Career Tracker|\bACT\b/, 'Army Career Tracker (ACT), which is retired'],
  [/\bDTMS\b|Digital Training Management System/i, 'DTMS; ATIS Training replaced it'],
];
const HISTORY_OK = /replac|retired|former|no longer|instead of|superseded/i;
function checkTerms(where, text) {
  for (const [re, msg] of RETIRED) {
    if (!re.test(text)) continue;
    if (HISTORY_OK.test(text)) warn(`${where}: mentions ${msg.split(';')[0]} (allowed as history; double-check)`);
    else err(`${where}: says ${msg}`);
  }
}

// ---------- Board flashcards ----------
function checkBoardCards() {
  const win = load('board/cards.js');
  if (!win) return console.log('Board cards: not found, skipped');
  const cards = win.BOARD_CARDS || [];
  const topics = new Set((win.BOARD_TOPICS || []).map((t) => t.id));
  cards.forEach((c, i) => {
    const where = `Board card ${i + 1}`;
    if (!c || !c.q || !c.a) return err(`${where}: needs q and a`);
    if (!c.pub) err(`${where}: missing pub (source publication)`);
    if (topics.size && !topics.has(c.t)) err(`${where}: unknown topic ${c.t}`);
    checkTerms(where, JSON.stringify(c));
  });
  console.log(`Board cards: ${cards.length} cards checked`);
}

// ---------- Hot Seat ----------
function checkHotSeat() {
  const bankWin = load('play/hotseat/questions.js');
  if (!bankWin) return console.log('Hot Seat: not built yet, skipped');
  const bank = bankWin.HOTSEAT_BANK || [];
  const sched = (load('play/hotseat/schedule.js') || {}).HOTSEAT_SCHEDULE || {};
  const boardTopics = new Set(((load('board/cards.js') || {}).BOARD_TOPICS || []).map((t) => t.id));
  const ids = new Map();
  const questionsSeen = new Set();
  for (const q of bank) {
    const where = `Hot Seat ${q && q.id}`;
    if (!q || q.id == null) { err('Hot Seat: a bank row has no id'); continue; }
    if (ids.has(q.id)) err(`${where}: duplicate id`);
    ids.set(q.id, q);
    if (!q.q || !Array.isArray(q.choices) || q.choices.length !== 4) err(`${where}: needs q and 4 choices`);
    else {
      if (new Set(q.choices.map((c) => String(c).toLowerCase())).size !== 4) err(`${where}: duplicate choices`);
      const norm = q.q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (questionsSeen.has(norm)) err(`${where}: same question text as another row`);
      questionsSeen.add(norm);
    }
    if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)) err(`${where}: answer must be 0-3`);
    if (!q.pub) err(`${where}: missing pub (source regulation)`);
    if (boardTopics.size && !boardTopics.has(q.t)) err(`${where}: unknown topic ${q.t} (use an id from BOARD_TOPICS in board/cards.js)`);
    const blob = JSON.stringify(q);
    checkTerms(where, blob);
    const links = blob.match(/https?:\/\/[^"\s]+/g) || [];
    for (const l of links) if (!/^https:\/\/(www\.)?armypubs\.army\.mil\//.test(l)) warn(`${where}: link not on armypubs.army.mil: ${l}`);
  }
  const dates = Object.keys(sched);
  if (dates.join() !== dates.slice().sort().join()) err('Hot Seat: schedule dates are out of order');
  const lastUsed = new Map();
  for (const d of dates.sort()) {
    if (!isDate(d)) { err(`Hot Seat ${d}: bad date`); continue; }
    const list = sched[d];
    if (!Array.isArray(list) || list.length !== 5) { err(`Hot Seat ${d}: needs exactly 5 ids`); continue; }
    if (new Set(list).size !== list.length) err(`Hot Seat ${d}: same question twice`);
    for (const id of list) {
      if (!ids.has(id)) err(`Hot Seat ${d}: unknown id ${id}`);
      if (lastUsed.has(id) && daysBetween(lastUsed.get(id), d) < 60) err(`Hot Seat ${d}: id ${id} reused within 60 days`);
      lastUsed.set(id, d);
    }
  }
  const ahead = queuedThrough(new Set(dates));
  console.log(`Hot Seat: ${bank.length} questions, ${dates.length} scheduled days, ${ahead} queued after ${today}`);
  if (dates.length && ahead < 7) warn(`Hot Seat: only ${ahead} days queued ahead`);
}

// ---------- Decoded ----------
function checkDecoded() {
  const bankWin = load('play/decoded/quotes.js');
  if (!bankWin) return console.log('Decoded: not built yet, skipped');
  const bank = bankWin.DECODED_BANK || [];
  const sched = (load('play/decoded/schedule.js') || {}).DECODED_SCHEDULE || {};
  const ids = new Set();
  const texts = new Set();
  for (const r of bank) {
    const where = `Decoded ${r && r.id}`;
    if (!r || !r.id) { err('Decoded: a bank row has no id'); continue; }
    if (ids.has(r.id)) err(`${where}: duplicate id`);
    ids.add(r.id);
    if (typeof r.q !== 'string' || typeof r.a !== 'string' || !r.a.trim()) { err(`${where}: needs q (quote) and a (author)`); continue; }
    const letters = (r.q.match(/[A-Za-z]/g) || []).length;
    if (letters < 15 || letters > 90) err(`${where}: quote has ${letters} letters (keep 15 to 90)`);
    const norm = r.q.toLowerCase().replace(/[^a-z]+/g, '');
    if (texts.has(norm)) err(`${where}: same quote as another row`);
    texts.add(norm);
  }
  const dates = Object.keys(sched);
  if (dates.join() !== dates.slice().sort().join()) err('Decoded: schedule dates are out of order');
  const lastUsed = new Map();
  for (const d of dates.sort()) {
    const id = sched[d];
    if (!isDate(d)) { err(`Decoded ${d}: bad date`); continue; }
    if (typeof id !== 'string') { err(`Decoded ${d}: must be one quote id string`); continue; }
    if (!ids.has(id)) err(`Decoded ${d}: unknown id ${id}`);
    if (lastUsed.has(id) && daysBetween(lastUsed.get(id), d) < 60) err(`Decoded ${d}: ${id} reused within 60 days (last ${lastUsed.get(id)})`);
    lastUsed.set(id, d);
  }
  const ahead = queuedThrough(new Set(dates));
  console.log(`Decoded: ${bank.length} quotes, ${dates.length} scheduled days, ${ahead} queued after ${today}`);
  if (ahead < 7) warn(`Decoded: only ${ahead} days queued ahead`);
}

// ---------- Tailspin ----------
function checkTailspin() {
  const sched = (load('play/tailspin/schedule.js') || {}).TAILSPIN_SCHEDULE;
  if (!sched) return err('Tailspin: play/tailspin/schedule.js missing or empty');
  const dates = Object.keys(sched);
  if (dates.join() !== dates.slice().sort().join()) err('Tailspin: schedule dates are out of order');
  for (const d of dates) {
    if (!isDate(d)) { err(`Tailspin ${d}: bad date`); continue; }
    const rows = sched[d];
    if (!Array.isArray(rows) || rows.length !== 5) { err(`Tailspin ${d}: needs exactly 5 rows`); continue; }
    if (new Set(rows.map((r) => r[0])).size !== 5) err(`Tailspin ${d}: same answer twice`);
    rows.forEach(([ans, q], i) => {
      if (!/^[A-Z]{3,12}$/.test(ans)) err(`Tailspin ${d} row ${i + 1}: answer must be one UPPERCASE word`);
      if (!q) err(`Tailspin ${d} row ${i + 1}: no question`);
      else if (new RegExp(`\\b${ans}\\b`, 'i').test(q)) err(`Tailspin ${d} row ${i + 1}: the question gives away ${ans}`);
      if (i && rows[i - 1][0].slice(-1) !== ans[0]) err(`Tailspin ${d} row ${i + 1}: ${ans} doesn't start with the last letter of ${rows[i - 1][0]}`);
    });
  }
  const ahead = queuedThrough(new Set(dates));
  console.log(`Tailspin: ${dates.length} scheduled days, ${ahead} queued after ${today}`);
  if (ahead < 7) warn(`Tailspin: only ${ahead} days queued ahead`);
}

// ---------- Crossword ----------
function checkCrossword() {
  const sched = (load('play/crossword/schedule.js') || {}).CROSSWORD_SCHEDULE;
  if (!sched) return err('Crossword: play/crossword/schedule.js missing or empty');
  const sizes = { s: [7, 7], m: [11, 14], l: [15, 24] }; // squares per side, fewest words
  const dates = Object.keys(sched);
  if (dates.join() !== dates.slice().sort().join()) err('Crossword: schedule dates are out of order');
  for (const d of dates) {
    if (!isDate(d)) { err(`Crossword ${d}: bad date`); continue; }
    for (const [size, [n, fewest]] of Object.entries(sizes)) {
      const where = `Crossword ${d} ${size}`;
      const list = sched[d][size];
      if (!Array.isArray(list) || list.length < fewest) { err(`${where}: needs at least ${fewest} words`); continue; }
      if (new Set(list.map((e) => e[0])).size !== list.length) err(`${where}: same word twice`);
      const grid = Array.from({ length: n }, () => Array(n).fill(' '));
      for (const [w, r, c, down, clue] of list) {
        if (!clue) err(`${where}: ${w} has no clue`);
        else if (new RegExp(`\\b${w}\\b`, 'i').test(clue)) err(`${where}: the clue for ${w} gives it away`);
        for (let i = 0; i < w.length; i++) {
          const y = r + (down ? i : 0), x = c + (down ? 0 : i);
          if (!(y >= 0 && x >= 0 && y < n && x < n)) { err(`${where}: ${w} runs off the grid`); break; }
          if (grid[y][x] !== ' ' && grid[y][x] !== w[i]) err(`${where}: ${w} clashes at row ${y + 1} column ${x + 1}`);
          grid[y][x] = w[i];
        }
      }
      // Every run of two or more letters in the grid must be a listed word, and the reverse.
      const runs = [];
      const lines = [...grid.map((row) => row.join('')), ...grid[0].map((_, x) => grid.map((row) => row[x]).join(''))];
      for (const line of lines) runs.push(...line.split(/ +/).filter((s) => s.length > 1));
      if (runs.sort().join() !== list.map((e) => e[0]).sort().join()) err(`${where}: the grid makes words that aren't in the list`);
      // All squares must connect.
      const start = [list[0][1], list[0][2]], seen = new Set([start.join()]), queue = [start];
      while (queue.length) {
        const [y, x] = queue.pop();
        for (const [a, b] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
          if ((grid[a] || [])[b] && grid[a][b] !== ' ' && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); queue.push([a, b]); }
        }
      }
      if (seen.size !== grid.flat().filter((ch) => ch !== ' ').length) err(`${where}: the grid is in separate pieces`);
    }
  }
  const ahead = queuedThrough(new Set(dates));
  console.log(`Crossword: ${dates.length} scheduled days, ${ahead} queued after ${today}`);
  if (ahead < 7) warn(`Crossword: only ${ahead} days queued ahead`);
}

for (const fn of [checkBridge, checkHotSeat, checkDecoded, checkTailspin, checkCrossword, checkBoardCards]) {
  try { fn(); } catch (e) { err(`${fn.name}: could not read files: ${e.message}`); }
}
for (const w of warnings) console.log('WARN  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(errors.length ? `\n${errors.length} error(s). Fix before publishing.` : '\nAll puzzle checks passed.');
process.exit(errors.length ? 1 : 0);

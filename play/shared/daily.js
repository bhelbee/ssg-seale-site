// Shared helpers for the daily games: today's date, repeatable randomness, saved progress, sharing.
// Progress and streaks live in this browser only.
window.Daily = (function () {
  'use strict';
  // US Eastern time, so everyone gets the same puzzle at the same time.
  var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  var dayNum = Math.round(Date.parse(today + 'T00:00:00Z') / 86400000);
  var label = new Date(today + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

  function rng(seed) {
    var t = seed >>> 0;
    return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }
  function save(key, st) { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* private mode: play without saving */ } }
  // Today's saved state, or a new day built from `fresh` with the streak carried over.
  function open(key, fresh) {
    var st = {};
    try { st = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}
    if (st.date === today) return st;
    var yesterday = new Date((dayNum - 1) * 86400000).toISOString().slice(0, 10);
    fresh.date = today; fresh.done = false;
    fresh.streak = st.date === yesterday && st.done ? (st.streak || 0) : 0;
    save(key, fresh);
    return fresh;
  }
  // Marks today finished once, however many times it is called.
  function finish(st) { if (!st.done) { st.done = true; st.streak = (st.streak || 0) + 1; } }
  // Today's entry in a dated schedule. If the schedule runs out, reuse an earlier day.
  function pick(schedule) {
    var days = Object.keys(schedule).sort();
    return schedule[today] || schedule[days[dayNum % days.length]];
  }
  function share(button, text) {
    if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { button.textContent = 'Copied'; }, function () {});
  }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function time(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  return { today: today, dayNum: dayNum, label: label, rng: rng, open: open, save: save, finish: finish, pick: pick, share: share, plural: plural, time: time };
})();

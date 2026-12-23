// Home page "Today" strip: which daily games you've finished today, plus streaks.
// Reads the same saved progress each game keeps in this browser.
(function () {
  'use strict';
  var box = document.getElementById('today');
  if (!box) return;
  var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  var yesterday = new Date(Date.parse(today + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  var games = [
    { name: 'Bridge', key: 'ssgseale.bridge.v1', href: '/play/bridge/' },
    { name: 'Decoded', key: 'ssgseale.decoded.v1', href: '/play/decoded/' },
    { name: 'Hot Seat', key: 'ssgseale.hotseat.v1', href: '/play/hotseat/' },
    { name: 'Crossword', key: 'ssgseale.crossword.v1', href: '/play/crossword/' },
    { name: 'Tailspin', key: 'ssgseale.tailspin.v1', href: '/play/tailspin/' },
    { name: 'Ice Slide', key: 'ssgseale.iceslide.v1', href: '/play/iceslide/' },
    { name: 'Tenfold', key: 'ssgseale.tenfold.v1', href: '/play/tenfold/' }
  ];
  var played = 0;
  games.forEach(function (g) {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(g.key)) || {}; } catch (e) {}
    var doneToday = s.date === today && s.done;
    var streak = (doneToday || (s.date === yesterday && s.done)) ? (s.streak || 0) : 0;
    if (doneToday) played++;
    var a = document.createElement('a');
    a.href = g.href;
    a.className = 'today-pill' + (doneToday ? ' done' : '');
    a.innerHTML = '<span class="mark" aria-hidden="true"></span><span class="nm"></span><span class="st"></span>';
    a.querySelector('.mark').textContent = doneToday ? '✓' : '';
    a.querySelector('.nm').textContent = g.name;
    a.querySelector('.st').textContent = doneToday ? (streak > 1 ? streak + ' day streak' : 'Done today') : (streak > 0 ? 'Keep your ' + streak + ' day streak' : 'Not played yet');
    a.setAttribute('aria-label', g.name + ': ' + a.querySelector('.st').textContent);
    box.appendChild(a);
  });
  var lbl = document.getElementById('today-label');
  if (lbl) lbl.textContent = played === games.length ? 'All ' + games.length + ' done today. Nice work.' : played + ' of ' + games.length + ' played today';
})();

// Crossword: a small, a medium and a large one every day. Finishing any size keeps the streak.
(function () {
  'use strict';
  var D = window.Daily, KEY = 'ssgseale.crossword.v1';
  var SIZES = { s: { n: 7, name: 'Small' }, m: { n: 11, name: 'Medium' }, l: { n: 15, name: 'Large' } };
  var day = D.pick(window.CROSSWORD_SCHEDULE);
  var $ = function (id) { return document.getElementById(id); };
  function blank() { return { g: {}, hints: 0, secs: 0, done: false }; }
  var st = D.open(KEY, { size: 's', s: blank(), m: blank(), l: blank() });
  $('cw-date').textContent = D.label;

  var N, sol, words, cells, me, cur, across, wrong;
  function key(r, c) { return r * N + c; }
  function squares(w) { var a = []; for (var i = 0; i < w.len; i++) a.push(w.at + i * (w.down ? N : 1)); return a; }

  function open(size) {
    st.size = size; me = st[size]; N = SIZES[size].n; sol = {}; wrong = {};
    var starts = {};
    words = day[size].map(function (e) {
      var w = { at: key(e[1], e[2]), down: !!e[3], len: e[0].length, clue: e[4] };
      squares(w).forEach(function (p, i) { sol[p] = e[0][i]; });
      starts[w.at] = 0;
      return w;
    });
    Object.keys(starts).map(Number).sort(function (a, b) { return a - b; }).forEach(function (p, i) { starts[p] = i + 1; });
    words.forEach(function (w) { w.num = starts[w.at]; });
    words.sort(function (a, b) { return (a.down - b.down) || (a.num - b.num); });
    cur = words[0].at; across = !words[0].down;

    var grid = $('cw-grid');
    grid.innerHTML = ''; cells = {};
    grid.style.setProperty('--n', N);
    grid.className = 'cw-grid cw-' + size;
    for (var p = 0; p < N * N; p++) {
      var el = document.createElement(sol[p] ? 'button' : 'span');
      el.className = sol[p] ? 'cw-cell' : 'cw-block';
      if (sol[p]) {
        el.type = 'button'; el.tabIndex = -1; el.setAttribute('data-p', p);
        el.innerHTML = '<i></i><b></b>';
        if (starts[p]) el.firstChild.textContent = starts[p];
        cells[p] = el;
      }
      grid.appendChild(el);
    }
    ['cw-across', 'cw-down'].forEach(function (id, k) {
      var ol = $(id); ol.innerHTML = '';
      words.filter(function (w) { return w.down === !!k; }).forEach(function (w) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<b></b><span></span>';
        b.firstChild.textContent = w.num;
        b.lastChild.textContent = w.clue + ' (' + w.len + ')';
        b.addEventListener('click', function () { goWord(w); $('cw-grid').scrollIntoView({ block: 'nearest' }); });
        w.el = b; li.appendChild(b); ol.appendChild(li);
      });
    });
    $('cw-msg').textContent = '';
    D.save(KEY, st);
    render();
  }
  function wordAt(p, down) { return words.filter(function (w) { return w.down === down && squares(w).indexOf(p) >= 0; })[0]; }
  function word() { return wordAt(cur, !across) || wordAt(cur, across); }
  function goWord(w) {
    across = !w.down;
    var open = squares(w).filter(function (p) { return !me.g[p]; });
    cur = open.length ? open[0] : w.at;
    render();
  }
  function render() {
    var w = word(), on = squares(w);
    Object.keys(cells).forEach(function (p) {
      var el = cells[p], q = +p;
      el.lastChild.textContent = me.g[p] || '';
      el.classList.toggle('word', !me.done && on.indexOf(q) >= 0);
      el.classList.toggle('sel', !me.done && q === cur);
      el.classList.toggle('wrong', !!wrong[p]);
      el.setAttribute('aria-label', 'Row ' + (Math.floor(q / N) + 1) + ' column ' + (q % N + 1) + ', ' + (me.g[p] || 'empty') + (wrong[p] ? ', wrong' : ''));
    });
    words.forEach(function (x) {
      x.el.classList.toggle('on', !me.done && x === w);
      x.el.classList.toggle('full', squares(x).every(function (p) { return me.g[p]; }));
    });
    $('cw-clue').textContent = w.num + ' ' + (w.down ? 'Down' : 'Across') + ': ' + w.clue + ' (' + w.len + ')';
    document.querySelectorAll('#cw-sizes button').forEach(function (b) {
      var s = b.getAttribute('data-size');
      b.setAttribute('aria-pressed', s === st.size ? 'true' : 'false');
      b.textContent = SIZES[s].name + (st[s].done ? ' ✓' : '');
    });
    $('cw-play').hidden = me.done;
    $('cw-end').hidden = !me.done;
    if (me.done) {
      $('cw-title').textContent = SIZES[st.size].name + ' crossword done';
      $('cw-summary').textContent = result() + '. Streak: ' + D.plural(st.streak, 'day') + '.';
    }
  }
  function result() { return D.time(me.secs) + ' with ' + (me.hints ? D.plural(me.hints, 'hint') : 'no hints'); }
  function step(back) {
    var a = squares(word()), i = a.indexOf(cur);
    if (back) { if (i > 0) cur = a[i - 1]; return; }
    // Next empty square in this word, or just the next square.
    var rest = a.slice(i + 1), empty = rest.filter(function (p) { return !me.g[p]; });
    if (empty.length) cur = empty[0]; else if (rest.length) cur = rest[0];
  }
  function nextWord(d) {
    var i = words.indexOf(word());
    goWord(words[(i + d + words.length) % words.length]);
  }
  function finishIfRight() {
    var all = Object.keys(sol);
    if (!all.every(function (p) { return me.g[p]; })) return;
    if (!all.every(function (p) { return me.g[p] === sol[p]; })) { $('cw-msg').textContent = 'Every square is filled, but something is off. Try Check.'; return; }
    me.done = true; wrong = {};
    D.finish(st);
  }
  function type(ch) {
    if (me.done) return;
    me.g[cur] = ch; delete wrong[cur];
    $('cw-msg').textContent = '';
    finishIfRight();
    var w = word();
    if (squares(w).every(function (p) { return me.g[p]; }) && squares(w).indexOf(cur) === w.len - 1 && !me.done) {
      var open = words.filter(function (x) { return squares(x).some(function (p) { return !me.g[p]; }); });
      if (open.length) goWord(open.filter(function (x) { return words.indexOf(x) > words.indexOf(w); })[0] || open[0]);
    } else step();
    D.save(KEY, st); render();
  }
  function erase() {
    if (me.done) return;
    if (!me.g[cur]) step(true);
    delete me.g[cur]; delete wrong[cur];
    D.save(KEY, st); render();
  }
  function select(p) {
    if (me.done) return;
    if (p === cur) { if (wordAt(p, across)) across = !across; }
    else { cur = p; if (!wordAt(p, !across)) across = !across; }
    render();
  }
  function move(d, isAcross) {
    if (across !== isAcross && wordAt(cur, !isAcross)) { across = isAcross; render(); return; }
    var p = cur;
    for (;;) {
      if (isAcross && (d < 0 ? p % N === 0 : p % N === N - 1)) return;
      p += isAcross ? d : d * N;
      if (p < 0 || p >= N * N) return;
      if (sol[p]) break;
    }
    cur = p; across = isAcross;
    if (!wordAt(p, !across)) across = !across;
    render();
  }

  $('cw-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.cw-cell');
    if (b) select(+b.getAttribute('data-p'));
  });
  document.querySelectorAll('#cw-sizes button').forEach(function (b) {
    b.addEventListener('click', function () { open(b.getAttribute('data-size')); });
  });
  $('cw-prev').addEventListener('click', function () { nextWord(-1); });
  $('cw-next').addEventListener('click', function () { nextWord(1); });
  $('cw-check').addEventListener('click', function () {
    var n = 0; wrong = {};
    Object.keys(me.g).forEach(function (p) { if (me.g[p] !== sol[p]) { wrong[p] = true; n++; } });
    $('cw-msg').textContent = n ? D.plural(n, 'letter') + (n === 1 ? ' is' : ' are') + ' wrong.' : 'Everything so far is right.';
    render();
  });
  $('cw-hint').addEventListener('click', function () {
    if (me.done) return;
    if (me.g[cur] === sol[cur]) {
      var a = squares(word()).filter(function (p) { return me.g[p] !== sol[p]; });
      if (!a.length) { $('cw-msg').textContent = 'This word is already right.'; return; }
      cur = a[0];
    }
    me.hints++;
    type(sol[cur]);
  });
  $('cw-share').addEventListener('click', function () {
    D.share(this, 'Crossword ' + D.label + ' ✏️ ' + SIZES[st.size].name + ' in ' + result() + '\nssgseale.com/play/crossword');
  });

  ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach(function (row, r) {
    var d = document.createElement('div');
    d.className = 'dc-krow';
    row.split('').forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = k;
      b.addEventListener('click', function () { type(k); });
      d.appendChild(b);
    });
    if (r === 2) {
      var del = document.createElement('button');
      del.type = 'button'; del.className = 'wide'; del.textContent = 'Delete'; del.setAttribute('aria-label', 'Delete letter');
      del.addEventListener('click', erase);
      d.appendChild(del);
    }
    $('cw-keys').appendChild(d);
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || me.done) return;
    var k = e.key, onControl = e.target.closest && e.target.closest('button:not(.cw-cell), a, summary');
    if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); type(k.toUpperCase()); }
    else if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); erase(); }
    else if (k === 'ArrowRight') { e.preventDefault(); move(1, true); }
    else if (k === 'ArrowLeft') { e.preventDefault(); move(-1, true); }
    else if (k === 'ArrowDown') { e.preventDefault(); move(1, false); }
    else if (k === 'ArrowUp') { e.preventDefault(); move(-1, false); }
    else if (k === ' ' && !onControl) { e.preventDefault(); select(cur); }
    else if (k === 'Enter' && !onControl) { e.preventDefault(); nextWord(1); }
  });
  // The clock only runs while the page is open and visible.
  setInterval(function () {
    if (!document.hidden && !me.done && Object.keys(me.g).length) { me.secs++; D.save(KEY, st); }
  }, 1000);
  open(st.size);
})();

// Ice Slide: slide SSG Seale around the ice and grab every fish in as few slides as you can.
// Boards are made in the browser from the date, and solved before they are shown, so none ever need writing.
(function () {
  'use strict';
  var D = window.Daily, KEY = 'ssgseale.iceslide.v1', N = 8, FISH = 4;
  var DIRS = { up: -N, down: N, left: -1, right: 1 };
  var $ = function (id) { return document.getElementById(id); };

  // Slide from pos until a rock or the edge. Returns every square passed over.
  function slide(rocks, pos, dir) {
    var path = [];
    for (;;) {
      var x = pos % N, next = pos + DIRS[dir];
      if (next < 0 || next >= N * N || (dir === 'left' && x === 0) || (dir === 'right' && x === N - 1) || rocks[next]) return path;
      pos = next; path.push(pos);
    }
  }
  // Fewest slides to collect every fish (0 if it can't be done).
  function solve(b) {
    var full = (1 << FISH) - 1, seen = {}, queue = [[b.start, 0, 0]];
    seen[b.start * 16] = true;
    for (var h = 0; h < queue.length; h++) {
      var cur = queue[h];
      for (var d in DIRS) {
        var path = slide(b.rocks, cur[0], d);
        if (!path.length) continue;
        var mask = cur[1];
        path.forEach(function (p) { var f = b.fish.indexOf(p); if (f >= 0) mask |= 1 << f; });
        if (mask === full) return cur[2] + 1;
        var end = path[path.length - 1], k = end * 16 + mask;
        if (!seen[k]) { seen[k] = true; queue.push([end, mask, cur[2] + 1]); }
      }
    }
    return 0;
  }
  function make(day) {
    var rand = D.rng(day * 53 + 11), b;
    // Weekdays are quicker, weekends are longer.
    var dow = (day + 4) % 7, lo = dow === 0 || dow === 6 ? 9 : 6, hi = dow === 0 || dow === 6 ? 12 : 8;
    for (;;) {
      var cells = [], i;
      for (i = 0; i < N * N; i++) cells.push(i);
      for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
      b = { rocks: {}, start: cells[0], fish: cells.slice(1, 1 + FISH) };
      cells.slice(1 + FISH, 12 + FISH).forEach(function (c) { b.rocks[c] = true; });
      b.best = solve(b);
      if (b.best >= lo && b.best <= hi) return b;
    }
  }

  var board = make(D.dayNum);
  var st = D.open(KEY, { best: 0, moves: [] });
  var grid = $('is-grid'), seal, fishEls = [], busy = false;
  $('is-date').textContent = D.label;

  // Replay the saved moves to get the current position and fish.
  function state() {
    var pos = board.start, got = {};
    st.moves.forEach(function (d) {
      slide(board.rocks, pos, d).forEach(function (p) { pos = p; if (board.fish.indexOf(p) >= 0) got[p] = true; });
    });
    return { pos: pos, got: got, n: Object.keys(got).length };
  }
  function build() {
    for (var i = 0; i < N * N; i++) {
      var c = document.createElement('div');
      c.className = 'is-cell' + (board.rocks[i] ? ' rock' : '');
      if (board.fish.indexOf(i) >= 0) {
        c.innerHTML = '<svg viewBox="0 0 32 32" class="is-fish"><path d="M3 9l8 5c3-4 7-5 10-5 4 0 7 3 9 7-2 4-5 7-9 7-3 0-7-1-10-5l-8 5 3-7z" fill="#E9803F"/><circle cx="23" cy="14" r="1.6" fill="#1F2430"/></svg>';
        fishEls.push([i, c]);
      }
      grid.appendChild(c);
    }
    seal = document.createElement('img');
    seal.src = '/assets/ssg-seale-plain.svg'; seal.alt = ''; seal.className = 'is-seal';
    grid.appendChild(seal);
  }
  function render(fast) {
    var s = state(), won = s.n === FISH;
    seal.style.transitionDuration = fast ? '0s' : '';
    seal.style.transform = 'translate(' + (s.pos % N) * 100 + '%,' + Math.floor(s.pos / N) * 100 + '%)';
    fishEls.forEach(function (f) { f[1].classList.toggle('got', !!s.got[f[0]]); });
    $('is-moves').textContent = 'Slides: ' + st.moves.length;
    $('is-fish').textContent = 'Fish: ' + s.n + ' of ' + FISH;
    $('is-target').textContent = 'Best possible: ' + board.best;
    grid.setAttribute('aria-label', describe(s));
    $('is-undo').disabled = !st.moves.length || won;
    $('is-reset').disabled = !st.moves.length;
    $('is-pad').hidden = won;
    $('is-end').hidden = !won;
    if (won) {
      $('is-title').textContent = st.moves.length === board.best ? 'Perfect run' : 'All the fish are yours';
      $('is-summary').textContent = 'You took ' + D.plural(st.moves.length, 'slide') + ' and the best possible is ' + board.best + '. Your best today: ' + st.best + '. Streak: ' + D.plural(st.streak, 'day') + '.';
      $('is-again').hidden = st.best === board.best;
    }
  }
  function spot(p) { return 'row ' + (Math.floor(p / N) + 1) + ' column ' + (p % N + 1); }
  function describe(s) {
    var left = board.fish.filter(function (f) { return !s.got[f]; }).map(spot);
    return 'Ice board, 8 by 8. Seal at ' + spot(s.pos) + '. Fish at ' + (left.join(', ') || 'none left') + '. Rocks at ' + Object.keys(board.rocks).map(function (r) { return spot(+r); }).join(', ') + '.';
  }
  function go(dir) {
    if (busy) return;
    var s = state();
    if (s.n === FISH) return;
    var path = slide(board.rocks, s.pos, dir);
    if (!path.length) return;
    st.moves.push(dir);
    var now = state();
    if (now.n === FISH) { st.best = st.best ? Math.min(st.best, st.moves.length) : st.moves.length; D.finish(st); }
    D.save(KEY, st);
    $('is-msg').textContent = 'Seal at ' + spot(now.pos) + '. ' + now.n + ' of ' + FISH + ' fish.';
    busy = true;
    setTimeout(function () { busy = false; }, 130);
    render();
  }
  function reset() { st.moves = []; D.save(KEY, st); render(true); }

  document.querySelectorAll('#is-pad [data-dir]').forEach(function (b) {
    b.addEventListener('click', function () { go(b.getAttribute('data-dir')); });
  });
  document.addEventListener('keydown', function (e) {
    var d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (d && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); go(d); }
  });
  var from = null;
  grid.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; });
  window.addEventListener('pointerup', function (e) {
    if (!from) return;
    var dx = e.clientX - from[0], dy = e.clientY - from[1];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  $('is-undo').addEventListener('click', function () { st.moves.pop(); D.save(KEY, st); render(); });
  $('is-reset').addEventListener('click', reset);
  $('is-again').addEventListener('click', reset);
  $('is-share').addEventListener('click', function () {
    D.share(this, 'Ice Slide ' + D.label + ' 🐟 ' + D.plural(st.best, 'slide') + ' (best possible ' + board.best + ')\nssgseale.com/play/iceslide');
  });
  build();
  render(true);
})();

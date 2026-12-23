// Tenfold: split the whole board into touching groups that each add up to 10.
// Boards are made in the browser from the date by cutting up a full board, so each one can be solved.
(function () {
  'use strict';
  var D = window.Daily, KEY = 'ssgseale.tenfold.v1', W = 5, H = 6, MAX_HINTS = 3;
  var COLORS = ['#E9A38F', '#8FC79A', '#F0CF7A', '#9DBDE8', '#CDB0E6', '#F2B7CF', '#9ED6D0', '#D8C3A5'];
  var $ = function (id) { return document.getElementById(id); };

  function near(p) {
    var x = p % W, out = [];
    if (p >= W) out.push(p - W);
    if (p < W * (H - 1)) out.push(p + W);
    if (x) out.push(p - 1);
    if (x < W - 1) out.push(p + 1);
    return out;
  }
  function make(day) {
    var rand = D.rng(day * 71 + 29);
    function any(a) { return a[Math.floor(rand() * a.length)]; }
    for (;;) {
      var used = {}, groups = [], ok = true;
      while (Object.keys(used).length < W * H) {
        // Start in the tightest open spot, then wander 2 to 5 squares.
        var open = [];
        for (var i = 0; i < W * H; i++) if (!used[i]) open.push(i);
        var free = function (p) { return near(p).filter(function (q) { return !used[q]; }); };
        var least = Math.min.apply(null, open.map(function (p) { return free(p).length; }));
        var p = any(open.filter(function (q) { return free(q).length === least; }));
        var size = any([2, 3, 3, 4, 4, 5]), path = [p];
        used[p] = true;
        while (path.length < size && free(p).length) { p = any(free(p)); used[p] = true; path.push(p); }
        if (path.length < 2) { ok = false; break; }
        groups.push(path);
      }
      if (!ok) continue;
      var nums = [];
      groups.forEach(function (g) {
        // Random digits that add to 10.
        var cuts = [], pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        while (cuts.length < g.length - 1) cuts.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
        cuts.sort(function (a, b) { return a - b; });
        cuts.push(10);
        g.forEach(function (c, k) { nums[c] = cuts[k] - (k ? cuts[k - 1] : 0); });
      });
      return { nums: nums, answer: groups };
    }
  }

  var board = make(D.dayNum);
  var st = D.open(KEY, { groups: [], hints: 0, start: Date.now(), secs: 0 });
  var sel = [], cells = [], cursor = 0, drag = null;
  $('tf-date').textContent = D.label;
  function sum(a) { return a.reduce(function (t, c) { return t + board.nums[c]; }, 0); }
  function groupOf(c) { return st.groups.findIndex(function (g) { return g.cells.indexOf(c) >= 0; }); }

  function build() {
    for (var i = 0; i < W * H; i++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tf-cell'; b.textContent = board.nums[i];
      b.setAttribute('data-i', i);
      cells.push(b);
      $('tf-grid').appendChild(b);
    }
  }
  function render() {
    cells.forEach(function (b, i) {
      var g = groupOf(i), picked = sel.indexOf(i) >= 0;
      var mates = picked ? sel : g >= 0 ? st.groups[g].cells : [];
      b.classList.toggle('sel', picked);
      b.classList.toggle('grouped', g >= 0);
      b.style.background = g >= 0 ? COLORS[st.groups[g].color] : '';
      // Join squares of one group by dropping the gap between them.
      [['t', i - W, i >= W], ['b', i + W, true], ['l', i - 1, i % W > 0], ['r', i + 1, i % W < W - 1]].forEach(function (s) {
        b.classList.toggle('j' + s[0], s[2] && mates.indexOf(s[1]) >= 0);
      });
      b.tabIndex = i === cursor ? 0 : -1;
      b.setAttribute('aria-label', board.nums[i] + ', row ' + (Math.floor(i / W) + 1) + ' column ' + (i % W + 1) + (picked ? ', picked' : g >= 0 ? ', in a finished group' : ''));
    });
    var left = W * H - st.groups.reduce(function (t, g) { return t + g.cells.length; }, 0);
    $('tf-sum').textContent = sel.length ? sel.map(function (c) { return board.nums[c]; }).join(' + ') + ' = ' + sum(sel) : D.plural(left, 'square') + ' left';
    $('tf-hint').textContent = 'Hint (' + (MAX_HINTS - st.hints) + ' left)';
    $('tf-hint').disabled = st.hints >= MAX_HINTS || st.done;
    $('tf-reset').disabled = st.done || !(st.groups.length || sel.length);
    $('tf-tools').hidden = !!st.done;
    $('tf-end').hidden = !st.done;
    if (st.done) {
      $('tf-sum').textContent = 'Every group makes 10';
      $('tf-summary').textContent = 'Solved in ' + D.time(st.secs) + ' with ' + (st.hints ? D.plural(st.hints, 'hint') : 'no hints') + '. Streak: ' + D.plural(st.streak, 'day') + '. New board tomorrow.';
    }
  }
  function lock(group) {
    // Pick a color no touching group uses.
    var taken = {};
    group.forEach(function (c) { near(c).forEach(function (q) { var g = groupOf(q); if (g >= 0) taken[st.groups[g].color] = true; }); });
    var color = st.groups.length % COLORS.length;
    for (var k = 0; k < COLORS.length && taken[color]; k++) color = (color + 1) % COLORS.length;
    st.groups.push({ cells: group, color: color });
    if (st.groups.reduce(function (t, g) { return t + g.cells.length; }, 0) === W * H) {
      st.secs = Math.round((Date.now() - st.start) / 1000);
      D.finish(st);
    }
    D.save(KEY, st);
  }
  // Add a square to the current group. Returns false if it can't join.
  function add(c) {
    if (sel.indexOf(c) >= 0) return true;
    if (sel.length && !near(c).some(function (q) { return sel.indexOf(q) >= 0; })) return false;
    var total = sum(sel) + board.nums[c];
    if (total > 10) { say('That makes ' + total + '. Groups must add up to exactly 10.'); return false; }
    sel.push(c);
    say('');
    if (total === 10) { var g = sel; sel = []; drag = null; lock(g); say(st.done ? '' : 'That\'s 10.'); }
    return true;
  }
  function say(t) { $('tf-msg').textContent = t; }
  function press(c) {
    if (st.done) return;
    cursor = c;
    var g = groupOf(c);
    if (g >= 0) { st.groups.splice(g, 1); sel = []; D.save(KEY, st); say('Group removed.'); }
    else if (sel.indexOf(c) >= 0) { sel = []; say(''); }
    else if (!add(c) && !near(c).some(function (q) { return sel.indexOf(q) >= 0; })) { sel = []; add(c); }
    render();
  }

  var grid = $('tf-grid');
  function cellAt(e) {
    var el = document.elementFromPoint(e.clientX, e.clientY);
    el = el && el.closest('.tf-cell');
    return el ? +el.getAttribute('data-i') : -1;
  }
  grid.addEventListener('pointerdown', function (e) {
    var c = cellAt(e);
    if (c < 0 || st.done) return;
    // Starting on a picked square continues the group; a plain tap there clears it.
    drag = { from: c, moved: false, kept: sel.indexOf(c) >= 0 };
    if (!drag.kept) { var d = drag; press(c); if (groupOf(c) >= 0 || !sel.length) d = null; drag = d; }
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var c = cellAt(e);
    if (c < 0 || c === drag.from) return;
    drag.moved = true;
    drag.from = c;
    if (groupOf(c) < 0) add(c);
    render();
  });
  window.addEventListener('pointerup', function () {
    if (drag && drag.kept && !drag.moved) { sel = []; say(''); render(); }
    drag = null;
  });
  window.addEventListener('pointercancel', function () { drag = null; });
  // Keyboard and screen reader presses arrive as clicks with no pointer detail.
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.tf-cell');
    if (b && e.detail === 0) press(+b.getAttribute('data-i'));
  });
  grid.addEventListener('keydown', function (e) {
    var step = { ArrowUp: -W, ArrowDown: W, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    if (near(cursor).indexOf(cursor + step) < 0) return;
    cursor += step; render(); cells[cursor].focus();
  });
  $('tf-reset').addEventListener('click', function () { st.groups = []; sel = []; say(''); D.save(KEY, st); render(); });
  $('tf-hint').addEventListener('click', function () {
    if (st.hints >= MAX_HINTS || st.done) return;
    var same = function (a, b) { return a.length === b.length && a.every(function (c) { return b.indexOf(c) >= 0; }); };
    var g = board.answer.filter(function (a) { return !st.groups.some(function (x) { return same(x.cells, a); }); })
      .sort(function (a, b) { return b.length - a.length; })[0];
    if (!g) return;
    st.groups = st.groups.filter(function (x) { return !x.cells.some(function (c) { return g.indexOf(c) >= 0; }); });
    st.hints++; sel = [];
    lock(g.slice());
    say(st.done ? '' : 'Here is one group that works.');
    render();
  });
  $('tf-share').addEventListener('click', function () {
    D.share(this, 'Tenfold ' + D.label + ' 🔟 ' + D.time(st.secs) + ', ' + (st.hints ? D.plural(st.hints, 'hint') : 'no hints') + '\nssgseale.com/play/tenfold');
  });
  build();
  render();
})();

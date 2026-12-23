// Tailspin: chain trivia. Each answer starts with the last letter of the one before it.
(function () {
  'use strict';
  var D = window.Daily, KEY = 'ssgseale.tailspin.v1';
  var chain = D.pick(window.TAILSPIN_SCHEDULE);
  var st = D.open(KEY, { idx: 0, shown: 1, hints: [0, 0, 0, 0, 0] });
  var $ = function (id) { return document.getElementById(id); };
  $('ts-date').textContent = D.label;
  function total() { return st.hints.reduce(function (a, b) { return a + b; }, 0); }

  function render() {
    $('ts-dots').innerHTML = '';
    chain.forEach(function (_, i) {
      var s = document.createElement('span');
      s.className = i < st.idx ? 'done' : i === st.idx ? 'now' : '';
      $('ts-dots').appendChild(s);
    });
    var list = $('ts-chain');
    list.innerHTML = '';
    chain.slice(0, st.idx).forEach(function (row) {
      var li = document.createElement('li');
      li.append(row[0].slice(0, -1));
      var b = document.createElement('b'); b.textContent = row[0].slice(-1); li.appendChild(b);
      list.appendChild(li);
    });
    $('ts-play').hidden = !!st.done;
    $('ts-end').hidden = !st.done;
    if (st.done) {
      $('ts-summary').textContent = (total() ? 'You used ' + D.plural(total(), 'hint') : 'No hints needed') + '. Streak: ' + D.plural(st.streak, 'day') + '. New chain tomorrow.';
      return;
    }
    var ans = chain[st.idx][0];
    $('ts-num').textContent = st.idx + 1;
    $('ts-q').textContent = chain[st.idx][1];
    var slots = $('ts-slots');
    slots.innerHTML = '';
    slots.setAttribute('aria-label', ans.length + ' letters, starting ' + ans.slice(0, st.shown));
    ans.split('').forEach(function (ch, i) {
      var s = document.createElement('span');
      s.textContent = i < st.shown ? ch : '';
      if (i < st.shown) s.className = 'on';
      slots.appendChild(s);
    });
    $('ts-len').textContent = ans.length;
    $('ts-first').textContent = ans[0];
    $('ts-hint').disabled = st.shown >= ans.length;
  }

  $('ts-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (st.done) return;
    var ans = chain[st.idx][0];
    var guess = $('ts-guess').value.toUpperCase().replace(/[^A-Z]/g, '');
    if (!guess) return;
    if (guess !== ans) {
      $('ts-msg').textContent = guess[0] !== ans[0] ? 'This answer starts with ' + ans[0] + '.'
        : guess.length !== ans.length ? 'Right start, but it needs ' + ans.length + ' letters.' : 'Not quite. Try again or take a hint.';
      this.classList.remove('shake'); void this.offsetWidth; this.classList.add('shake');
      return;
    }
    st.idx++; st.shown = 1;
    if (st.idx === chain.length) D.finish(st);
    $('ts-msg').textContent = st.done ? '' : ans + ' it is. The next answer starts with ' + ans.slice(-1) + '.';
    $('ts-guess').value = '';
    D.save(KEY, st);
    render();
    if (!st.done) $('ts-guess').focus();
  });
  $('ts-hint').addEventListener('click', function () {
    if (st.shown >= chain[st.idx][0].length) return;
    st.shown++; st.hints[st.idx]++;
    $('ts-msg').textContent = '';
    D.save(KEY, st);
    render();
  });
  $('ts-share').addEventListener('click', function () {
    var marks = st.hints.map(function (h) { return h === 0 ? '🟩' : h < 3 ? '🟨' : '🟧'; }).join('');
    D.share(this, 'Tailspin ' + D.label + ' ' + marks + '\nssgseale.com/play/tailspin');
  });
  render();
})();

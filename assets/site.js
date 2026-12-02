/* Shared behaviour for every page: mobile menu, pinned boards, "View" cursor, footer star field. */
(function () {
  var phoneMQ = window.matchMedia('(max-width: 809.98px)');
  var tabletMQ = window.matchMedia('(max-width: 1199.98px)');
  function bp() { return phoneMQ.matches ? 2 : (tabletMQ.matches ? 1 : 0); } // 0 desktop, 1 tablet, 2 phone

  /* ---------- Mobile menu ---------- */
  var header = document.getElementById('header'), btn = document.getElementById('menuBtn');
  if (header && btn) btn.addEventListener('click', function () {
    var open = header.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* ---------- Pinned boards ----------
     <div class="board" data-ref="W,H|W,H|W,H">  reference board size for desktop|tablet|phone
       <div class="note" data-pos="x,y|x,y|x,y" style="--r:2deg">  position in that reference size  */
  var PIN = '<svg width="19" height="22.8" viewBox="0 0 24 30" fill="none"><rect x="11" y="16" width="2" height="12" rx="1" fill="#c4984a" opacity="0.85"/><rect x="11.3" y="16" width="0.8" height="12" rx="0.4" fill="rgba(255,255,255,0.15)"/><circle cx="12" cy="10" r="7" fill="#d94040"/><ellipse cx="10.5" cy="8.5" rx="3.5" ry="3" fill="#f06060" opacity="0.4"/><ellipse cx="9.5" cy="7.5" rx="1.8" ry="1.3" fill="rgba(255,255,255,0.5)"/><circle cx="12" cy="10" r="6.5" fill="none" stroke="rgba(0,0,0,0.1)" stroke-width="0.5"/></svg>';
  document.querySelectorAll('.note__pin').forEach(function (p) { p.innerHTML = PIN; });

  document.querySelectorAll('.board[data-ref]').forEach(function (board) {
    var notes = [].slice.call(board.querySelectorAll('.note'));
    var topZ = notes.length + 1;
    var refs = board.dataset.ref.split('|').map(function (s) { return s.split(',').map(Number); });
    function layout() {
      var i = bp(), ref = refs[Math.min(i, refs.length - 1)];
      var bw = board.clientWidth, bh = board.clientHeight;
      notes.forEach(function (n) {
        if (n.dataset.moved) return;
        var all = n.dataset.pos.split('|'), p = all[Math.min(i, all.length - 1)].split(',').map(Number);
        n.style.left = (p[0] / ref[0] * bw) + 'px';
        n.style.top = (p[1] / ref[1] * bh) + 'px';
      });
    }
    notes.forEach(function (n) {
      var rot = n.style.getPropertyValue('--r') || '0deg';
      n.style.transform = 'rotate(' + rot + ')';
      n.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        n.setPointerCapture(e.pointerId);
        n.classList.add('dragging');
        n.style.zIndex = ++topZ;
        var sx = e.clientX, sy = e.clientY, ox = n.offsetLeft, oy = n.offsetTop;
        n.style.transition = 'transform .2s ease';
        n.style.transform = 'rotate(' + rot + ') scale(1.04)';
        function move(ev) {
          var bw = board.clientWidth, bh = board.clientHeight;
          n.style.left = Math.max(-20, Math.min(bw - n.offsetWidth + 20, ox + ev.clientX - sx)) + 'px';
          n.style.top = Math.max(-20, Math.min(bh - n.offsetHeight + 20, oy + ev.clientY - sy)) + 'px';
          n.dataset.moved = '1';
        }
        function up() {
          n.classList.remove('dragging');
          n.style.transform = 'rotate(' + rot + ')';
          n.removeEventListener('pointermove', move);
          n.removeEventListener('pointerup', up);
          n.removeEventListener('pointercancel', up);
        }
        n.addEventListener('pointermove', move);
        n.addEventListener('pointerup', up);
        n.addEventListener('pointercancel', up);
      });
    });
    layout();
    window.addEventListener('resize', layout);
    var last = bp();
    window.addEventListener('resize', function () {
      if (bp() !== last) { last = bp(); notes.forEach(function (n) { delete n.dataset.moved; }); layout(); }
    });
  });

  /* ---------- "View" cursor on [data-view] elements ---------- */
  var targets = document.querySelectorAll('[data-view]');
  if (targets.length) {
    var cursor = document.createElement('div');
    cursor.className = 'view-cursor'; cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = 'View <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';
    document.body.appendChild(cursor);
    targets.forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('show'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('show'); });
      el.addEventListener('mousemove', function (e) { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; });
    });
  }

  /* ---------- Footer star field ---------- */
  var stars = document.getElementById('stars');
  if (!stars) return;
  var P = 'fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  var SHAPES = {
    burst: '<path transform="translate(6.73 5.704)" ' + P + ' d="M 26.592 28.08 L 32.078 33.518 M 7.7 9.351 L 9.48 11.114 M 27.27 11.18 L 32.003 6.203 M 4.408 33.641 L 10.13 27.866 M 30.259 19.897 L 37.985 19.826 M 2.342 19.788 L 4.847 19.764 M 18.149 7.005 L 18.086 0.136 M 18.45 39.268 L 18.373 31.141 M 2.426 29.584 L 1.526 29.186 L 0.559 29.566 L 0.661 28.589 L 0 27.788 L 0.961 27.581 L 1.518 26.704 L 2.011 27.557 L 3.016 27.815 L 2.359 28.546 Z M 27.474 2.88 L 26.574 2.482 L 25.608 2.862 L 25.709 1.885 L 25.049 1.084 L 26.009 0.877 L 26.566 0 L 27.059 0.853 L 28.065 1.111 L 27.408 1.842 Z M 23.036 8.778 L 24.559 5.831 M 11.761 34.299 L 15.118 27.803 M 6.696 14.704 L 3.207 12.901 M 29.77 25.062 L 27.105 23.686 M 31.235 14.35 L 38.215 11.034 M 5.357 25.741 L 7.539 24.508 M 13.589 9.964 L 10.214 3.981 M 26.574 37.526 L 23.062 30.196 M 34.474 27.88 L 33.574 27.482 L 32.608 27.862 L 32.709 26.885 L 32.049 26.084 L 33.009 25.877 L 33.566 25 L 34.059 25.853 L 35.065 26.111 L 34.408 26.842 Z"/>',
    sparkle: '<path transform="translate(6.28 4.522)" ' + P + ' d="M 14.5 15.281 C 11.274 19.119 6.4 20.895 0 20.768 C 13.112 21.161 19.465 28.085 19.018 41.632 C 18.691 28.364 25.104 21.536 38.115 20.859 C 25.841 20.814 18.935 14.497 19.099 0 M 16.972 11.07 C 16.692 11.799 16.359 12.462 15.974 13.059 M 19.099 0 C 19.023 3.17 18.643 5.961 17.969 8.382"/>',
    star: '<path transform="translate(9.612 8.819)" ' + P + ' d="M 10.477 8.862 L 0 11.564 L 6.836 19.199 L 6.17 29.997 L 15.543 25.854 L 25.607 29.827 L 24.564 19.631 L 31.451 11.288 L 21.432 9.13 L 15.624 0 M 13.83 2.816 L 11.614 6.631"/>',
    cross: '<path transform="translate(6.128 2.281)" ' + P + ' d="M 7.992 37.462 L 3.226 37.462 M 5.609 33.918 L 5.609 41.005 M 5.328 22.819 L 0 22.768 M 38.419 22.819 L 33.091 22.768 M 19.143 0 L 19.092 8.659 M 19.107 36.215 L 19.055 45.043 M 8.459 22.761 C 15.782 22.962 19.33 26.503 19.08 33.428 C 18.897 26.645 22.478 23.153 29.747 22.808 C 22.892 22.785 19.036 19.555 19.127 12.142 C 18.932 19.524 15.222 22.885 8.459 22.761 Z"/>',
    solid: '<path transform="translate(7.804 7.8)" fill="#fff" d="M 0 17.5 C 12.066 17.831 17.226 24.14 17.5 35.078 C 18.106 24.214 23.1 18.146 35.077 17.577 C 23.781 17.539 17.428 12.216 17.577 0 C 17.257 12.165 11.142 17.704 0 17.5 Z"/>'
  };
  // Rotation measured from the rendered original; each star is static.
  var TYPES = [
    { shape: 'sparkle', rot: -5,  n: 8 },
    { shape: 'star',    rot: 13,  n: 6 },
    { shape: 'burst',   rot: 0,   n: 4 },
    { shape: 'solid',   rot: -24, n: 5 },
    { shape: 'cross',   rot: -23, n: 5 }
  ];
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildStars() {
    stars.innerHTML = '';
    var w = stars.clientWidth, h = stars.clientHeight, list = [];
    TYPES.forEach(function (t) { for (var i = 0; i < t.n; i++) list.push(t); });
    var count = w < 500 ? 10 : (w < 1000 ? 18 : list.length);
    list = shuffle(list).slice(0, count);
    var cols = Math.max(2, Math.round(Math.sqrt(count * w / h))), rows = Math.ceil(count / cols), cells = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) cells.push([c, r]);
    shuffle(cells);
    list.forEach(function (t, i) {
      var cw = w / cols, ch = h / rows;
      var x = (cells[i][0] + 0.15 + Math.random() * 0.7) * cw, y = (cells[i][1] + 0.15 + Math.random() * 0.7) * ch;
      var s = document.createElement('div');
      s.className = 'star';
      s.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
      s.innerHTML = '<svg viewBox="0 0 50 50" style="transform:rotate(' + t.rot + 'deg)">' + SHAPES[t.shape] + '</svg>';
      stars.appendChild(s);
    });
  }
  buildStars();
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - lastW) > 80) { lastW = window.innerWidth; buildStars(); } });
})();

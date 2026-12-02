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

  /* ---------- Project images grow slightly on hover and shrink back on leave ----------
     Driven by the Web Animations API rather than CSS so each direction starts from the
     image's current size, even if the pointer leaves mid-animation. */
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canHover && !reduceMotion) {
    document.querySelectorAll('.project__img img').forEach(function (img) {
      var pulse = null;
      var frame = img.parentElement;
      frame.addEventListener('mouseenter', function () {
        if (pulse) pulse.cancel();
        pulse = img.animate(
          [{ transform: getComputedStyle(img).transform }, { transform: 'scale(1.04)' }],
          { duration: 400, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' }
        );
      });
      frame.addEventListener('mouseleave', function () {
        if (!pulse) return;
        var current = getComputedStyle(img).transform;
        pulse.cancel();
        pulse = null;
        img.animate([{ transform: current }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      });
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
    // Split the area into roughly square cells about CELL px wide and put exactly one star in
    // each, nudged randomly inside its cell, so the field is evenly filled with no empty patches.
    var w = stars.clientWidth, h = stars.clientHeight, CELL = w < 500 ? 100 : 125;
    var cols = Math.max(2, Math.round(w / CELL)), rows = Math.max(2, Math.round(h / CELL));
    var cw = w / cols, ch = h / rows, grid = [];
    // The field covers the whole footer, so skip any star that would land on the text or links.
    var base = stars.getBoundingClientRect(), PAD = 18;
    var keepOut = [].map.call(stars.parentElement.querySelectorAll('.footer h2 span, .footer__links a, .copyright'), function (el) {
      var b = el.getBoundingClientRect();
      if (el.classList.contains('copyright')) { var mid = b.left + b.width / 2, half = 120; b = { left: mid - half, right: mid + half, top: b.top, bottom: b.bottom }; }
      return { l: b.left - base.left - PAD, r: b.right - base.left + PAD, t: b.top - base.top - PAD, b: b.bottom - base.top + PAD };
    });
    function covered(x, y) { return keepOut.some(function (k) { return x > k.l && x < k.r && y > k.t && y < k.b; }); }
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        // Pick a shape that differs from every neighbour already placed (left, and the three
        // above), so no two stars of the same kind ever sit side by side.
        var near = [grid[r * cols + c - 1], r && grid[(r - 1) * cols + c - 1], r && grid[(r - 1) * cols + c], r && grid[(r - 1) * cols + c + 1]];
        if (c === 0) near[0] = near[1] = null;
        if (c === cols - 1) near[3] = null;
        var options = TYPES.filter(function (t) { return near.indexOf(t) === -1; });
        var t = options[Math.floor(Math.random() * options.length)];
        grid.push(t);
        var x = (c + 0.15 + Math.random() * 0.7) * cw, y = (r + 0.15 + Math.random() * 0.7) * ch;
        if (covered(x, y)) continue;
        // Each star gets its own size and tilt. Sizes skew small (16-28px, the original is 24px).
        var size = Math.round(16 + Math.pow(Math.random(), 1.5) * 12);
        var tilt = t.rot + Math.round(Math.random() * 60 - 30);
        var s = document.createElement('div');
        s.className = 'star';
        // About 40% of stars sit faded in the background for depth; the rest are full brightness.
        var fade = Math.random() < 0.4 ? (0.3 + Math.random() * 0.35).toFixed(2) : 1;
        s.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px;opacity:' + fade;
        s.innerHTML = '<svg viewBox="0 0 50 50" style="transform:rotate(' + tilt + 'deg);animation-duration:' + (2.5 + Math.random() * 3).toFixed(2) + 's;animation-delay:-' + (Math.random() * 5).toFixed(2) + 's">' + SHAPES[t.shape] + '</svg>';
        stars.appendChild(s);
      }
    }
  }
  buildStars();

  /* Stars react to the pointer in two ways:
     - Proximity: stars near the cursor swell and glow, like a magnifying dock, and drift away
       from it on a spring, bouncing gently back into place once the cursor moves on.
     - Ripple: entering the footer (or tapping it) sends a wave outward from the pointer that
       briefly pops every star it passes, so visitors notice the stars respond.
     - Sparkle: a star that lights up flickers fast and throws off a little burst of glitter,
       and the cursor leaves a trail of stardust that drifts down and fades.
     - Constellations: the cursor traces a path from star to star; each star it passes gets
       joined to the previous one by a line that draws itself in, lingers, then fades.
     Each frame eases every star toward its target size; the loop stops once all have settled. */
  if (!reduceMotion) {
    var footer = stars.closest('.footer') || stars;
    var RADIUS = 140, GROW = 1.3, MAX_PX = 34, PUSH_R = 170, PUSH = 10, CATCH = 60, LINK_MAX = 240, DRAW = 300, HOLD = 1600, FADE = 900, lines = null, trail = [], lastStar = null, mx = -1e4, my = -1e4, running = false, items = [];
    var ripple = null, SPEED = 0.9, BAND = 55, POP = 0.6; // px per ms, wave thickness, pop strength
    function collect() {
      // Line layer sits behind the stars; rebuilt with them because buildStars clears the field.
      lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lines.setAttribute('class', 'constellation');
      stars.insertBefore(lines, stars.firstChild);
      trail = []; lastStar = null;
      items = [].map.call(stars.querySelectorAll('.star'), function (el) {
        return { el: el, x: parseFloat(el.style.left), y: parseFloat(el.style.top), k: 0, lit: false, ox: 0, oy: 0, vx: 0, vy: 0, fade: parseFloat(el.style.opacity) || 1,
          // Cap the hover size at about MAX_PX so big stars grow less than small ones.
          grow: Math.min(GROW, MAX_PX / parseFloat(el.style.width) - 1) };
      });
    }
    collect();

    // Glitter: tiny dots and four-point sparkles animated with the Web Animations API and
    // removed when done. Capped so a fast ripple across every star stays cheap.
    var SPARK = '<svg viewBox="0 0 10 10"><path fill="#fff" d="M5 0C5.2 3.6 6.4 4.8 10 5 6.4 5.2 5.2 6.4 5 10 4.8 6.4 3.6 5.2 0 5 3.6 4.8 4.8 3.6 5 0Z"/></svg>';
    var live = 0, MAX_SPARKS = 140;
    function spark(x, y, dx, dy, size, ms, alpha) {
      if (live >= MAX_SPARKS) return;
      var el = document.createElement('div');
      el.className = 'spark' + (Math.random() < 0.45 ? ' spark--dot' : '');
      if (el.className === 'spark') el.innerHTML = SPARK;
      el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px';
      stars.appendChild(el);
      live++;
      var spin = Math.random() * 180 - 90;
      el.animate([
        { transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: alpha || 1 },
        { transform: 'translate(calc(-50% + ' + dx * 0.6 + 'px), calc(-50% + ' + dy * 0.6 + 'px)) scale(1) rotate(' + spin / 2 + 'deg)', opacity: alpha || 1, offset: 0.35 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(0) rotate(' + spin + 'deg)', opacity: 0 }
      ], { duration: ms, easing: 'cubic-bezier(.2, .7, .3, 1)' }).onfinish = function () { el.remove(); live--; };
    }
    function burst(x, y, n, reach) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, r = reach * (0.5 + Math.random() * 0.5);
        spark(x, y, Math.cos(a) * r, Math.sin(a) * r, 3 + Math.random() * 4, 500 + Math.random() * 300, 0.8);
      }
    }

    function tick(now) {
      var box = stars.getBoundingClientRect(), px = mx - box.left, py = my - box.top, moving = false;
      var front = ripple ? (now - ripple.t) * SPEED : -1;
      if (ripple && front > Math.hypot(box.width, box.height) + BAND * 2) ripple = null;
      items.forEach(function (s) {
        var d = Math.hypot(s.x - px, s.y - py);
        var t = d < RADIUS ? Math.pow(1 - d / RADIUS, 2) : 0;
        if (ripple) {
          var off = Math.hypot(s.x - ripple.x, s.y - ripple.y) - front;
          t = Math.max(t, POP * Math.exp(-(off * off) / (BAND * BAND)));
        }
        s.k += (t - s.k) * 0.2;
        if (Math.abs(t - s.k) > 0.002) moving = true; else s.k = t;
        // Push away from the cursor (strongest up close), measured from the star's home spot so
        // it can't run away forever. A damped spring gives a soft overshoot on the way back.
        var tx = 0, ty = 0;
        if (d < PUSH_R) {
          var f = Math.pow(1 - d / PUSH_R, 1.5) * PUSH, ux = d > 0.5 ? (s.x - px) / d : 1, uy = d > 0.5 ? (s.y - py) / d : 0;
          tx = ux * f; ty = uy * f;
        }
        s.vx = (s.vx + (tx - s.ox) * 0.09) * 0.8; s.vy = (s.vy + (ty - s.oy) * 0.09) * 0.8;
        s.ox += s.vx; s.oy += s.vy;
        if (Math.abs(tx - s.ox) + Math.abs(ty - s.oy) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05) moving = true;
        else { s.ox = tx; s.oy = ty; s.vx = s.vy = 0; }
        s.el.style.transform = 'translate(calc(-50% + ' + s.ox.toFixed(1) + 'px), calc(-50% + ' + s.oy.toFixed(1) + 'px)) scale(' + (1 + s.grow * s.k) + ') rotate(' + (s.k * 20) + 'deg)';
        // Lighting up: flicker fast and throw glitter. Hysteresis stops it re-firing on jitter.
        if (!s.lit && s.k > 0.4) { s.lit = true; s.el.classList.add('lit'); burst(s.x + s.ox, s.y + s.oy, ripple && d >= RADIUS ? 2 : 4, 18 + s.k * 12); }
        else if (s.lit && s.k < 0.15) { s.lit = false; s.el.classList.remove('lit'); }
        // Faded stars brighten to full as they light up, then dim back.
        if (s.fade < 1) s.el.style.opacity = s.fade + (1 - s.fade) * Math.min(1, s.k * 2.5);
        s.el.style.filter = s.k > 0.01 ? 'drop-shadow(0 0 ' + (s.k * 8) + 'px rgba(255, 244, 200, ' + (s.k * 0.9) + '))' : '';
      });
      traceCursor(px, py, now);
      drawLines(now);
      running = moving || !!ripple || trail.length > 0;
      if (running) requestAnimationFrame(tick);
    }
    // When the cursor comes within CATCH px of a star, link it to the last star it caught.
    // Stars too far apart start a fresh constellation instead of a long stray line.
    function traceCursor(px, py, now) {
      var best = null, bestD = CATCH;
      items.forEach(function (s) {
        var d = Math.hypot(s.x - px, s.y - py);
        if (d < bestD) { bestD = d; best = s; }
      });
      if (!best || best === lastStar) return;
      if (lastStar && Math.hypot(best.x - lastStar.x, best.y - lastStar.y) < LINK_MAX) {
        var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        lines.appendChild(ln);
        trail.push({ a: lastStar, b: best, t: now, el: ln });
      }
      lastStar = best;
    }
    // Each line grows from one star to the next, holds, then fades and is removed.
    function drawLines(now) {
      trail = trail.filter(function (seg) {
        var age = now - seg.t;
        if (age > DRAW + HOLD + FADE) { seg.el.remove(); return false; }
        var ax = seg.a.x + seg.a.ox, ay = seg.a.y + seg.a.oy, bx = seg.b.x + seg.b.ox, by = seg.b.y + seg.b.oy;
        var g = Math.min(1, age / DRAW); g = 1 - Math.pow(1 - g, 3);
        seg.el.setAttribute('x1', ax.toFixed(1)); seg.el.setAttribute('y1', ay.toFixed(1));
        seg.el.setAttribute('x2', (ax + (bx - ax) * g).toFixed(1)); seg.el.setAttribute('y2', (ay + (by - ay) * g).toFixed(1));
        seg.el.style.opacity = (0.55 * (age < DRAW + HOLD ? 1 : 1 - (age - DRAW - HOLD) / FADE)).toFixed(3);
        return true;
      });
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }
    function startRipple(e) {
      var box = stars.getBoundingClientRect();
      ripple = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now() };
      kick();
    }
    // Shared by mouse and touch: move the "cursor", and drop a faint speck of stardust every ~70ms.
    var lastTrail = 0;
    function track(x, y, time) {
      mx = x; my = y; kick();
      if (time - lastTrail > 70) {
        lastTrail = time;
        var box = stars.getBoundingClientRect();
        spark(x - box.left, y - box.top, Math.random() * 12 - 6, 8 + Math.random() * 12, 2 + Math.random() * 3, 500 + Math.random() * 300, 0.6);
      }
    }
    function release() { mx = my = -1e4; lastStar = null; kick(); }
    if (canHover) {
      footer.addEventListener('mouseenter', startRipple);
      footer.addEventListener('mousemove', function (e) { track(e.clientX, e.clientY, e.timeStamp); });
      footer.addEventListener('mouseleave', release);
    }
    // Touch: the finger acts as the cursor. Tapping sends the ripple and a glitter burst, and
    // dragging traces constellations. Listeners are passive so page scrolling is never blocked.
    footer.addEventListener('touchstart', function (e) {
      var t = e.touches[0], box = stars.getBoundingClientRect();
      startRipple(t);
      burst(t.clientX - box.left, t.clientY - box.top, 6, 40);
      track(t.clientX, t.clientY, e.timeStamp);
    }, { passive: true });
    footer.addEventListener('touchmove', function (e) { var t = e.touches[0]; track(t.clientX, t.clientY, e.timeStamp); }, { passive: true });
    footer.addEventListener('touchend', release, { passive: true });
    footer.addEventListener('touchcancel', release, { passive: true });
  }

  var lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - lastW) > 80) { lastW = window.innerWidth; buildStars(); if (typeof collect === "function") collect(); } });
})();

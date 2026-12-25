/* BabaKeegs temple layer: a color and one of Keegan's light language sigils per page, plus the flying dragon companion.
   To give a page its own sigil, put the image in /img/sigils/ and change the file name in its line below. */
(function () {
  var path = location.pathname.replace(/index\.html$/, '');
  var themes = [
    ['/start/',       '#4fd1c5', 'babakeegs-sigil.svg'],
    ['/offerings/',   '#9f7aea', 'babakeegs-sigil.svg'],
    ['/academy/',     '#6b8cff', 'babakeegs-sigil.svg'],
    ['/sanctuary/',   '#e3a3a0', 'babakeegs-sigil.svg'],
    ['/medicine/',    '#48bb78', 'babakeegs-sigil.svg'],
    ['/workshop/',    '#e08a4a', 'babakeegs-sigil.svg'],
    ['/about/',       '#f6ad55', 'babakeegs-sigil.svg'],
    ['/dragons-den/', '#ff6b1a', 'babakeegs-sigil.svg'],
    ['/intake/',      '#c9a94c', 'babakeegs-sigil.svg'],
    ['/pay/',         '#c9a94c', 'babakeegs-sigil.svg'],
    ['/',             '#d4af5f', 'babakeegs-sigil.svg']
  ];
  /* Pages that show the light language serpent sigil */
  var serpentPages = ['/', '/start/', '/about/', '/sanctuary/', '/dragons-den/'];
  var t = themes[themes.length - 1];
  for (var i = 0; i < themes.length - 1; i++) if (path.indexOf(themes[i][0]) === 0) { t = themes[i]; break; }
  var root = document.documentElement;
  root.style.setProperty('--temple', t[1]);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    var body = document.body;
    if (!body.classList.contains('book-page') && !body.classList.contains('course')) {
      var bg = document.createElement('div');
      bg.className = 'temple-bg';
      bg.setAttribute('aria-hidden', 'true');
      var geoSrc = '/img/sigils/' + t[2];
      bg.innerHTML = '<div class="temple-glow"></div><img class="temple-geo" src="' + geoSrc + '" alt="">' +
        (serpentPages.indexOf(t[0]) > -1 ? '<img class="temple-serpent" src="/img/sigils/serpent.svg" alt="">' : '');
      body.insertBefore(bg, body.firstChild);
      body.classList.add('temple');
    }
    dragon();
  });

  /* ---------- Dragon companion ---------- */
  function dragon() {
    var off = false;
    try { off = localStorage.getItem('bk_dragon') === 'off'; } catch (e) {}
    var toggle = document.createElement('button');
    toggle.className = 'dragon-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Show or hide the dragon companion');
    document.body.appendChild(toggle);
    var el, vid, bubble, raf, timer;
    function setLabel() { toggle.textContent = off ? '🐉 Call the dragon' : '🐉 Rest the dragon'; }
    setLabel();
    toggle.addEventListener('click', function () {
      off = !off;
      try { localStorage.setItem('bk_dragon', off ? 'off' : 'on'); } catch (e) {}
      setLabel();
      off ? stop() : start();
    });
    if (!off && !reduce) start();
    else if (reduce && !off) { off = true; setLabel(); }

    var tips = [
      ['New here? I can show you around.', '/start/', 'Start here'],
      ['Three free Academy lessons are waiting for you.', '/academy/#try', 'Try a lesson'],
      ['Free live sound baths happen twice a month.', 'https://www.youtube.com/@babakeegs/live', 'Join live'],
      ['First time with Keegan? 44% off in person.', '/book/', 'Book a session'],
      ['Every price is honest and trades are welcome.', '/offerings/#pricing', 'See pricing'],
      ['Want to see what\u2019s inside the Workshop?', '/workshop/', 'Take the tour']
    ];
    var tipIndex = Math.floor(Math.random() * tips.length);

    function start() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'dragon';
      el.innerHTML = '<video muted loop playsinline autoplay preload="auto" aria-hidden="true">' +
        '<source src="/vid/dragon-companion.webm" type="video/webm">' +
        '<source src="/vid/dragon-companion.mp4" type="video/mp4"></video>';
      bubble = document.createElement('div');
      bubble.className = 'dragon-bubble';
      bubble.setAttribute('role', 'status');
      document.body.appendChild(el);
      document.body.appendChild(bubble);
      vid = el.querySelector('video');
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
      el.addEventListener('click', speak);
      fly();
    }
    function stop() {
      cancelAnimationFrame(raf); clearTimeout(timer);
      if (el) el.remove(); if (bubble) bubble.remove();
      el = bubble = null;
    }

    var x = -300, y = 120, tx = 0, ty = 0, speed = 0.9, facing = 1, pause = 0;
    function size() { return el ? el.getBoundingClientRect() : { width: 260, height: 150 }; }
    function newTarget() {
      var s = size(), W = innerWidth, H = innerHeight;
      tx = 20 + Math.random() * Math.max(10, W - s.width - 40);
      ty = 80 + Math.random() * Math.max(10, H - s.height - 140);
    }
    function fly() {
      newTarget();
      var last = performance.now();
      function step(now) {
        if (!el) return;
        var dt = Math.min(50, now - last); last = now;
        if (pause > 0) { pause -= dt; }
        else {
          var dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
          if (d < 8) { pause = 2500 + Math.random() * 5000; newTarget(); }
          else {
            var v = speed * dt * 0.12 * Math.min(1, d / 120 + 0.25);
            x += dx / d * v; y += dy / d * v + Math.sin(now / 420) * 0.25;
            if (Math.abs(dx) > 4) facing = dx > 0 ? 1 : -1;
          }
        }
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scaleX(' + (facing * -1) + ')';
        if (bubble && bubble.classList.contains('show')) placeBubble();
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
      timer = setTimeout(function () { speak(); }, 9000);
    }
    function placeBubble() {
      var s = size();
      var bx = Math.min(innerWidth - bubble.offsetWidth - 12, Math.max(12, x + s.width / 2 - bubble.offsetWidth / 2));
      var by = y - bubble.offsetHeight - 6;
      if (by < 70) by = y + s.height + 6;
      bubble.style.transform = 'translate(' + bx.toFixed(0) + 'px,' + by.toFixed(0) + 'px)';
    }
    function speak() {
      if (!bubble) return;
      var tip = tips[tipIndex++ % tips.length];
      bubble.innerHTML = '<span>' + tip[0] + '</span> <a href="' + tip[1] + '"' + (tip[1].indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '') + '>' + tip[2] + ' \u2192</a>';
      pause = 6000;
      bubble.classList.add('show'); placeBubble();
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (bubble) bubble.classList.remove('show');
        timer = setTimeout(speak, 45000 + Math.random() * 30000);
      }, 7000);
    }
    addEventListener('resize', function () { if (el) newTarget(); });
  }
})();

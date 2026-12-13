/* Portfolio — animazioni, transizioni e interazioni */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- Sfumature di sfondo ---------- */
  if (!reduce) {
    ['b1', 'b2'].forEach(function (c) {
      var b = document.createElement('div');
      b.className = 'blob ' + c;
      b.setAttribute('aria-hidden', 'true');
      document.body.appendChild(b);
    });
  }

  /* ---------- Preloader con contatore (solo prima visita alla home) ---------- */
  function markLoaded() {
    if (root.classList.contains('loaded')) return;
    root.classList.add('loaded');
    try { sessionStorage.setItem('mp-seen', '1'); } catch (e) {}
  }
  var loader = document.querySelector('.loader');
  if (loader && root.classList.contains('show-loader')) {
    var countEl = loader.querySelector('.loader-count b');
    var start = performance.now(), dur = 1700;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      countEl.textContent = Math.round(eased * 100);
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(markLoaded, 250);
    })(start);
    setTimeout(markLoaded, 4000); // sicurezza
  } else {
    requestAnimationFrame(function () { requestAnimationFrame(markLoaded); });
  }

  /* ---------- Parola che ruota nel titolo ---------- */
  var rot = document.querySelector('.rotator');
  if (rot && !reduce) {
    var words = rot.getAttribute('data-words').split('|');
    var idx = 0;
    setInterval(function () {
      var cur = rot.querySelector('span');
      idx = (idx + 1) % words.length;
      cur.classList.add('out');
      setTimeout(function () {
        var next = document.createElement('span');
        next.textContent = words[idx];
        next.className = 'in';
        rot.replaceChild(next, cur);
      }, 420);
    }, 2600);
  }

  /* ---------- Comparsa allo scroll ---------- */
  var targets = document.querySelectorAll(
    '.reveal, .block, .shot, .gallery, .stats, .bars, .feature, .pager, .timeline li, .project-hero, .chart'
  );
  targets.forEach(function (el) { el.classList.add('reveal'); });
  document.querySelectorAll('.grid2, .grid3, .skills, .stats, .gallery, .compare, .timeline, .work-list').forEach(function (group) {
    group.classList.add('reveal');
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--i', i);
      child.classList.add('stagger');
    });
  });
  function showAll() { document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); }); }
  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    setTimeout(function () { if (document.visibilityState === 'hidden') showAll(); }, 1500);
  }

  /* ---------- Navigazione: ombra, avanzamento, voce attiva ---------- */
  var nav = document.querySelector('nav');
  var progress = document.createElement('div');
  progress.className = 'progress';
  if (nav) nav.appendChild(progress);
  var lastY = window.scrollY, velocity = 0;
  function onScroll() {
    var y = window.scrollY;
    velocity = y - lastY; lastY = y;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = document.querySelectorAll('nav ul a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove('active'); });
          map[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Nastro di parole: scorre sempre e accelera con lo scroll ---------- */
  var track = document.querySelector('.marquee-track');
  if (track && !reduce) {
    var x = 0, speed = 0.6, boost = 0, dir = -1;
    (function loop() {
      boost = lerp(boost, Math.min(Math.abs(velocity) * 0.35, 14), 0.08);
      if (velocity > 1) dir = -1; else if (velocity < -1) dir = 1;
      velocity *= 0.9;
      x += dir * (speed + boost);
      var half = track.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Cursore personalizzato ---------- */
  if (finePointer && !reduce) {
    var dot = document.createElement('div'); dot.className = 'cursor-dot';
    var ring = document.createElement('div'); ring.className = 'cursor-ring'; ring.innerHTML = '<b></b>';
    document.body.appendChild(dot); document.body.appendChild(ring);
    root.classList.add('has-cursor');
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    }, { passive: true });
    (function follow() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(follow);
    })();
    document.addEventListener('pointerover', function (e) {
      var el = e.target.closest('a, button, [data-cursor]');
      ring.classList.toggle('hover', !!el);
      var label = el && el.getAttribute('data-cursor');
      ring.classList.toggle('label', !!label);
      ring.querySelector('b').textContent = label || '';
    });
    document.addEventListener('pointerdown', function () { ring.classList.add('down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('down'); });
    document.addEventListener('pointerleave', function () { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('pointerenter', function () { dot.style.opacity = ring.style.opacity = 1; });
  }

  /* ---------- Pulsanti magnetici ---------- */
  if (finePointer && !reduce) {
    document.querySelectorAll('.btn, .lang a, .back, .pager a, .scroll-hint').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + dx * 0.25 + 'px,' + dy * 0.35 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Anteprima che segue il mouse sull'elenco progetti ---------- */
  var preview = document.querySelector('.work-preview');
  if (preview && finePointer && !reduce) {
    var px = 0, py = 0, tx = 0, ty = 0, active = false;
    var pNum = preview.querySelector('.wp-num'), pTitle = preview.querySelector('.wp-title'), pDesc = preview.querySelector('.wp-desc');
    document.querySelectorAll('.work-row').forEach(function (row) {
      row.addEventListener('pointerenter', function () {
        preview.setAttribute('data-p', row.getAttribute('data-p'));
        pNum.textContent = row.querySelector('.w-num').textContent;
        pTitle.textContent = row.querySelector('.w-title').textContent;
        pDesc.textContent = row.querySelector('.w-desc').textContent;
        preview.classList.add('on'); active = true;
      });
      row.addEventListener('pointerleave', function () { preview.classList.remove('on'); active = false; });
    });
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX + 70; ty = e.clientY - 70;
      if (!e.target.closest || !e.target.closest('.work-row')) preview.classList.remove('on');
    }, { passive: true });
    window.addEventListener('scroll', function () { preview.classList.remove('on'); }, { passive: true });
    (function move() {
      px = lerp(px, tx, 0.14); py = lerp(py, ty, 0.14);
      var w = preview.offsetWidth, h = preview.offsetHeight;
      var cx = Math.min(px, innerWidth - w - 16), cy = Math.min(Math.max(py, 16), innerHeight - h - 16);
      preview.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(move);
    })();
  }

  /* ---------- Alone che segue il mouse sulle anteprime ---------- */
  if (!reduce) {
    document.querySelectorAll('.card, .feature').forEach(function (c) {
      c.addEventListener('pointermove', function (ev) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 100) + '%');
        c.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- Sfondo che segue leggermente il mouse ---------- */
  if (finePointer && !reduce) {
    var blobs = document.querySelectorAll('.blob');
    window.addEventListener('pointermove', function (e) {
      var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      blobs.forEach(function (b, i) {
        var k = i ? -30 : 40;
        b.style.transform = 'translate3d(' + nx * k + 'px,' + ny * k + 'px,0)';
      });
    }, { passive: true });
  }

  root.classList.add('ready');
})();

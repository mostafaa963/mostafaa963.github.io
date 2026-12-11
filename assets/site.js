(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Scroll progress ─────────────────────────────────── */
  var bar = document.getElementById('progressBar');
  var ticking = false;
  function drawProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(drawProgress); }
  }, { passive: true });
  window.addEventListener('resize', drawProgress);
  drawProgress();

  /* ── Reveal on scroll ────────────────────────────────── */
  var revealTargets = document.querySelectorAll(
    '.sec-head, .case, .demo, .numbers, .more, .stack-group, .role, .note, .contact-grid'
  );
  if (!reduce && 'IntersectionObserver' in window && revealTargets.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    Array.prototype.forEach.call(revealTargets, function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ── Nav state ───────────────────────────────────────── */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[data-nav]'));
  var navSections = navLinks.map(function (a) { return document.getElementById(a.dataset.nav); });
  function syncNav() {
    var y = window.scrollY + 140;
    var current = -1;
    navSections.forEach(function (s, i) {
      if (s && s.offsetTop <= y) current = i;
    });
    navLinks.forEach(function (a, i) {
      a.classList.toggle('on', i === current);
    });
  }
  window.addEventListener('scroll', function () {
    requestAnimationFrame(syncNav);
  }, { passive: true });
  syncNav();

  /* ── Threshold demo ──────────────────────────────────── */
  var slider = document.getElementById('tSlider');
  var out = document.getElementById('tOut');
  var gauge = document.getElementById('gauge');
  var cut = document.getElementById('gaugeCut');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.g-row'));
  var presentEl = document.getElementById('presentCount');
  var unknownEl = document.getElementById('unknownCount');

  if (slider && gauge && cut && rows.length) {
    var MIN = 6.5, MAX = 10.6;
    var firstTrack = gauge.querySelector('.g-track');

    function frac(v) {
      return Math.min(1, Math.max(0, (v - MIN) / (MAX - MIN)));
    }

    function placeCut(T) {
      if (!firstTrack) return;
      var g = gauge.getBoundingClientRect();
      var t = firstTrack.getBoundingClientRect();
      if (!t.width) return;
      cut.style.left = ((t.left - g.left) + frac(T) * t.width).toFixed(1) + 'px';
    }

    function update() {
      var T = parseFloat(slider.value);
      out.textContent = T.toFixed(3);
      var present = 0, unknown = 0;
      rows.forEach(function (row) {
        var d = parseFloat(row.getAttribute('data-d'));
        var ok = d <= T;
        row.classList.toggle('unknown', !ok);
        var v = row.querySelector('.g-verdict');
        if (v) v.textContent = ok ? 'Present' : 'Unknown';
        if (ok) { present++; } else { unknown++; }
      });
      presentEl.textContent = present;
      unknownEl.textContent = unknown;
      placeCut(T);
    }

    slider.addEventListener('input', update);
    window.addEventListener('resize', function () { placeCut(parseFloat(slider.value)); });
    update();
    setTimeout(update, 250);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { placeCut(parseFloat(slider.value)); });
    }
  }
})();

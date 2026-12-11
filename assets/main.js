(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reveal on scroll, but only for things that start below the fold,
     so nothing above the fold ever flashes. */
  var targets = document.querySelectorAll('.sec-head, .project, .more, .stack-col, .cv-item, .contact .wrap');
  if (!reduce && 'IntersectionObserver' in window) {
    var below = [];
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add('reveal');
        below.push(el);
      }
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    below.forEach(function (el) { io.observe(el); });

    /* Safety net: never leave content hidden if the observer misses. */
    window.setTimeout(function () {
      below.forEach(function (el) { el.classList.add('in'); });
    }, 1600);
  }

  /* Mark the nav link for the section in view. */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('on', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();

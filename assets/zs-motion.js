/* ==========================================================================
   ZeroStick motion layer: behaviour (branch web/motion-1221)
   --------------------------------------------------------------------------
   Load with:  <script src="{{ 'zs-motion.js' | asset_url }}" defer></script>
   Styles: assets/zs-motion.css. Nothing here is needed to read or use a page:
   with this file missing, every drawing shows complete and every list reads
   in order.

   What it does (each part looks for its own hook and does nothing without it)
   1. [data-zm-reveal]    things below the screen rise in as they scroll up
   2. [data-zm-progress]  writes --zp (0 to 1) as the element scrolls up the
                          screen, eased with a spring, so a drawing follows
                          your scroll and can run backwards at any moment
   3. [data-zm-play]      looping drawings only run while on screen
   4. [data-zm-tour]      the port tour: the row in the middle of the screen
                          lights up and the 3D EXO turns to that port

   WHY IT STAYS SMOOTH ON A PHONE
   - Scroll events only set a flag; the work runs once per screen frame.
   - Per frame it measures first, then writes (no layout thrash).
   - Only elements near the screen are measured (IntersectionObserver).
   - It writes one CSS variable or toggles a class; the CSS moves things with
     transform / opacity. The frame loop stops when everything is at rest.
   - It never listens for wheel or touch events and never changes the scroll
     position on its own, so scrolling can't be trapped or slowed.

   Reduced motion (device setting): no easing, no rise-in; states just apply.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- 1. rise in on scroll ---------- */
  // Only things that start BELOW the screen are hidden, so the first screen
  // never blinks while this file is loading.
  var revealEls = doc.querySelectorAll('[data-zm-reveal]');
  if (revealEls.length && hasIO && !reduce) {
    var vh0 = window.innerHeight;
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.remove('zm-wait'); rio.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    each(revealEls, function (el) {
      if (el.getBoundingClientRect().top > vh0 * 0.92) { el.classList.add('zm-wait'); rio.observe(el); }
    });
  }

  /* ---------- 2. scroll progress with a spring ---------- */
  // Each tracked element has: t = where scrolling says it should be (target),
  // x = where it is drawn now, v = its speed. Every frame x is pulled toward
  // t by a spring with no bounce. Because it always starts from the current
  // x and v, changing direction mid-way is seamless.
  var W = 13;                      // spring stiffness (bigger = snappier); settles in about a third of a second
  var springs = [];
  var running = false, lastT = 0, dirty = false;

  function measure() {
    var vh = window.innerHeight;
    springs.forEach(function (s) {
      if (!s.near) return;
      var r = s.el.getBoundingClientRect();
      // 0 when the top edge is 10% up from the bottom of the screen,
      // 1 when the middle of the element reaches the middle of the screen
      s.t = clamp01((vh * 0.9 - r.top) / (vh * 0.4 + r.height * 0.5));
    });
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000) || 0.016;
    lastT = now;
    if (dirty) { dirty = false; measure(); }
    var busy = false;
    springs.forEach(function (s) {
      var dx = s.x - s.t;
      if (Math.abs(dx) < 0.0006 && Math.abs(s.v) < 0.002) {
        if (s.x !== s.t) { s.x = s.t; s.v = 0; write(s); }
        return;
      }
      // exact step of a critically damped spring
      var e = Math.exp(-W * dt), c = (s.v + W * dx) * dt;
      s.x = s.t + (dx + c) * e;
      s.v = (s.v - W * c) * e;
      write(s);
      busy = true;
    });
    if (busy || dirty) requestAnimationFrame(frame); else running = false;
  }
  function write(s) {
    s.el.style.setProperty('--zp', s.x.toFixed(4));
    var done = s.x > 0.995;
    if (done !== s.done) { s.done = done; s.el.classList.toggle('zm-done', done); }
  }
  function kick() {
    dirty = true;
    if (!running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); }
  }
  var progEls = doc.querySelectorAll('[data-zm-progress]');
  if (progEls.length && !reduce && hasIO) {
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        springs.forEach(function (s) { if (s.el === e.target) s.near = e.isIntersecting; });
      });
      kick();
    }, { rootMargin: '25% 0px' });
    each(progEls, function (el) {
      var s = { el: el, t: 0, x: 0, v: 0, near: true, done: null };
      springs.push(s); pio.observe(el);
    });
    // start exactly where the page already is (for example after a reload half-way down): no catch-up animation
    measure();
    springs.forEach(function (s) { s.x = s.t; write(s); });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
  } else {
    each(progEls, function (el) { el.classList.add('zm-done'); });
  }

  /* ---------- 3. loops only run on screen ---------- */
  var playEls = doc.querySelectorAll('[data-zm-play], [data-zm-progress]');
  if (playEls.length && hasIO) {
    var lio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('zm-off', !e.isIntersecting); });
    });
    each(playEls, function (el) { lio.observe(el); });
  }

  /* ---------- 4. the port tour ---------- */
  each(doc.querySelectorAll('[data-zm-tour]'), function (tour) {
    var rows = tour.querySelectorAll('.zm-tour-list > li');
    var stage = tour.querySelector('.zm-tour-stage');
    var mv = tour.querySelector('model-viewer');
    var marks = tour.querySelectorAll('.zm-port, .x2-hot');
    if (!rows.length || !stage) return;
    tour.classList.add('zm-on');

    // Where the camera should be for each row. Back ports: swing a little
    // toward the port and look at it. Front row: come all the way round.
    var way = [];
    each(rows, function (r) {
      var x = parseFloat(r.getAttribute('data-x')) || 0;
      way.push(r.getAttribute('data-face') === 'front'
        ? { th: 360, ph: 70, x: 0, z: 0.02, fov: 12 }
        : { th: 180 - x * 450, ph: 72, x: x * 0.7, z: -0.02, fov: 10 });
    });

    var active = -1, near = !hasIO, queued = false, held = -1;

    function setActive(i) {
      if (i === active) return;
      active = i;
      var port = rows[i].getAttribute('data-port');
      each(rows, function (r, n) { r.classList.toggle('is-on', n === i); });
      each(marks, function (m) { m.classList.toggle('is-on', m.getAttribute('data-port') === port); });
      tour.setAttribute('data-face', rows[i].getAttribute('data-face'));
    }
    // f is a row number that can sit between two rows (2.4 = 40% of the way
    // from row 2 to row 3), so the model turns continuously with the scroll.
    // model-viewer eases toward whatever we ask for and can be re-aimed or
    // dragged at any moment.
    function aim(f) {
      if (!mv || !mv.loaded) return;
      var i0 = Math.floor(f), i1 = Math.min(i0 + 1, way.length - 1), t = f - i0, a = way[i0], b = way[i1];
      function mix(k) { return a[k] + (b[k] - a[k]) * t; }
      mv.cameraOrbit = mix('th').toFixed(1) + 'deg ' + mix('ph').toFixed(1) + 'deg auto';
      mv.cameraTarget = mix('x').toFixed(4) + 'm 0.012m ' + mix('z').toFixed(4) + 'm';
      mv.fieldOfView = mix('fov').toFixed(1) + 'deg';
      if (reduce && mv.jumpCameraToGoal) mv.jumpCameraToGoal();
    }
    function update() {
      queued = false;
      if (!near) return;
      // READ: the line rows are compared with is the middle of the screen, or,
      // when the picture is pinned above the list (phones), the middle of the
      // space left under it.
      var vh = window.innerHeight;
      var sr = stage.getBoundingClientRect();
      var stacked = sr.width > tour.clientWidth * 0.8;
      var line = stacked ? sr.bottom + (vh - sr.bottom) / 2 : vh / 2;
      var mids = [];
      each(rows, function (r) { var b = r.getBoundingClientRect(); mids.push(b.top + b.height / 2); });
      var f = 0;
      if (line >= mids[mids.length - 1]) f = mids.length - 1;
      else if (line > mids[0]) {
        for (var i = 0; i < mids.length - 1; i++) {
          if (line >= mids[i] && line < mids[i + 1]) { f = i + (line - mids[i]) / (mids[i + 1] - mids[i]); break; }
        }
      }
      // WRITE
      if (held >= 0) return;                       // a row was just picked by hand: leave it until the next scroll
      setActive(Math.round(f));
      aim(reduce ? Math.round(f) : f);
    }
    function queue() { held = -1; if (!queued) { queued = true; requestAnimationFrame(update); } }

    if (hasIO) {
      new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) queue(); }, { rootMargin: '40% 0px' }).observe(tour);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (mv) mv.addEventListener('load', function () { var h = held; update(); if (h >= 0) aim(h); });

    // Picking a row by hand (mouse or touch) shows that port straight away.
    each(rows, function (r, n) {
      r.addEventListener('click', function () { held = n; setActive(n); aim(n); });
    });
    // The numbered dots on the 3D model are real buttons: they take you to that port's words.
    each(tour.querySelectorAll('.x2-hot'), function (h) {
      h.addEventListener('click', function () {
        var port = h.getAttribute('data-port');
        each(rows, function (r, n) {
          if (r.getAttribute('data-port') !== port) return;
          held = n; setActive(n); aim(n);
          if (r.scrollIntoView) r.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        });
      });
    });
    setActive(0);
    update();
  });
})();

/* ---------- render loop (logo light video, zs-media) ----------
   Markup: [data-zm-loop] > video (muted loop playsinline, no autoplay, sources in data-src).
   Files load and play only while the video is on screen; it pauses when it leaves.
   Reduced motion or no IntersectionObserver: nothing loads, only the poster shows. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var vids = document.querySelectorAll('[data-zm-loop] video');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  function stillOnly() { return mq && mq.matches; }
  function arm(v) {
    v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.getAttribute('data-src'); s.removeAttribute('data-src'); });
    v.muted = true; v.load();
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !stillOnly()) {
        if (v.querySelector('source[data-src]')) arm(v);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (stillOnly()) vids.forEach(function (v) { v.pause(); }); });
})();

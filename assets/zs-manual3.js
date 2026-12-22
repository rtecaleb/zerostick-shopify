/* ==========================================================================
   ZeroStick EXO manual v3 (sections/zs-manual-v3.liquid). PROPOSAL.
   1. Router: shows one page at a time, picked by the address (#start,
      #mk--speed ...). A step id opens its page and scrolls to the step.
   2. Old links: the v2 manual's #p-... addresses forward to the new pages.
   3. Console picker on Start here (PS5 / Xbox / PC), remembered on the device.
   4. Jump chips (one per visible step) and prev / next links per page.
   5. Search: every step, symptom and page title, matched word by word.
   Without JavaScript all pages show one after another and links still work.
   ========================================================================== */
(function () {
  var root = document.querySelector('[data-m3]');
  if (!root) return;
  var pages = [].slice.call(root.querySelectorAll('.m3-page'));
  var order = pages.map(function (p) { return p.id; });
  root.classList.add('is-routed');

  /* ---- 0. sit under the store's sticky header ---- */
  var hdr = document.querySelector('.site-header');
  function measureTop() {
    var t = 0;
    if (hdr && /sticky|fixed/.test(getComputedStyle(hdr).position)) { var r = hdr.getBoundingClientRect(); if (r.top <= 1 && r.bottom > 0) t = Math.min(r.bottom, 200); }  /* only while it is actually stuck at the top */
    root.style.setProperty('--m3-top', Math.round(t) + 'px');
  }
  measureTop(); window.addEventListener('resize', measureTop); window.addEventListener('scroll', measureTop, { passive: true });

  /* ---- 2. old v2 anchors -> new ids ---- */
  var OLD = {
    'p-home': 'home', 'p-guide-setup': 'start', 'p-start-quick-start': 'start', 'p-start-whats-in-the-box': 'start--box',
    'p-start-ports-and-buttons': 'start--front', 'p-start-install-the-app': 'start--app', 'p-start-pair-your-phone': 'start--connect',
    'p-platforms-ps5': 'start', 'p-platforms-xbox': 'start', 'p-platforms-pc': 'start', 'p-platforms-hdmi': 'start--hdmi',
    'p-platforms-power': 'start--console', 'p-app-new-config': 'start--game',
    'p-guide-mk': 'mk', 'p-aim-game-settings': 'mk--game-settings', 'p-aim-check-your-mouse': 'device--dpi', 'p-controls-mappings': 'mk--keys',
    'p-guide-controller': 'controller', 'p-aim-controller-sticks': 'aim--curve',
    'p-guide-aim': 'aim', 'p-aim-mouse': 'aim', 'p-aim-hip-and-ads': 'aim--ads', 'p-aim-smoothing-and-sync': 'aim--smoothing', 'p-aim-how-it-works': 'aim',
    'p-guide-device': 'device', 'p-app-device': 'device', 'p-app-configs': 'device--copy', 'p-app-lights': 'device--colour',
    'p-guide-ai-scripts': 'ai-scripts', 'p-auto-gun-detection': 'ai-scripts', 'p-auto-per-gun-scripts': 'ai-scripts--weapon',
    'p-guide-recoil': 'recoil', 'p-scripts-anti-recoil-lab': 'recoil',
    'p-guide-script-maker': 'scripts', 'p-scripts-explained': 'scripts', 'p-scripts-editor': 'scripts--build', 'p-scripts-library': 'scripts--library',
    'p-scripts-recorder': 'scripts--record', 'p-scripts-share': 'scripts--share', 'p-reference-fair-play': 'scripts--tournament',
    'p-guide-translation': 'translation', 'p-aim-translation': 'translation',
    'p-app-accessibility': 'access', 'p-guide-settings': 'settings', 'p-app-global-settings': 'settings', 'p-app-passthrough': 'settings--passthrough',
    'p-help': 'fix', 'p-help-app-connection': 'fix--app', 'p-help-ps5': 'fix--ps5', 'p-help-xbox': 'fix--xbox', 'p-help-pc': 'fix--pc',
    'p-help-aim-feels-wrong': 'fix--aim', 'p-help-mouse-and-keyboard': 'fix--devices', 'p-help-gun-detection': 'fix--gun',
    'p-help-scripts': 'fix--scripts', 'p-help-get-support': 'fix--contact', 'p-help-reset': 'fix--restarted'
  };
  function mapOld(id) {
    if (OLD[id]) return OLD[id];
    var base = id.split('--')[0];
    if (OLD[base]) return OLD[base];
    if (id.indexOf('p-') === 0) return 'home';
    return id;
  }

  /* ---- 3. console picker ---- */
  var KEY = 'zs-m3-console';
  var picker = root.querySelector('[data-m3-console]');
  function setConsole(c) {
    root.setAttribute('data-console', c);
    try { localStorage.setItem(KEY, c); } catch (e) {}
    if (picker) [].forEach.call(picker.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === c ? 'true' : 'false'); });
    buildJumps();
  }
  if (picker) picker.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (b) setConsole(b.getAttribute('data-c')); });

  /* ---- 4. jump chips + prev/next ---- */
  function buildJumps() {
    pages.forEach(function (p) {
      var nav = p.querySelector('[data-m3-jump]'); if (!nav) return;
      nav.innerHTML = '';
      var n = 0;
      [].forEach.call(p.querySelectorAll('.m3-step'), function (s) {
        var cons = s.getAttribute('data-console'), cur = root.getAttribute('data-console');
        if (cons && cur && cons !== cur) return;
        n++;
        var a = document.createElement('a'); a.href = '#' + s.id; a.textContent = n;
        a.title = (s.querySelector('h2') || {}).textContent || '';
        nav.appendChild(a);
      });
      var chk = p.querySelector('.m3-check');
      if (chk) { var a = document.createElement('a'); a.href = '#' + chk.id; a.textContent = '\u2713'; a.title = 'Check it worked'; nav.appendChild(a); }
    });
  }
  pages.forEach(function (p, i) {
    if (p.id === 'home') return;
    var nav = document.createElement('nav'); nav.className = 'm3-next'; nav.setAttribute('aria-label', 'More pages');
    var prev = pages[i - 1], next = pages[i + 1];
    if (prev) nav.innerHTML += '<a href="#' + prev.id + '"><small>Back</small>' + (prev.getAttribute('data-title') || '') + '</a>';
    if (next) nav.innerHTML += '<a class="next" href="#' + next.id + '"><small>Next</small>' + (next.getAttribute('data-title') || '') + '</a>';
    p.appendChild(nav);
  });

  /* ---- 1. router ---- */
  var chips = [].slice.call(root.querySelectorAll('.m3-chips a'));
  /* chip row: drop the "more" fade/arrow once it is scrolled to the end (or everything fits) */
  var chipRow = root.querySelector('.m3-chips'), chipWrap = root.querySelector('.m3-chipwrap');
  function chipEnd() {
    if (!chipRow) return;
    var end = chipRow.scrollLeft + chipRow.clientWidth >= chipRow.scrollWidth - 4;
    chipRow.classList.toggle('is-end', end); if (chipWrap) chipWrap.classList.toggle('is-end', end);
  }
  if (chipRow) { chipRow.addEventListener('scroll', chipEnd, { passive: true }); window.addEventListener('resize', chipEnd); }
  function route() {
    var id = decodeURIComponent((location.hash || '#home').slice(1)) || 'home';
    var mapped = mapOld(id);
    if (mapped !== id) { history.replaceState(null, '', '#' + mapped); id = mapped; }
    var target = document.getElementById(id);
    var page = target ? (target.classList.contains('m3-page') ? target : target.closest('.m3-page')) : null;
    if (!page) { page = pages[0]; target = null; }
    pages.forEach(function (p) { p.classList.toggle('is-on', p === page); });
    chips.forEach(function (c) { var on = c.getAttribute('href') === '#' + page.id; if (on) { c.setAttribute('aria-current', 'page'); var bar = c.parentNode; bar.scrollLeft = c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2; } else c.removeAttribute('aria-current'); });
    document.title = (page.getAttribute('data-title') || 'Manual') + ' · ZeroStick EXO manual';
    buildJumps();
    chipEnd();
    if (target && target !== page) {
      var cons = target.getAttribute('data-console');
      if (cons && root.getAttribute('data-console') !== cons) setConsole(cons);
      var go = function () { target.scrollIntoView({ block: 'start', behavior: 'instant' }); };
      setTimeout(go, 0);
      if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(go, 50); }, { once: true });
    } else { window.scrollTo({ top: Math.min(window.scrollY, root.offsetTop), behavior: 'instant' }); }
  }
  var saved = 'ps5'; try { saved = localStorage.getItem(KEY) || 'ps5'; } catch (e) {}
  root.setAttribute('data-console', saved);
  if (picker) setConsole(saved);
  window.addEventListener('hashchange', route);
  route();

  /* ---- 5. search ---- */
  var q = root.querySelector('[data-m3-q]'), box = root.querySelector('[data-m3-results]');
  var index = [];
  pages.forEach(function (p) {
    var title = p.getAttribute('data-title') || '';
    index.push({ id: p.id, title: title, where: 'Page', text: p.querySelector('.m3-get') ? p.querySelector('.m3-get').textContent : '' });
    [].forEach.call(p.querySelectorAll('.m3-step, .m3-fix'), function (s) {
      var h = s.querySelector('h2'); if (!h) return;
      index.push({ id: s.id, title: h.textContent.replace(/^(PS5|Xbox|PC)\s+/, '$1: ').trim(), where: title, text: s.textContent });
    });
  });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function search() {
    var words = q.value.toLowerCase().replace(/\+/g, ' + ').split(/\s+/).filter(Boolean);
    if (!words.length) { box.hidden = true; return; }
    var phrase = q.value.toLowerCase().replace(/\s+/g, ' ').trim();
    var needPhrase = /\+/.test(phrase);           /* shortcuts like "1 + 5" must match as written */
    var hits = index.map(function (e) {
      var t = e.title.toLowerCase(), x = (e.text || '').toLowerCase().replace(/\s+/g, ' '), score = 0;
      if (needPhrase) return (t + ' ' + x).indexOf(phrase) > -1 ? { e: e, s: t.indexOf(phrase) > -1 ? 3 : 1 } : null;
      if (t.indexOf(phrase) > -1) score += 5;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (t.indexOf(w) > -1) score += 3; else if (x.indexOf(w) > -1) score += 1; else return null;
      }
      return { e: e, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
    box.innerHTML = hits.length ? hits.map(function (h) {
      return '<a href="#' + h.e.id + '">' + esc(h.e.title) + '<small>' + esc(h.e.where) + '</small></a>';
    }).join('') : '<p>Nothing found. Try another word, or <a href="#fix">Fix a problem</a>.</p>';
    box.hidden = false;
  }
  if (q) {
    q.addEventListener('input', search);
    q.addEventListener('focus', search);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var f = box.querySelector('a'); if (f) { location.hash = f.getAttribute('href'); box.hidden = true; q.blur(); } }
      if (e.key === 'Escape') { box.hidden = true; q.blur(); }
    });
    box.addEventListener('click', function (e) { if (e.target.closest('a')) { box.hidden = true; q.value = ''; } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.m3-search')) box.hidden = true; });
  }
})();

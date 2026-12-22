/* EXO Studio manual and tutorials (sections/zs-studio-manual, zs-studio-tutorials).
   Shows one page at a time by the #address, the Contents button on small
   screens, search, Back / Next, and Copy on scripts. Without JavaScript every
   page shows one after another and all links work. */
(function () {
  var root = document.querySelector('[data-st]');
  if (!root) return;
  var name = root.getAttribute('data-st');
  var pages = [].slice.call(root.querySelectorAll('.m3-page'));
  var nav = root.querySelector('.st-nav'), menu = root.querySelector('.st-menu'), bar = root.querySelector('.m3-bar');
  root.classList.add('is-routed');

  /* sit under the store's sticky header, only while it is stuck at the top */
  var hdr = document.querySelector('.site-header');
  function measure() {
    var t = 0;
    if (hdr && /sticky|fixed/.test(getComputedStyle(hdr).position)) { var r = hdr.getBoundingClientRect(); if (r.top <= 1 && r.bottom > 0) t = Math.min(r.bottom, 200); }
    root.style.setProperty('--m3-top', Math.round(t) + 'px');
    if (bar) root.style.setProperty('--st-navtop', Math.round(bar.getBoundingClientRect().bottom) + 'px');
  }
  measure(); addEventListener('resize', measure); addEventListener('scroll', measure, { passive: true });

  /* contents on phones and tablets */
  function openNav(on) {
    if (!menu) return;
    measure(); nav.classList.toggle('is-open', on); menu.setAttribute('aria-expanded', on ? 'true' : 'false');
    menu.textContent = on ? 'Close' : 'Contents';
    if (on) { var c = nav.querySelector('[aria-current]') || nav.querySelector('a'); if (c) c.focus(); }
  }
  if (menu) menu.addEventListener('click', function () { openNav(menu.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) openNav(false); });
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && menu.getAttribute('aria-expanded') === 'true') { openNav(false); menu.focus(); } });
  document.addEventListener('focusin', function (e) { if (menu && menu.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && e.target !== menu) openNav(false); });

  /* Back / Next */
  pages.forEach(function (p, i) {
    if (!i) return;
    var n = document.createElement('nav'); n.className = 'm3-next'; n.setAttribute('aria-label', 'More pages');
    [[pages[i - 1], 'Back', ''], [pages[i + 1], 'Next', 'next']].forEach(function (x) {
      if (!x[0]) return;
      var a = document.createElement('a'), s = document.createElement('small');
      a.href = '#' + x[0].id; if (x[2]) a.className = x[2];
      s.textContent = x[1]; a.appendChild(s); a.appendChild(document.createTextNode(x[0].getAttribute('data-title'))); n.appendChild(a);
    });
    p.appendChild(n);
  });

  /* one page at a time */
  var links = [].slice.call(nav.querySelectorAll('a')), first = true;
  function route() {
    var id; try { id = decodeURIComponent(location.hash.slice(1)) || 'home'; } catch (e) { id = 'home'; }
    var target = document.getElementById(id), page = target && root.contains(target) ? target.closest('.m3-page') : null;
    if (!page) { if (target && !first) return; page = pages[0]; target = null; }
    pages.forEach(function (p) { p.classList.toggle('is-on', p === page); });
    links.forEach(function (l) { if (l.getAttribute('href') === '#' + page.id) { l.setAttribute('aria-current', 'page'); if (nav.scrollHeight > nav.clientHeight) nav.scrollTop = l.offsetTop - nav.clientHeight / 2; } else l.removeAttribute('aria-current'); });
    if (page.id === 'home') nav.scrollTop = 0;
    document.title = (page.id === 'home' ? '' : page.getAttribute('data-title') + ' \u00b7 ') + name;
    if (target && target !== page) {
      var go = function () { target.scrollIntoView({ block: 'start', behavior: 'instant' }); };
      setTimeout(go, 0);
      if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(go, 50); }, { once: true });
      if (!first) { target.setAttribute('tabindex', '-1'); target.style.outline = 'none'; target.focus({ preventScroll: true }); }
    } else if (!first) {
      scrollTo({ top: Math.min(scrollY, root.getBoundingClientRect().top + scrollY), behavior: 'instant' });
      var h = page.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    first = false;
  }
  addEventListener('hashchange', route); route();

  /* search: pages, topics, problems and every row of every table */
  var q = root.querySelector('[data-st-q]'), box = root.querySelector('[data-st-results]'), index = [];
  function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  pages.forEach(function (p) {
    if (p.id === 'home') return;
    var title = p.getAttribute('data-title');
    index.push({ id: p.id, t: title, w: text(p.querySelector('.m3-crumb')), x: text(p.querySelector('.m3-get')), b: 1 });
    [].forEach.call(p.querySelectorAll('.m3-step, .m3-fix'), function (s) {
      index.push({ id: s.id, t: text(s.querySelector('h2')), w: title, x: text(s), b: 0 });
      [].forEach.call(s.querySelectorAll('.st-dl > div'), function (r) { index.push({ id: s.id, t: text(r.querySelector('dt')), w: title, x: text(r.querySelector('dd')), b: .5 }); });
    });
  });
  function search() {
    var ph = q.value.toLowerCase().replace(/\s+/g, ' ').trim(), words = ph.split(' ').filter(Boolean);
    box.textContent = '';
    if (!words.length) { box.hidden = true; return; }
    var hits = index.map(function (e) {
      var t = e.t.toLowerCase(), x = e.x.toLowerCase(), s = e.b + (t === ph ? 8 : t.indexOf(ph) > -1 ? 5 : 0);
      for (var i = 0; i < words.length; i++) { if (t.indexOf(words[i]) > -1) s += 3; else if (x.indexOf(words[i]) > -1) s += 1; else return null; }
      return { e: e, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
    hits.forEach(function (h) {
      var a = document.createElement('a'), s = document.createElement('small');
      a.href = '#' + h.e.id; a.textContent = h.e.t; s.textContent = h.e.w; a.appendChild(s); box.appendChild(a);
    });
    if (!hits.length) { var p = document.createElement('p'); p.textContent = 'Nothing found. Try another word.'; box.appendChild(p); }
    box.hidden = false;
  }
  if (q) {
    q.addEventListener('input', search);
    q.addEventListener('focus', search);
    root.querySelector('.m3-search').addEventListener('keydown', function (e) {
      var a = [].slice.call(box.querySelectorAll('a')), i = a.indexOf(document.activeElement);
      if (e.key === 'Escape') { box.hidden = true; q.focus(); box.hidden = true; }
      else if (box.hidden) return;
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (a[i + 1]) a[i + 1].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) a[i - 1].focus(); else q.focus(); }
      else if (e.key === 'Enter' && document.activeElement === q && a[0]) a[0].click();
    });
    box.addEventListener('click', function (e) { if (e.target.closest('a')) { box.hidden = true; q.value = ''; } });
    document.addEventListener('focusin', function (e) { if (!e.target.closest('.m3-search')) box.hidden = true; });
    document.addEventListener('click', function (e) { if (!e.target.closest('.m3-search')) box.hidden = true; });
  }

  /* Copy a script */
  [].forEach.call(root.querySelectorAll('[data-st-copy]'), function (b) {
    if (!navigator.clipboard) return;
    b.hidden = false; b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.parentNode.querySelector('code').textContent + '\n').then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and press Ctrl+C'; });
      setTimeout(function () { b.textContent = 'Copy'; }, 3000);
    });
  });
})();

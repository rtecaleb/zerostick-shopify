(function () {
  var groups = document.querySelectorAll('[data-tabs]');
  Array.prototype.forEach.call(groups, function (g) {
    var tabs = Array.prototype.slice.call(g.querySelectorAll('[role=tab]'));
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); pick(n, true); }
      });
    });
    /* a link to #sample-c (any tab's id without "tab-") opens that tab */
    var want = /^#([\w-]+)$/.exec(location.hash);
    var hit = want && document.getElementById('tab-' + want[1]);
    if (hit && tabs.indexOf(hit) > -1) pick(hit, false);
  });
})();

  /* the docs list starts folded on narrow screens */
  var sn = document.querySelector('.zsdd .sidenav');
  if (sn && window.matchMedia('(max-width:900px)').matches) sn.removeAttribute('open');

/* phones: stacked table rows carry their column name (mobile audit 2026-12-15) */
(function () {
  document.querySelectorAll('.zsdd .tbl').forEach(function (t) {
    var hs = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    if (!hs.length) return;
    t.classList.add('has-labels');
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (td, i) { if (hs[i]) td.setAttribute('data-label', hs[i]); });
    });
  });
})();

/* a Copy button on every code box; it reads out "Copied" */
(function () {
  if (!navigator.clipboard) return;
  document.querySelectorAll('.zsdd pre[data-copy]').forEach(function (p) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'codebox';
    p.parentNode.insertBefore(box, p);
    box.appendChild(p);
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.setAttribute('aria-label', 'Copy ' + (p.getAttribute('data-file') || 'this code'));
    b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(p.textContent).then(function () {
        b.textContent = 'Copied'; b.classList.add('ok');
        setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1600);
      }, function () { b.textContent = 'Press Ctrl+C'; getSelection().selectAllChildren(p); });
    });
    box.appendChild(b);
  });
})();

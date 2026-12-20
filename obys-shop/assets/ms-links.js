/* MS Grids: the three piece rows (contents list and grid entries) open their piece. Rows are built by the bundle, so watch for them. */
(function () {
  var base = (document.querySelector('script[src*="ms-links.js"]').getAttribute('src') || '').replace(/assets\/ms-links\.js.*$/, '');
  fetch(base + 'assets/ms-data.json?v=1221i').then(function (r) { return r.json(); }).then(function (D) {
    var keys = Object.keys(D.links);
    function wire() {
      document.querySelectorAll('.intro__entry:not([data-ms]), .grid-entry:not([data-ms])').forEach(function (row) {
        var t = (row.textContent || '').replace(/\s+/g, ' ');
        var k = keys.filter(function (k) { return t.indexOf(k) !== -1; })[0];
        row.setAttribute('data-ms', k ? '1' : '0'); if (!k) return;
        row.style.cursor = 'pointer'; row.setAttribute('role', 'link'); row.setAttribute('tabindex', '0');
        var go = function () { location.href = D.links[k]; };
        row.addEventListener('click', go); row.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      });
    }
    wire(); new MutationObserver(wire).observe(document.documentElement, { childList: true, subtree: true });
  });
})();

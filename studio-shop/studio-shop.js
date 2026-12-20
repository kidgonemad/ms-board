/* MS Studio shop layer, S&P look: the buy panel on piece pages (follows Next.js client navigation), the bag page, letter-rise headings. */
(function () {
  var C = window.msDemoCart; if (!C) return;
  var ROOT = C.root, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BY = {}; Object.keys(C.catalog).forEach(function (id) { var v = C.catalog[id]; (BY[v.handle] = BY[v.handle] || []).push({ id: id, size: v.variant_title, price: v.price, ok: v.available, title: v.product_title }); });
  // ---------- letter rise for [data-rise] headings ----------
  function rise(scope) {
    $$('[data-rise]', scope).forEach(function (h) {
      if (h._r) return; h._r = 1; var i = 0;
      h.innerHTML = h.textContent.split(' ').map(function (w) { return '<span class="s-w">' + w.split('').map(function (c) { return '<span class="s-c" style="--i:' + (i++) + '">' + esc(c) + '</span>'; }).join('') + '</span>'; }).join(' ');
    });
    requestAnimationFrame(function () { document.documentElement.classList.add('s-in'); });
  }
  // ---------- the buy panel ----------
  var panel, cur = null, picked = null;
  function handleNow() { var m = location.pathname.match(/\/products\/([\w-]+)\/?$/); return m && BY[m[1]] ? m[1] : null; }
  function drawPanel() {
    var h = handleNow();
    if (!h) { if (panel) panel.classList.remove('is-on'); cur = null; return; }
    if (!panel) { panel = document.createElement('aside'); panel.className = 's-buy'; panel.setAttribute('aria-label', 'Add to bag'); document.body.appendChild(panel); panel.addEventListener('click', onClick); }
    if (h !== cur) { cur = h; picked = null; }
    var vs = BY[h], one = vs.length === 1 && !vs[0].size, n = C.cart().item_count, any = vs.some(function (v) { return v.ok; });
    if (one && vs[0].ok) picked = vs[0].id;
    panel.innerHTML =
      '<div class="s-buy__top"><span class="s-mono">Add to bag</span><a class="s-pill s-pill--ghost" href="' + ROOT + 'cart/">Bag (' + n + ')</a></div>' +
      '<div class="s-buy__name">' + esc(vs[0].title) + '</div><div class="s-buy__row"><span class="s-mono">' + (one ? 'One size' : 'Size') + '</span><span class="s-buy__price">' + C.money(vs[0].price) + '</span></div>' +
      '<i class="s-rule"></i>' +
      (one ? '' : '<div class="s-buy__sizes">' + vs.map(function (v) { return '<button type="button" class="s-size' + (v.ok ? '' : ' is-out') + (picked === v.id ? ' is-on' : '') + '" data-v="' + v.id + '"' + (v.ok ? '' : ' disabled aria-disabled="true"') + '>' + esc(v.size) + '</button>'; }).join('') + '</div>') +
      '<button type="button" class="s-pill s-pill--add" data-add' + (any ? '' : ' disabled') + '>' + (any ? (picked || one ? 'Add to bag' : 'Pick a size') : 'Sold out') + '</button>' +
      '<p class="s-buy__msg s-mono" data-msg></p>';
    // wait for the site's black loading screen (mounts a moment after this script) to fade before the panel slides in
    (function show() {
      var pl = document.querySelector('[class*="Preloader_root"]'), now = performance.now();
      if (pl) window.__msPLseen = 1;
      var busy = pl && getComputedStyle(pl).display !== 'none' && +getComputedStyle(pl).opacity > 0.05;
      if (busy || (!window.__msPLseen && now < 1500)) return setTimeout(show, 120);
      setTimeout(function () { if (cur === h) panel.classList.add('is-on'); }, window.__msPLseen && now < 8000 ? 250 : 0);
    })();
  }
  function onClick(e) {
    var s = e.target.closest('[data-v]'); if (s && !s.disabled) { picked = s.getAttribute('data-v'); drawPanel(); return; }
    var a = e.target.closest('[data-add]'); if (!a || a.disabled) return;
    var msg = panel.querySelector('[data-msg]');
    if (!picked) { msg.textContent = 'Pick a size first'; panel.classList.remove('is-shake'); void panel.offsetWidth; panel.classList.add('is-shake'); return; }
    var err = C.add(picked, 1); drawPanel(); panel.querySelector('[data-msg]').innerHTML = err ? esc(err.description) : 'Added. <a href="' + ROOT + 'cart/">See the bag</a>';
  }
  // Next.js moves between pages without reloading: watch history
  ['pushState', 'replaceState'].forEach(function (k) { var o = history[k]; history[k] = function () { var r = o.apply(this, arguments); setTimeout(drawPanel, 60); return r; }; });
  addEventListener('popstate', function () { setTimeout(drawPanel, 60); });
  document.addEventListener('ms-bag', function () { var b = panel && panel.querySelector('.s-pill--ghost'); if (b) b.textContent = 'Bag (' + C.cart().item_count + ')'; });
  // ---------- bag page ----------
  function bag() {
    var box = document.querySelector('[data-bagpage]'); if (!box) return;
    function draw() {
      var c = C.cart(), h = '';
      if (!c.items.length) h = '<div class="s-empty"><span class="s-mono">Your bag is empty</span><a class="s-pill" href="' + ROOT + 'cases/">See the pieces</a></div>';
      c.items.forEach(function (it, i) {
        h += '<div class="s-line"><span class="s-mono s-line__i">' + ('00' + (i + 1)).slice(-3) + '</span><a class="s-line__img" href="' + it.url + '"><img src="' + it.image + '" alt=""></a>' +
          '<div class="s-line__meta"><a class="s-line__name" href="' + it.url + '">' + esc(it.product_title) + '</a><span class="s-mono">' + (it.variant_title ? 'Size ' + esc(it.variant_title) : 'One size') + '</span>' +
          '<span class="s-qty s-mono"><button data-q="' + (i + 1) + ':' + (it.quantity - 1) + '" aria-label="One less">&minus;</button><b>' + it.quantity + '</b><button data-q="' + (i + 1) + ':' + (it.quantity + 1) + '" aria-label="One more">+</button><button class="s-rm" data-q="' + (i + 1) + ':0">Remove</button></span></div>' +
          '<span class="s-line__price">' + C.money(it.final_line_price) + '</span></div><i class="s-rule"></i>';
      });
      box.innerHTML = h;
      $$('[data-total]').forEach(function (t) { t.textContent = C.money(c.total_price); });
      document.documentElement.classList.toggle('is-empty', !c.items.length);
    }
    box.addEventListener('click', function (e) { var q = e.target.closest('[data-q]'); if (!q) return; e.preventDefault(); var a = q.getAttribute('data-q').split(':'); C.change(+a[0], +a[1]); draw(); });
    draw();
  }
  function ready() { rise(document); bag(); drawPanel(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

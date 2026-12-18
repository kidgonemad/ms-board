/* Demo cart: stands in for Shopify's cart on a static copy of the theme. The bag lives in this browser (localStorage).
   Placeholders filled by shop_demo.py: /ms-board/studio-shop/ (base path ending in /), {"48390864929076": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "S", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864961844": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "M", "price": 14588, "available": false, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864994612": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "L", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48101358960948": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "XS", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101358993716": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "S", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359026484": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "M", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359059252": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "L", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48161218265396": {"product_title": "'THR0UGH THE WIRE' CUFF", "variant_title": null, "price": 5088, "available": true, "handle": "bracelet", "image": "/ms-board/studio-shop/store/bracelet-1.png?v=1", "url": "/ms-board/studio-shop/products/bracelet/"}} (variant id -> line data). */
(function () {
  var ROOT = '/ms-board/studio-shop/', CAT = {"48390864929076": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "S", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864961844": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "M", "price": 14588, "available": false, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864994612": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "L", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48101358960948": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "XS", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101358993716": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "S", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359026484": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "M", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359059252": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "L", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48161218265396": {"product_title": "'THR0UGH THE WIRE' CUFF", "variant_title": null, "price": 5088, "available": true, "handle": "bracelet", "image": "/ms-board/studio-shop/store/bracelet-1.png?v=1", "url": "/ms-board/studio-shop/products/bracelet/"}}, KEY = 'ms-demo-bag:' + ROOT;
  window.Shopify = window.Shopify || {}; Shopify.routes = { root: ROOT };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return window.__msBag || []; } }
  function save(b) { window.__msBag = b; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {} }
  function cart() {
    var items = load().filter(function (l) { return CAT[l.id]; }).map(function (l) {
      var c = CAT[l.id]; return { id: +l.id, variant_id: +l.id, quantity: l.quantity, product_title: c.product_title, title: c.product_title,
        variant_title: c.variant_title, price: c.price, final_price: c.price, line_price: c.price * l.quantity, final_line_price: c.price * l.quantity,
        image: c.image, url: c.url, handle: c.handle };
    });
    var n = 0, t = 0; items.forEach(function (i) { n += i.quantity; t += i.final_line_price; });
    return { token: 'demo', items: items, item_count: n, total_price: t, items_subtotal_price: t, currency: 'CAD', note: null };
  }
  function add(id, q) {
    if (!CAT[id]) return { status: 404, message: 'Not found', description: 'That piece is not in the demo.' };
    if (!CAT[id].available) return { status: 422, message: 'Cart Error', description: 'This size is sold out.' };
    var b = load(), l = b.filter(function (x) { return x.id == id; })[0];
    if (l) l.quantity += q; else b.push({ id: String(id), quantity: q }); save(b); return null;
  }
  function change(line, q) { var b = load(); if (b[line - 1]) { if (q > 0) b[line - 1].quantity = q; else b.splice(line - 1, 1); } save(b); }
  window.msDemoCart = { cart: cart, add: add, change: change };
  function json(o, s) { return Promise.resolve(new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json' } })); }
  var real = window.fetch && window.fetch.bind(window);
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || '', p;
    try { p = new URL(u, location.href).pathname; } catch (e) { p = ''; }
    var m = p.match(/\/cart(\/add|\/change|\/update|\/clear)?(\.js|\.json)$/);
    if (!m) return real(input, init);
    var body = {}; try { body = JSON.parse((init && init.body) || '{}'); } catch (e) {}
    var kind = m[1] || '';
    if (kind === '/add') {
      var list = body.items || [{ id: body.id, quantity: body.quantity || 1 }], err = null;
      list.forEach(function (it) { err = err || add(it.id, +it.quantity || 1); });
      if (err) return json(err, err.status);
      refresh(); return json({ items: cart().items });
    }
    if (kind === '/change') { change(+body.line, +body.quantity); refresh(); return json(cart()); }
    if (kind === '/clear') { save([]); refresh(); return json(cart()); }
    return json(cart());
  };
  function refresh() {
    var n = cart().item_count;
    document.querySelectorAll('[data-bag-count]').forEach(function (e) { e.textContent = n > 0 ? n : ''; e.setAttribute('data-n', n); });
    document.querySelectorAll('[data-demo-n]').forEach(function (e) { e.textContent = n; });
  }
  function money(c) { var v = (c / 100).toFixed(2); return '$' + (v.slice(-3) === '.00' ? v.slice(0, -3) : v); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // the cart page: ?add=<variant id> adds then shows the bag; the lines are drawn in the theme's cart markup
  function drawCartPage() {
    var box = document.querySelector('.cart__in'); if (!box) return;
    var c = cart();
    if (!c.items.length) { box.innerHTML = '<div class="cart__empty" style="width:100%"><span>Your bag is empty.</span><a href="' + ROOT + '" style="color:var(--mute);font-size:14px">Continue shopping</a></div>'; return; }
    var h = '<div class="cart__col">';
    c.items.forEach(function (it, i) {
      h += '<div class="line"><a href="' + it.url + '"><img src="' + it.image + '" alt="' + esc(it.product_title) + '"></a><div class="line__meta"><span>' + esc(it.product_title) + '</span>' +
        (it.variant_title ? '<span style="color:var(--mute)">' + esc(it.variant_title) + '</span>' : '') +
        '<div class="line__qty"><button type="button" data-q="' + (i + 1) + ':' + (it.quantity - 1) + '" aria-label="One less">&minus;</button><span style="min-width:3ch;text-align:center;display:inline-block">' + it.quantity + '</span><button type="button" data-q="' + (i + 1) + ':' + (it.quantity + 1) + '" aria-label="One more">+</button> <a href="#" data-q="' + (i + 1) + ':0">Remove</a></div></div><span>' + money(it.final_line_price) + '</span></div>';
    });
    h += '</div><div class="cart__col"><div class="sum"><div class="sum__row"><span>Subtotal</span><span>' + money(c.total_price) + '</span></div><a class="btn" href="' + ROOT + 'checkout/" style="display:block;text-align:center">Checkout (demo)</a>' +
      '<p style="color:var(--mute);font-size:12px;margin-top:12px;text-transform:none">Demo copy. Your bag stays in this browser; nothing is charged.</p></div></div>';
    box.innerHTML = h;
  }
  document.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('[data-q]'); if (!q) return; e.preventDefault();
    var a = q.getAttribute('data-q').split(':'); change(+a[0], +a[1]); refresh(); drawCartPage();
  });
  function banner() {
    var b = document.createElement('div'); b.setAttribute('data-demo-banner', '');
    b.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:2147483000;background:#111;color:#eee;font:500 11px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.04em;padding:7px 12px;border-radius:99px;box-shadow:0 2px 10px rgba(0,0,0,.35);white-space:nowrap;text-transform:uppercase';
    b.innerHTML = 'Demo, not the live store &middot; <a href="' + ROOT + 'cart/" style="color:#fff;text-decoration:underline">Bag (<span data-demo-n>0</span>)</a>';
    document.body.appendChild(b);
  }
  var qs = new URLSearchParams(location.search);
  if (qs.get('add')) { add(qs.get('add'), 1); history.replaceState(null, '', location.pathname); }
  function ready() { banner(); refresh(); drawCartPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

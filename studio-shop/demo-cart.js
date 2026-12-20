/* Demo cart engine: stands in for Shopify's cart on a static copy of a design. The bag lives in this browser (localStorage).
   Each design draws its own bag from msDemoCart.cart() and redraws on the 'ms-bag' event.
   Placeholders filled by shop_demo.py: /ms-board/studio-shop/ (base path ending in /), {"48390864929076": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "S", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864961844": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "M", "price": 14588, "available": false, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864994612": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "L", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48101358960948": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "XS", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101358993716": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "S", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359026484": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "M", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359059252": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "L", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48161218265396": {"product_title": "'THR0UGH THE WIRE' CUFF", "variant_title": null, "price": 5088, "available": true, "handle": "bracelet", "image": "/ms-board/studio-shop/store/bracelet-1.png?v=1", "url": "/ms-board/studio-shop/products/bracelet/"}} (variant id -> line data). */
(function () {
  var ROOT = '/ms-board/studio-shop/', CAT = {"48390864929076": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "S", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864961844": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "M", "price": 14588, "available": false, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48390864994612": {"product_title": "'BULLETPROOF' SWEATER", "variant_title": "L", "price": 14588, "available": true, "handle": "bulletproof-sweater", "image": "/ms-board/studio-shop/store/bulletproof-sweater-1.png?v=1", "url": "/ms-board/studio-shop/products/bulletproof-sweater/"}, "48101358960948": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "XS", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101358993716": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "S", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359026484": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "M", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48101359059252": {"product_title": "SLAYR SWEATS 'ASH' V2", "variant_title": "L", "price": 20688, "available": false, "handle": "slayr-sweats-ash-v2-samples-copy-1", "image": "/ms-board/studio-shop/store/slayr-sweats-ash-v2-samples-copy-1-1.png?v=1", "url": "/ms-board/studio-shop/products/slayr-sweats-ash-v2-samples-copy-1/"}, "48161218265396": {"product_title": "'THR0UGH THE WIRE' CUFF", "variant_title": null, "price": 5088, "available": true, "handle": "bracelet", "image": "/ms-board/studio-shop/store/bracelet-1.png?v=1", "url": "/ms-board/studio-shop/products/bracelet/"}}, KEY = 'ms-demo-bag:' + ROOT;
  window.Shopify = window.Shopify || {}; Shopify.routes = { root: ROOT };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || window.__msBag || []; } catch (e) { return window.__msBag || []; } }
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
    if (l) l.quantity += (q || 1); else b.push({ id: String(id), quantity: q || 1 }); save(b); refresh(); return null;
  }
  function change(line, q) { var b = load(); if (b[line - 1]) { if (q > 0) b[line - 1].quantity = q; else b.splice(line - 1, 1); } save(b); refresh(); }
  function money(c) { var v = (c / 100).toFixed(2); return '$' + (v.slice(-3) === '.00' ? v.slice(0, -3) : v); }
  function refresh() {
    var c = cart();
    document.querySelectorAll('[data-demo-n],[data-bag-n]').forEach(function (e) { e.textContent = c.item_count; });
    try { document.dispatchEvent(new CustomEvent('ms-bag', { detail: c })); } catch (e) {}
  }
  window.msDemoCart = { cart: cart, add: add, change: change, money: money, catalog: CAT, root: ROOT };
  function banner() {
    var b = document.createElement('div'); b.setAttribute('data-demo-banner', '');
    b.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:2147483000;background:#111;color:#eee;font:500 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.06em;padding:6px 11px;border-radius:99px;box-shadow:0 2px 10px rgba(0,0,0,.35);white-space:nowrap;text-transform:uppercase;pointer-events:none';
    b.textContent = 'Demo, not the live store';
    document.body.appendChild(b);
  }
  var qs = new URLSearchParams(location.search);
  if (qs.get('add')) { add(qs.get('add'), 1); history.replaceState(null, '', location.pathname); }
  function ready() { refresh(); }  // no demo banner (user asked)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

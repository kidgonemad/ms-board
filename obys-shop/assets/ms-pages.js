/* MS Grids shop pages: reveals on scroll, size pick and Add to Bag, the bag page. Uses msDemoCart (demo-cart.js). */
(function () {
  function fmt(c) { var v = (c / 100).toFixed(2); return v.slice(-3) === '.00' ? v.slice(0, -3) : v; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/'/g, '\u2019'); }
  function nice(t) { return t.replace(/'/g, '\u2019').split(' ').map(function (w) { return w.replace(/^(\W?)(\w)(.*)$/, function (m, a, b, c) { return a + b.toUpperCase() + c.toLowerCase(); }); }).join(' '); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-on'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function watch(root) {
    (root || document).querySelectorAll('.o-in:not(.is-on),.o-pic:not(.is-on)').forEach(function (el) { io ? io.observe(el) : el.classList.add('is-on'); });
  }
  function ready() {
    // first screen climbs in a beat after load, then the rest on scroll
    setTimeout(function () { watch(); }, 120);
    var buy = document.querySelector('[data-buy]');
    if (buy) {
      var pick = buy.getAttribute('data-only'), msg = buy.querySelector('[data-msg]'), btn = buy.querySelector('[data-add]');
      buy.querySelectorAll('[data-size]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.classList.contains('is-out')) { say('Size ' + b.textContent + ' is sold out.'); return; }
          buy.querySelectorAll('[data-size]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
          pick = b.getAttribute('data-size'); say('Size ' + b.textContent + '.');
        });
      });
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-out')) { say('Sold out for now.'); return; }
        if (!pick) { say('Pick a size first.'); return; }
        var err = msDemoCart.add(pick, 1);
        if (err) { say(err.description); return; }
        say('Added. <a href="' + msDemoCart.root + 'cart/">See the bag (' + msDemoCart.cart().item_count + ')</a>', true);
      });
      function say(t, ok) { msg.innerHTML = t; msg.classList.toggle('is-ok', !!ok); }
    }
    var lines = document.querySelector('[data-bagpage]');
    if (lines) { draw(); document.addEventListener('ms-bag', draw); }
    function draw() {
      var c = msDemoCart.cart(), h = '';
      document.querySelector('[data-bagwrap]').classList.toggle('is-empty', !c.items.length);
      if (!c.items.length) h = '<div class="o-empty o-in"><i class="o-rule"></i><span class="o-l"><i>The bag is empty. <a href="' + msDemoCart.root + 'collections/all/">See all pieces</a></i></span></div>';
      c.items.forEach(function (it, k) {
        var n = k + 1;
        h += '<div class="o-line o-in"><i class="o-rule"></i><span class="o-n"><span class="o-l"><i>' + (n < 10 ? '0' : '') + n + '</i></span></span>' +
          '<a class="o-line__img" href="' + it.url + '"><img src="' + it.image + '" alt=""></a>' +
          '<div class="o-line__t"><a href="' + it.url + '"><span class="o-l"><i>' + esc(nice(it.product_title)) + '</i></span></a>' +
          '<span class="o-l" style="color:var(--quiet)"><i>' + (it.variant_title ? 'Size ' + esc(it.variant_title) : 'One size') + '</i></span>' +
          '<div class="o-line__q"><button type="button" data-q="' + n + ':' + (it.quantity - 1) + '" aria-label="One less">(−)</button><b>' + it.quantity + '</b>' +
          '<button type="button" data-q="' + n + ':' + (it.quantity + 1) + '" aria-label="One more">(+)</button><button type="button" data-q="' + n + ':0">Remove</button></div></div>' +
          '<span class="o-v"><span class="o-l"><i>' + fmt(it.final_line_price) + '</i></span></span></div>';
      });
      lines.innerHTML = h;
      document.querySelector('[data-total]').textContent = fmt(c.total_price);
      lines.querySelectorAll('[data-q]').forEach(function (b) {
        b.addEventListener('click', function () { var a = b.getAttribute('data-q').split(':'); msDemoCart.change(+a[0], +a[1]); });
      });
      lines.querySelectorAll('.o-in').forEach(function (el) { el.classList.add('is-on'); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

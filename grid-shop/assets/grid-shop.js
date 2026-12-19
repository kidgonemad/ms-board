/* MS Grid shop pages: Bram-style tiles, rolling labels, big name reveal, fold-out page exits. Uses gsap, SplitType, Lenis and the demo cart. */
(function () {
  var C = window.msDemoCart, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var setH = function () { document.documentElement.style.setProperty('--app-height', innerHeight + 'px'); }; setH(); addEventListener('resize', setH);
  if (window.Lenis && !reduced) { var lenis = new Lenis({ duration: 1.2, easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }, smoothTouch: false });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // a rolling label: the same words twice in a clip; on hover the first rolls up and the second takes its place
  function roll(t) { return '<span class="clip-reg"><span class="text-reg" text-split>' + esc(t) + '</span><span class="text-reg" text-split>' + esc(t) + '</span></span>'; }
  window.msRoll = roll;
  function split(scope) { if (window.SplitType) new SplitType($$('[text-split]', scope).filter(function (e) { return !e.querySelector('.char'); }), { types: 'words, chars', tagName: 'span' }); }
  function setLabel(tile, t) { var c = tile.querySelector('.clip-reg'); if (!c) return; c.outerHTML = roll(t); split(tile); }
  function hover(scope) {
    $$('.g-tile', scope).forEach(function (el) {
      if (el._h) return; el._h = 1;
      el.addEventListener('mouseenter', function () { var ch = $$('.text-reg .char', el); if (window.gsap) gsap.fromTo(ch, { yPercent: 0 }, { yPercent: -100, stagger: { amount: .3 }, duration: .6, ease: 'power3.inOut', overwrite: true }); });
      el.addEventListener('mouseleave', function () { var ch = $$('.text-reg .char', el); if (window.gsap) gsap.set(ch, { yPercent: 0, overwrite: true }); });
    });
  }
  // page exit: the other tiles fold down, the words drop, then we go
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.g-tile[href]'); if (!a || e.metaKey || e.ctrlKey || a.target === '_blank' || a.getAttribute('href').charAt(0) === '#' || reduced || !window.gsap) return;
    e.preventDefault(); var tiles = $$('.g-tile'), url = a.href;
    gsap.to('.g-name .char, .text-reg', { yPercent: 60, opacity: 0, duration: .5, ease: 'power4.inOut' });
    gsap.to(tiles, { scaleY: 0, stagger: { amount: .25, from: tiles.indexOf(a) }, duration: .7, ease: 'power4.inOut' });
    setTimeout(function () { location.href = url; }, 850);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  // entrance: name rises letter by letter, tiles grow up from their base, labels rise in
  function enter() {
    split(document); hover(document);
    if (reduced || !window.gsap) { document.documentElement.classList.add('g-in'); return; }
    var tiles = $$('.g-tile'), name = $$('.g-name .char');
    gsap.set(tiles, { scaleY: 0, transformOrigin: '50% 100%' }); gsap.set(name, { yPercent: 110 }); gsap.set($$('.g-tile .char'), { yPercent: 100 });
    document.documentElement.classList.add('g-in');
    gsap.to(name, { yPercent: 0, duration: 1.2, stagger: { amount: .35 }, ease: 'power3.inOut' });
    gsap.to(tiles, { scaleY: 1, duration: 1, stagger: { amount: .3 }, ease: 'power3.inOut', delay: .55 });
    gsap.to($$('.g-tile .char'), { yPercent: 0, duration: .8, stagger: { amount: .4 }, ease: 'power3.inOut', delay: 1.05 });
  }
  // ---------- product page ----------
  function product() {
    var box = document.querySelector('[data-buy]'); if (!box) return;
    var picked = box.getAttribute('data-only') || null, add = box.querySelector('[data-add]');
    $$('[data-size]', box).forEach(function (t) {
      t.addEventListener('click', function (e) { e.preventDefault(); if (t.classList.contains('is-out')) return;
        $$('[data-size]', box).forEach(function (x) { x.classList.toggle('is-on', x === t); }); picked = t.getAttribute('data-size'); setLabel(add, 'Add to bag'); });
    });
    add && add.addEventListener('click', function (e) {
      e.preventDefault(); if (add.classList.contains('is-out')) return;
      if (!picked) { setLabel(add, 'Pick a size first'); if (window.gsap) gsap.fromTo($$('[data-size]:not(.is-out)', box), { x: -4 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; }
      var err = C.add(picked, 1); setLabel(add, err ? err.description : 'Added. Add another?');
      if (!err && window.gsap) gsap.fromTo('[data-bag-tile] .g-tile__bg', { backgroundColor: 'rgba(255,255,255,.35)' }, { backgroundColor: 'rgba(255,255,255,.08)', duration: 1.2 });
    });
  }
  // ---------- bag page ----------
  function bag() {
    var box = document.querySelector('[data-bagpage]'); if (!box) return;
    function draw() {
      var c = C.cart(), h = '';
      if (!c.items.length) h = '<a class="g-tile g-tile--line g-tile--empty" href="' + C.root + 'collections/all/"><span class="g-tile__bg"></span><span class="g-tile__k">Your bag is empty</span>' + roll('See all pieces') + '</a>';
      c.items.forEach(function (it, i) {
        h += '<div class="g-tile g-tile--line"><span class="g-tile__bg"></span><a class="g-line__img" href="' + it.url + '"><img src="' + it.image + '" alt=""></a>' +
          '<div class="g-line__meta"><a href="' + it.url + '" class="g-line__name">' + esc(it.product_title) + '</a><span class="g-tile__k">' + (it.variant_title ? 'Size ' + esc(it.variant_title) : 'One size') + '</span>' +
          '<span class="g-qty"><button data-q="' + (i + 1) + ':' + (it.quantity - 1) + '" aria-label="One less">&minus;</button><b>' + it.quantity + '</b><button data-q="' + (i + 1) + ':' + (it.quantity + 1) + '" aria-label="One more">+</button><button class="g-rm" data-q="' + (i + 1) + ':0">Remove</button></span></div>' +
          '<span class="g-line__price">' + C.money(it.final_line_price) + '</span></div>';
      });
      box.innerHTML = h;
      var tot = document.querySelector('[data-total]'); if (tot) tot.textContent = C.money(c.total_price);
      document.documentElement.classList.toggle('is-empty', !c.items.length);
      split(box); hover(box);
    }
    box.addEventListener('click', function (e) { var q = e.target.closest('[data-q]'); if (!q) return; e.preventDefault(); var a = q.getAttribute('data-q').split(':'); C.change(+a[0], +a[1]); draw(); });
    draw();
  }
  function ready() { product(); bag(); enter(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

/* MS Grids, phone layout. The site itself is desktop-only; under 1200px (or on touch) the bundle calls window.msPhone()
   and this builds a stacked page in the same language: the modular MS preloader, the ruled record, photos opening from the
   middle, the big words letter by letter, about, and the modular word again at the end. Data: assets/ms-data.json. */
(function () {
  var me = document.currentScript, BASE = me.getAttribute('src').replace(/assets\/ms-phone\.js.*$/, '');
  var root = null, io = null, D = null, built = false;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // a line that climbs out of its mask
  function line(t, cls) { return '<span class="mp-l' + (cls ? ' ' + cls : '') + '"><i>' + esc(t) + '</i></span>'; }
  function word(t, cls) { var i = 0; return '<span class="mp-w ' + (cls || '') + '">' + [].map.call(t, function (c) { return '<span class="mp-ch" style="--k:' + (i++) + '"><i>' + (c === ' ' ? '&nbsp;' : esc(c)) + '</i></span>'; }).join('') + '</span>'; }
  function modules(box, W, H) {
    box.innerHTML = ''; var k = 0;
    D.modules.forEach(function (m) {
      var x = Math.round(m.x / 1296 * W), x2 = Math.round((m.x + m.w) / 1296 * W), y = Math.round(m.y / 273 * H), y2 = Math.round((m.y + m.h) / 273 * H);
      var i = el('i'); i.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + (x2 - x) + 'px;height:' + (y2 - y) + 'px;--k:' + (k++); box.appendChild(i);
    });
  }
  // the desktop's elastic word: each letter widens or narrows by its distance from a focus point, the bands bend toward it
  function warp(box, W, H, fx, fy, sp) {
    var els = box.children; if (!els.length) return;
    var LT = [{ l: 'M', a: 0, b: 660 / 1296 }, { l: 'S', a: 676 / 1296, b: 1 }], gap = 16 / 1296;
    var ds = LT.map(function (L) { return Math.hypot((L.a + L.b) / 2 - fx, .5 - fy); }), av = (ds[0] + ds[1]) / 2;
    var f = function (d) { return Math.max(.15, 1 + 1.6 * sp * (d - av)); };
    var w0 = (LT[0].b - LT[0].a) * f(ds[0]), g = gap * f(ds[0]), w1 = (LT[1].b - LT[1].a) * f(ds[1]), tot = w0 + g + w1;
    var box2 = { M: [0, w0 / tot * W], S: [(w0 + g) / tot * W, W] };
    var t = 1.4 * sp, n = 1 / (1 + t), r = Math.min(.999, Math.max(.001, fy));
    var vy = function (e) { return e <= r ? r * Math.pow(e / r, n) : r + (1 - r) * (1 - Math.pow((1 - e) / (1 - r), n)); };
    D.modules.forEach(function (m, k) {
      var L = m.l === 'M' ? LT[0] : LT[1], bx = box2[m.l], lw = (L.b - L.a) * 1296;
      var x = Math.round(bx[0] + (m.x - L.a * 1296) / lw * (bx[1] - bx[0])), x2 = Math.round(bx[0] + (m.x + m.w - L.a * 1296) / lw * (bx[1] - bx[0]));
      var y = Math.round(vy(m.y / 273) * H), y2 = Math.round(vy((m.y + m.h) / 273) * H), e = els[k];
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = (x2 - x) + 'px'; e.style.height = (y2 - y) + 'px';
    });
  }
  function build() {
    var rows = D.rows, pics = D.pictures, L = D.links;
    root = el('div', 'mp'); root.setAttribute('data-ms-phone', '');
    // preloader: the ground, the modular word rising, then everything lifts away
    var pre = el('div', 'mp-pre'); var pw = el('div', 'mp-pre__word'); pre.appendChild(pw);
    // fixed corners, as the desktop title ends up
    var head = el('div', 'mp-head', '<a href="' + BASE + '" aria-label="Manifested Studios"><span class="mp-ch"><i style="--k:0"><span class="ms-logo"></span></i></span></a><span>' + word('26') + '</span>');
    var h = '';
    h += '<section class="mp-intro"><p class="mp-meta">' + line('Manifested Studios® × Made in Canada') + '</p>' +
         '<p class="mp-meta">' + line('The Record — 2026. 8 pieces, 18 entries.') + line('Cut by hand, filed on record.', 'mp-quiet') + '</p>' +
         '<div class="mp-list">' + rows.map(function (r) {
           var k = r.title[0].replace(/:$/, ''), href = L[k];
           return '<' + (href ? 'a href="' + href + '"' : 'div') + ' class="mp-row mp-in"><span class="mp-n">' + line(r.n) + '</span><span class="mp-t">' + r.title.map(function (t) { return line(t); }).join('') + '</span><span class="mp-time">' + line(r.time) + '</span><i class="mp-rule"></i></' + (href ? 'a' : 'div') + '>';
         }).join('') + '</div><p class="mp-hint">' + line('Scroll to the record') + '</p></section>';
    // the entries with their photos; the first is the film
    var ents = [{ n: '00', title: D.film.title, time: D.film.time, film: true }].concat(rows.slice(0, pics.length - 1));
    var shapes = ['full', 'right', 'left', 'half', 'full', 'right'];
    h += '<section class="mp-grid">' + ents.map(function (e, i) {
      var p = pics[i] || pics[i % pics.length], k = e.title[0].replace(/:$/, ''), href = e.film ? null : L[k];
      var tag = e.film ? 'button type="button" data-film' : (href ? 'a href="' + href + '"' : 'div');
      return '<' + tag + ' class="mp-ent mp-ent--' + shapes[i % shapes.length] + ' mp-in"><i class="mp-bar"></i><span class="mp-ent__head"><span class="mp-n">' + line(i < 10 ? '0' + i : '' + i) + '</span><span class="mp-t">' + e.title.map(function (t) { return line(t); }).join('') + '</span><span class="mp-time">' + line(e.film ? '(Play)' : e.time) + '</span></span>' +
        '<span class="mp-frame" style="aspect-ratio:' + p.w + '/' + p.h + '"><img src="' + p.src + '" alt="" loading="lazy"></span></' + tag.split(' ')[0] + '>';
    }).join('') + '</section>';
    // the story: three steps, columns ruling the format
    h += '<section class="mp-story">' + [['Cut the Pattern', '8 Pieces', 'Cut'], ['Sew by Hand', '1 of 1', 'Sewn'], ['File on Record', '2026', 'Filed']].map(function (s, i) {
      return '<div class="mp-step mp-in"><span class="mp-cols"><i></i><i></i><i></i><i></i></span><span class="mp-step__n">' + line('● ' + s[0]) + '</span><span class="mp-cap">' + word(s[1].toUpperCase()) + word(s[2].toUpperCase(), 'mp-r') + '</span></div>';
    }).join('') + '</section>';
    // the words
    h += '<section class="mp-words"><div class="mp-big mp-in">' + word('PIECES') + '</div><div class="mp-big mp-in">' + word('ARE') + '</div><div class="mp-big mp-in">' + word('JUST') + '</div><div class="mp-big mp-in">' + word('CLOTH') + '</div>' +
         '<p class="mp-say mp-in">' + line('...but') + '</p><p class="mp-say mp-say--mid mp-in">' + line('this cloth') + '</p><p class="mp-say mp-say--r mp-in">' + line('is...') + '</p>' +
         '<div class="mp-big mp-big--last mp-in">' + word('MANIFEST') + '</div></section>';
    // about
    h += '<section class="mp-about"><div class="mp-big mp-big--about mp-in">' + word('ABOUT') + '</div><div class="mp-copy mp-in">' + line('About Project:', 'mp-quiet') +
         D.about.map(function (t) { return t ? line(t) : '<span class="mp-gap"></span>'; }).join('') + '</div>' +
         '<div class="mp-table">' + D.table.map(function (r) { return '<a class="mp-trow mp-in" href="' + r.href + '"' + (r.href.indexOf('http') === 0 && r.href.indexOf(location.host) < 0 ? ' target="_blank" rel="noreferrer"' : '') + '><span class="mp-n">' + line(r.n) + '</span><span class="mp-t">' + r.lines.map(function (t) { return line(t); }).join('') + '</span><span class="mp-say2">' + line(r.say) + '<u></u></span><i class="mp-rule"></i></a>'; }).join('') + '</div>' +
         '<div class="mp-credits mp-in">' + D.credits.map(function (c) { return '<span>' + line(c[0], 'mp-quiet') + line(c[1]) + '</span>'; }).join('') + '</div>' +
         '<p class="mp-rights mp-in">' + line('All rights reserved. ©2026 Manifested Studios') + '</p></section>';
    // finale: the word again, the whole width
    h += '<section class="mp-fin"><div class="mp-fin__word"></div><p class="mp-fin__note">' + '<a href="' + D.shopAll + '">Shop the pieces</a> · <a href="' + D.board + '" target="_blank" rel="noreferrer">The board</a></p></section>';
    var page = el('main', 'mp-page', h);
    var film = el('div', 'mp-film', '<video playsinline preload="none" src="' + D.film_src + '"></video><button type="button" class="mp-film__x">(Close)</button>'); film.hidden = true;
    root.append(head, page, film, pre); document.body.appendChild(root);
    // modules: preloader fills the screen like the original stub, the finale fills its band
    var fw = root.querySelector('.mp-fin__word');
    function size() { modules(pw, innerWidth, innerHeight); modules(fw, fw.clientWidth, fw.clientHeight); }
    size(); addEventListener('resize', size);
    // the finale keeps moving: the focus drifts on its own and follows a finger on the word
    var fin = root.querySelector('.mp-fin'), FX = .02, FY = .02, SP = 0, tg = null, live = false, t0 = 0, raf = 0;
    function tick(now) {
      raf = 0; if (!live) return; if (!t0) t0 = now; var t = (now - t0) / 1000, ramp = Math.min(1, Math.max(0, (t - 1.1) / 1.2));
      // the original phone screen: the focus runs corner to corner, .7s a side, the warp at full strength
      var C4 = [[.02, .02], [.98, .02], [.98, .98], [.02, .98]], q = t / .7, ci = Math.floor(q) % 4, cf = q - Math.floor(q), A0 = C4[ci], A1 = C4[(ci + 1) % 4];
      var ax = tg ? tg[0] : A0[0] + (A1[0] - A0[0]) * cf, ay = tg ? tg[1] : A0[1] + (A1[1] - A0[1]) * cf;
      FX += (ax - FX) * (tg ? .12 : 1); FY += (ay - FY) * (tg ? .12 : 1); SP = ramp;
      warp(fw, fw.clientWidth, fw.clientHeight, FX, FY, SP); raf = requestAnimationFrame(tick);
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      new IntersectionObserver(function (es) { live = es[0].isIntersecting; if (live && !raf) raf = requestAnimationFrame(tick); }).observe(fin);
      var pt = function (e) { var b = fw.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; tg = [Math.min(1, Math.max(0, (p.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (p.clientY - b.top) / b.height))]; };
      fw.addEventListener('pointermove', pt); fw.addEventListener('touchmove', pt, { passive: true });
      ['pointerleave', 'touchend'].forEach(function (ev) { fw.addEventListener(ev, function () { tg = null; }); });
    }
    requestAnimationFrame(function () { pre.classList.add('is-on'); setTimeout(function () { pre.classList.add('is-off'); root.classList.add('is-in'); }, 1900); setTimeout(function () { pre.remove(); }, 3200); });
    // things climb in as they come on screen
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(root.querySelectorAll('.mp-in, .mp-fin'), function (n) { io.observe(n); });
    // the film
    var v = film.querySelector('video');
    root.querySelector('[data-film]').addEventListener('click', function () { film.hidden = false; requestAnimationFrame(function () { film.classList.add('is-on'); }); v.currentTime = 0; v.play().catch(function () {}); });
    film.addEventListener('click', function (e) { if (e.target === v) { v.paused ? v.play() : v.pause(); return; } v.pause(); film.classList.remove('is-on'); setTimeout(function () { film.hidden = true; }, 600); });
    built = true;
  }
  window.msPhone = function () {
    document.documentElement.classList.add('ms-phone');
    if (built) { root.hidden = false; return; }
    if (D) return build();
    fetch(BASE + 'assets/ms-data.json?v=1221i').then(function (r) { return r.json(); }).then(function (d) { D = d; build(); });
  };
  window.msPhoneOff = function () { document.documentElement.classList.remove('ms-phone'); if (root) root.hidden = true; };
})();

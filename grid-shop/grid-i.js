/* Grid intro: "studios" hangs off "manifested" stroke to stroke, the strokes extended across the line gap, measured from the ink of the font itself:
   t's stem continues the last leg of m, u's right stem continues a's right stem, d's stem continues n's right leg,
   and the i is flipped so its stem continues the i above and its dot lands at the foot. s rides with t, o and s with i. */
(function () {
  var n = 0, cv = document.createElement('canvas'), cx = cv.getContext('2d');
  // vertical ink runs of one glyph on a row `up` px above the baseline, as [x0, x1] from the glyph origin
  function runs(ch, font, up) {
    var K = 8; cx.setTransform(1, 0, 0, 1, 0, 0); cx.font = font;
    var m = cx.measureText(ch), W = Math.ceil(m.width * 1.6) + 40, H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 40, base = H - 20 - m.actualBoundingBoxDescent;
    cv.width = W * K; cv.height = H * K; cx.setTransform(K, 0, 0, K, 0, 0); cx.font = font; cx.fillStyle = '#000'; cx.fillText(ch, 20, base);
    var y = Math.round((base - up) * K), d = cx.getImageData(0, y, W * K, 1).data, out = [], on = -1;
    // edges at 1/8 px, split at half coverage
    for (var x = 0; x <= W * K; x++) { var ink = x < W * K && d[x * 4 + 3] > 127; if (ink && on < 0) on = x; if (!ink && on >= 0) { out.push([on / K - 20, x / K - 20]); on = -1; } }
    cx.setTransform(1, 0, 0, 1, 0, 0); return out;
  }
  // vertical ink runs of a glyph down the column at x (from its origin), as [top, bottom] in px above the baseline
  function vcol(ch, font, x) {
    var K = 8; cx.setTransform(1, 0, 0, 1, 0, 0); cx.font = font;
    var m = cx.measureText(ch), W = Math.ceil(m.width) + 40, H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 40, base = H - 20 - m.actualBoundingBoxDescent;
    cv.width = W * K; cv.height = H * K; cx.setTransform(K, 0, 0, K, 0, 0); cx.font = font; cx.fillStyle = '#000'; cx.fillText(ch, 20, base);
    var d = cx.getImageData(Math.round((20 + x) * K), 0, 1, H * K).data, out = [], on = -1;
    for (var y = 0; y <= H * K; y++) { var ink = y < H * K && d[y * 4 + 3] > 127; if (ink && on < 0) on = y; if (!ink && on >= 0) { out.push([base - on / K, base - y / K]); on = -1; } }
    cx.setTransform(1, 0, 0, 1, 0, 0); return out;
  }
  function metrics(font) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.font = font; var m = cx.measureText('x'); return { xh: m.actualBoundingBoxAscent, A: m.fontBoundingBoxAscent, D: m.fontBoundingBoxDescent }; }
  function go() {
    var hs = [].slice.call(document.querySelectorAll('h1.heading-display'));
    var top = hs.filter(function (h) { return h.textContent.trim() === 'manifested'; })[0], bot = hs.filter(function (h) { return h.textContent.trim() === 'studios'; })[0];
    if (!top || !bot) return;
    var tc = top.querySelectorAll('.char'), bc = bot.querySelectorAll('.char');
    if (tc.length < 4 || bc.length < 5) { if (n++ < 100) setTimeout(go, 50); return; }
    var bi = bc[4];
    if (!bi.querySelector('.ms-flip-i')) bi.innerHTML = '<span class="ms-flip-i">' + bi.textContent + '</span>';
    var fi = bi.firstChild;
    // page position of a char with no transforms: its word's box plus its offset in the word
    // exact page box of an element with its own translation taken out (offsetLeft/offsetTop round to whole px)
    function mv(c) { var t = getComputedStyle(c).transform, m = t && t !== 'none' ? new DOMMatrix(t) : { e: 0, f: 0 }; return m; }
    function at(c) { var r = c.getBoundingClientRect(), m = mv(c); return { x: r.left - m.e, y: r.top - m.f, w: r.width, h: r.height }; }
    // the lines stay where the design puts them; each joined letter of "studios" gets one long stroke of its own that
    // reaches up into its partner above, so the long line rides in with the letter and lands lined up stroke to stroke
    var bars = [];
    function align() {
      [].forEach.call(bc, function (c) { c.style.position = 'relative'; c.style.left = '0px'; c.style.translate = ''; });
      bot.style.position = 'relative'; top.style.position = 'relative';
      var box = bot.parentNode, fs = parseFloat(getComputedStyle(bot).fontSize), pb = (fs * .4).toFixed(1) + 'px';
      if (box.__mb == null) { box.style.marginBottom = ''; box.__mb = parseFloat(getComputedStyle(box).marginBottom) || 0; }
      box.style.paddingBottom = pb; box.style.marginBottom = (box.__mb - fs * .4).toFixed(1) + 'px';
      if (box.__mt == null) { box.style.marginTop = ''; box.__mt = parseFloat(getComputedStyle(box).marginTop) || 0; }
      if (box.__pt == null) box.__pt = parseFloat(getComputedStyle(box).paddingTop) || 0;
      box.__ext = fs * .9; room();
      var font = getComputedStyle(tc[0]).font, M = metrics(font), up = M.xh * .6;
      // exact baseline of a char: a zero-size inline-block sits on it
      var baseOf = function (c) { var z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; c.appendChild(z); var y = z.getBoundingClientRect().top - mv(c).f; c.removeChild(z); return y; };
      var last = function (ch) { var r = runs(ch, font, up); return r[r.length - 1]; }, mid = function (r) { return (r[0] + r[1]) / 2; };
      var P = [].map.call(tc, at), Q = [].map.call(bc, at);
      var B1 = baseOf(tc[0]), B2 = baseOf(bc[1]);
      var mS = last('m'), aS0 = last('a'), nS = last('n'), iS = runs('i', font, up)[0], tS = runs('t', font, up)[0], uS = last('u'), dS = runs('d', font, M.xh * 1.3)[0];
      // a's bowl meets its stem on the measuring row, so take the stem as u's stem width off a's right edge
      var aS = [aS0[1] - (uS[1] - uS[0]), aS0[1]];
      fi.style.translate = '0 0'; var fr = fi.getBoundingClientRect(), fiL = fr.left - mv(bi).e, fiW = fr.width, fiC = fr.top + fr.height / 2 - mv(bi).f;
      var dt = (P[0].x + mid(mS)) - (Q[1].x + mid(tS)), du = (P[1].x + aS[1]) - (Q[2].x + uS[1]), dd = (P[2].x + mid(nS)) - (Q[3].x + mid(dS)),
          di = (P[3].x + mid(iS)) - (fiL + fiW - mid(iS));
      // shift with `translate` (kept at sub-pixel precision; `left` gets rounded to whole screen pixels)
      [dt, dt, du, dd, di, di, di].forEach(function (v, k) { bc[k].style.translate = v.toFixed(3) + 'px 0'; });
      // the flipped i keeps its dot just under line 2; its stem is reached by the bar
      var ty = -.14 * fs; fi.style.translate = '0 ' + ty.toFixed(2) + 'px';
      var b2i = baseOf(bi), cy = fiC, iTop = 2 * cy - b2i + ty;
      // the rotated glyph is drawn a hair off by the browser, so its stem is hidden and the long stroke is the stem:
      // the letter keeps only its dot (cut between dot and stem), the stroke runs exactly on the upper i down to the stem's end
      var ic = vcol('i', font, mid(iS)), sH = ic[ic.length - 1][0], dB = ic.length > 1 ? ic[ic.length - 2][1] : sH;
      var cut = (b2i - (sH + dB) / 2) - (fiC - fr.height / 2);
      fi.style.clipPath = 'inset(-50% -50% ' + (fr.height - cut).toFixed(2) + 'px -50%)';
      var xh2 = B2 - M.xh, col = getComputedStyle(bot).color;
      // [upper x0, upper x1, lower x0, lower x1, lower stem top, owner char, owner's page left]
      var J = [[P[0].x + mS[0], P[0].x + mS[1], Q[1].x + dt + tS[0], Q[1].x + dt + tS[1], xh2, 1, dt],
               [P[1].x + aS[0], P[1].x + aS[1], Q[2].x + du + uS[0], Q[2].x + du + uS[1], xh2, 2, du],
               [P[2].x + nS[0], P[2].x + nS[1], Q[3].x + dd + dS[0], Q[3].x + dd + dS[1], xh2, 3, dd],
               [P[3].x + iS[0], P[3].x + iS[1], P[3].x + iS[0], P[3].x + iS[1], iTop + sH - 3, 4, di]];
      bars.forEach(function (e) { e.remove(); }); bars = [];
      J.forEach(function (j) {
        var y0 = B1 - 1, y1 = j[4] + 3; if (y1 <= y0) return;
        var c = bc[j[5]], ox = Q[j[5]].x + j[6], oy = Q[j[5]].y;
        var L = Math.min(j[0], j[2]) - 2, R = Math.max(j[1], j[3]) + 2, e = document.createElement('i'); // padded: the clip shape (not snapped) sets the edges
        e.className = 'ms-join'; e.setAttribute('aria-hidden', 'true');
        e.style.cssText = 'position:absolute;display:block;pointer-events:none;background:' + col + ';left:' + (L - ox).toFixed(2) + 'px;top:' + (y0 - oy).toFixed(2) + 'px;width:' + (R - L).toFixed(2) + 'px;height:' + (y1 - y0).toFixed(2) + 'px;' +
          'clip-path:polygon(' + (j[0] - L).toFixed(2) + 'px 0,' + (j[1] - L).toFixed(2) + 'px 0,' + (j[3] - L).toFixed(2) + 'px 100%,' + (j[2] - L).toFixed(2) + 'px 100%)';
        c.appendChild(e); bars.push(e);
      });
      window.__msGridW = { fi: [fiL, fiW, di], P: P.map(function(q){return q.x}), Q: Q.map(function(q){return q.x}), L: [dt,du,dd,di], m: mS, t: tS, a: aS, u: uS, n: nS, d: dS, i: iS, bars: bars.length };
    }
    // the room above "studios" (for the long strokes) only exists while its letters are in or coming in; once they
    // start leaving upward it closes, so the word clips away exactly like the original
    var box0 = bot.parentNode, out = false;
    function room() {
      if (box0.__mt == null || !box0.__ext) return;
      var e = out ? 0 : box0.__ext;
      box0.style.paddingTop = (box0.__pt + e).toFixed(1) + 'px'; box0.style.marginTop = (box0.__mt - e).toFixed(1) + 'px';
    }
    function watch() {
      var f = 0; [].forEach.call(bc, function (c) { f = Math.min(f, mv(c).f); });
      var o = f < -0.5; if (o !== out) { out = o; room(); }
      requestAnimationFrame(watch);
    }
    align(); requestAnimationFrame(watch); addEventListener('resize', align); if (document.fonts) document.fonts.ready.then(align);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

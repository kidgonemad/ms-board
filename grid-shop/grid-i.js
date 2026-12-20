/* Grid intro: "studios" hangs off "manifested" stroke to stroke, the strokes extended across the line gap, measured from the ink of the font itself:
   t's stem continues the last leg of m, u's right stem continues a's right stem, d's stem continues n's right leg,
   and the i is flipped so its stem continues the i above and its dot lands at the foot. s rides with t, o and s with i. */
(function () {
  var n = 0, cv = document.createElement('canvas'), cx = cv.getContext('2d');
  // vertical ink runs of one glyph on a row `up` px above the baseline, as [x0, x1] from the glyph origin
  function runs(ch, font, up) {
    cx.font = font; var m = cx.measureText(ch), W = Math.ceil(m.width * 1.6) + 40, H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 40;
    cv.width = W; cv.height = H; cx.font = font; cx.fillStyle = '#000'; cx.fillText(ch, 20, H - 20 - m.actualBoundingBoxDescent);
    var y = Math.round(H - 20 - m.actualBoundingBoxDescent - up), d = cx.getImageData(0, y, W, 1).data, out = [], on = -1;
    for (var x = 0; x <= W; x++) { var ink = x < W && d[x * 4 + 3] > 127; if (ink && on < 0) on = x; if (!ink && on >= 0) { out.push([on - 20, x - 20]); on = -1; } }
    return out;
  }
  function metrics(font) { cx.font = font; var m = cx.measureText('x'); return { xh: m.actualBoundingBoxAscent, A: m.fontBoundingBoxAscent, D: m.fontBoundingBoxDescent }; }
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
    function at(c) { var w = c.parentNode.getBoundingClientRect(); return { x: w.left + c.offsetLeft, y: w.top + c.offsetTop, w: c.offsetWidth, h: c.offsetHeight }; }
    // the lines stay where the design puts them; each joined stroke is extended across the gap by a bar of the
    // text colour that runs from the upper stem (at line 1's baseline) into the lower one, tapering between widths
    var host = bot.parentNode.parentNode, bars = [];
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    function landed() { return [].concat([].slice.call(tc), [].slice.call(bc)).every(function (c) { var t = getComputedStyle(c).transform; return t === 'none' || /, 0\)$/.test(t); }); }
    function align() {
      [].forEach.call(bc, function (c) { c.style.position = 'relative'; c.style.left = '0px'; });
      bot.style.position = 'relative'; top.style.position = 'relative';
      var box = bot.parentNode, fs = parseFloat(getComputedStyle(bot).fontSize), pb = (fs * .4).toFixed(1) + 'px';
      box.style.paddingBottom = pb; box.style.marginBottom = '-' + pb;
      var font = getComputedStyle(tc[0]).font, M = metrics(font), up = M.xh * .6;
      // exact baseline of a char: a zero-size inline-block sits on it
      var baseOf = function (c, p) { var z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; c.appendChild(z); var y = p.y + z.offsetTop; c.removeChild(z); return y; };
      var last = function (ch) { var r = runs(ch, font, up); return r[r.length - 1]; }, mid = function (r) { return (r[0] + r[1]) / 2; };
      var P = [].map.call(tc, at), Q = [].map.call(bc, at);
      var B1 = baseOf(tc[0], P[0]), B2 = baseOf(bc[1], Q[1]);
      var mS = last('m'), aS0 = last('a'), nS = last('n'), iS = runs('i', font, up)[0], tS = runs('t', font, up)[0], uS = last('u'), dS = runs('d', font, M.xh * 1.3)[0];
      // a's bowl meets its stem on the measuring row, so take the stem as u's stem width off a's right edge
      var aS = [aS0[1] - (uS[1] - uS[0]), aS0[1]];
      var fiL = Q[4].x + fi.offsetLeft, fiW = fi.offsetWidth;
      var dt = (P[0].x + mid(mS)) - (Q[1].x + mid(tS)), du = (P[1].x + aS[1]) - (Q[2].x + uS[1]), dd = (P[2].x + mid(nS)) - (Q[3].x + mid(dS)),
          di = (P[3].x + mid(iS)) - (fiL + fiW - mid(iS));
      [dt, dt, du, dd, di, di, di].forEach(function (v, k) { bc[k].style.left = v.toFixed(2) + 'px'; });
      // the flipped i keeps its dot just under line 2; its stem is reached by the bar
      var ty = -.14 * fs; fi.style.translate = '0 ' + ty.toFixed(2) + 'px';
      var b2i = baseOf(bi, Q[4]), cy = Q[4].y + fi.offsetTop + fi.offsetHeight / 2, iTop = 2 * cy - b2i + ty;
      var xh2 = B2 - M.xh, hr = host.getBoundingClientRect(), col = getComputedStyle(bot).color;
      var J = [[P[0].x + mS[0], P[0].x + mS[1], Q[1].x + dt + tS[0], Q[1].x + dt + tS[1], xh2],
               [P[1].x + aS[0], P[1].x + aS[1], Q[2].x + du + uS[0], Q[2].x + du + uS[1], xh2],
               [P[2].x + nS[0], P[2].x + nS[1], Q[3].x + dd + dS[0], Q[3].x + dd + dS[1], xh2],
               [P[3].x + iS[0], P[3].x + iS[1], fiL + di + fiW - iS[1], fiL + di + fiW - iS[0], iTop]];
      bars.forEach(function (e) { e.remove(); }); bars = [];
      J.forEach(function (j) {
        var y0 = B1 - 1, y1 = j[4] + 3; if (y1 <= y0) return;
        var L = Math.min(j[0], j[2]), R = Math.max(j[1], j[3]), e = document.createElement('i');
        e.className = 'ms-join';
        e.style.cssText = 'position:absolute;pointer-events:none;background:' + col + ';left:' + (L - hr.left).toFixed(2) + 'px;top:' + (y0 - hr.top).toFixed(2) + 'px;width:' + (R - L).toFixed(2) + 'px;height:' + (y1 - y0).toFixed(2) + 'px;' +
          'clip-path:polygon(' + (j[0] - L).toFixed(2) + 'px 0,' + (j[1] - L).toFixed(2) + 'px 0,' + (j[3] - L).toFixed(2) + 'px 100%,' + (j[2] - L).toFixed(2) + 'px 100%);' +
          'transform-origin:50% 0;transform:scaleY(' + (host.__on ? 1 : 0) + ');transition:transform .5s cubic-bezier(.22,1,.36,1)';
        host.appendChild(e); bars.push(e);
      });
      window.__msGridW = { m: mS, t: tS, a: aS, u: uS, n: nS, d: dS, i: iS, bars: bars.length };
    }
    // the bars draw down once the letters have landed
    (function wait(k) { if (landed() || k > 80) { host.__on = 1; requestAnimationFrame(function () { bars.forEach(function (e) { e.style.transform = 'scaleY(1)'; }); }); } else setTimeout(function () { wait(k + 1); }, 100); })(0);
    align(); addEventListener('resize', align); if (document.fonts) document.fonts.ready.then(align);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

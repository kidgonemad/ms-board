/* Grid intro: "studios" hangs off "manifested" stroke to stroke, measured from the ink of the font itself:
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
    function align() {
      [].forEach.call(bc, function (c) { c.style.position = 'relative'; c.style.left = '0px'; });
      bot.style.position = 'relative'; top.style.position = 'relative'; var box = bot.parentNode; if (box.__mt == null) box.__mt = parseFloat(getComputedStyle(box).marginTop) || 0; box.style.marginTop = box.__mt + 'px'; var pb = (parseFloat(getComputedStyle(bot).fontSize) * .4).toFixed(1) + 'px'; box.style.paddingBottom = pb; box.style.marginBottom = '-' + pb; fi.style.translate = '0 0';
      var font = getComputedStyle(tc[0]).font, M = metrics(font), up = M.xh * .6;
      // exact baseline of a char: a zero-size inline-block sits on it
      var baseOf = function (c, p) { var z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; c.appendChild(z); var y = p.y + z.offsetTop; c.removeChild(z); return y; };
      var last = function (ch) { var r = runs(ch, font, up); return r[r.length - 1]; }, mid = function (r) { return (r[0] + r[1]) / 2; };
      var P = [].map.call(tc, at), Q = [].map.call(bc, at);
      // line 2 sits so its x-height meets line 1's baseline (one px of overlap keeps the join closed)
      var B1 = baseOf(tc[0], P[0]), B2 = baseOf(bc[1], Q[1]), gap = (B2 - M.xh) - B1 + 1;
      // move line 2's own clipping box up (moving the word inside it would cut the tops of its strokes off)
      box.style.marginTop = (box.__mt - gap).toFixed(2) + 'px';
      var tStem = runs('t', font, up)[0];
      var dt = (P[0].x + mid(last('m'))) - (Q[1].x + mid(tStem)),
          du = (P[1].x + last('a')[1]) - (Q[2].x + last('u')[1]),
          dStem = runs('d', font, M.xh * 1.3)[0], dd = (P[2].x + mid(last('n'))) - (Q[3].x + mid(dStem)),
          iS = runs('i', font, up)[0], di = (P[3].x + mid(iS)) - (Q[4].x + fi.offsetLeft + fi.offsetWidth - mid(iS));
      [dt, dt, du, dd, di, di, di].forEach(function (v, k) { bc[k].style.left = v.toFixed(2) + 'px'; });
      [1, 2, 3].forEach(function (k) { bc[k].style.clipPath = ''; });
      window.__msGridW = { m: last('m'), t: tStem, a: last('a'), u: last('u'), n: last('n'), d: dStem, i: iS, gap: gap };
      // the flipped i: turned about its own box, its stem must start at line 1's baseline
      var b1 = baseOf(tc[3], P[3]), b2 = baseOf(bi, Q[4]) - gap, cy = Q[4].y - gap + fi.offsetTop + fi.offsetHeight / 2, stemTop = 2 * cy - b2;
      fi.style.translate = '0 ' + (b1 - 1 - stemTop).toFixed(2) + 'px';
    }
    align(); addEventListener('resize', align); if (document.fonts) document.fonts.ready.then(align);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

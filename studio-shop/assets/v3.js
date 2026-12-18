/* manifested — v3.js: the opening grain, the word-by-word headline, the stacked pieces. */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- headline: split into words, bring them in once the studio intro has gone ---------- */
  $$('[data-sn-split]').forEach(h => {
    let i = 0;
    const split = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; f.appendChild(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) split(n);
    });
    split(h);
    const go = () => requestAnimationFrame(() => h.classList.add('is-in'));
    const wait = () => document.documentElement.classList.contains('ms-intro') ? setTimeout(wait, 200) : go();
    wait();
  });

  /* ---------- grain: the piece drawn as flickering dots that turns slowly, over static ---------- */
  $$('[data-sn-grain]').forEach(cv => {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, pts = null, run = true, t0 = performance.now(), mx = 0, my = 0;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    const src = cv.dataset.src;
    if (src) {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
      im.onload = () => {
        try {
          const S = 170, r = im.width / im.height, w = r >= 1 ? S : Math.round(S * r), h = r >= 1 ? Math.round(S / r) : S;
          const o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.drawImage(im, 0, 0, w, h);
          const d = c.getImageData(0, 0, w, h).data, A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3], L = (x, y) => { const k = (y * w + x) * 4; return (d[k] + d[k + 1] + d[k + 2]) / 765; };
          pts = [];
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const a = A(x, y); if (a < 128) continue;
            const edge = (A(x - 1, y) < 128 || A(x + 1, y) < 128 || A(x, y - 1) < 128 || A(x, y + 1) < 128) ? 1 : 0;
            const g = x > 0 && x < w - 1 && y > 0 && y < h - 1 ? Math.min(1, (Math.abs(L(x + 1, y) - L(x - 1, y)) + Math.abs(L(x, y + 1) - L(x, y - 1))) * 4) : 0;
            const lum = L(x, y);
            pts.push([(x / w - .5) * (w / Math.max(w, h)), (y / h - .5) * (h / Math.max(w, h)), Math.max(edge * .95, g * .8, lum * .55, .1)]);
          }
        } catch (e) { pts = null; }
      };
      im.src = src;
    }
    const frame = now => {
      const t = (now - t0) / 1000;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      // static
      const n = (W * H) / 260 | 0; ctx.fillStyle = 'rgba(255,255,255,.22)';
      for (let i = 0; i < n; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
      const cx = W / 2 + mx * 30, cy = H * .52 + my * 20 + Math.sin(t * .6) * 6, S = Math.min(W * .62, H * .62);
      if (pts) {
        const a = t * .32 + mx * .6, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i]; if (Math.random() > p[2]) continue;
          const x = p[0] * ca, z = p[0] * sa, k = 1 / (1.6 - z * .5);
          const px = cx + x * S * k + (Math.random() - .5) * 1.6, py = cy + p[1] * S * k + (Math.random() - .5) * 1.6;
          ctx.fillStyle = `rgba(255,255,255,${(.35 + .65 * p[2]) * (.55 + .45 * Math.abs(ca))})`;
          ctx.fillRect(px, py, 1.2, 1.2);
        }
      } else {
        // no photo: a soft dark well in the static, like a lens
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * .45); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
      }
      if (run && !still) requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(frame); }).observe(cv);
    requestAnimationFrame(frame);
    if (still) setTimeout(() => requestAnimationFrame(frame), 900);
  });

  /* ---------- the pieces: flip photos, and dim each card as the next slides over it ---------- */
  const cases = $$('[data-sn-case]');
  cases.forEach(c => {
    const imgs = $$('[data-sn-img]', c), ths = $$('[data-sn-th]', c), num = c.querySelector('[data-sn-n]');
    if (imgs.length < 2) return;
    const pad = v => String(v).padStart(2, '0');
    let cur = 0;
    const show = k => {
      cur = (k + imgs.length) % imgs.length;
      imgs.forEach((m, j) => m.classList.toggle('is-on', j === cur));
      ths.forEach((b, j) => b.classList.toggle('is-on', j === cur));
      if (num) num.textContent = pad(cur + 1) + '–' + pad(imgs.length);
    };
    ths.forEach(b => b.addEventListener('click', () => show(+b.dataset.snTh)));
    c.querySelector('.sn-case__stage').addEventListener('click', e => { if (!e.target.closest('a')) show(cur + 1); });
  });
  if (cases.length > 1) {
    let tick = false;
    const dim = () => {
      tick = false;
      for (let i = 0; i < cases.length - 1; i++) {
        const a = cases[i].getBoundingClientRect(), b = cases[i + 1].getBoundingClientRect();
        const v = Math.max(0, Math.min(1, 1 - (b.top - a.top) / Math.max(1, a.height)));
        cases[i].style.setProperty('--cover', v.toFixed(3));
      }
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(dim); } }, { passive: true });
    dim();
  }
})();

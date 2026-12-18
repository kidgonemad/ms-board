/* manifested — theme.js */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MS = window.MS || {};
  const T = Object.assign({ adding: 'Adding', added: 'Added to bag', soldout: 'Size sold out', max: 'Maximum quantity in bag', add: 'Add to bag', info: 'Info', close: 'Close', empty: 'Your bag is empty', checkout: 'Checkout', subtotal: 'Subtotal', remove: 'Remove' }, MS.t || {});
  const root = (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const canHover = matchMedia('(hover:hover)').matches;
  const mqMobile = matchMedia('(max-width:767px)');
  const body = document.body;
  // signal layer hooks: the shop announces what it does; assets/signal.js listens
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent('ms:' + name, { detail }));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));


  /* ================= goo edge: one page oozes over the other =================
     A field of soft balls (metaballs, the same look as a blur + threshold "goo" filter) is drawn into a small canvas and
     used as the mask of the incoming page. Where the field is solid the new page shows, everywhere else the old page is
     still there, so the hand-off is seamless: no solid colour, no cover. */
  const Goo = (() => {
    // the goo outline is found on a coarse grid (marching squares) and applied as a clip-path: no images are made per frame
    const ok = typeof CSS !== 'undefined' && CSS.supports && (CSS.supports('clip-path', 'path("M0 0L1 0L1 1Z")') || CSS.supports('-webkit-clip-path', 'path("M0 0L1 0L1 1Z")'));
    let raf = 0;
    const eio = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, eout = t => 1 - (1 - t) ** 3;
    let CELL = 12;   // grid size follows the screen, so a desktop does no more work per frame than a phone
    let VW = 0, VH = 0;
    const setView = () => { VW = innerWidth; VH = innerHeight; CELL = Math.max(12, Math.round(Math.sqrt(VW * VH / 2600))); };
    function outline(balls) {
      const W = VW, H = VH, nx = Math.ceil(W / CELL) + 3, ny = Math.ceil(H / CELL) + 3;   // one empty cell of border all round
      const F = new Float32Array(nx * ny);
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const x = (i - 1) * CELL, y = (j - 1) * CELL; let f = 0;
        for (const b of balls) { if (b.r <= 0) continue; const dx = x - b.x, dy = y - b.y; f += b.r * b.r / (dx * dx + dy * dy + 1); if (f > 4) break; }
        F[j * nx + i] = f;
      }
      const T = 1, px = i => (i - 1) * CELL, py = j => (j - 1) * CELL;
      // points on cell edges, keyed so neighbouring cells share them
      const pt = (i, j, h) => {   // h: horizontal edge from (i,j) to (i+1,j), else vertical to (i,j+1)
        const a = F[j * nx + i], c = h ? F[j * nx + i + 1] : F[(j + 1) * nx + i], t = (T - a) / (c - a || 1e-6);
        return h ? [px(i) + t * CELL, py(j)] : [px(i), py(j) + t * CELL];
      };
      const next = new Map(), P = new Map();
      const key = (i, j, h) => (j * nx + i) * 2 + (h ? 0 : 1);
      const seg = (k1, p1, k2, p2) => { next.set(k1, k2); P.set(k1, p1); P.set(k2, p2); };
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const tl = F[j * nx + i] > T, tr = F[j * nx + i + 1] > T, br = F[(j + 1) * nx + i + 1] > T, bl = F[(j + 1) * nx + i] > T;
        const c = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0); if (c === 0 || c === 15) continue;
        const top = [key(i, j, 1), () => pt(i, j, 1)], bot = [key(i, j + 1, 1), () => pt(i, j + 1, 1)], lef = [key(i, j, 0), () => pt(i, j, 0)], rig = [key(i + 1, j, 0), () => pt(i + 1, j, 0)];
        const S = (A, B) => seg(A[0], A[1](), B[0], B[1]());   // inside on the right as we walk A -> B
        switch (c) {
          case 1: S(bot, lef); break; case 2: S(rig, bot); break; case 3: S(rig, lef); break; case 4: S(top, rig); break;
          case 5: S(top, lef); S(bot, rig); break; case 6: S(top, bot); break; case 7: S(top, lef); break; case 8: S(lef, top); break;
          case 9: S(bot, top); break; case 10: S(lef, bot); S(rig, top); break; case 11: S(rig, top); break; case 12: S(lef, rig); break;
          case 13: S(bot, rig); break; case 14: S(lef, bot); break;
        }
      }
      let d = '';
      for (const start of next.keys()) {
        if (!next.has(start)) continue;
        let k = start, n = 0; const p0 = P.get(k); d += 'M' + (p0[0] | 0) + ' ' + (p0[1] | 0);
        while (next.has(k) && n++ < 20000) { const nk = next.get(k); next.delete(k); k = nk; if (k === start) break; const q = P.get(k); d += 'L' + (q[0] | 0) + ' ' + (q[1] | 0); }
        d += 'Z';
      }
      return d || 'M0 0Z';
    }
    function paint(el, balls) { const v = `path(evenodd, "${outline(balls)}")`; el.style.clipPath = v; el.style.webkitClipPath = v; }
    function clear(el) { el.style.clipPath = ''; el.style.webkitClipPath = ''; }
    function run(el, dur, field) {
      cancelAnimationFrame(raf); setView();
      return new Promise(res => { const t0 = performance.now(); const tick = now => { const p = Math.min(1, (now - t0) / dur); paint(el, field(p)); if (p < 1) raf = requestAnimationFrame(tick); else res(); }; raf = requestAnimationFrame(tick); });
    }
    // grow in from (x, y): a main drop swelling past every corner, with satellite drops flung ahead that bridge back
    function grow(el, x, y, dur = 700) {
      setView(); paint(el, []);
      const D = Math.hypot(innerWidth, innerHeight), R = Math.max(Math.hypot(x, y), Math.hypot(innerWidth - x, y), Math.hypot(x, innerHeight - y), Math.hypot(innerWidth - x, innerHeight - y)) * 1.15;
      const sats = Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * Math.PI * 2 + Math.random() * .6, d: D * (.2 + Math.random() * .35), r: D * (.05 + Math.random() * .07), k: Math.random() * .25 }));
      return run(el, dur, p => [{ x, y, r: R * eio(p) }].concat(sats.map(s => { const q = Math.min(1, Math.max(0, (p - s.k) / (1 - s.k))), e = eout(q); return { x: x + Math.cos(s.a) * s.d * e, y: y + Math.sin(s.a) * s.d * e, r: s.r * Math.sin(Math.min(1, q * 1.3) * Math.PI / 2) }; })))
        .then(() => clear(el));
    }
    // break apart: the page splits into drops that shrink and sag away, top first, showing what is underneath
    function melt(el, dur = 750) {
      const cols = innerWidth < 700 ? 3 : 5, rows = innerWidth < 700 ? 5 : 4, cw = innerWidth / cols, ch = innerHeight / rows, g = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.push({ x: (c + .5 + (Math.random() - .5) * .3) * cw, y: (r + .5 + (Math.random() - .5) * .3) * ch, r0: Math.hypot(cw, ch) * .9, k: (r / rows) * .42 + Math.random() * .18, sag: 24 + Math.random() * 60 });
      return run(el, dur, p => g.map(b => { const q = Math.min(1, Math.max(0, (p - b.k) / (1 - b.k))), e = eio(q); return { x: b.x, y: b.y + b.sag * e, r: b.r0 * (1 - e) }; }));
    }
    return { ok, grow, melt, clear };
  })();

  if (document.fonts && document.fonts.load) {
    const warmFonts = () => ['16px "MS Type"', 'bold 16px "MS Type"', '16px "MS Hand"', '16px "MS Bar"'].forEach(f => document.fonts.load(f).catch(() => {}));
    window.requestIdleCallback ? requestIdleCallback(warmFonts, { timeout: 3000 }) : setTimeout(warmFonts, 1500);
  }

  /* ================= grid zoom ================= */
  const grid = $('[data-grid]');
  const zoomBtn = $('[data-zoom]');
  const LEVELS = () => (mqMobile.matches ? [3, 2, 1] : [6, 3]);
  let idx = 0, dir = 1;

  function setIcon(state) { if (zoomBtn) zoomBtn.dataset.state = state; }
  function iconForGrid() { setIcon(idx >= LEVELS().length - 1 ? 'back' : 'menu'); }

  function applyCols(animate) {
    if (!grid) return;
    const lv = LEVELS(); idx = Math.max(0, Math.min(idx, lv.length - 1));
    const items = $$('.item', grid);
    const first = animate && !reduced ? items.map(el => el.getBoundingClientRect()) : null;
    grid.style.setProperty('--cols', lv[idx]);
    lv[idx] === 1 ? grid.setAttribute('data-one', '') : grid.removeAttribute('data-one');
    if (first) {
      const vh = innerHeight; let n = 0;
      items.forEach((el, i) => {
        const a = first[i], b = el.getBoundingClientRect();
        if ((a.bottom < -200 && b.bottom < -200) || (a.top > vh + 200 && b.top > vh + 200)) return;
        const dx = a.left - b.left, dy = a.top - b.top, s = a.width / b.width;
        const k = Math.min(n++, 14);
        el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 560, delay: k * 22, easing: 'cubic-bezier(.34,1.18,.64,1)', fill: 'backwards' });
        const im = el.querySelector('.item__frame img'), lab = el.querySelector('.label');
        if (im) im.animate([{ transform: 'scale(.9)', opacity: .55 }, { transform: 'scale(1.03)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: k * 22, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        if (lab) lab.animate([{ opacity: 0, transform: 'translateY(6px)', clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: 160 + k * 26, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
      });
    }
    if (zoomBtn) { zoomBtn.dataset.level = idx; if (animate && !reduced) { zoomBtn.classList.remove('is-step'); void zoomBtn.offsetWidth; zoomBtn.classList.add('is-step'); } }
    try { sessionStorage.setItem('ms-zoom', idx + ':' + (mqMobile.matches ? 'm' : 'd')); } catch (e) {}
    if (!body.classList.contains('is-open') && !body.classList.contains('is-cart')) iconForGrid();
  }
  function zoomStep(d) {
    const lv = LEVELS(), n = idx + d;
    if (n < 0 || n > lv.length - 1) return;
    const anchor = nearestCenterItem();
    idx = n; applyCols(true);
    if (anchor) requestAnimationFrame(() => anchor.scrollIntoView({ block: 'center', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' }));
  }
  function nearestCenterItem() {
    if (!grid || scrollY < 40) return null;
    const cy = innerHeight / 2; let best = null, bd = 1e9;
    $$('.item', grid).forEach(el => { const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - cy); if (d < bd) { bd = d; best = el; } });
    return best;
  }
  if (grid) {
    try { const [i, m] = (sessionStorage.getItem('ms-zoom') || '').split(':'); if (m === (mqMobile.matches ? 'm' : 'd')) idx = +i || 0; } catch (e) {}
    applyCols(false);
    mqMobile.addEventListener('change', () => { idx = 0; applyCols(false); if (current >= 0) place(current, false); });
    // pinch (phone) and ctrl/trackpad pinch (desktop)
    let d0 = 0, fired = false;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    grid.addEventListener('touchstart', e => { if (e.touches.length === 2) { d0 = dist(e.touches); fired = false; } }, { passive: true });
    grid.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || fired || body.classList.contains('is-open')) return;
      e.preventDefault();
      const r = dist(e.touches) / d0;
      if (r > 1.25) { zoomStep(1); fired = true; } else if (r < .8) { zoomStep(-1); fired = true; }
    }, { passive: false });
    let wheelLock = 0;
    addEventListener('wheel', e => {
      if (!e.ctrlKey || body.classList.contains('is-open')) return;
      e.preventDefault();
      const now = Date.now(); if (now - wheelLock < 350) return; wheelLock = now;
      zoomStep(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
  }

  /* ================= product: camera zooms onto one cell ================= */
  const panel = $('[data-panel]');
  const prevBtn = $('[data-prev]'), nextBtn = $('[data-next]');
  const items = grid ? $$('.item', grid) : [];
  const data = items.map(el => { try { return JSON.parse($('script[type="application/json"]', el).textContent); } catch (e) { return null; } });
  let current = -1, pushed = false, listUrl = location.pathname + location.search;

  function place(i, animate = true) {
    const el = items[i]; if (!el) return;
    const frame = $('.item__frame', el), stage = grid.parentElement;
    const vw = innerWidth, vh = innerHeight;
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 64;
    const panelH = Math.max(110, panel ? panel.offsetHeight : 110);
    const side = vw >= 1024 && (vw - 560) / 2 - 140 >= 200;          // room for text beside the product
    const hasInfo = !!(infoL && infoL.textContent.trim());
    const infoH = !side && hasInfo ? Math.min(240, vh * .3) : 0;      // phones: text sits under the sizes
    const W = Math.min(560, side ? vw : vw * (hasInfo ? .84 : 1), vh - bar - panelH - infoH - 24);
    // position of the frame inside the grid, independent of hover scale or the grid's own transform
    let ox = 0, oy = 0, n = frame;
    while (n && n !== grid) { ox += n.offsetLeft; oy += n.offsetTop; n = n.offsetParent; }
    const fw = frame.offsetWidth, fx = ox + fw / 2, fy = oy + fw / 2;
    const sr = stage.getBoundingClientRect();
    const cx = sr.left + grid.offsetLeft + fx, cy = sr.top + grid.offsetTop + fy;
    const top = bar + Math.max(4, (vh - bar - panelH - infoH - W) / 2);
    const s = W / fw, tx = vw / 2 - cx, ty = top + W / 2 - cy;
    grid.style.setProperty('--dur', animate && !reduced ? (mqMobile.matches ? '200ms' : '300ms') : '0ms');
    grid.style.transformOrigin = `${fx}px ${fy}px`;
    grid.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    const img = $('img', frame); if (img) img.sizes = Math.ceil(W) + 'px';
    if (panel) panel.style.top = top + W + 12 + 'px';
    if (infoL && infoR) {
      const L = vw / 2 - W / 2, R = vw / 2 + W / 2;
      if (side) {
        const wBox = Math.min(320, L - 140 - 24);
        Object.assign(infoL.style, { top: top + W * .12 + 'px', left: L - 140 - wBox + 'px', width: wBox + 'px', bottom: '', maxHeight: W * .8 + 'px' });
        Object.assign(infoR.style, { top: top + W * .38 + 'px', left: R + 140 + 'px', width: wBox + 'px', bottom: '', maxHeight: W * .6 + 'px' });
        infoR.hidden = false;
      } else {
        const t = top + W + 12 + panelH + 8;
        Object.assign(infoL.style, { top: t + 'px', left: '16px', width: 'calc(100% - 32px)', bottom: '12px', maxHeight: '' });
        infoR.hidden = true;
      }
      infoL.classList.toggle('is-stacked', !side);
    }
    [prevBtn, nextBtn].forEach((b, k) => { if (!b) return; b.style.top = top + W / 2 - 20 + 'px'; b.style.left = (k ? vw / 2 + W / 2 + 76 : vw / 2 - W / 2 - 116) + 'px'; });
  }

  // other photos of the open product: tap the photo or a thumbnail
  const pv = u => (window.__PV && __PV[String(u).split('?')[0]]) || u;
  let pic = 0;
  function frameImg(i) { return items[i] && $('.item__frame img', items[i]); }
  function restorePic(i) {
    const im = frameImg(i); if (!im || !im.dataset.src0) return;
    im.src = im.dataset.src0; if (im.dataset.set0) im.setAttribute('srcset', im.dataset.set0);
    delete im.dataset.src0; delete im.dataset.set0;
  }
  function showPic(k) {
    if (current < 0) return;
    const pics = data[current].media || []; if (pics.length < 2) return;
    pic = (k + pics.length) % pics.length;
    const im = frameImg(current); if (!im) return;
    if (!im.dataset.src0) { im.dataset.src0 = im.src; const ss = im.getAttribute('srcset'); if (ss) im.dataset.set0 = ss; }
    if (pic === 0) { restorePic(current); }
    else {
      // swap only once the next photo is decoded, so the frame never blanks or stutters mid-switch
      const want = pic, url = pv(pics[pic]), nx = new Image(); nx.src = url;
      (nx.decode ? nx.decode() : Promise.resolve()).catch(() => {}).then(() => { if (pic === want && current >= 0) { im.removeAttribute('srcset'); im.src = url; } });
    }
    $$('.pic', panel).forEach((b, j) => b.toggleAttribute('aria-current', j === pic));
  }
  function open(i, opts = {}) {
    if (!grid || !items[i] || !data[i]) return;
    if (current >= 0 && current !== i) restorePic(current);
    pic = 0;
    const firstOpen = current < 0;
    items.forEach(el => el.classList.remove('is-current'));
    items[i].classList.add('is-current');
    current = i;
    body.classList.add('is-open', 'is-locked');
    renderPanel(data[i]);
    (data[i].media || []).slice(1).forEach(u => { const w = new Image(); w.decoding = 'async'; w.src = pv(u); });   // warm the other photos
    place(i, opts.animate !== false);
    setIcon('back');
    if (opts.push !== false) {
      const st = { ms: i };
      if (firstOpen && !opts.replace) { history.pushState(st, '', data[i].url); pushed = true; } else history.replaceState(st, '', data[i].url);
    }
    document.title = (data[i].title + ' – ' + (MS.shop || '')).trim();
    emit('open', { index: i, count: items.length, title: data[i].title, price: data[i].price });
  }
  function close(opts = {}) {
    if (current < 0) return;
    restorePic(current);
    items.forEach(el => el.classList.remove('is-current'));
    current = -1;
    body.classList.remove('is-open', 'is-locked');
    grid.style.setProperty('--dur', reduced ? '0ms' : '300ms');
    grid.style.transform = '';
    iconForGrid();
    if (opts.history !== false) { if (pushed) { pushed = false; history.back(); } else history.replaceState({}, '', listUrl === location.pathname ? (grid.dataset.home || root) : listUrl); }
    document.title = MS.title || document.title;
    emit('close');
  }
  const step = d => { if (current < 0) return; open((current + d + items.length) % items.length, { push: true }); };

  function renderPanel(p) {
    if (!panel) return;
    const sizes = p.variants.filter(v => v.s !== null);
    const one = p.variants.length === 1 && (p.variants[0].s === null || /default/i.test(p.variants[0].s));
    panel.innerHTML = `
      <div class="panel__row"><span class="panel__name rxw">${esc(p.title)}</span><span>${esc(p.price)}</span></div>
      <div class="panel__track" data-track>
        <div class="panel__sizes${sizes.length <= 3 ? ' is-few' : ''}">
          ${one ? `<button class="size" type="button" data-v="${p.variants[0].id}" ${p.variants[0].a ? '' : 'aria-disabled="true"'}>${esc(p.variants[0].a ? T.add : T.soldout)}</button>`
               : sizes.map(v => `<button class="size" type="button" data-v="${v.id}" ${v.a ? '' : 'aria-disabled="true"'} aria-label="${esc(v.s)}">${esc(v.s)}</button>`).join('')}
        </div>
        <div class="panel__msg" aria-live="polite"></div>
      </div>
      `;
    const nm = $('.panel__name', panel); sweep(nm);
    const pics = p.media || [];
    if (pics.length > 1) {
      const row = $('.panel__row', panel), box = document.createElement('div');
      box.className = 'panel__pics';
      box.innerHTML = pics.map((u, k) => `<button class="pic" type="button" data-pic="${k}" aria-label="${k + 1} / ${pics.length}"${k ? '' : ' aria-current="true"'}><img src="${esc(pv(u))}" alt="" loading="lazy"></button>`).join('');
      row.insertBefore(box, row.lastElementChild);
    }
    fillInfo(p);
  }

  const infoL = $('[data-info-l]'), infoR = $('[data-info-r]');
  // split the description in two halves (by paragraph, else by sentence) and redact it
  function fillInfo(p) {
    if (!infoL || !infoR) return;
    const tmp = document.createElement('div'); tmp.innerHTML = p.desc || '';
    let blocks = $$('p,li,h1,h2,h3,h4,h5,h6', tmp).map(n => n.textContent.trim()).filter(Boolean);
    if (!blocks.length && tmp.textContent.trim()) blocks = [tmp.textContent.trim()];
    const total0 = blocks.reduce((a, b) => a + b.length, 0);
    const lopsided = blocks.length >= 2 && (() => { let a = 0, best = 1; for (let i = 0; i < blocks.length - 1; i++) { a += blocks[i].length; best = Math.min(best, Math.abs(a / total0 - .5)); } return best > .2; })();
    if (lopsided) blocks = [blocks.join(' ')];
    if (blocks.length === 1) { const ss = blocks[0].match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || blocks; const h = Math.ceil(ss.length / 2); blocks = [ss.slice(0, h).join('').trim(), ss.slice(h).join('').trim()].filter(Boolean); }
    const total = blocks.reduce((a, b) => a + b.length, 0); let acc = 0, cut = blocks.length;
    for (let i = 0; i < blocks.length; i++) { acc += blocks[i].length; if (acc >= total / 2) { cut = i + 1; break; } }
    const html = arr => arr.map(t => `<p>${esc(t)}</p>`).join('');
    const left = blocks.slice(0, cut), right = blocks.slice(cut);
    const rate = MS.redact ?? 1;
    infoL.innerHTML = `<div data-redact-auto="${rate}" data-redact-draw data-seed="${p.id}">${html(left)}</div><div class="info__more" data-redact-auto="${rate}" data-redact-draw data-seed="${+p.id + 3}">${html(right)}</div>`;
    infoR.innerHTML = `<div data-redact-auto="${rate}" data-redact-draw data-seed="${+p.id + 3}">${html(right)}</div>`;
    autoRedact(infoL); autoRedact(infoR);
    [infoL, infoR].forEach(box => { box.scrollTop = 0; drawIn(box, .4, MS.reveal ?? .3); });
  }

  function sweep(el) { if (!el || reduced) return; el.classList.remove('sweep'); void el.offsetWidth; el.classList.add('sweep'); }

  async function addVariant(btn) {
    const track = $('[data-track]', panel), msg = $('.panel__msg', panel);
    if (!track || track.classList.contains('is-busy')) return;
    const say = (t, ms) => { msg.textContent = t; track.classList.add('is-busy'); if (ms) setTimeout(() => track.classList.remove('is-busy'), ms); };
    const p = current >= 0 ? data[current] : null, size = btn.getAttribute('aria-label') || '';
    if (btn.getAttribute('aria-disabled') === 'true') { emit('error', { message: T.soldout, title: p && p.title, size }); return say(T.soldout, 1600); }
    say(T.adding); emit('adding');
    try {
      const r = await fetch(root + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: +btn.dataset.v, quantity: 1 }] }) });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.status === 422 ? T.max : (j.description || 'Error')); }
      await refreshCount();
      say(T.added, 1400);
      emit('added', { message: T.added, title: p && p.title, price: p && p.price, size });
    } catch (err) { const m = String(err.message || err).slice(0, 40); say(m, 2000); emit('error', { message: m, title: p && p.title, size }); }
  }

  if (grid) {
    items.forEach((el, i) => {
      if (!document.body.classList.contains('v2')) {   // v2: a card is a plain link to its product page
      el.addEventListener('click', e => { e.preventDefault(); if (current === i) return showPic(pic + 1); open(i); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
      }
      if (canHover) {
        const lab = $('.label', el);
        if (lab && $('.label__alt', lab).textContent.trim()) {
          let t;
          // hover swaps the name for the product type; no redaction bar (it spilled onto the neighbouring cell)
          el.addEventListener('mouseenter', () => { clearTimeout(t); lab.classList.add('is-alt'); });
          el.addEventListener('mouseleave', () => { clearTimeout(t); lab.classList.remove('is-alt'); });
        }
      }
    });
    panel && panel.addEventListener('click', e => { const s = e.target.closest('.size'); if (s) return addVariant(s); const b = e.target.closest('[data-pic]'); if (b) showPic(+b.dataset.pic); });
    prevBtn && prevBtn.addEventListener('click', () => step(-1));
    nextBtn && nextBtn.addEventListener('click', () => step(1));
    document.addEventListener('click', e => {
      if (current < 0) return;
      if (e.target.closest('.item.is-current,[data-panel],[data-info-l],[data-info-r],[data-prev],[data-next],.bar,.files,.cart,.dz__sh,.s-alert')) return;
      close();
    });
    addEventListener('keydown', e => {
      if (current < 0 || $('.files.is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowDown') { e.preventDefault(); showPic(pic + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); showPic(pic - 1); }
    });
    let sx = 0, sy = 0;
    addEventListener('touchstart', e => { if (current < 0 || e.touches.length > 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    addEventListener('touchend', e => {
      if (current < 0 || !sx) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = 0;
      if (e.target.closest && e.target.closest('.info')) return;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      else if (dy > 90) close();
    }, { passive: true });
    addEventListener('resize', () => { if (current >= 0) place(current, false); });
    addEventListener('popstate', e => {
      const st = e.state || {};
      if (typeof st.ms === 'number') open(st.ms, { push: false }); else { pushed = false; close({ history: false }); }
    });
    window.MSGrid = { has: id => data.some(d => d && String(d.id) === String(id)), open: (id, o) => { const i = data.findIndex(d => d && String(d.id) === String(id)); if (i >= 0) open(i, o); } };
    const pre = grid.dataset.open;
    if (pre) { const i = data.findIndex(d => d && String(d.id) === pre); if (i >= 0) { listUrl = grid.dataset.home || root; requestAnimationFrame(() => open(i, { animate: false, replace: true })); } }
  }

  /* ================= zoom button: + / back / close ================= */
  zoomBtn && zoomBtn.addEventListener('click', () => {
    if (body.classList.contains('is-cart')) return toggleCart(false);
    if (current >= 0) return close();
    if (!grid) { location.href = root; return; }
    const lv = LEVELS();
    if (idx >= lv.length - 1) dir = -1; else if (idx <= 0) dir = 1;
    zoomStep(dir);
    if (idx >= lv.length - 1) dir = -1; if (idx <= 0) dir = 1;
  });

  /* ================= bag ================= */
  const cartEl = $('[data-cart]');
  const money = c => {
    const f = MS.money || '${{amount}}';
    return f.replace(/\{\{\s*(\w+)\s*\}\}/, (_, k) => {
      let v = (c / 100).toFixed(/no_decimals/.test(k) ? 0 : 2);
      if (/amount_no_decimals/.test(k) || (MS.trim && v.endsWith('.00'))) v = v.replace(/\.00$/, '');
      return /comma/.test(k) ? v.replace('.', ',') : v.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    });
  };
  async function refreshCount(cart) {
    cart = cart || await (await fetch(root + 'cart.js', { headers: { Accept: 'application/json' } })).json();
    $$('[data-bag-count]').forEach(n => { const was = +n.dataset.n || 0; n.textContent = cart.item_count || ''; n.dataset.n = cart.item_count; if (cart.item_count > was && !reduced) { const b = n.closest('.bag'); if (b) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); setTimeout(() => b.classList.remove('is-bump'), 600); } } });
    return cart;
  }
  async function renderCart() {
    if (!cartEl) return;
    const cart = await refreshCount();
    const box = $('[data-cart-body]', cartEl);
    if (!cart.item_count) {
      box.innerHTML = `<div class="cart__empty"><span>${esc(T.empty)}</span></div>`;
      return;
    }
    box.innerHTML = `<div class="cart__in no-scroll-bar">
      <div class="cart__col">${cart.items.map((it, n) => `
        <div class="line">
          <a href="${esc(it.url)}">${it.image ? `<img src="${esc(it.image)}&width=200" alt="">` : ''}</a>
          <div class="line__meta"><span>${esc(it.product_title)}</span>${it.variant_title && !/default/i.test(it.variant_title) ? `<span style="color:var(--mute)">${esc(it.variant_title)}</span>` : ''}
            <div class="line__qty"><button type="button" data-q="${n + 1}:${it.quantity - 1}" aria-label="-">−</button><span>${it.quantity}</span><button type="button" data-q="${n + 1}:${it.quantity + 1}" aria-label="+">+</button></div></div>
          <span>${money(it.final_line_price)}</span>
        </div>`).join('')}</div>
      <div class="cart__col"><div class="sum">
        <div class="sum__row"><span>${esc(T.subtotal)}</span><span>${money(cart.total_price)}</span></div>
        <a class="btn" href="${root}checkout">${esc(T.checkout)}</a>
      </div></div></div>`;
  }
  function toggleCart(on) {
    if (!cartEl) { location.href = root + 'cart'; return; }
    on = on ?? !body.classList.contains('is-cart');
    body.classList.toggle('is-cart', on);
    body.classList.toggle('is-locked', on || current >= 0);
    if (on) { setIcon('close'); renderCart(); } else (current >= 0 ? setIcon('back') : iconForGrid());
    emit('cart', { on });
  }
  $$('[data-bag]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toggleCart(); }));
  cartEl && cartEl.addEventListener('click', async e => {
    const q = e.target.closest('[data-q]'); if (!q) return;
    const [line, quantity] = q.dataset.q.split(':').map(Number);
    await fetch(root + 'cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ line, quantity: Math.max(0, quantity) }) });
    renderCart();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('is-cart')) toggleCart(false); });
  if (!grid) iconForGrid();

  /* the shop appears: products on screen rise into place one after another, labels wipe on, the footer fades up.
     icons=true only when the bar icons were hidden until now (the first visit); anything already showing is left alone. */
  function revealShop(icons, opts = {}) {
    if (icons && opts.items !== false && window.MSX && window.MSX.enterShop && $('[data-grid] .item')) return window.MSX.enterShop();   // the full entrance (signal.js)
    document.documentElement.classList.remove('ms-intro');
    if (reduced) return;
    if (opts.items === false) { if (icons) $$('.bag .ico,.zoom').forEach(drawLogo); return; }   // the signal entrance (signal.js) brings the shop in itself
    const vh = innerHeight; let k = 0;
    $$('.item,.foot').forEach(el => el.getAnimations().forEach(a => a.cancel()));
    $$('.item').forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const d = Math.min(k++, 12) * 45;
      el.animate([{ opacity: 0, transform: 'translateY(26px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      const lab = $('.label', el);
      if (lab) lab.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: d + 200, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    });
    $$('main > :not(:has(.item))').forEach(el => { if (el.getBoundingClientRect().top < vh) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); });
    $$('.foot').forEach(f => f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 300 + k * 45, fill: 'backwards' }));
    if (icons) $$('.bag .ico,.zoom').forEach(drawLogo);
  }

  /* ================= first visit, grid intro =================
     The MS logo, cut into the nine bars it is drawn from, rises up from the bottom until it fills the
     screen, warps toward a point that sweeps three corners, then settles and shrinks into the logo in the bar
     while the white ground fades to show the shop underneath. */
  const MODS = [[708.5, 20.0, 630.5, 30.5], [17.0, 20.0, 364.0, 31.0], [399.5, 20.5, 290.5, 30.5], [707.0, 80.5, 632.5, 35.5], [314.0, 53.0, 67.5, 71.0], [1264.0, 121.5, 76.0, 20.0], [709.0, 146.5, 631.0, 37.0], [33.0, 53.0, 67.0, 132.5], [623.0, 53.0, 67.5, 133.0]];
  const LETTERS = [[17, 381], [399.5, 690], [707, 1339.5]];
  const EASE = { p1in: t => t * t, p1out: t => 1 - (1 - t) ** 2, p2out: t => 1 - (1 - t) ** 3, p3io: t => t < .5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4 };
  function warp(c, k) { if (!k) return v => v; const n = 1 / (1 + k), r = Math.min(.999, Math.max(.001, c)); return v => v <= r ? r * (v / r) ** n : r + (1 - r) * (1 - ((1 - v) / (1 - r)) ** n); }
  function gridIntro(head) {
    const pre = document.createElement('div'); pre.className = 'grid-intro'; pre.setAttribute('aria-hidden', 'true');
    const ground = document.createElement('div'); ground.className = 'grid-intro__ground'; pre.append(ground);
    const els = MODS.map(() => { const i = document.createElement('i'); pre.append(i); return i; });
    body.append(pre); head.style.opacity = '0';
    const W = () => innerWidth, H = () => innerHeight;
    const lens = { x: .5, y: .5, spread: 0 }, box = { x0: 0, x1: W(), top: H(), bottom: H() }, gy = { o: 1 };
    const draw = () => {
      const span = box.x1 - box.x0, d = LETTERS.map(([a, b]) => Math.hypot((a + b) / 2 / 1356 - lens.x, .5 - lens.y));
      const avg = d.reduce((x, y) => x + y, 0) / d.length, f = i => Math.max(.15, 1 + lens.spread * 1.6 * (d[i] - avg));
      const ws = LETTERS.map(([a, b], i) => (b - a) * f(i)), gs = LETTERS.map((l, i) => i < 2 ? (LETTERS[i + 1][0] - l[1]) * f(i) : 0);
      const tot = ws.reduce((x, y) => x + y, 0) + gs.reduce((x, y) => x + y, 0); let x = 0; const xs = [];
      ws.forEach((w, i) => { xs.push([box.x0 + x / tot * span, box.x0 + (x + w) / tot * span]); x += w + gs[i]; });
      const wy = warp(lens.y, 1.4 * lens.spread), h = box.bottom - box.top;
      MODS.forEach(([mx, my, mw, mh], k) => {
        const li = mx < 395 ? 0 : mx < 700 ? 1 : 2, [la, lb] = LETTERS[li], [xa, xb] = xs[li], s = (xb - xa) / (lb - la);
        const l = xa + (mx - la) * s, r = xa + (mx + mw - la) * s, t = box.top + wy(my / 204) * h, b = box.top + wy((my + mh) / 204) * h;
        const st = els[k].style; st.left = l + 'px'; st.top = t + 'px'; st.width = Math.max(0, r - l) + 'px'; st.height = Math.max(0, b - t) + 'px';
      });
      ground.style.opacity = gy.o;
    };
    // the same beats as the reference: rise .35s in over 1.1s, three corner sweeps .84s apart, settle over 1.2s
    const tw = [];
    const to = (o, v, at, dur, ease) => tw.push({ o, v, at, dur, ease, from: null });
    to(box, { top: 0 }, .35, 1.1, EASE.p2out);
    to(lens, { x: .02, y: .02, spread: 1 }, .35, 1.1, EASE.p2out);
    let a = 1.57, prev = { x: .02, y: .02, spread: 1 };
    [{ x: .98, y: .02, spread: 1 }, { x: .02, y: .98, spread: 1 }].forEach((e, i) => {
      const mid = (p, q) => (p + q) / 2 + (.5 - (p + q) / 2) * .56;
      to(lens, { x: mid(prev.x, e.x), y: mid(prev.y, e.y), spread: (prev.spread + e.spread) / 2 }, a, .35, i === 0 ? EASE.p2out : EASE.p1in);
      to(lens, e, a + .35, .35, EASE.p1out); prev = e; a += .84;
    });
    const hb = () => head.getBoundingClientRect();
    tw.push({ o: lens, v: { x: .5, y: .5, spread: 0 }, at: a, dur: 1.2, ease: EASE.p3io, from: null });
    tw.push({ o: box, v: null, at: a, dur: 1.2, ease: EASE.p3io, from: null, toFn: () => { const r = hb(); return { x0: r.left, x1: r.right, top: r.top, bottom: r.bottom }; } });
    tw.push({ o: gy, v: null, at: a, dur: 1.2, ease: EASE.p3io, from: null, toFn: () => ({ o: 0 }) });
    const total = a + 1.2; let t0 = performance.now(), raf = 0, done = false;
    const frame = now => {
      const t = (now - t0) / 1000;
      tw.forEach(w => {
        if (t < w.at) return;
        if (!w.from) { w.v = w.v || w.toFn(); w.from = {}; for (const k in w.v) w.from[k] = w.o[k]; }
        const p = w.ease(Math.min(1, (t - w.at) / w.dur));
        for (const k in w.v) w.o[k] = w.from[k] + (w.v[k] - w.from[k]) * p;
      });
      draw();
      if (t < total) raf = requestAnimationFrame(frame); else finish();
    };
    const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); head.style.opacity = ''; pre.classList.add('is-done'); setTimeout(() => pre.remove(), 400); revealShop(true); };
    // any tap skips straight to the end
    addEventListener('pointerdown', () => { if (!done) { t0 = performance.now() - total * 1000 + 1; } }, { once: true });
    addEventListener('keydown', () => { if (!done) { t0 = performance.now() - total * 1000 + 1; } }, { once: true });
    draw(); raf = requestAnimationFrame(frame);
  }

  /* ================= logo: lines trace in on the first visit, again on hover ================= */
  const drawLogo = svg => { svg.classList.remove('is-draw'); void svg.getBoundingClientRect(); svg.classList.add('is-draw'); };
  (() => {
    let seen = false; try { seen = sessionStorage.getItem('ms-logo') === '1'; sessionStorage.setItem('ms-logo', '1'); } catch (e) {}
    const head = $('.bar__logo .logo-ms');
    // the signal intro (assets/signal.js) runs the loader itself and calls revealShop when the visitor is let in
    window.MSX = Object.assign(window.MSX || {}, { revealShop, drawLogo, signalIntro: !seen && !reduced && !!head && MS.intro === 'signal', themeIntro: !seen && !reduced && !!head && MS.intro !== 'none' && MS.intro !== 'signal' });
    if (!seen && !reduced && head && MS.intro === 'grid') gridIntro(head);
    else if (!seen && !reduced && head && MS.intro !== 'none' && MS.intro !== 'signal') {
      // first visit: the logo traces itself large, fills, then settles into the bar
      const intro = document.createElement('div'); intro.className = 'intro'; intro.setAttribute('aria-hidden', 'true');
      const big = head.cloneNode(true); big.removeAttribute('role'); intro.append(big); body.append(intro);
      head.style.opacity = '0'; drawLogo(big);
      let done = false; const timers = [];
      const finish = () => {
        if (done) return; done = true; timers.forEach(clearTimeout);
        intro.classList.add('is-out'); head.style.opacity = '';
        setTimeout(() => intro.remove(), 450); revealShop(true);
      };
      timers.push(setTimeout(() => {
        const a = big.getBoundingClientRect(), b = head.getBoundingClientRect();
        big.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px,${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(${b.width / a.width})`;
        intro.classList.add('is-fly');
      }, 2500));
      timers.push(setTimeout(finish, 3250));
      addEventListener('pointerdown', finish, { once: true }); addEventListener('keydown', finish, { once: true });
    }
    // no intro to wait for (or no logo): let go of anything held back
    if (seen || !head || reduced || MS.intro === 'none') document.documentElement.classList.remove('ms-intro');
  })();

  /* ================= idle on the home page: the grid screen =================
     The same machinery as the first-visit grid intro (after Obys' Grids preloader): the nine bars of the MS
     rise from the bottom until they fill the screen, then a warp point keeps sweeping from corner to corner,
     widening the letter nearest to it, for as long as nobody touches the page. On wake the bars settle back
     into the logo in the bar (1.2s) and the white ground fades. */
  function idleGrid(head) {
    const pre = document.createElement('div'); pre.className = 'grid-intro grid-idle'; pre.setAttribute('aria-hidden', 'true');
    const ground = document.createElement('div'); ground.className = 'grid-intro__ground'; pre.append(ground);
    const els = MODS.map(() => { const i = document.createElement('i'); pre.append(i); return i; });
    body.append(pre);
    const W = () => innerWidth, H = () => innerHeight;
    const lens = { x: .5, y: .5, spread: 0 }, box = { x0: 0, x1: W(), top: H(), bottom: H() }, gy = { o: 0 };
    const dpr = window.devicePixelRatio || 1, snap = v => Math.round(v * dpr) / dpr;   // whole device pixels: crisp, no shimmer
    const draw = () => {
      const span = box.x1 - box.x0, d = LETTERS.map(([a, b]) => Math.hypot((a + b) / 2 / 1356 - lens.x, .5 - lens.y));
      const avg = d.reduce((x, y) => x + y, 0) / d.length, f = i => Math.max(.15, 1 + lens.spread * 1.6 * (d[i] - avg));
      const ws = LETTERS.map(([a, b], i) => (b - a) * f(i)), gs = LETTERS.map((l, i) => i < 2 ? (LETTERS[i + 1][0] - l[1]) * f(i) : 0);
      const tot = ws.reduce((x, y) => x + y, 0) + gs.reduce((x, y) => x + y, 0); let x = 0; const xs = [];
      ws.forEach((w, i) => { xs.push([box.x0 + x / tot * span, box.x0 + (x + w) / tot * span]); x += w + gs[i]; });
      const wy = warp(lens.y, 1.4 * lens.spread), h = box.bottom - box.top;
      MODS.forEach(([mx, my, mw, mh], k) => {
        const li = mx < 395 ? 0 : mx < 700 ? 1 : 2, [la, lb] = LETTERS[li], [xa, xb] = xs[li], s = (xb - xa) / (lb - la);
        const l = snap(xa + (mx - la) * s), r = snap(xa + (mx + mw - la) * s), t = snap(box.top + wy(my / 204) * h), b = snap(box.top + wy((my + mh) / 204) * h);
        const st = els[k].style; st.left = l + 'px'; st.top = t + 'px'; st.width = Math.max(0, r - l) + 'px'; st.height = Math.max(0, b - t) + 'px';
      });
      ground.style.opacity = gy.o;
    };
    let tw = [], t0 = performance.now(), raf = 0, waking = false, a = 0, corner = 0;
    const to = (o, v, at, dur, ease, toFn) => tw.push({ o, v, at, dur, ease, toFn, from: null });
    const CORNERS = [{ x: .02, y: .02, spread: 1 }, { x: .98, y: .02, spread: 1 }, { x: .98, y: .98, spread: 1 }, { x: .02, y: .98, spread: 1 }];
    // the ground fades up, the bars rise, the warp opens toward the first corner (the intro's first beat)
    to(gy, { o: 1 }, 0, .5, EASE.p2out);
    to(box, { top: 0 }, .35, 1.1, EASE.p2out);
    to(lens, CORNERS[0], .35, 1.1, EASE.p2out);
    a = 1.45;
    // then round the frame, corner to corner along the edges: .7s a side, linear, no pause, full stretch the whole way (Grids' loop)
    const linear = v => v;
    const queue = n => { for (let i = 0; i < n; i++) {
      corner = (corner + 1) % CORNERS.length;
      to(lens, CORNERS[corner], a, .7, linear); a += .7;
    } };
    queue(4);
    const frame = now => {
      const t = (now - t0) / 1000;
      tw.forEach(w => {
        if (t < w.at) return;
        if (!w.from) { w.v = w.v || w.toFn(); w.from = {}; for (const k in w.v) w.from[k] = w.o[k]; }
        const p = w.ease(Math.min(1, (t - w.at) / w.dur));
        for (const k in w.v) w.o[k] = w.from[k] + (w.v[k] - w.from[k]) * p;
      });
      tw = tw.filter(w => t < w.at + w.dur + .05);
      if (!waking && a - t < 2) queue(2);
      draw();
      if (waking && !tw.length) { pre.classList.add('is-done'); head.style.opacity = ''; setTimeout(() => pre.remove(), 400); return; }
      if (document.hidden && !waking) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
    };
    draw(); raf = requestAnimationFrame(frame);
    // wake: everything still running is dropped; the bars settle into the bar's logo and the ground fades (the intro's last beat)
    pre.wake = () => {
      if (waking) return; waking = true;
      tw = []; t0 = performance.now();
      const hb = () => { const r = head.getBoundingClientRect(); return { x0: r.left, x1: r.right, top: r.top, bottom: r.bottom }; };
      head.style.opacity = '0';
      to(lens, { x: .5, y: .5, spread: 0 }, 0, 1.2, EASE.p3io);
      to(box, null, 0, 1.2, EASE.p3io, hb);
      to(gy, { o: 0 }, 0, 1.2, EASE.p3io);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    return pre;
  }

  /* ================= idle on the home page: after a while, the grid screen (or the logo trace) ================= */
  (() => {
    const secs = +MS.idle || 0, head = $('.bar__logo .logo-ms');
    if (!secs || !head || !body.classList.contains('tpl-index')) return;
    let t = 0, shade = null, mx = -1, my = -1;
    const busy = () => body.classList.contains('is-open') || body.classList.contains('is-files') || body.classList.contains('is-cart') || document.hidden;
    const show = () => {
      if (shade || busy()) return arm();
      if (MS.idleStyle !== 'trace' && !reduced) { shade = idleGrid(head); return; }
      shade = document.createElement('div'); shade.className = 'idle'; shade.setAttribute('aria-hidden', 'true');
      const big = head.cloneNode(true); big.removeAttribute('role'); shade.append(big); body.append(shade);
      requestAnimationFrame(() => shade.classList.add('is-on'));
      if (reduced) { big.classList.add('is-breathe'); return; }
      drawLogo(big);
      setTimeout(() => { if (big.isConnected) { big.classList.remove('is-draw'); big.classList.add('is-breathe'); } }, 2300);
    };
    const hide = () => { if (!shade) return; const s = shade; shade = null; if (s.wake) return s.wake(); s.classList.remove('is-on'); setTimeout(() => s.remove(), 700); };
    const arm = () => { clearTimeout(t); t = setTimeout(show, secs * 1000); };
    const wake = () => { hide(); arm(); };
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, wake, { passive: true, capture: true }));
    addEventListener('pointermove', e => { if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 6) { mx = e.clientX; my = e.clientY; wake(); } }, { passive: true });
    document.addEventListener('visibilitychange', wake);
    arm();
  })();

  /* ================= files: folder stack (logo) ================= */
  const files = $('#files');
  if (files) {
    const stack = $('[data-stack]', files), folds = $$('[data-fold]', files), back = $('[data-fold-back]', files);
    let last, active = null, timers = [], ready = 0;
    const T_ = (fn, ms) => timers.push(setTimeout(fn, reduced ? 0 : ms));
    const clearT = () => { timers.forEach(clearTimeout); timers = []; };
    let sized = false;
    const idle2 = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
    const sizeStack = () => {
      sized = true;
      const drawer = files.classList.contains('files--drawer');
      const n = drawer ? stack.children.length : folds.length, vh = innerHeight;
      files.style.setProperty('--n', n);
      const base = drawer ? (mqMobile.matches ? 30 : 34) : (mqMobile.matches ? 40 : 46);
      files.style.setProperty('--step', Math.max(drawer ? 16 : 26, Math.min(base, (vh * (drawer ? .6 : .42)) / Math.max(1, n - 1))) + 'px');
      if (drawer) {
        // back of the drawer about 86% as wide as the front, as seen from above
        const P = parseFloat(getComputedStyle(files).getPropertyValue('--persp')) || 1100, s0 = .86;
        files.style.setProperty('--zd', (P * (1 / s0 - 1) / Math.max(1, n - 1)).toFixed(2) + 'px');
        files.style.setProperty('--s0', s0);
      }
    };
    const clearHover = () => folds.forEach(f => f.classList.remove('is-dip', 'is-lift'));

    // "directory" decodes letter by letter each time the menu opens
    const label = $('.files__label', files), labelText = label ? label.textContent.trim() : '';
    function decode() {
      if (!label) return;
      if (reduced || !(MS.signal && MS.signal.scramble)) { label.textContent = labelText; return; }
      const G = 'ABCDEFGHKMNPRSTVWXYZ0123456789#%&$', n = labelText.length, t0 = performance.now();
      const tick = now => {
        const t = now - t0; let out = '', done = 0;
        for (let i = 0; i < n; i++) {
          const at = 280 + i * 55;
          if (labelText[i] === ' ' || t >= at) { out += labelText[i]; done++; } else out += t > i * 20 ? G[Math.random() * G.length | 0] : '\u00a0';
        }
        if (label.firstChild && label.firstChild.nodeType === 3 && label.childNodes.length === 1) label.firstChild.data = out; else label.textContent = out;
        if (done < n) requestAnimationFrame(tick); else label.textContent = labelText;
      };
      requestAnimationFrame(tick);
    }
    // the shop leaves: products on screen sink and fade, nearest the top first
    function exitFx() {
      const vh = innerHeight; let k = 0;
      $$('.item').forEach(el => {
        const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(18px) scale(.97)' }], { duration: 380, delay: Math.min(k++, 12) * 28, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }); T_(() => a.cancel(), 1000);
      });
      $$('.foot').forEach(f => { const a = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }); T_(() => a.cancel(), 1000); });
    }
    // the shop comes back: products on screen rise into place one after another (the bar icons were never gone, so they stay put)
    function returnFx() { revealShop(false); }
    // the directory X and the header + are the same mark: it travels across the top between them
    function xToPlus() {
      const x = $('.files__x', files), z = $('.bar .zoom'); if (!x || !z) return null;
      const a = x.getBoundingClientRect(), b = z.getBoundingClientRect();
      return { x, dx: (b.left + b.width / 2) - (a.left + a.width / 2), dy: (b.top + b.height / 2) - (a.top + a.height / 2) };
    }
    function slideX(toPlus, dur, delay) {
      const m = xToPlus(); if (!m || reduced) return;
      const far = `translate(${m.dx}px,${m.dy}px)`;
      m.x.getAnimations().forEach(a => a.cancel());
      const k = toPlus ? [{ transform: 'none' }, { transform: 'translateX(12px)', offset: .18 }, { transform: far }] : [{ transform: far }, { transform: 'translateX(-12px)', offset: .82 }, { transform: 'none' }];
      m.x.animate(k, { duration: dur, delay, easing: 'cubic-bezier(.7,0,.2,1)', fill: toPlus ? 'forwards' : 'backwards' });
    }
    // closing: the label scrambles away right to left, the X turns back into a + and its bars pull in
    function leaveFx() {
      if (reduced) return;
      files.classList.add('is-leaving');
      if (!label || !(MS.signal && MS.signal.scramble)) return;
      const G = 'ABCDEFGHKMNPRSTVWXYZ0123456789#%&$', n = labelText.length, t0 = performance.now();
      const tick = now => {
        const t = now - t0; let out = '', gone = 0;
        for (let i = 0; i < n; i++) {
          const k = n - 1 - i, at = k * 32;
          if (t < at) out += labelText[i];
          else if (t < at + 140) out += G[Math.random() * G.length | 0];
          else { out += '\u00a0'; gone++; }
        }
        if (label.firstChild && label.firstChild.nodeType === 3 && label.childNodes.length === 1) label.firstChild.data = out; else label.textContent = out;
        if (gone < n && files.classList.contains('is-leaving')) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    function openMenu(viaInk) {
      if (files.classList.contains('is-open')) return;
      files.classList.remove('is-leaving', 'is-revealing', 'is-shutting', 'is-locked'); if (label) label.textContent = labelText;
      // the logo presses and re-traces, the shop sinks away, the directory lowers like a blind
      if (!reduced) {
        if (!viaInk) { const lg = $('.bar__logo'); if (lg) { lg.classList.remove('is-press'); void lg.offsetWidth; lg.classList.add('is-press'); } exitFx(); }
        if (label) label.textContent = '\u00a0';
        T_(decode, viaInk ? 200 : 480);
        requestAnimationFrame(() => slideX(false, 620, viaInk ? 120 : 200));
      } else decode();
      last = document.activeElement; if (!sized) sizeStack();
      files.removeAttribute('inert'); body.classList.add('is-files'); emit('files', { on: true });
      void files.offsetWidth;
      files.classList.add('is-open');
      clearTimeout(ready); ready = setTimeout(() => { files.classList.add('is-ready'); T_(warmFolds, 1600); }, reduced ? 0 : 1300 + folds.length * 70);   // warm the sheets once the drawer has settled
      if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => $('[data-fold-open]', files)?.focus({ preventScroll: true }), 400);
    }
    function closeMenu(fast) {
      clearT(); clearTimeout(ready);
      if (active) resetFold(active, true);
      clearHover();
      if (!fast && !reduced) { files.classList.add('is-revealing'); setTimeout(() => files.classList.remove('is-revealing', 'is-shutting', 'is-locked'), 620); }
      files.classList.remove('is-ready', 'has-open', 'is-open');
      setTimeout(() => { files.classList.remove('is-leaving'); if (label) label.textContent = labelText; const x = $('.files__x', files); if (x) x.getAnimations().forEach(a => a.cancel()); }, 640);
      files.setAttribute('inert', ''); body.classList.remove('is-files'); emit('files', { on: false });
      if (!fast) { last && last.focus({ preventScroll: true }); setTimeout(returnFx, 90); }
    }
    /* ---- an open folder is a pile of full-page sheets: swipe or drag left/right to deal through it ---- */
    // a sheet's size depends only on the screen (an open folder fills it below the bar), so it is worked out from the
    // viewport instead of measured: cards never relayout while a folder grows, and closed folders can be pre-rendered
    const dwNow = () => innerWidth < 768   // phones: the sheet runs the full width of the folder, edge to edge inside the frame
      ? Math.round(Math.max(160, Math.min(innerWidth - 14, (innerHeight - 64 - 28 - 40 - 8) / 1.32)))
      : Math.round(Math.max(160, Math.min(620, innerWidth - 48, (innerHeight - 64 - 28 - 40 - 20) / 1.32)));
    function stackSize(f) { const g = $('.fold__grid--docs', f); if (g) g.style.setProperty('--dw', dwNow() + 'px'); }
    // while the directory is open and idle, get each folder's sheets laid out and painted ahead of time, one per idle slice
    function warmFolds() {
      const todo = folds.filter(f => !f.classList.contains('is-warm') && $('.fold__grid--docs', f));
      const cards = []; todo.forEach(f => { const g = $('.fold__grid--docs', f); stackSize(f); g.classList.add('is-stack'); f.classList.add('is-warm'); $$('.card', g).forEach(c => cards.push(c)); });
      // one sheet per idle slice, so no single frame carries a whole folder
      const next = () => { if (!files.classList.contains('is-open')) return; const c = cards.shift(); if (!c) return; c.classList.add('is-warm'); idle2(next); };
      idle2(next);
    }
    function stackLay(f, first) {
      const g = $('.fold__grid--docs', f); if (!g) return;
      const docs = $$('.card', g), cur = +g.dataset.cur || 0;
      docs.forEach((d, i) => {
        const k = i - cur;
        let t, o = 1;
        // a page turn: read sheets swing over on their left edge and go edge-on; the pile underneath sits square
        // a swipe: read sheets have slid off the side they were thrown to; the pile underneath sits square
        if (k < 0) { const s = +d.dataset.out || -1; t = `translate(calc(-50% + ${s * offX()}px), -50%) rotate(${s * 9}deg) scale(1)`; }   // stays visible: it is simply off screen, so it can slide straight back
        else if (k === 0) t = `translate(-50%, -50%) rotate(0deg) scale(1)`;
        else { t = `translate(-50%, calc(-50% + ${Math.min(k, 4) * 5}px)) rotate(0deg) scale(${1 - Math.min(k, 4) * .02})`; if (k > 4) o = 0; }
        d.style.zIndex = k < 0 ? 100 + k : 100 - k;
        d.style.setProperty('--sh', k > 0 ? Math.min(k, 4) * .06 : 0);
        d.style.opacity = o;
        d.style.transitionDelay = first === 'rewind' ? (docs.length - 1 - i) * 70 + 'ms' : first ? Math.min(i, 6) * 70 + 'ms' : '0ms';
        d.style.transform = t;
        d.classList.toggle('is-top', k === 0);
        d.setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); d.tabIndex = k === 0 ? 0 : -1;
      });
      const done = cur >= docs.length; g.classList.toggle('is-empty', done);
      const c = $('.fold__count', f); if (c) c.innerHTML = `<button type="button" data-st="-1" aria-label="${MS.t?.prev || 'Previous'}"${cur ? '' : ' disabled'}><i></i><i></i></button><span>${done ? 'empty' : String(cur + 1).padStart(2, '0') + ' / ' + String(docs.length).padStart(2, '0')}</span><button type="button" data-st="1" aria-label="${MS.t?.next || 'Next'}"${done ? ' disabled' : ''}><i></i><i></i></button>`;
    }
    // how far a sheet travels to be fully off screen to the side
    const offX = () => { const w = dwNow(); return Math.round(innerWidth / 2 + w / 2 + w * .2 + 40); };
    function stackGo(f, n, side) {
      const g = $('.fold__grid--docs', f); if (!g) return;
      const docs = $$('.card', g), cur = +g.dataset.cur || 0, nx = Math.max(0, Math.min(docs.length, cur + n));
      if (nx === cur) { const top = docs[cur]; if (top && !reduced) top.animate([{ translate: '0 0' }, { translate: `${-n * 14}px 0` }, { translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' }); return; }
      if (n > 0) for (let i = cur; i < nx; i++) docs[i].dataset.out = side || -1;   // it leaves toward the side it was swiped
      g.dataset.cur = nx; stackLay(f);
      const top = docs[nx]; if (top && !top.dataset.drawn) { top.dataset.drawn = 1; }
    }
    function stackRewind(f) {
      const g = $('.fold__grid--docs', f); if (!g || g.dataset.rewinding) return;
      const n = $$('.card', g).length; g.dataset.rewinding = 1;
      g.dataset.cur = 0; stackLay(f, 'rewind');
      T_(() => { delete g.dataset.rewinding; closeFold(); }, reduced ? 0 : n * 70 + 750);
    }
    function stackInit(f) {
      const g = $('.fold__grid--docs', f); if (!g) return;
      g.classList.add('is-stack'); g.dataset.cur = 0; delete g.dataset.rewinding;
      if (!$('.fold__count', f)) { const c = document.createElement('div'); c.className = 'fold__count'; g.after(c); }
      stackSize(f);
      $$('.card', g).forEach(d => { d.style.transition = 'none'; d.style.transform = 'translate(-50%, 60vh) rotate(4deg)'; d.style.opacity = 0; });
      void g.offsetWidth; $$('.card', g).forEach(d => d.style.transition = '');
      stackLay(f, true);
      $$('.card,.card img', g).forEach(d => d.setAttribute('draggable', 'false'));
      if (g.dataset.bound) return; g.dataset.bound = 1;
      g.addEventListener('dragstart', e => e.preventDefault());
      // drag / swipe the top sheet
      let x0 = 0, y0 = 0, dx = 0, drag = false, moved = false, el = null, back = null;
      // the top sheet follows the finger and tilts a little the way it is going
      const slide = (c, x) => { c.style.transform = `translate(calc(-50% + ${x}px), -50%) rotate(${x / offX() * 9}deg) scale(1)`; c.style.opacity = 1; };
      g.addEventListener('pointerdown', e => {
        el = e.target.closest('.card.is-top') || (g.classList.contains('is-empty') ? g : null); if (!el || e.button > 0) return;
        x0 = e.clientX; y0 = e.clientY; dx = 0; drag = true; moved = false; back = null;
      });
      addEventListener('pointermove', e => {
        if (!drag || !el) return;
        dx = e.clientX - x0; const dy = e.clientY - y0, w = Math.max(200, g.clientWidth * .8);
        if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          moved = true; try { g.setPointerCapture(e.pointerId); } catch (_) {}
          const docs = $$('.card', g), cur = +g.dataset.cur || 0;
          back = cur > 0 ? docs[cur - 1] : null;
          [el, back].forEach(c => c && c !== g && (c.style.transition = 'none'));
        }
        if (!moved) return;
        if (el !== g) slide(el, dx);
        else if (back) { const s = +back.dataset.out || -1, X = offX(); slide(back, s * Math.max(0, X - Math.abs(dx) * X / w)); }
      }, { passive: true });
      const end = () => {
        if (!drag) return; drag = false; if (!el) return;
        [el, back].forEach(c => c && c !== g && (c.style.transition = ''));
        // either way throws the top sheet off that side; on an emptied pile a swipe brings the last one back
        if (moved && Math.abs(dx) > Math.min(70, g.clientWidth * .15) && (el !== g || back)) stackGo(f, el !== g ? 1 : -1, dx < 0 ? -1 : 1); else stackLay(f);
        if (moved) setTimeout(() => { moved = false; }, 0); el = null; back = null;
      };
      addEventListener('pointerup', end); addEventListener('pointercancel', end);
      g.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); return; } const back = e.target.closest('.card:not(.is-top)'); if (back) { e.preventDefault(); e.stopPropagation(); const i = $$('.card', g).indexOf(back); stackGo(f, i - (+g.dataset.cur || 0)); } }, true);
      f.addEventListener('click', e => {
        const b = e.target.closest('[data-st]'); if (b) { e.preventDefault(); return stackGo(f, +b.dataset.st); }
        if (g.classList.contains('is-empty') && e.target.closest('[data-fold-in]')) { e.preventDefault(); stackRewind(f); }
      });
      // trackpad sideways swipe
      let lock = 0;
      g.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || Date.now() < lock) return; lock = Date.now() + 450; stackGo(f, e.deltaX > 0 ? 1 : -1); }, { passive: true });
    }
    addEventListener('keydown', e => { if (!active || !files.classList.contains('is-open')) return; if (e.key === 'ArrowRight') stackGo(active, 1); if (e.key === 'ArrowLeft') stackGo(active, -1); if (e.key === 'Enter' && $('.fold__grid--docs.is-empty', active)) stackRewind(active); });
    addEventListener('resize', () => { if (active) stackSize(active); });

    function resetFold(f, instant) {
      f.classList.remove('is-revealed', 'is-cover-open', 'is-active', 'is-returning');
      const sg = $('.fold__grid--docs', f); if (sg) { sg.classList.remove('is-empty'); $$('.card', sg).forEach(d => { d.style.transform = d.style.opacity = d.style.zIndex = d.style.transitionDelay = ''; d.classList.remove('is-top'); d.removeAttribute('aria-hidden'); d.removeAttribute('tabindex'); }); }
      f.style.top = f.style.left = f.style.width = f.style.height = '';
      $('[data-fold-open]', f).setAttribute('aria-expanded', 'false');
      active = null; back.hidden = true;
    }

    /* move a folder between its slot and full page without animating its size: jump to the end box (one layout),
       then play the difference back as translate + scale, which the GPU does without relayout or repaint */
    function flipFold(f, change, dur = 900) {
      const a = f.getBoundingClientRect();
      f.style.transition = 'none'; f.getAnimations().forEach(x => x.cancel());
      change();
      const b = f.getBoundingClientRect();
      f.offsetWidth; f.style.transition = '';
      if (reduced || !b.width || !b.height) return;
      const sx = a.width / b.width, sy = a.height / b.height, dx = a.left - b.left, dy = a.top - b.top;
      f.style.transformOrigin = '0 0';
      f.animate([{ translate: `${dx}px ${dy}px`, scale: `${sx} ${sy}` }, { translate: '0 0', scale: '1 1' }], { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)' })
        .finished.then(() => { f.style.transformOrigin = ''; }, () => {});
    }
    function openFold(f) {
      if (active || !files.classList.contains('is-ready')) return;
      active = f; clearHover();
      const k = folds.indexOf(f);
      const sr = stack.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      const W = vw, top = 64;
      files.classList.add('has-open');
      flipFold(f, () => {
        f.classList.add('is-active');
        f.style.top = top - sr.top + 'px';
        f.style.left = (vw - W) / 2 - sr.left + 'px';
        f.style.width = W + 'px';
        f.style.height = vh - top + 'px';
      });
      $('[data-fold-in]', f).scrollTop = 0;
      $('[data-fold-open]', f).setAttribute('aria-expanded', 'true');
      back.hidden = false;
      T_(() => f.classList.add('is-cover-open'), 380);
      T_(() => { stackInit(f); f.classList.add('is-revealed'); }, 950);
      T_(() => { const d = $$('.doc', f)[0]; if (d) drawIn(d, 0, MS.reveal ?? .3); $$('.doc', f).slice(1).forEach(x => drawIn(x, 0, 0)); }, 1350);
      T_(() => ($('.card', f) || back).focus({ preventScroll: true }), 1400);
    }
    function closeFold() {
      const f = active; if (!f) return;
      clearT();
      f.classList.remove('is-revealed');
      T_(() => f.classList.remove('is-cover-open'), 220);
      T_(() => {
        { const k = folds.indexOf(f); folds.forEach((o, j) => { if (o !== f) o.style.setProperty('--away', Math.abs(j - k) - 1); }); }
        flipFold(f, () => { f.style.top = f.style.left = f.style.width = f.style.height = ''; });
        f.classList.add('is-returning');
        folds.forEach(o => { if (o !== f) o.classList.add('is-returning'); });
        files.classList.remove('has-open');
      }, 1000);
      T_(() => { folds.forEach(o => o.classList.remove('is-returning')); resetFold(f); $('[data-fold-open]', f).focus({ preventScroll: true }); }, 2000);
    }

    // goo transition: the directory oozes in over the shop from the logo, and melts back off it when closed
    const useGoo = () => MS.transition !== 'classic' && !reduced && Goo.ok;
    let gooing = false;
    if (useGoo()) files.classList.add('is-goo');   // the goo edge replaces the blind-style wipes
    const centre = el => { const r = el && el.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, 40]; };
    function gooOpen(from) {
      if (gooing) return; gooing = true;
      const lg = $('.bar__logo'); if (lg) { lg.classList.remove('is-press'); void lg.offsetWidth; lg.classList.add('is-press'); }
      const [x, y] = centre(from || lg);
      files.style.clipPath = files.style.webkitClipPath = 'inset(50% 50% 50% 50%)';
      openMenu(true);
      files.classList.add('is-gooing');
      Goo.grow(files, x, y).then(() => { gooing = false; files.classList.remove('is-gooing'); });
    }
    function gooClose(delay = 0) {
      if (gooing) return; gooing = true;
      clearHover(); leaveFx();
      files.classList.add('is-gooing');
      new Promise(r => delay ? setTimeout(r, delay) : r()).then(() => Goo.melt(files)).then(() => { files.classList.remove('is-gooing'); if (active) resetFold(active, true); closeMenu(true); Goo.clear(files); files.classList.remove('is-leaving'); if (label) label.textContent = labelText; gooing = false; });
    }
    $$('[data-files-open]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const open = files.classList.contains('is-open');
      if (useGoo()) return open ? gooClose() : gooOpen(b);
      open ? closeMenu() : openMenu();
    }));
    // drawer styles: push the drawer back into its slot and lock it, then close
    let shutting = false;
    function shutDrawer() {
      if (shutting) return;
      if (!files.classList.contains('is-open')) return;
      if (active) { leaveFx(); slideX(true, 420, 0); return void setTimeout(() => closeMenu(), reduced ? 0 : 440); }
      if (!files.classList.contains('files--drawer') || reduced) { leaveFx(); slideX(true, 420, 0); shutting = true; return void setTimeout(() => { closeMenu(); shutting = false; }, reduced ? 0 : 440); }
      shutting = true; clearHover(); leaveFx(); slideX(true, 760, 240);
      files.classList.add('is-shutting');
      setTimeout(() => files.classList.add('is-locked'), 760);
      setTimeout(() => { closeMenu(); shutting = false; }, 1250);
    }
    $$('[data-files-close]', files).forEach(b => b.addEventListener('click', e => { if (useGoo()) { e.preventDefault(); return gooClose(); } shutDrawer(); }));
    $$('.drawer__front,.desk', files).forEach(el => el.addEventListener('click', e => { if (!active) { e.preventDefault(); shutDrawer(); } }));
    back.addEventListener('click', closeFold);
    folds.forEach((f, k) => {
      f.addEventListener('click', e => {
        if (f === active) return;
        if (e.target.closest('a')) e.preventDefault();
        openFold(f);
      });
      if (canHover) {
        f.addEventListener('mouseenter', () => {
          if (active || !files.classList.contains('is-ready')) return;
          folds.forEach((o, j) => { o.classList.toggle('is-dip', j > k); o.classList.toggle('is-lift', j === k); });
        });
      }
    });
    canHover && stack.addEventListener('mouseleave', () => { if (!active) clearHover(); });
    // a product inside a folder opens straight into the grid when it is on this page
    // tapping the sheet on top opens that product: it is laid out straight away underneath, then the directory melts off it
    files.addEventListener('click', e => {
      const a = e.target.closest('.card[data-pid]'); if (!a || !active || !a.classList.contains('is-top')) return;
      e.preventDefault(); if (gooing || files.classList.contains('is-going')) return;
      if (!reduced) a.animate([{ scale: '1' }, { scale: '1.025' }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)' });
      if (window.MSGrid && MSGrid.has(a.dataset.pid)) {
        MSGrid.open(a.dataset.pid, { animate: false });
        return useGoo() ? gooClose(140) : closeMenu(true);
      }
      // the product lives on its own page: the directory fades to its paper, then the page loads onto the same white
      files.classList.add('is-going');
      setTimeout(() => { location.href = a.href; }, reduced ? 0 : 300);
    });
    addEventListener('pageshow', e => { if (e.persisted) files.classList.remove('is-going'); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && files.classList.contains('is-open')) active ? closeFold() : (useGoo() ? gooClose() : shutDrawer()); });
    addEventListener('resize', () => { sized = false; folds.forEach(stackSize); if (files.classList.contains('is-open')) sizeStack(); else idle2(sizeStack); });
    idle2(sizeStack);
  }


  /* ================= long product names: instead of cutting off with "…", show the name a piece at a time =================
     each label is split into the biggest word groups that fit its cell; every 4.5s all labels step to their next
     piece with a quick wipe. Names that fit are left alone. Re-split whenever a cell changes width (layout modes). */
  (() => {
    const codes = $$('.item .label__code'); if (!codes.length) return;
    const meas = document.createElement('span'); meas.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0';
    const split = el => {
      const full = el.dataset.full ?? (el.dataset.full = el.textContent.trim());
      const lab = el.parentElement, cell = lab.closest('.item'); if (!cell) return;
      const max = cell.clientWidth - 2; if (max <= 0) return;
      lab.append(meas); const fits = t => { meas.textContent = t; return meas.offsetWidth <= max; };
      let parts = [];
      if (!fits(full)) {
        let cur = '';
        for (const w of full.split(/\s+/)) {
          const nx = cur ? cur + ' ' + w : w;
          if (fits(nx)) { cur = nx; continue; }
          if (cur) parts.push(cur);
          if (fits(w)) { cur = w; continue; }
          // one word longer than the cell: break it by letters
          cur = ''; for (const ch of w) { if (fits(cur + ch + '-')) cur += ch; else { parts.push(cur + '-'); cur = ch; } }
          parts.push(cur); cur = '';   // the tail of a broken word stands on its own
        }
        if (cur) parts.push(cur);
      }
      meas.remove();
      const np = parts.length > 1 ? parts : null;
      // same split as before (a resize from our own swap): keep the piece on show instead of snapping back
      if (np && el._parts && np.join('\n') === el._parts.join('\n')) { lab.classList.add('is-cycling'); return; }
      el._parts = np; el._i = 0;
      el.textContent = el._parts ? el._parts[0] : full;
      lab.classList.toggle('is-cycling', !!el._parts);
    };
    const all = () => codes.forEach(split);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(all);
    if ('ResizeObserver' in window) { let q = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(all); }); codes.forEach(c => c.closest('.item') && ro.observe(c.closest('.item'))); }
    if (reduced) return;
    setInterval(() => {
      if (document.hidden || body.classList.contains('is-open') || body.classList.contains('is-files')) return;
      codes.forEach(el => {
        if (!el._parts || el.closest('.label.is-alt')) return;
        const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        el._i = (el._i + 1) % el._parts.length; el.textContent = el._parts[el._i];
        el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)' });
      });
    }, 4500);
  })();

  /* ================= redaction: marker strokes + decrypt reveal ================= */
  function autoRedact(scope) {
    $$('[data-redact-auto]', scope).forEach(block => {
      const rate = +block.dataset.redactAuto || 0; if (!rate) { block.removeAttribute('data-redact-auto'); return; }
      const pending = block.hasAttribute('data-redact-draw') && !reduced;
      const w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT), texts = [];
      while (w.nextNode()) if (w.currentNode.textContent.trim()) texts.push(w.currentNode);
      let seed = (+block.dataset.seed || 7) % 233280; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      texts.forEach(t => {
        const parts = t.textContent.split(/(\s+)/), frag = document.createDocumentFragment(); let i = 0;
        while (i < parts.length) {
          if (/\S/.test(parts[i]) && rnd() < rate) {
            const run = 1 + (rnd() * 3 | 0); let s = '';
            for (let n = 0; i < parts.length && n < run * 2 - 1; n++, i++) s += parts[i];
            const sp = document.createElement('span'); sp.className = 'rx' + (pending ? ' is-pending' : ''); sp.dataset.m = 1 + (rnd() * 5 | 0);
            sp.textContent = s; sp.tabIndex = 0; sp.setAttribute('role', 'button'); sp.setAttribute('aria-label', 'Redacted. Reveal'); frag.append(sp);
          } else frag.append(parts[i++]);
        }
        t.replaceWith(frag);
      });
      block.removeAttribute('data-redact-auto');
    });
  }
  // strike the bars in one after another, like a marker pen
  function drawIn(scope, start = 0, auto = 0) {
    const list = $$('.rx.is-pending', scope);
    // a share of the bars lift on their own, one at a time, once the marker has gone down
    if (auto > 0 && list.length) {
      const pick = list.slice().sort(() => Math.random() - .5).slice(0, Math.max(1, Math.round(list.length * auto)));
      const base = reduced ? 0 : (start + .6) * 1000;
      pick.forEach((r, k) => setTimeout(() => { if (r.isConnected) reveal(r); }, base + (reduced ? 0 : k * 380 + Math.random() * 240)));
    }
    list.forEach((r, n) => {
      r.classList.remove('is-pending');   // bars are already down; nothing to draw
    });
  }
  // reveal: the ink flickers and wipes off, showing the words underneath
  const GLYPHS = '#%&$@<>/\\|=+*0123456789ABCDEFHKXZ';
  function reveal(r) {
    if (r.classList.contains('is-open') || r.dataset.busy) return;
    const text = r.textContent;
    r.classList.remove('is-pending', 'is-drawing');
    if (reduced) { r.classList.add('is-open'); return; }
    r.dataset.busy = 1; r.classList.add('is-decrypt'); r.removeAttribute('aria-label');
    // the bar wipes away over the real words; no letter scramble
    setTimeout(() => { r.classList.remove('is-decrypt'); r.classList.add('is-open'); delete r.dataset.busy; }, 440);
  }
  if (canHover) document.addEventListener('pointerover', e => { const r = e.target.closest && e.target.closest('.rx'); if (r && !r.classList.contains('is-pending')) reveal(r); });
  document.addEventListener('click', e => {
    const r = e.target.closest && e.target.closest('.rx');
    // on a directory sheet a tap means the sheet itself, so the bars there never swallow it
    if (r && !r.classList.contains('is-open') && !r.closest('.files .card')) { e.preventDefault(); e.stopPropagation(); reveal(r); }
  }, true);
  document.addEventListener('keydown', e => { const r = e.target.closest && e.target.closest('.rx'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); reveal(r); } });
  autoRedact(document);

  /* ================= terminal pages ================= */
  const term = $('[data-terminal]');
  if (term) {
    const cmd = $('[data-type]', term), outs = $$('.out', term);
    const show = () => { outs.forEach((o, i) => setTimeout(() => o.classList.add('on'), reduced ? 0 : 60 + i * 90)); setTimeout(() => drawIn(term, 0), reduced ? 0 : 120 + outs.length * 90); };
    if (cmd && !reduced) { const full = cmd.textContent; cmd.textContent = ''; let i = 0; const t = setInterval(() => { cmd.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); setTimeout(show, 150); } }, 32); } else show();
    const input = $('[data-term-input]', term), log = $('[data-term-log]', term);
    let links = []; try { links = JSON.parse($('[data-term-links]', term)?.textContent || '[]'); } catch (e) {}
    const slug = s => s.toLowerCase().trim().replace(/\s+/g, '_');
    const print = h => { const d = document.createElement('div'); d.className = 'term__line'; d.innerHTML = h; log.append(d); d.scrollIntoView({ block: 'nearest' }); };
    input && input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const v = input.value.trim(); input.value = '';
      print(`<span class="term__ps">${esc(term.dataset.ps)}</span> ${esc(v)}`);
      const [c, ...rest] = v.split(/\s+/), arg = slug(rest.join(' '));
      if (!c) return;
      if (c === 'help') print('ls        list files\ncd NAME   open a file\nshop      open the index\nbag       open your bag\nclear     clear the screen');
      else if (c === 'ls') print(links.map(l => `<a href="${esc(l.url)}">${esc(slug(l.title))}</a>`).join('   ') || '(empty)');
      else if (['cd', 'open', 'cat'].includes(c)) { const hit = links.find(l => slug(l.title) === arg || slug(l.title).startsWith(arg)); hit ? (location.href = hit.url) : print(`${esc(c)}: ${esc(arg)}: no such file. type ls`); }
      else if (c === 'shop' || c === 'index') location.href = root;
      else if (c === 'bag' || c === 'cart') toggleCart(true);
      else if (c === 'clear') log.innerHTML = '';
      else print(`${esc(c)}: command not found. type help`);
    });
    term.addEventListener('click', e => { if (!e.target.closest('a,.rx,input,button,textarea')) input?.focus({ preventScroll: true }); });
  }

  /* ================= engravings: sprite + shards ================= */
  const spriteReady = new Promise(res => {
    if (document.getElementById('sg-eye')) return res(true);
    if (!MS.sprite) return res(false);
    const load = () => fetch(MS.sprite).then(r => r.text()).then(t => { const d = document.createElement('div'); d.hidden = true; d.innerHTML = t; body.prepend(d); res(true); }).catch(() => res(false));
    'requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 400);
  });
  const SZ = { arch: [364, 582], charity: [752, 1000], eye: [1216, 1216], ring: [521, 500] };
  const FRAGS = [['eye', 505, 288, 205, 92], ['eye', 515, 70, 175, 150], ['eye', 410, 490, 350, 520], ['eye', 265, 825, 180, 180], ['eye', 815, 765, 110, 270],
    ['arch', 125, 15, 135, 130], ['arch', 40, 160, 70, 70], ['arch', 230, 165, 52, 52], ['arch', 62, 415, 240, 125],
    ['charity', 195, 262, 345, 345], ['charity', 275, 0, 205, 245], ['charity', 215, 690, 315, 150]];
  const layer = $('.flashes');
  if (layer && !reduced) {
    const every = +layer.dataset.every || 4500;
    const spawn = () => {
      if (document.hidden || body.classList.contains('is-open') || body.classList.contains('is-cart')) return;
      const [id, x, y, w, h] = FRAGS[Math.random() * FRAGS.length | 0];
      const vw = innerWidth, vh = innerHeight, size = (vw < 768 ? 44 : 56) + Math.random() * (vw < 768 ? 60 : 90);
      const el = document.createElement('div'); el.className = 'frag';
      el.style.cssText = `width:${size}px;height:${size * h / w}px;left:${Math.random() * (vw - size)}px;top:${64 + Math.random() * Math.max(10, vh - 64 - size * h / w)}px;--t:${300 + Math.random() * 300 | 0}ms`;
      el.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><use href="#sg-${id}" width="${SZ[id][0]}" height="${SZ[id][1]}"/></svg>`;
      layer.append(el); el.addEventListener('animationend', () => el.remove());
    };
    spriteReady.then(ok => { if (ok) { setInterval(spawn, every); setTimeout(spawn, 1200); } });
  }
})();

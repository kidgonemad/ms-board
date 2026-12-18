/* manifested — signal.js
   continuance.ai's interface behaviour, rebuilt with its own timings:
   - TextScramble: 1250ms per line, each letter fades in over clamp(.35·slot, 20–80ms, power1.out)
     and scrambles through A–Z for five slots before settling; odd lines run right to left.
   - scrambleText (GSAP-style): reveal left to right at speed .3 (loader) / .33 (tooltip).
   - Loader: grey ground, square mark (rotate 90→0, scale .5→1, 1.1s power3), title scrambles in at 2s
     over 2.5s, caret blinks (.25s yoyo to .5), subtitle loop every 3.5s, 12-cell bar; once loaded the
     title clears (1s), the bar fades (.75s), "Enter" scrambles in (2.5s), clickable from 38%,
     auto-enters 7s after that; entering fades the inner layer (.5s linear).
   - Cursor: 24px triangle mark, follows on power3 over .5s, turns with x over .65s, scale 1 → 1.25
     over links and buttons, 0 off the window; tooltip 70px right / 40px below, ground slides in
     (expo.out, 1s, after .2s), label scrambles (1s, after .5s); hidden on scroll and wheel.
   - Equalizer sound switch, glass "system alert", CTA frame draw on the checkout button.
   It listens to the shop (ms:* events from theme.js) and never changes how the shop works. */
(() => {
  const MS = window.MS || {};
  const S = Object.assign({ sound: 'on', alert: true, bg: true, lines: true, scramble: false }, MS.signal || {});
  const still = () => reduced || !S.scramble;
  const terminal = !!document.querySelector('[data-terminal]');
  // Safari and every iOS browser draw backdrop masks and per-frame SVG filters with seams; they get the plain versions
  const WEBKIT = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  document.documentElement.classList.toggle('s-webkit', WEBKIT);   // password, 404, pages, policies: keep the terminal look   // letter scrambling is off unless switched on in settings
  const L = Object.assign({
    sub: 'Indexing studio files...', sync: 'Synchronizing with studio', enter: 'Enter studio', enter_tip: 'Enter',
    sound_on: 'Sound on', sound_off: 'Sound off', alert: 'System alert'
  }, MS.sigT || {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const on = (name, fn) => document.addEventListener('ms:' + name, e => fn(e.detail || {}));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const TIPCHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*-_+=;:<>,';
  const rnd = cs => cs[(Math.random() * cs.length) | 0];
  const power1out = t => 1 - (1 - t) * (1 - t);
  const power3out = t => 1 - (1 - t) ** 4;
  const expoOut = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);

  /* ---------- TextScramble ---------- */
  function textScramble(el, text, { duration = 1250, tail = 5, chars = UPPER } = {}) {
    if (!el) return Promise.resolve();
    text = text ?? el.textContent;
    el.setAttribute('aria-label', text);
    if (still()) { cancelAnimationFrame(el._sRaf); el.textContent = text; return Promise.resolve(); }
    cancelAnimationFrame(el._sRaf);
    el.textContent = '';
    const wrap = document.createElement('span'); wrap.className = 's-scr'; wrap.setAttribute('aria-hidden', 'true');
    const letters = [];
    text.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { wrap.append(document.createTextNode(part)); return; }
      const w = document.createElement('span'); w.className = 's-scr__w';
      for (const ch of part) { const l = document.createElement('span'); l.className = 's-scr__l'; l.textContent = ch; l.style.opacity = '0'; w.append(l); letters.push({ el: l, ch }); }
      wrap.append(w);
    });
    el.append(wrap);
    // lock each letter's width to its final glyph, so nothing shifts while letters change
    letters.forEach(o => { o.el.style.width = o.el.getBoundingClientRect().width + 'px'; o.el.style.textAlign = 'center'; });
    // group by line; odd lines run right to left ("alternateLines")
    const rows = new Map();
    letters.forEach(o => { const y = Math.round(o.el.getBoundingClientRect().top); if (!rows.has(y)) rows.set(y, []); rows.get(y).push(o); });
    [...rows.keys()].sort((a, b) => a - b).forEach((y, r) => { const row = rows.get(y); (r % 2 ? [...row].reverse() : row).forEach((o, i, arr) => { o.i = i; o.n = arr.length; }); });
    const total = duration / 1000;
    letters.forEach(o => { o.slot = total / Math.max(1, o.n); o.at = o.i * o.slot; o.fade = clamp(.35 * o.slot, .02, .08); o.scr = o.slot * tail; o.next = 0; });
    const t0 = performance.now();
    return new Promise(res => {
      const tick = now => {
        const t = (now - t0) / 1000; let done = 0;
        for (const o of letters) {
          if (t < o.at) continue;
          const k = t - o.at;
          o.el.style.opacity = k >= o.fade ? '1' : String(power1out(k / o.fade));
          if (k >= o.scr) { if (o.el.textContent !== o.ch) o.el.textContent = o.ch; done++; }
          else if (now >= o.next) { o.el.textContent = rnd(chars); o.next = now + 50; }   // scrambleText speed .2
        }
        if (done < letters.length) el._sRaf = requestAnimationFrame(tick);
        else { el.textContent = text; res(); }
      };
      el._sRaf = requestAnimationFrame(tick);
    });
  }

  /* ---------- scrambleText (left-to-right reveal, as GSAP's plugin) ---------- */
  function scrambleTo(el, text, { duration = 1000, delay = 0, chars = UPPER, speed = .3 } = {}) {
    if (!el) return Promise.resolve();
    cancelAnimationFrame(el._gRaf); clearTimeout(el._gT);
    if (still()) { el._gT = setTimeout(() => { el.textContent = text; }, delay); return new Promise(r => setTimeout(r, delay)); }
    const from = el.textContent, start = performance.now() + delay, every = 16 / speed;
    let last = 0, noise = '';
    return new Promise(res => {
      const tick = now => {
        if (now < start) { el._gRaf = requestAnimationFrame(tick); return; }
        const p = Math.min(1, (now - start) / duration);
        const len = Math.round(from.length + (text.length - from.length) * p), shown = Math.floor(text.length * p);
        if (now - last > every) { last = now; noise = Array.from({ length: Math.max(len, 1) }, () => rnd(chars)).join(''); }
        el.textContent = text.slice(0, shown) + noise.slice(shown, Math.max(shown, len));
        if (p < 1) el._gRaf = requestAnimationFrame(tick); else { el.textContent = text; res(); }
      };
      el._gRaf = requestAnimationFrame(tick);
    });
  }

  /* ---------- tween helper ---------- */
  function tween(dur, ease, fn, delay = 0) {
    if (reduced) { fn(1); return Promise.resolve(); }
    const t0 = performance.now() + delay * 1000;
    return new Promise(res => { const f = now => { const p = clamp((now - t0) / (dur * 1000), 0, 1); if (now >= t0) fn(ease(p)); p < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  }

  /* ---------- sound: short synthesised cues in place of the site's recordings ---------- */
  const Snd = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (S.sound === 'off' || !AC) return { ok: false, on: () => false, set() {}, play() {} };
    let ctx = null, out = null, enabled = store.get('ms-sound') ? store.get('ms-sound') === '1' : true, last = 0;
    const boot = () => { if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); };
    const blip = (f, at, len, vol, type = 'sine', to) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
    };
    const KIT = {
      hover: () => blip(2200, 0, .035, .02, 'triangle'),
      click: () => { blip(1400, 0, .04, .04, 'square'); blip(700, .01, .05, .025, 'triangle'); },
      enter: () => { blip(220, 0, .5, .05, 'sine', 440); blip(880, .12, .35, .025, 'triangle'); },
      locked: () => blip(180, 0, .16, .03, 'square'),
      alert: () => { blip(988, 0, .09, .035, 'triangle'); blip(1319, .09, .16, .03, 'triangle'); }
    };
    // first gesture wakes the context, as the site preloads its audio on the first pointerdown/keydown/touchstart
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => enabled && boot(), { once: true, passive: true }));
    return {
      ok: true, on: () => enabled,
      set(v) { enabled = !!v; store.set('ms-sound', enabled ? '1' : '0'); if (enabled) boot(); document.dispatchEvent(new CustomEvent('sig:sound')); },
      play(name) { if (!enabled) return; const n = Date.now(); if (name !== 'hover' && n - last < 100) return; if (name !== 'hover') last = n; try { boot(); KIT[name] && KIT[name](); } catch (e) {} }
    };
  })();

  // equalizer switch in the bar
  $$('[data-sig-sound]').forEach(b => {
    if (!Snd.ok) { b.hidden = true; return; }
    const lbl = $('.s-eq__lbl', b);
    const sync = () => { const v = Snd.on(); b.classList.toggle('is-on', v); b.setAttribute('aria-pressed', String(v)); const t = v ? L.sound_on : L.sound_off; b.setAttribute('aria-label', t); if (lbl) lbl.textContent = t; };
    b.addEventListener('click', () => { Snd.set(!Snd.on()); Snd.play('click'); });
    document.addEventListener('sig:sound', sync); sync();
  });

  /* ---------- system alert ---------- */
  let al = null, alT = 0;
  function systemAlert(title, meta) {
    if (!S.alert) return;
    if (!al) {
      al = document.createElement('div'); al.className = 's-alert'; al.setAttribute('aria-hidden', 'true');
      al.innerHTML = `<div class="s-alert__tab">${esc(L.alert)}</div><div class="s-alert__box"><div class="s-alert__bg"></div><div class="s-alert__t"></div><div class="s-alert__m"></div></div>`;
      body.append(al);
    }
    $('.s-alert__m', al).textContent = meta || '';
    al.classList.add('is-in');
    textScramble($('.s-alert__t', al), String(title || '').toUpperCase(), { duration: 900 });
    clearTimeout(alT); alT = setTimeout(() => al.classList.remove('is-in'), 2800);
  }

  /* ---------- the shop ---------- */
  on('added', d => { Snd.play('alert'); systemAlert(d.message, [d.title, d.size, d.price].filter(Boolean).join(' · ')); });
  on('error', d => { Snd.play('locked'); systemAlert(d.message, [d.title, d.size].filter(Boolean).join(' · ')); });
  on('open', () => requestAnimationFrame(() => { const n = $('.panel__name'); if (n && !n.querySelector('*')) textScramble(n, n.textContent); }));
  $$('.term h1').forEach(h => { const t = h.textContent; h.style.visibility = 'hidden'; setTimeout(() => { h.style.visibility = ''; textScramble(h, t); }, 900); });
  if (fine) $$('.item').forEach(el => { const a = $('.label__alt', el); if (!a) return; const t = a.textContent; el.addEventListener('mouseenter', () => textScramble(a, t)); });

  // checkout button in the bag: the frame draws on, then the button fills in (ButtonCta)
  const cartBody = $('[data-cart-body]');
  if (cartBody && !reduced) new MutationObserver(() => {
    $$('.btn:not(.s-cta)', cartBody).forEach(b => {
      b.classList.add('s-cta');
      const w = b.offsetWidth, h = b.offsetHeight, c = 18;
      b.insertAdjacentHTML('beforeend', `<svg class="s-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M4 .5H${w - c}L${w - .5} ${c}V${h - .5}H.5V4Q.5 .5 4 .5Z"/></svg>`);
      requestAnimationFrame(() => b.classList.add('is-in'));
    });
  }).observe(cartBody, { childList: true, subtree: true });

  /* ---------- password countdown ---------- */
  $$('[data-sig-count]').forEach(el => {
    const end = Date.parse(el.dataset.sigCount); if (isNaN(end)) { el.remove(); return; }
    const p = n => String(n).padStart(2, '0');
    const inTerm = !!el.closest('.term');
    const draw = () => { let s = Math.max(0, Math.round((end - Date.now()) / 1000)); const d = Math.floor(s / 86400); s %= 86400;
      if (inTerm) { el.innerHTML = `<span class="s-count__k">opens in:</span> ${d}d ${p(Math.floor(s / 3600))}h ${p(Math.floor(s / 60) % 60)}m ${p(s % 60)}s`; return; }
      el.innerHTML = [[d, 'days'], [Math.floor(s / 3600), 'hrs'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']].map(([v, u]) => `<span><b>${p(v)}</b><small>${u}</small></span>`).join(''); };
    draw(); setInterval(draw, 1000);
  });

  /* ---------- cursor + tooltip ---------- */
  if (fine && !reduced && !terminal) {
    const icon = document.createElement('div'); icon.className = 's-cur'; icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 32 32"><path d="M5.6 19.4 1.4 26.6h7.2M26.4 19.4l4.2 7.2h-7.2M12.9 6.9 16 1.5l3.1 5.4"/></svg>';
    const tip = document.createElement('div'); tip.className = 's-tip'; tip.setAttribute('aria-hidden', 'true');
    tip.innerHTML = '<div class="s-tip__bg"></div><div class="s-tip__t"></div>';
    body.append(icon, tip);
    const bg = $('.s-tip__bg', tip), tt = $('.s-tip__t', tip);
    const P = { x: -100, y: -100, r: 0, s: 0 }, T = { x: -100, y: -100, r: 0, s: 0 }, TP = { x: -100, y: -100 };
    let raf = 0, last = performance.now(), seen = false, over = false, cur = null, bgAnim = 0;
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const k5 = 1 - Math.exp(-dt / .11), k65 = 1 - Math.exp(-dt / .14), k3 = 1 - Math.exp(-dt / .07);   // ≈ power3 over .5s / .65s / .3s
      P.x += (T.x - P.x) * k5; P.y += (T.y - P.y) * k5; P.r += (T.r - P.r) * k65; P.s += (T.s - P.s) * k3;
      TP.x += (T.x - TP.x) * k5; TP.y += (T.y - TP.y) * k5;
      icon.style.transform = `translate3d(${P.x - 12}px,${P.y - 12}px,0) rotate(${P.r}deg) scale(${P.s})`;
      tip.style.transform = `translate3d(${TP.x}px,${TP.y}px,0) translate(-50%,-50%)`;
      const moving = Math.abs(T.x - P.x) + Math.abs(T.y - P.y) + Math.abs(T.r - P.r) + Math.abs(T.s - P.s) > .05;
      raf = moving ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const tipFor = el => el && el.closest('[data-tooltip]');
    const hideTip = () => {
      cur = null; tip.style.transition = 'opacity .2s'; tip.style.opacity = '0';
      cancelAnimationFrame(bgAnim); setTimeout(() => { if (!cur) { bg.style.transform = 'translate3d(-100%,0,0)'; tt.textContent = ''; tip.removeAttribute('data-icon'); } }, 200);
    };
    const showTip = el => {
      cur = el; const text = (el.getAttribute('data-tooltip') || '').toUpperCase(), ic = el.getAttribute('data-tooltip-icon');
      ic ? tip.setAttribute('data-icon', ic) : tip.removeAttribute('data-icon');
      tip.style.transition = 'opacity 0s .2s'; tip.style.opacity = '1';
      cancelAnimationFrame(bgAnim); bg.style.transform = 'translate3d(-100%,0,0)';
      const dur = parseFloat(el.getAttribute('data-tooltip-duration')) || 1, t0 = performance.now() + 200;
      const f = now => { const p = clamp((now - t0) / (dur * 1000), 0, 1); bg.style.transform = `translate3d(${(-100 + 100 * expoOut(p)).toFixed(2)}%,0,0)`; if (p < 1 && cur === el) bgAnim = requestAnimationFrame(f); };
      bgAnim = requestAnimationFrame(f);
      tt.textContent = ''; scrambleTo(tt, text, { duration: 1000, delay: 500, chars: TIPCHARS, speed: .33 });
      Snd.play('hover');
    };
    let target = null, pend = 0;
    const check = () => {
      pend = 0;
      const act = target && target.closest('a,button,[data-cursor="pointer"]');
      if (act && !over) { over = true; T.s = 1.25; } else if (!act && over) { over = false; T.s = 1; hideTip(); }
      const t = act ? tipFor(target) : null;
      if (t && t !== cur) showTip(t); else if (!t && cur) hideTip();
      wake();
    };
    addEventListener('mousemove', e => {
      T.x = e.clientX; T.y = e.clientY; T.r = e.clientX;
      if (!seen) { seen = true; P.x = TP.x = T.x; P.y = TP.y = T.y; P.r = T.r; T.s = 1; }
      target = e.target instanceof Element ? e.target : null;
      if (!pend) pend = setTimeout(check, 24);
      wake();
    }, { passive: true });
    document.addEventListener('mouseleave', () => { seen = false; over = false; T.s = 0; hideTip(); wake(); });
    document.addEventListener('mouseenter', () => { T.s = 1; wake(); });
    addEventListener('scroll', hideTip, { passive: true }); addEventListener('wheel', hideTip, { passive: true });
    // something that showed a label went away under a still cursor (the loader closing): drop the label
    document.addEventListener('sig:hidetip', () => { target = null; over = false; T.s = 1; hideTip(); wake(); });
    addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-tooltip]'); if (t) { Snd.play(t.getAttribute('data-click-sound') || 'click'); if (t.getAttribute('data-tooltip-hide') !== 'never') hideTip(); } }, true);
  }

  /* ---------- loader ---------- */
  const X = window.MSX || {};
  if (X.signalIntro) {
    const el = document.createElement('div'); el.className = 's-load';
    // the shop stays hidden under the loader until Enter (the head script's safety timer must not show it early)
    const hh = document.documentElement; let holding = true; hh.classList.add('ms-intro');
    const keep = new MutationObserver(() => { if (holding && !hh.classList.contains('ms-intro')) hh.classList.add('ms-intro'); });
    keep.observe(hh, { attributes: true, attributeFilter: ['class'] });
    el.innerHTML = `<div class="s-load__in">
        <p class="s-load__sub" aria-hidden="true"></p>
        <p class="s-load__title"><span class="s-load__icon"></span><span class="s-load__text" role="status"></span><span class="s-load__caret" aria-hidden="true">_</span></p>
        <div class="s-load__bar" aria-hidden="true"><div class="s-load__cells"><div class="s-load__fill"></div><svg viewBox="0 0 108 15" fill="none">${[0, 9, 18, 27.5, 36.8, 46, 55, 64, 73, 82, 91, 100].map(x => `<rect x="${x}" width="7" height="15"/>`).join('')}</svg></div></div>
      </div>`;
    body.append(el);
    /* ---- loader extras: folders, envelopes, story card, corner block ---- */
    (() => {
      const inner = $('.s-load__in', el);
      const titles = L.folders || ['File 094', 'File 095', 'Studio_09', 'Records'];
      const logs = L.logs || ['LOG 094 MS _', 'LOADING', '<<<<< 99 25', 'INDEXING', '335 ARCH 32 MS'];
      // ten frames that flicker in turn inside each folder; the last one stays
      const F = [
        '<rect x="8" y="6" width="84" height="48"/>', '<rect x="26" y="12" width="48" height="36"/>', '<path d="M50 8 76 30 50 52 24 30Z"/>',
        '<path d="M50 4V56M20 30H80"/>', '<rect x="44" y="24" width="12" height="12"/>', '<rect x="18" y="10" width="40" height="30"/>',
        '<circle cx="50" cy="30" r="3"/>', '<path d="M50 18 62 30 50 42 38 30Z"/>', '<path d="M8 14V6h8M92 14V6h-8M8 46v8h8M92 46v8h-8"/>',
        '<rect x="26" y="12" width="48" height="36"/><path d="M50 12 74 30 50 48 26 30Z"/><circle cx="50" cy="30" r="1.2"/>'];
      const folder = (n, title) => `<div class="s-fold s-fold--${n}"><div class="s-fold__in">
          <div class="s-fold__top"><span class="s-fold__title">${esc(title)}</span></div>
          <div class="s-fold__body">
            <span class="s-fold__lock"><i></i></span>
            <div class="s-fold__rects">${F.map((f, i) => `<span class="s-fold__rect" style="--i:${i}"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet">${f}</svg></span>`).join('')}</div>
            <div class="s-fold__dots">${[9, 12, 33, 55, 63, 80, 90].map((x, i) => `<span class="s-fold__dot" style="left:${x}%;animation-delay:${[0, .5, 4.75, 1.5, 2, 2, 2.5][i]}s;animation-duration:${[3, 3, 7, 3, 5, 3, 3][i]}s"></span>`).join('')}</div>
            <div class="s-fold__logs"><span class="s-fold__logicon"></span><span class="s-fold__log">${logs.map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`).join('')}</span></div>
          </div></div></div>`;
      const env = n => `<div class="s-env s-env--${n}"><svg viewBox="0 0 89 24" preserveAspectRatio="none"><path pathLength="100" style="--len:100" d="M.5 .5h88v23H.5Z"/><path pathLength="100" style="--len:100;--d:.3s" d="M.5 .5 44.5 14 88.5 .5"/></svg></div>`;
      // corner block
      const now = new Date(), pad = n => String(n).padStart(2, '0');
      const PIX = { 0: ['1111', '1001', '1001', '1001', '1111'], 1: ['0110', '0010', '0010', '0010', '0111'], 2: ['1111', '0001', '1111', '1000', '1111'], 3: ['1111', '0001', '0111', '0001', '1111'], 4: ['1001', '1001', '1111', '0001', '0001'],
        5: ['1111', '1000', '1111', '0001', '1111'], 6: ['1111', '1000', '1111', '1001', '1111'], 7: ['1111', '0001', '0010', '0100', '0100'], 8: ['1111', '1001', '1111', '1001', '1111'], 9: ['1111', '1001', '1111', '0001', '1111'] };
      const digits = s => `<svg viewBox="0 0 27 15" fill="currentColor">${[...s].map((d, k) => PIX[d].map((row, y) => [...row].map((c, x) => c === '1' ? `<rect x="${k * 15 + x * 3}" y="${y * 3}" width="3" height="3"/>` : '').join('')).join('')).join('')}</svg>`;
      let bars = '', x = 0; while (x < 54) { const w = [1, 1, 2, 1, 3][(Math.random() * 5) | 0]; if (Math.random() > .35) bars += `<rect x="${x}" width="${w}" height="16"/>`; x += w + 1; }
      const checker = '<svg viewBox="0 0 19 17" fill="currentColor">' + [[0, 0], [6, 0], [12, 0], [3, 4], [9, 4], [15, 4], [0, 8], [6, 8], [12, 8], [3, 12], [9, 12], [15, 12]].map(([a, b]) => `<rect x="${a}" y="${b}" width="3" height="4"/>`).join('') + '<rect y="4" width="19" height="1"/></svg>';
      const line1 = `${(MS.shop || 'Studio').toUpperCase()}   /   V${now.getFullYear()} ${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
      const line2 = (L.tagline || 'Studio at work').toUpperCase();
      const six = `<div class="s-six"><div class="s-six__items">
          <span class="s-six__i s-six__i--1"><svg viewBox="0 0 56 16" fill="currentColor"><g class="s-roll s-roll--56">${bars}<g transform="translate(56 0)">${bars}</g></g></svg></span>
          <span class="s-six__i s-six__i--2"><svg viewBox="0 0 15 15" stroke="currentColor" stroke-width="2.4"><path d="M2 2 13 13M13 2 2 13"/></svg></span>
          <span class="s-six__i s-six__i--3"><svg viewBox="0 0 16 16"><rect x="1.25" y="1.25" width="13.5" height="13.5" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="8" cy="8" r="3" fill="currentColor"/></svg></span>
          <span class="s-six__i s-six__i--4">${digits(pad(now.getDate()))}</span>
          <span class="s-six__i s-six__i--5">${digits(pad(now.getMonth() + 1))}</span>
          <span class="s-six__i s-six__i--6">${checker}</span>
          <span class="s-six__i s-six__i--7"><div class="s-six__t"></div><div class="s-six__t"></div></span>
        </div></div>`;
      const story = L.story ? `<div class="s-story"><p>${esc(L.story)}</p><span class="s-story__icon"><svg viewBox="0 0 89 24"><path d="M.5 .5h88v23H.5Z"/><path d="M.5 .5 44.5 14 88.5 .5"/></svg></span></div>` : '';
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="s-folders">${titles.slice(0, 4).map((t, i) => folder(i + 1, t)).join('')}</div><div class="s-envs">${env(1)}${env(2)}${env(3)}</div>${story}${six}`;
      inner.prepend(...wrap.childNodes);
      requestAnimationFrame(() => $$('.s-env', el).forEach((e, i) => setTimeout(() => e.classList.add('is-drawn'), 300 + i * 200)));
      const [t1, t2] = $$('.s-six__t', el);
      setTimeout(() => textScramble(t1, line1), reduced ? 0 : 1000);
      setTimeout(() => textScramble(t2, line2), reduced ? 0 : 1200);
      if (reduced) { $$('.s-fold', el).forEach(f => { f.style.opacity = .35; }); return; }
      // folders: each fades to .35 (.2s power2.out) .5s after the last, then out again from 1s, .5s apart; on repeat
      const folds = $$('.s-fold', el);
      folds.forEach(f => { f.style.transition = 'opacity .2s cubic-bezier(.45,0,.55,1)'; });
      const cycle = () => {
        if (!el.isConnected) return;
        folds.forEach((f, i) => {
          setTimeout(() => { f.style.opacity = '.35'; f.classList.add('is-animated'); }, i * 500);
          setTimeout(() => { f.style.opacity = '0'; }, 1000 + i * 500);
          setTimeout(() => f.classList.remove('is-animated'), 1200 + i * 500);
        });
        setTimeout(cycle, 1000 + (folds.length - 1) * 500 + 200);
      };
      cycle();
    })();
    const icon = $('.s-load__icon', el), text = $('.s-load__text', el), caret = $('.s-load__caret', el), sub = $('.s-load__sub', el), bar = $('.s-load__bar', el), fill = $('.s-load__fill', el);
    // the mark: opacity .4s power3, rotation 90→0 and scale .5→1 over 1.1s power3
    icon.style.transform = 'rotate(90deg) scale(.5)';
    tween(.4, power3out, p => { icon.style.opacity = p; });
    tween(1.1, power3out, p => { icon.style.transform = `rotate(${90 - 90 * p}deg) scale(${.5 + .5 * p})`; }).then(() => {
      // the caret: opacity to .5 and back, .25s each way, power2.inOut, forever
      let up = true; const blink = () => { if (!el.isConnected) return; tween(.25, t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, p => { caret.style.opacity = up ? 1 - .5 * p : .5 + .5 * p; }).then(() => { up = !up; blink(); }); };
      caret.style.opacity = 1; blink();
    });
    // subtitle: scrambles in over 1.1s, fades at 2s over .5s, cleared at 3.5s, again
    const subLoop = () => { if (!el.isConnected) return; sub.style.transition = 'none'; sub.style.opacity = 1; sub.textContent = '';
      scrambleTo(sub, L.sub.toUpperCase(), { duration: 1100, speed: .3 });
      setTimeout(() => { sub.style.transition = 'opacity .5s'; sub.style.opacity = 0; }, 2000);
      setTimeout(subLoop, 3500); };
    subLoop();
    // real progress: fonts and the first twelve images
    const imgs = $$('main img').slice(0, 12); let fonts = false, introDone = false, loaded = false, started = false, entered = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fonts = true; });
    const progress = () => (imgs.filter(i => i.complete).length + (fonts ? 1 : 0)) / (imgs.length + 1);
    const t0 = performance.now();
    const watch = () => { const p = performance.now() - t0 > 8000 ? 1 : progress(); fill.style.transform = `scaleX(${p})`; if (p >= 1) { loaded = true; maybeEnter(); } else requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
    setTimeout(() => scrambleTo(text, L.sync.toUpperCase(), { duration: 2500, speed: .3 }).then(() => { introDone = true; maybeEnter(); }), reduced ? 0 : 2000);
    const maybeEnter = () => {
      if (!introDone || !loaded || started) return; started = true;
      setTimeout(async () => {
        await scrambleTo(text, '', { duration: 1000, speed: .3 });
        bar.classList.add('is-gone');
        await new Promise(r => setTimeout(r, reduced ? 0 : 750));
        setTimeout(() => { el.classList.add('is-clickable'); el.setAttribute('data-tooltip', L.enter_tip); el.setAttribute('data-click-sound', 'enter'); el.setAttribute('data-cursor', 'pointer'); el.setAttribute('role', 'button'); el.tabIndex = 0; el.focus({ preventScroll: true }); }, reduced ? 0 : 2500 * .38);
        await scrambleTo(text, L.enter.toUpperCase(), { duration: 2500, speed: .3 });
        setTimeout(go, 7000);
      }, reduced ? 0 : 500);
    };
    const go = () => {
      if (entered) return; entered = true;
      Snd.play('enter');
      el.classList.add('is-fading');
      setTimeout(() => { holding = false; keep.disconnect(); el.remove(); document.dispatchEvent(new CustomEvent('sig:hidetip')); enterShop(); }, reduced ? 0 : 1000);
    };
    el.addEventListener('click', () => { if (el.classList.contains('is-clickable')) go(); });
    el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && el.classList.contains('is-clickable')) { e.preventDefault(); go(); } });
  }

  /* ---------- entrance: after "Enter studio" the shop powers on ----------
     the bar drops in; then a strike lands on one product at random and straight lines jump from lit products to
     unlit ones, fast, sometimes two at once. Where a line lands, a frame pops around the garment, the photo
     rebuilds in place (blocks land, slices slip, the resolution sharpens) and its code builds in with it.
     When all are lit the lines and frames flicker out, colour comes back, and the marks and footer come last. */
  let entered = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const tw = (ms, f) => new Promise(r => { const t0 = performance.now(); const k = now => { const p = Math.max(0, Math.min(1, (now - t0) / ms)); f(p); p < 1 ? requestAnimationFrame(k) : r(); }; requestAnimationFrame(k); });
  const o3 = t => 1 - (1 - t) ** 3, io3 = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  // the garment's real bounds inside its square (from the cut-out's alpha)
  const boundsOf = img => {
    try {
      const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
      const s = Math.min(N / img.naturalWidth, N / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
      x.drawImage(img, (N - w) / 2, (N - h) / 2, w, h); const a = x.getImageData(0, 0, N, N).data;
      let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (a[(j * N + i) * 4 + 3] > 60) { if (i < x0) x0 = i; if (j < y0) y0 = j; if (i > x1) x1 = i; if (j > y1) y1 = j; }
      return x1 < 0 ? [.08, .08, .92, .92] : [x0 / N, y0 / N, (x1 + 1) / N, (y1 + 1) / N];
    } catch (e) { return [.08, .08, .92, .92]; }
  };
  // rebuild a photo in place on a canvas laid over it
  const materialize = (img, dur = 420) => {
    const fr = img.parentElement, W = img.clientWidth, H = img.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!W || !img.naturalWidth) { img.style.opacity = ''; return Promise.resolve(); }
    const c = document.createElement('canvas'); c.className = 's-mat'; c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); fr.append(c);
    const x = c.getContext('2d'), CW = c.width, CH = c.height;
    const s = Math.min(CW / img.naturalWidth, CH / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s, ix = (CW - iw) / 2, iy = (CH - ih) / 2;
    const tmp = document.createElement('canvas'), tx = tmp.getContext('2d');
    const cell = Math.round(12 * dpr), cols = Math.ceil(CW / cell), rows = Math.ceil(CH / cell), th = Array.from({ length: cols * rows }, Math.random);
    return tw(dur, p => {
      const steps = [22, 12, 6, 3, 1], res = steps[Math.min(4, Math.floor(p * 5.25))] * dpr;
      tmp.width = Math.max(1, Math.round(CW / res)); tmp.height = Math.max(1, Math.round(CH / res));
      tx.drawImage(img, ix / res, iy / res, iw / res, ih / res);
      x.clearRect(0, 0, CW, CH); x.imageSmoothingEnabled = false;
      const reveal = Math.min(1, p * 1.9);
      for (let j = 0; j < rows; j++) { const slip = p < .55 && Math.random() < .06 ? (Math.random() - .5) * 26 * dpr : 0;
        for (let i = 0; i < cols; i++) if (th[j * cols + i] <= reveal) x.drawImage(tmp, i * cell / res, j * cell / res, cell / res, cell / res, i * cell + slip, j * cell, cell, cell); }
      if (p >= 1) { c.remove(); img.style.opacity = ''; }
    });
  };

  function enterShop() {
    if (entered) return; entered = true;
    const vh = innerHeight;
    const items = $$('[data-grid] .item').filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && $('.item__frame img', el); });
    // hold the products and their codes back before the shop shows
    if (!reduced) items.forEach(el => { $('.item__frame img', el).style.opacity = 0; const l = $('.label', el); if (l) { l.style.transition = 'none'; l.style.opacity = 0; l.dataset.strike = '1'; } });
    X.revealShop && X.revealShop(true, { items: false });
    document.dispatchEvent(new CustomEvent('sig:enter'));
    if (reduced) return;
    $$('.bar .zoom,.bar__logo,.bar .s-eq,.bar .bag').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 60 + i * 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    // the marks and the footer wait for the strike, then come up last
    const tail = $$('main > :not(.stage):not(.panel):not(.info):not(.nav-arrow), .foot').filter(el => el.getBoundingClientRect().top < vh);
    tail.forEach(el => el.style.opacity = 0);
    strike(items).then(() => tail.forEach((el, i) => { el.style.opacity = ''; el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: i * 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }));
  }

  async function strike(items) {
    if (!items.length) return;
    await Promise.all(items.map(el => $('.item__frame img', el).decode().catch(() => {})));
    await sleep(380);   // let the bar land first
    const NS = 'http://www.w3.org/2000/svg';
    const ov = document.createElementNS(NS, 'svg'); ov.setAttribute('class', 's-strike'); ov.setAttribute('aria-hidden', 'true'); body.append(ov);
    const mk = (n, a, p = ov) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
    const linksG = mk('g', {}), boxesG = mk('g', {});
    const mob = innerWidth < 768;
    const boxes = items.map(el => {
      const img = $('.item__frame img', el), r = img.getBoundingClientRect(), [a, b, c, d] = boundsOf(img), pad = 4;
      const code = ($('.label__code', el)?.getAttribute('data-full') || $('.label__code', el)?.textContent || '').trim().toUpperCase();
      const alt = ($('.label__alt', el)?.textContent || '').trim().toUpperCase().slice(0, mob ? 12 : 18);
      return { el, img, lab: $('.label', el), x: r.left + a * r.width - pad, y: r.top + b * r.height - pad, w: (c - a) * r.width + pad * 2, h: (d - b) * r.height + pad * 2, code, alt, conf: 94 + Math.random() * 5.8 };
    });
    const edge = (bx, tx, ty) => { const ox = bx.x + bx.w / 2, oy = bx.y + bx.h / 2, dx = tx - ox, dy = ty - oy; const s = Math.min(Math.abs(bx.w / 2 / (dx || 1e-6)), Math.abs(bx.h / 2 / (dy || 1e-6))); return [ox + dx * s, oy + dy * s]; };
    const corner = (x, y, w, h, L) => `M${x} ${y + L}V${y}H${x + L}M${x + w - L} ${y}H${x + w}V${y + L}M${x} ${y + h - L}V${y + h}H${x + L}M${x + w - L} ${y + h}H${x + w}V${y + h - L}`;
    const pop = b => {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2, g = mk('g', {}, boxesG);
      const rect = mk('rect', { class: 's-strike__f' }, g), cor = mk('path', { class: 's-strike__c' }, g), rip = mk('rect', { class: 's-strike__f' }, g);
      const set = (e, s, sw) => { const w = b.w * s, h = b.h * s, x = cx - w / 2, y = cy - h / 2; e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', w); e.setAttribute('height', h); e.style.strokeWidth = sw; return [x, y, w, h]; };
      tw(200, p => { const s = p < .4 ? .6 + .56 * o3(p / .4) : 1.16 - .16 * o3((p - .4) / .6); const [x, y, w, h] = set(rect, s, 3.6 - 2.6 * p); cor.setAttribute('d', corner(x, y, w, h, Math.min(14, w / 4))); set(rip, 1 + .36 * o3(p), 1.6 * (1 - p)); rip.style.opacity = 1 - p; }).then(() => rip.remove());
      // tab: name, then code and a confidence that counts up
      const th = mob ? 22 : 28, chW = mob ? 5 : 6.1, tW = Math.max(b.alt.length, (b.code + ' 00.0%').length) * chW + 10;
      const tab = mk('rect', { class: 's-strike__tab', x: b.x, y: b.y - th, height: th, width: tW }, g);
      const t1 = mk('text', { class: 's-strike__t', x: b.x + 5, y: b.y - th + (mob ? 9 : 11) }, g), t2 = mk('text', { class: 's-strike__t', x: b.x + 5, y: b.y - (mob ? 4 : 6) }, g);
      tab.style.transformBox = 'fill-box'; tab.style.transformOrigin = 'left bottom';
      tab.animate([{ transform: 'scale(0,.4)' }, { transform: 'scale(1.12)', offset: .55 }, { transform: 'scale(1)' }], { duration: 170 });
      t1.textContent = b.alt; tw(220, p => { t2.textContent = `${b.code} ${(b.conf * o3(p)).toFixed(1)}%`; });
      // the photo rebuilds in place, the code builds in with it
      b.img.classList.add('s-gray'); materialize(b.img);
      if (b.lab) { const lab = b.lab; lab.style.opacity = ''; setTimeout(() => { lab.style.transition = ''; }, 450);
        lab.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: .3 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 420, easing: 'steps(6,end)', fill: 'backwards' });
        // braille first, then the dots melt into the letters once the photo has rebuilt
        if (X.readLabel) setTimeout(() => X.readLabel(lab), 520); else lab.classList.add('is-word'); }
      if (Snd.on()) Snd.play('click');
    };
    const bolt = (a, b) => new Promise(res => {
      const [ax, ay] = edge(a, b.x + b.w / 2, b.y + b.h / 2), [ex, ey] = edge(b, a.x + a.w / 2, a.y + a.h / 2);
      const ln = mk('line', { class: 's-strike__l', x1: ax, y1: ay, x2: ax, y2: ay }, linksG); mk('circle', { class: 's-strike__d', cx: ax, cy: ay, r: 2.6 }, linksG);
      tw(70, p => { const e = o3(p); ln.setAttribute('x2', ax + (ex - ax) * e); ln.setAttribute('y2', ay + (ey - ay) * e); }).then(() => {
        mk('circle', { class: 's-strike__d', cx: ex, cy: ey, r: 2.6 }, linksG); res();
        let n = 0; const t = setInterval(() => { ln.style.opacity = n % 2 ? .3 : 1; if (++n > 5) { clearInterval(t); ln.style.opacity = 1; ln.style.strokeWidth = 1; } }, 34);
      });
    });
    const lit = [], left = boxes.slice().sort(() => Math.random() - .5);
    const first = left.shift(); pop(first); lit.push(first);
    await sleep(110);
    while (left.length) {
      const n = left.length > 2 && Math.random() < .4 ? 2 : 1, jobs = [];
      for (let k = 0; k < n; k++) { const to = left.shift(), from = lit[(Math.random() * lit.length) | 0]; jobs.push(bolt(from, to).then(() => { pop(to); lit.push(to); })); }
      await Promise.all(jobs); await sleep(60 + Math.random() * 70);
    }
    await sleep(520);
    // lines and frames flicker out; colour comes back
    boxes.forEach(b => { b.img.classList.remove('s-gray'); b.img.animate([{ filter: 'grayscale(1)' }, { filter: 'grayscale(0)' }], { duration: 420 }); });
    const parts = [...linksG.children, ...boxesG.children].sort(() => Math.random() - .5);
    await Promise.all(parts.map((e, i) => sleep(i * 9).then(() => e.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: .8 }, { opacity: 0 }], { duration: 140, easing: 'steps(4,end)', fill: 'forwards' }).finished)));
    ov.remove();
  }

  /* ---------- background layer: lenses, dots, glow, lines ---------- */
  if (S.bg && !terminal) (() => {
    const light = !body.classList.contains('on-dark');
    const W = 941, H = 822, CX = 470.5, CY = 411;
    const pt = (r, a) => [CX + r * Math.cos(a * Math.PI / 180), CY + r * Math.sin(a * Math.PI / 180)];
    const arc = (r, a0, a1) => { const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
    const dots = (r, from, to, step, hollowEvery) => {
      let o = '', i = 0;
      for (let a = from; a <= to + .01; a += step, i++) {
        const [x, y] = pt(r, a);
        o += i % hollowEvery === 0 ? `<circle class="s-dot--o" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2"/>` : `<circle class="s-dot" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.5"/>`;
      }
      return o;
    };
    // our own lens drawing: arcs on the outer edge (one with a short tick toward the centre) and two dotted rings
    const arcs = `<svg class="s-lens__icon" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <g class="s-lens__g s-lens__g--c5"><path d="${arc(258, 208, 152)}"/><line x1="${CX - 290}" y1="${CY + 2}" x2="${CX - 259}" y2="${CY + 2}"/></g>
        <g class="s-lens__g s-lens__g--c4"><path d="${arc(292, 232, 128)}"/></g>
        <g class="s-lens__g s-lens__g--c2"><path d="${arc(325, 223, 137)}"/></g>
        <g class="s-lens__g s-lens__g--line"><path d="${arc(352, 196, 164)}"/></g>
      </svg>`;
    const ring = (n, r) => `<div class="s-lens__icon" aria-hidden="true"><div class="s-lens__ring s-lens__ring--${n}"><svg viewBox="0 0 ${W} ${H}">${dots(r, 124, 236, 4.6, 5)}${dots(r, -64, -28, 4.6, 4)}</svg></div></div>`;
    const lens = side => `<div class="s-lens__item s-lens__item--${side}"><div class="s-lens__move">${arcs}${ring(1, 305)}${ring(3, 274)}</div></div>`;
    const caption = (L.lines || ((MS.shop || 'Studio') + ' studio')).toUpperCase();
    const line = side => `<div class="s-lines s-lines--${side}">
        <div class="s-lines__log"><span class="s-lines__sq"></span><span class="s-lines__lt">LOG ${100 + ((Math.random() * 899) | 0)} MS _</span></div>
        <div class="s-lines__text">${esc(caption)}</div>
        <div class="s-lines__short" style="--d:.1s"></div>
        <div class="s-lines__row"><div class="s-lines__main" style="--d:0s"></div><div class="s-lines__block"></div></div>
        <div class="s-lines__bottom"><div class="s-lines__short" style="--d:.2s"></div><div class="s-lines__long" style="--d:.25s"></div></div>
      </div>`;
    const bg = document.createElement('div');
    bg.className = 's-bg' + (light ? ' s-bg--light' : '');
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `<div class="s-ell"></div><div class="s-dots"></div>
      <div class="s-lens"><div class="s-lens__inner">${lens('l')}${lens('r')}<div class="s-lens__mask s-lens__mask--l"></div><div class="s-lens__mask s-lens__mask--r"></div></div></div>
      ${S.lines ? line('l') + line('r') : ''}`;
    body.prepend(bg);
    // start once the shop is showing (after the loader, if there is one)
    const start = () => {
      bg.classList.add('is-in');
      $$('.s-lines', bg).forEach((l, i) => setTimeout(() => {
        l.classList.add('is-in');
        textScramble($('.s-lines__text', l), caption, { duration: 1250, tail: 1 });
        setTimeout(() => { $('.s-lines__sq', l).classList.add('is-on'); const lt = $('.s-lines__lt', l); textScramble(lt, lt.textContent, { duration: 1250, tail: 1 }); }, 500);
      }, 900 + i * 150));
    };
    if ($('[data-grid] .item')) document.addEventListener('sig:enter', () => requestAnimationFrame(start), { once: true });   // home: comes in with the entrance
    else if (window.MSX && window.MSX.signalIntro) { const w = setInterval(() => { if (!$('.s-load')) { clearInterval(w); start(); } }, 120); }
    else requestAnimationFrame(start);
    on('error', () => { $$('.s-lines', bg).forEach(l => { l.classList.add('is-error'); setTimeout(() => l.classList.remove('is-error'), 1500); }); });
    if (reduced) return;
    // the lenses and the glow drift against the mouse: x ±.02·mx, y -.035·my, eased like quickTo 3s power3
    const L1 = $('.s-lens__item--l .s-lens__move', bg), R1 = $('.s-lens__item--r .s-lens__move', bg), ell = $('.s-ell', bg);
    const cur = { lx: 0, ly: 0, rx: 0, ry: 0, ex: 0, ey: 0 }, tgt = { ...cur };
    let raf = 0, last = 0;
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const k = 1 - Math.exp(-dt / .65); let moving = false;
      for (const key in cur) { const d = tgt[key] - cur[key]; if (Math.abs(d) > .05) moving = true; cur[key] += d * k; }
      L1.style.transform = `translate3d(${cur.lx.toFixed(2)}px,${cur.ly.toFixed(2)}px,0)`;
      R1.style.transform = `translate3d(${cur.rx.toFixed(2)}px,${cur.ry.toFixed(2)}px,0)`;
      ell.style.transform = `translate3d(calc(-50% + ${cur.ex.toFixed(2)}px),calc(-50% + ${cur.ey.toFixed(2)}px),0)`;
      raf = moving ? requestAnimationFrame(loop) : 0;
    };
    if (fine) addEventListener('mousemove', e => {
      tgt.lx = -.02 * e.clientX; tgt.rx = .02 * e.clientX; tgt.ly = tgt.ry = -.035 * e.clientY;
      tgt.ex = (e.clientX - innerWidth / 2) * .03; tgt.ey = (e.clientY - innerHeight / 2) * .03;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }, { passive: true });
    // random dots (desktop): every 140–400ms one dot blinks off, or on in a new place
    if (matchMedia('(min-width:1024px)').matches) {
      const box = $('.s-dots', bg), N = 18, list = [];
      for (let i = 0; i < N; i++) { const d = document.createElement('i'); box.append(d); list.push(d); }
      const place = d => { const sz = 2 + Math.random() * 2.5; d.style.cssText = `left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 100).toFixed(2)}%;width:${sz}px;height:${sz}px;--o:${(.25 + Math.random() * .55).toFixed(2)}`; };
      const tick = () => {
        if (!document.hidden) { const d = list[(Math.random() * N) | 0]; if (d.classList.contains('is-on')) d.classList.remove('is-on'); else { place(d); d.classList.add('is-on'); } }
        setTimeout(tick, 140 + Math.random() * 260);
      };
      tick();
    }
  })();

  /* ---------- braille: six-dot cells for letters a–z and digits (number sign first) ---------- */
  const BR = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345',
    r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356', '.': '256', ',': '2', '-': '36', "'": '3', '/': '34', '&': '12346', '#': '3456' };
  const brailleCells = text => {
    const cells = []; let num = false;
    for (const ch of String(text).toLowerCase()) {
      if (/\d/.test(ch)) { if (!num) { cells.push(BR['#']); num = true; } cells.push(BR['jabcdefghi'[+ch]]); continue; }
      num = false; cells.push(ch === ' ' ? '' : (BR[ch] || ''));
    }
    return cells;
  };

  /* ---------- product labels: each code first reads in braille, then the dots turn into the letters ---------- */
  if (S.brailleLabels !== false && !reduced) (() => {
    const labs = $$('[data-grid] .item .label'); if (!labs.length) return;
    const DOT = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 4: [1, 0], 5: [1, 1], 6: [1, 2] };
    const draw = lab => { $('.label__br', lab)?.remove(); };   // no braille: the code melts out of a blob of ink and hardens into letters
    const _drawBraille = lab => {
      const code = $('.label__code', lab); if (!code) return;
      const text = code.textContent.trim(), cells = brailleCells(text);
      // sit exactly over the printed code (the label can be wider than its text, and centred)
      const rg = document.createRange(); rg.selectNodeContents(code);
      const tr = rg.getBoundingClientRect(), lr = lab.getBoundingClientRect();
      const W = Math.round(tr.width), H = Math.round(tr.height); if (!W || !H || !cells.length) return;
      const X = (tr.left - lr.left).toFixed(1), Y = (tr.top - lr.top).toFixed(1);
      const cw = W / cells.length, g = Math.min(cw * .44, H * .36), r = Math.max(1.1, g * .38).toFixed(2), cy = H / 2;
      let o = '';
      cells.forEach((c, i) => {
        const cx = i * cw + cw / 2;
        o += '<g>' + [...c].map(d => { const [a, b] = DOT[d]; return `<circle cx="${(cx + (a - .5) * g).toFixed(2)}" cy="${(cy + (b - 1) * g).toFixed(2)}" r="${r}"/>`; }).join('') + '</g>';
      });
      const old = $('.label__br', lab); old && old.remove();
      lab.insertAdjacentHTML('beforeend', `<svg class="label__br" aria-hidden="true" style="left:${X}px;top:${Y}px" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="currentColor">${o}</svg>`);
          };
    labs.forEach(l => l.classList.add('is-br'));   // the codes wait as braille under the loader
    // goo morph: each label gets its own filter (blur, then a hard alpha threshold). While the blur swells and
    // settles, the dots melt into blobs, the braille hands over to the letters, and the blobs harden into type.
    const NS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(NS, 'svg'); defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    body.append(defs);
    let gid = 0;
    const gooOf = lab => {
      if (lab._goo) return lab._goo;
      const id = 'ms-goo-' + (++gid);
      defs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="-20%" y="-60%" width="140%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="0"/><feColorMatrix mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter>`);
      return (lab._goo = { id, blur: defs.lastElementChild.firstElementChild });
    };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const morph = (lab, toWord, dur = 1400) => new Promise(done => {
      const g = gooOf(lab), H = lab.offsetHeight || 16, peak = Math.max(1.2, H * .095);
      cancelAnimationFrame(lab._raf);
      lab.classList.add('is-morph'); if (!WEBKIT) lab.style.filter = `url(#${g.id})`;
      const t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = ease(t);
        const k = Math.sin(Math.PI * e);
        if (WEBKIT) lab.style.setProperty('--gb', (peak * 1.4 * k).toFixed(2)); else g.blur.setAttribute('stdDeviation', (peak * k).toFixed(2));
        lab.style.setProperty('--sw', (peak * 1.05 * k).toFixed(2));   // the dots swell as they melt, so they hold together as blobs
        // the hand-over happens at the peak of the blur; both stay solid through it, so the blobs merge instead of fading
        const inn = WEBKIT ? ramp(e, .35, .65) : ramp(e, .3, .5), out = WEBKIT ? 1 - inn : 1 - ramp(e, .5, .72);
        const w = toWord ? inn : out, bb = toWord ? out : inn;
        lab.style.setProperty('--w', w.toFixed(3)); lab.style.setProperty('--b', bb.toFixed(3));
        if (t < 1) { lab._raf = requestAnimationFrame(step); return; }
        g.blur.setAttribute('stdDeviation', 0); lab.style.filter = ''; lab.classList.remove('is-morph');
        lab.classList.toggle('is-word', toWord); done();
      };
      lab._raf = requestAnimationFrame(step);
    });
    const word = lab => lab.classList.contains('is-word') ? Promise.resolve() : morph(lab, true);
    X.readLabel = lab => { draw(lab); return word(lab); };
    const shopUp = () => new Promise(res => { const t = () => (!$('.s-load') && !document.documentElement.classList.contains('ms-intro')) ? res() : setTimeout(t, 120); t(); });
    Promise.all([document.fonts ? document.fonts.ready : 0, shopUp()]).then(() => {
      labs.forEach(draw);
      let k = 0, reset = 0;
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if ($('.label', e.target)?.dataset.strike) return;   // the entrance strike reads this one
        const lab = $('.label', e.target); clearTimeout(reset); reset = setTimeout(() => { k = 0; }, 400);
        setTimeout(() => word(lab), 1350 + Math.min(k++, 12) * 110);   // hold as braille, then read left to right
      }), { rootMargin: '0px 0px -8% 0px' });
      labs.forEach(l => io.observe(l.closest('.item')));
      // now and then one code goes back to braille and reads itself again
      setInterval(() => {
        if (document.hidden || body.classList.contains('is-open') || body.classList.contains('is-files')) return;
        const vis = labs.filter(l => { if (!l.classList.contains('is-word') || l.classList.contains('is-morph') || l.classList.contains('is-alt') || l.classList.contains('is-cycling')) return false; const r = l.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
        const lab = vis[(Math.random() * vis.length) | 0]; if (!lab) return;
        draw(lab); morph(lab, false).then(() => setTimeout(() => word(lab), 900));
      }, 15000);
      let q = 0; addEventListener('resize', () => { clearTimeout(q); q = setTimeout(() => labs.forEach(draw), 200); });
    });
  })();

  /* ---------- marks: small drawn icons under the grid ---------- */
  (() => {
    const box = $('[data-marks]'); if (!box) return;
    // our own icon drawings
    let bars = '', bx = 0; while (bx < 63) { const w = [1, 1, 2, 1, 3][(Math.random() * 5) | 0]; if (Math.random() > .18 || bx > 58) bars += `<rect x="${bx}" width="${w}" height="18"/>`; bx += w + 1; }
    const rays = Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (k / 10); const r = k % 2 ? 19 : 25; return `<path class="s-mk__ray" d="M32 27L${(32 - Math.cos(a) * r).toFixed(2)} ${(27 - Math.sin(a) * r).toFixed(2)}" pathLength="1" style="--i:${k}"/>`; }).join('');
    $('.s-marks__ic', box).innerHTML = `
      <span class="s-mk s-mk--globe"><svg viewBox="0 0 50 30" fill="none" stroke="currentColor" stroke-width="1.2"><ellipse cx="25" cy="15" rx="23.5" ry="13.5"/><line x1="1.5" y1="15" x2="48.5" y2="15"/><line x1="25" y1="1.5" x2="25" y2="28.5"/><ellipse class="s-mk__mer" cx="25" cy="15" rx="10" ry="13.5"/></svg></span>
      <span class="s-mk s-mk--sun"><svg viewBox="0 0 64 29" fill="none" stroke="currentColor" stroke-width="1.1">${rays}<line x1="2" y1="27.5" x2="62" y2="27.5"/></svg></span>
      <span class="s-mk__br"></span>
      <span class="s-mk s-mk--code"><svg viewBox="0 0 66 18" fill="currentColor"><g class="s-roll">${bars}<g transform="translate(66 0)">${bars}</g></g></svg></span>
      <span class="s-mk s-mk--x"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M2.5 2.5 15.5 15.5M15.5 2.5 2.5 15.5"/><path d="M1 1h4M13 1h4M1 17h4M13 17h4" stroke-width="1.4"/></svg></span>
      <span class="s-mk s-mk--ring"><svg viewBox="0 0 18 18"><rect x="1.4" y="1.4" width="15.2" height="15.2" rx="3.4" fill="none" stroke="currentColor" stroke-width="2.8"/><circle cx="9" cy="9" r="3.3" fill="currentColor"/></svg></span>`;
    const show = () => box.classList.add('is-in');
    if (reduced || !('IntersectionObserver' in window)) { show(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { show(); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(box);
  })();

  /* ---------- minimal terminal: block cursor, status line, current file in the footer ---------- */
  (() => {
    const t = $('.term--min'); if (!t) return;
    const file = t.getAttribute('data-file') || 'file.txt';
    // the block cursor follows what is typed (monospace: one ch per character)
    const input = $('[data-term-input]', t);
    if (input) {
      const cur = document.createElement('i'); cur.className = 't-cur'; cur.setAttribute('aria-hidden', 'true');
      input.after(cur);
      const fit = () => { input.style.width = input.value.length + 'ch'; };
      ['input', 'keyup', 'focus'].forEach(e => input.addEventListener(e, fit)); fit();
      // the command line takes focus once the file has printed
      const ready = () => { if (!$('.out:not(.on)', t)) { input.focus({ preventScroll: true }); return true; } };
      if (!ready()) { const mo = new MutationObserver(() => { if (ready()) mo.disconnect(); }); mo.observe(t, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
    }
    // a cursor rides the command while it types
    const cmd = $('[data-type]', t), first = $('.out', t);
    if (cmd && first && !reduced) {
      cmd.classList.add('is-typing');
      const mo = new MutationObserver(() => { if (first.classList.contains('on')) { cmd.classList.remove('is-typing'); mo.disconnect(); } });
      mo.observe(first, { attributes: true }); setTimeout(() => cmd.classList.remove('is-typing'), 4000);
    }
    // the file prints like terminal output: block by block, each line typed out behind a cursor
    const typeOut = (() => {
      const outs = $$('.out', t), list = [];
      const BLK = 'h1,h2,h3,h4,h5,h6,p,li,tr,dt,dd,blockquote,pre,.term__line,.out';
      outs.forEach(o => { const w = document.createTreeWalker(o, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.textContent.trim() && !n.parentElement.closest('script,style')) list.push({ n, full: n.textContent, blk: n.parentElement.closest(BLK), head: !!n.parentElement.closest('h1,h2,h3,h4') }); } });
      if (reduced || !list.length) return null;
      list.forEach(x => { x.n.textContent = ''; x.blk && x.blk.classList.add('t-wait'); });
      t.classList.add('t-typing');
      const total = list.reduce((a, x) => a + x.full.length, 0);
      const cps = Math.max(260, total / 6.5);   // long files speed up, so the whole page prints in about seven seconds
      const cur = document.createElement('span'); cur.className = 't-tcur'; cur.setAttribute('aria-hidden', 'true');
      let i = 0, pos = 0, budget = 0, wait = 0, last = 0, raf = 0, done = false, follow = true;
      const finish = () => {
        if (done) return; done = true; cancelAnimationFrame(raf);
        list.forEach(x => { x.n.textContent = x.full; x.blk && x.blk.classList.remove('t-wait'); });
        cur.remove(); t.classList.remove('t-typing');
        const inp = $('[data-term-input]', t); inp && inp.focus({ preventScroll: true });
        ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach(e => removeEventListener(e, finish));
      };
      const frame = now => {
        const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
        if (wait > 0) wait -= dt; else budget += dt * cps * (list[i] && list[i].head ? .4 : 1);
        while (budget >= 1 && i < list.length && wait <= 0) {
          const x = list[i];
          if (pos === 0 && x.blk) { x.blk.classList.remove('t-wait'); }
          const take = Math.min(x.full.length - pos, Math.floor(budget));
          pos += take; budget -= take; x.n.textContent = x.full.slice(0, pos); x.n.after(cur);
          if (pos >= x.full.length) { const nb = list[i + 1]; if (nb && nb.blk !== x.blk) wait = x.head ? .16 : .07; i++; pos = 0; }
        }
        if (follow) { const r = cur.getBoundingClientRect(); if (r.bottom > innerHeight - 64) scrollBy(0, r.bottom - (innerHeight - 64)); }   // the page follows the output, like a terminal
        if (i >= list.length) return finish();
        raf = requestAnimationFrame(frame);
      };
      // any key, click, scroll or touch prints the rest at once
      ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, finish, { passive: true }));
      return () => { raf = requestAnimationFrame(frame); };
    })();
    if (typeOut) {
      const first = $('.out', t);
      const go = () => { typeOut(); };
      if (first.classList.contains('on')) go();
      else { const mo = new MutationObserver(() => { if (first.classList.contains('on')) { mo.disconnect(); go(); } }); mo.observe(first, { attributes: true, attributeFilter: ['class'] }); }
    }
    // the status line: file, read-only, position and the time, like less or vim
    const st = document.createElement('div'); st.className = 't-status'; st.setAttribute('aria-hidden', 'true');
    st.innerHTML = `<b>${esc(file)}</b><i>[ro]</i><span></span><span data-ln></span><span data-pc></span><span data-tm></span>`;
    body.append(st);
    const ln = $('[data-ln]', st), pc = $('[data-pc]', st), tm = $('[data-tm]', st);
    const lh = parseFloat(getComputedStyle(t).lineHeight) || 22;
    const pad = n => String(n).padStart(2, '0');
    const upd = () => {
      const total = Math.max(1, Math.round(t.scrollHeight / lh));
      const r = t.getBoundingClientRect();
      const bottom = Math.round((Math.min(innerHeight - 24, r.bottom) - r.top) / lh);
      const max = document.documentElement.scrollHeight - innerHeight;
      ln.textContent = `ln ${Math.max(1, Math.min(bottom, total))}/${total}`;
      pc.textContent = max <= 2 ? 'All' : scrollY <= 2 ? 'Top' : scrollY >= max - 2 ? 'Bot' : Math.round(scrollY / max * 100) + '%';
      const d = new Date(); tm.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; upd(); }); };
    addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
    if ('ResizeObserver' in window) new ResizeObserver(later).observe(t);
    setInterval(upd, 20000); upd();
    // the footer link for this page reads as the open file
    $$('.foot a').forEach(a => { try { if (!(a.getAttribute('href') || '#').startsWith('#') && new URL(a.href, location.href).pathname === location.pathname) { a.classList.add('is-here'); a.setAttribute('aria-current', 'page'); } } catch (e) {} });
  })();

  if (window.MSX) window.MSX.enterShop = enterShop;
  if ($('[data-grid] .item') && !X.signalIntro && !X.themeIntro) requestAnimationFrame(enterShop);   // later visits: the entrance plays on load

  /* ---------- open product: the paper sheet behind it, lit from the cursor ---------- */
  if (!terminal && $('[data-grid]')) (() => {
    const sh = document.createElement('div'); sh.className = 's-sheet'; sh.setAttribute('aria-hidden', 'true'); body.append(sh);
    if (reduced || !fine) return;
    let raf = 0, x = 50, y = 40;
    addEventListener('pointermove', e => { if (!body.classList.contains('is-open')) return; x = e.clientX / innerWidth * 100; y = e.clientY / innerHeight * 100;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; sh.style.setProperty('--lx', x.toFixed(1) + '%'); sh.style.setProperty('--ly', y.toFixed(1) + '%'); }); }, { passive: true });
  })();

  window.MSSignal = { textScramble, scrambleTo, systemAlert, sound: Snd };
})();

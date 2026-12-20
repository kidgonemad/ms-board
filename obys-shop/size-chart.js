/* MS: built-in size chart. Adds a "Size chart" button under the size picker on pieces that have one,
   and opens the measurements as a real table (no image). Works on studio-, grid- and obys-shop. */
(function () {
  if (window.__msSC) return; window.__msSC = 1;
  var CH = {
    'slayr-sweats-ash-v2-samples-copy-1': {
      kind: 'pants', sizes: ['XS', 'S', 'M', 'L'],
      rows: [['1', 'Waist (flat)', ['12.75', '14.25', '15.75', '17.25']],
             ['2', 'Length', ['39.5', '40.5', '41.5', '42.5']],
             ['3', 'Leg opening', ['13', '13.5', '14', '14.5']]]
    }
  };
  var css = '.ms-sc-btn{display:inline-flex;align-items:center;gap:.5em;margin:10px 0 0;padding:0;background:none;border:0;color:inherit;font:inherit;font-size:12px;letter-spacing:.04em;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.8}' +
    '.ms-sc-btn:hover{opacity:1}' +
    '.ms-sc{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:opacity .35s ease;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '.ms-sc.is-on{opacity:1;pointer-events:auto}' +
    '.ms-sc__box{position:relative;width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:22px 20px 18px;border-radius:12px;background:#0c0c0c;color:#eaeaeb;font-family:"Suisse Int\'l","Neue Montreal",Helvetica,Arial,sans-serif;transform:translateY(14px);transition:transform .5s cubic-bezier(.22,1,.36,1)}' +
    '.ms-sc.is-on .ms-sc__box{transform:none}' +
    '.ms-sc__top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}' +
    '.ms-sc__x{background:none;border:0;color:inherit;font-size:22px;line-height:1;cursor:pointer;padding:0 2px}' +
    '.ms-sc__name{margin:0 0 14px;font-size:22px;line-height:1.05;letter-spacing:-.02em;text-transform:uppercase}' +
    '.ms-sc svg path{fill:none!important}.ms-sc svg text{stroke:none}.ms-sc svg{display:block;width:120px;height:auto;margin:4px auto 16px}' +
    '.ms-sc table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:15px}' +
    '.ms-sc th,.ms-sc td{padding:10px 6px;text-align:center;border-bottom:1px solid rgba(234,234,235,.18)}' +
    '.ms-sc thead th{font-size:12px;letter-spacing:.06em;opacity:.6;font-weight:400}' +
    '.ms-sc tbody th{text-align:left;font-weight:400;white-space:nowrap}' +
    '.ms-sc tbody th b{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-right:8px;border-radius:50%;background:#c8102e;color:#fff;font-size:11px;font-weight:700}' +
    '.ms-sc__note{margin:12px 0 0;font-size:12px;opacity:.55}';
  var PANTS = '<svg viewBox="0 -10 120 192" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<path d="M28 14h64l4 148H70L60 52 50 162H24z" stroke-linejoin="round"/><path d="M28 22h64" opacity=".5"/>' +
    '<g stroke="#c8102e"><path d="M28 7h64"/><path d="M104 14v148"/><path d="M20 168h34"/></g>' +
    '<g fill="#c8102e" stroke="none" font-size="11" font-family="Arial" font-weight="700" text-anchor="middle"><text x="60" y="0">1</text><text x="114" y="92">2</text><text x="37" y="181">3</text></g></svg>';

  function handle() { var m = location.pathname.match(/\/products\/([^\/?#]+)/); return m && m[1]; }
  var modal;
  function open(h) {
    var c = CH[h]; if (!c) return;
    if (!modal) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      modal = document.createElement('div'); modal.className = 'ms-sc'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
      modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.ms-sc__x')) close(); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      document.body.appendChild(modal);
    }
    var t = document.querySelector('h1'); var name = t ? t.textContent.replace(/\s+/g, ' ').trim() : '';
    modal.innerHTML = '<div class="ms-sc__box"><div class="ms-sc__top"><span>Size chart</span><button class="ms-sc__x" type="button" aria-label="Close">&times;</button></div>' +
      (name ? '<p class="ms-sc__name">' + name + '</p>' : '') + (c.kind === 'pants' ? PANTS : '') +
      '<table><thead><tr><th></th>' + c.sizes.map(function (s) { return '<th>' + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
      c.rows.map(function (r) { return '<tr><th><b>' + r[0] + '</b>' + r[1] + '</th>' + r[2].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table><p class="ms-sc__note">All measurements are in inches, garment laid flat.</p></div>';
    requestAnimationFrame(function () { modal.classList.add('is-on'); });
  }
  function close() { if (modal) modal.classList.remove('is-on'); }
  function tick() {
    var h = handle(); if (!h || !CH[h]) return;
    if (!document.getElementById('ms-sc-css')) { var st = document.createElement('style'); st.id = 'ms-sc-css'; st.textContent = css; document.head.appendChild(st); }
    var box = document.querySelector('.s-buy__sizes, .g-sizes, .o-sizes');
    if (!box || (box.nextElementSibling && box.nextElementSibling.classList.contains('ms-sc-btn'))) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ms-sc-btn'; b.textContent = 'Size chart';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(h); });
    box.parentNode.insertBefore(b, box.nextSibling);
  }
  setInterval(tick, 400); tick();
})();

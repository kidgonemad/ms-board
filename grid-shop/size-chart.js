/* MS: built-in size chart. Adds a "Size chart" button under the size picker on pieces that have one,
   and opens the measurements as a real table (no image). Works on studio-, grid- and obys-shop. */
(function () {
  if (window.__msSC) return; window.__msSC = 1;
  var CH = {
    'slayr-sweats-ash-v2-samples-copy-1': {
      kind: 'pants', sizes: ['XS', 'S', 'M', 'L'],
      rows: [['1', 'Waist', ['12.75', '14.25', '15.75', '17.25']],
             ['2', 'Length', ['39.5', '40.5', '41.5', '42.5']],
             ['3', 'Leg', ['13', '13.5', '14', '14.5']]]
    }
  };
  var css = '.ms-sc-btn{grid-column:1/-1;justify-self:start;align-self:start;display:inline-block;width:auto;white-space:nowrap;margin:2px 0 16px;padding:0;background:none;border:0;color:inherit;font:inherit;font-size:12px;line-height:1.4;letter-spacing:.04em;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.75}' +
    '.ms-sc-btn:hover{opacity:1}' +
    '.ms-sc{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .25s ease}' +
    '.ms-sc.is-on{opacity:1;pointer-events:auto}' +
    '.ms-sc__box{position:relative;width:min(320px,100%);box-sizing:border-box;padding:30px 16px 8px;border-radius:8px;background:#0c0c0c;color:#eaeaeb;font-family:ui-monospace,Menlo,monospace;font-size:13px}' +
    '.ms-sc__x{position:absolute;top:8px;right:10px;background:none;border:0;color:inherit;font-size:18px;line-height:1;cursor:pointer;padding:2px;opacity:.6}' +
    '.ms-sc table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}' +
    '.ms-sc th,.ms-sc td{padding:7px 0;text-align:right;font-weight:400}' +
    '.ms-sc thead th{opacity:.45;font-size:11px;padding-right:0}' +
    '.ms-sc tbody th,.ms-sc thead th:first-child{text-align:left;opacity:.45;font-size:11px;text-transform:uppercase;white-space:nowrap}';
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
    modal.innerHTML = '<div class="ms-sc__box"><button class="ms-sc__x" type="button" aria-label="Close">&times;</button>' +
      '<table><thead><tr><th>in</th>' + c.sizes.map(function (s) { return '<th>' + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
      c.rows.map(function (r) { return '<tr><th>' + r[1] + '</th>' + r[2].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
    requestAnimationFrame(function () { modal.classList.add('is-on'); });
  }
  function close() { if (modal) modal.classList.remove('is-on'); }
  function tick() {
    var h = handle(); if (!h || !CH[h]) return;
    if (!document.getElementById('ms-sc-css')) { var st = document.createElement('style'); st.id = 'ms-sc-css'; st.textContent = css; document.head.appendChild(st); }
    var box = document.querySelector('.s-buy__sizes, .g-sizes, .o-sizes, .m-sizes');
    if (!box || (box.nextElementSibling && box.nextElementSibling.classList.contains('ms-sc-btn'))) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ms-sc-btn'; b.textContent = 'Size chart';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(h); });
    box.parentNode.insertBefore(b, box.nextSibling);
  }
  setInterval(tick, 400); tick();
})();

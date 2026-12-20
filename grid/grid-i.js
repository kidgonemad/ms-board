/* Grid intro: the i of "studios" is flipped and set right under the i of "manifested", so the two read as one line
   with a dot at the head and a dot at the foot. */
(function () {
  var n = 0;
  function go() {
    var hs = [].slice.call(document.querySelectorAll('h1.heading-display'));
    var top = hs.filter(function (h) { return h.textContent.trim() === 'manifested'; })[0], bot = hs.filter(function (h) { return h.textContent.trim() === 'studios'; })[0];
    if (!top || !bot) return;
    var tc = top.querySelectorAll('.char'), bc = bot.querySelectorAll('.char');
    if (tc.length < 4 || bc.length < 5) { if (n++ < 100) setTimeout(go, 50); return; }
    var ti = tc[3], bi = bc[4], w = bot.querySelector('.word') || bot;
    if (!bi.querySelector('.ms-flip-i')) bi.innerHTML = '<span class="ms-flip-i">' + bi.textContent + '</span>';
    function align() {
      w.style.transform = '';
      var a = ti.getBoundingClientRect(), b = bi.getBoundingClientRect();
      w.style.transform = 'translateX(' + ((a.left + a.width / 2) - (b.left + b.width / 2)).toFixed(2) + 'px)';
    }
    align(); addEventListener('resize', align); if (document.fonts) document.fonts.ready.then(align);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

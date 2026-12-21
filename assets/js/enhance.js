/* АИТЕХ · v13: мелкие улучшения интерфейса (не меняют контент и демо Скаута) */
(function () {
  var hdr = document.getElementById('hdr');
  if (!hdr) return;
  var raf = 0;
  function upd() {
    raf = 0;
    var d = document.documentElement, max = d.scrollHeight - d.clientHeight;
    hdr.style.setProperty('--scrollp', max > 0 ? Math.min(1, Math.max(0, d.scrollTop / max)).toFixed(4) : 0);
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', upd);
  addEventListener('hashchange', function () { setTimeout(upd, 60); });
  upd();
})();

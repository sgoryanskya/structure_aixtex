/* АИТЕХ · concept: движение первого кадра, сцена 5% → 95%, появление заголовков.
   Тексты и структура не меняются; без скрипта страница остаётся читаемой. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sbw() { root.style.setProperty('--sbw', (innerWidth - root.clientWidth) + 'px'); }
  sbw(); addEventListener('resize', sbw);

  /* ---------- заголовки: раскрытие «склейкой» ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js-cut');
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { $$('.h2.cut', e.target).forEach(function (h) { h.classList.add('in'); }); hio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec .h2').forEach(function (h) { h.classList.add('cut'); hio.observe(h.parentElement); });
  }

  /* плавающая кнопка не перекрывает кнопки финального кадра */
  if ('IntersectionObserver' in window && $('.cta-sec')) new IntersectionObserver(function (es) {
    root.classList.toggle('at-cta', es[0].isIntersecting);
  }, { rootMargin: '0px 0px -30% 0px' }).observe($('.cta-sec'));

  /* ---------- первый кадр: импульсы бегут по волокнам ---------- */
  (function () {
    var box = $('.hero-art'), cv = box && $('canvas', box), im = box && $('img', box);
    if (!cv || reduce) return;
    var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, raf = 0, on = false, last = 0;
    var IW = 2000, IH = 1125, N = 26, P = [];
    function reset(p, first) {
      p.lane = Math.random(); p.x = first ? .5 + Math.random() * .5 : .5;
      p.v = .16 + Math.random() * .3; p.len = .03 + Math.random() * .07; p.a = .45 + Math.random() * .55;
    }
    for (var i = 0; i < N; i++) { var p = {}; reset(p, true); P.push(p); }
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
    }
    function draw(t) {
      raf = on ? requestAnimationFrame(draw) : 0;
      var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      var s = Math.max(W / IW, H / IH), px = parseFloat(getComputedStyle(im).objectPosition) / 100;
      var ox = (W - IW * s) * (isNaN(px) ? .5 : px), iw = IW * s, ih = IH * s;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.lineCap = 'round';
      P.forEach(function (p) {
        p.x += p.v * dt; if (p.x - p.len > 1) reset(p, false);
        /* волокна сходятся в точке x≈.52 и расходятся к правому краю */
        var y = function (x) { var k = Math.min(1, Math.max(0, (x - .5) / .06)); return .484 + (p.lane - .5) * (.06 + .18 * k); };
        var x1 = Math.max(.5, p.x - p.len), x2 = p.x; if (x2 <= x1) return;
        var a = ox + x1 * iw, b = ox + x2 * iw, g = cx.createLinearGradient(a, 0, b, 0);
        g.addColorStop(0, 'rgba(255,94,26,0)'); g.addColorStop(1, 'rgba(255,226,200,' + p.a + ')');
        cx.strokeStyle = g; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(a, y(x1) * ih); cx.lineTo(b, y(x2) * ih); cx.stroke();
      });
    }
    size(); addEventListener('resize', size);
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; if (on && !raf) { size(); last = performance.now(); raf = requestAnimationFrame(draw); }
    }).observe(box);
  })();

  /* ---------- 5% → 95%: управляет прокрутка ---------- */
  (function () {
    var sec = $('.mo-sec'), api = window.axMoment; if (!sec || !api) return;
    var mq = matchMedia('(min-width:1101px) and (min-height:640px)'), raf = 0, ph = -1, box = $('.w', sec);
    function upd() {
      raf = 0; if (!sec.classList.contains('pin')) return;
      var r = sec.getBoundingClientRect(), max = r.height - innerHeight;
      if (r.bottom < -200 || r.top > innerHeight + 200 || max <= 0) return;
      var p = Math.min(1, Math.max(0, -r.top / max));
      var k = Math.min(1, Math.max(0, (p - .14) / .6)); k = k * k * (3 - 2 * k);
      var n = p < .32 ? 0 : p < .68 ? 1 : 2;
      api.value(Math.round(5 + 90 * k), n); if (n !== ph) { ph = n; sec.classList.toggle('hot', n === 2); }
      var f = Math.min(1, Math.max(0, (p - .6) / .16)); box.style.setProperty('--flood', (f * 130).toFixed(1) + '%');
    }
    function mode() {
      var pin = mq.matches && !reduce; sec.classList.toggle('pin', pin); ph = -1;
      if (!pin) sec.classList.remove('hot'); api.manual(pin); upd();
    }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); addEventListener('hashchange', function () { setTimeout(upd, 80); });
    mq.addEventListener('change', mode); mode();
  })();

  /* ---------- «всё больше»: слово растёт вместе с прокруткой ---------- */
  (function () {
    var b = $('.scale-st .b'); if (!b || reduce) return; var raf = 0;
    function upd() {
      raf = 0; var r = b.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .85))); b.style.transform = 'scale(' + (.3 + .7 * k).toFixed(4) + ')';
    }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('hashchange', function () { setTimeout(upd, 80); }); upd();
  })();
})();

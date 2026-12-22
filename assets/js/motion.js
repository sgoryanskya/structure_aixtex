/* АИТЕХ: движение. Плавная прокрутка колесом, появление кадров, ролик первого экрана, сцена 5% → 95% */
(function () {
  const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* плавная прокрутка: только колесо и тачпад, на телефоне остаётся системная */
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: .085, wheelMultiplier: .85, autoRaf: true, prevent: () => document.body.style.overflow === 'hidden' });
    window.axLenis = lenis;
    addEventListener('hashchange', () => { lenis.scrollTo(0, { immediate: true, force: true }); requestAnimationFrame(() => lenis.resize()); });
  }

  const seen = (el, th, fn) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { threshold: th }).observe(el);

  /* кадр появляется один раз */
  $$('.f').forEach(f => { if (reduce) { f.classList.add('in'); return; } seen(f, .18, v => { if (v) f.classList.add('in'); }); });

  /* первый экран: среди чёрных сообщений загорается одно */
  (function () {
    const v = $('#hx'); if (!v) return;
    const on = $('.on', v), go = () => setTimeout(() => v.classList.add('lit'), reduce ? 0 : 900);
    on.complete ? go() : on.addEventListener('load', go, { once: true });
    if (reduce || !matchMedia('(hover:hover) and (min-width:1101px)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => { x += (tx - x) * .07; y += (ty - y) * .07; v.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .05 ? requestAnimationFrame(step) : 0; };
    v.parentElement.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * -18; ty = (e.clientY / innerHeight - .5) * -12; if (!raf) raf = requestAnimationFrame(step); });
  })();

  /* 5% → 95% */
  (function () {
    const m = $('#mom'); if (!m) return;
    const n = $('.mom-n b', m), cap = $('.mom-n span', m), b = $$('.mom-s button', m);
    const V = [5, 50, 95], C = ['аудитории готовы купить прямо сейчас', 'остальных прогреваем полезными ответами', 'аудитории знают о вас, когда потребность появляется'];
    let cur = 5, raf = 0, tm = [];
    const set = p => {
      m.dataset.p = m.closest('.f').dataset.p = p; b.forEach((x, k) => x.setAttribute('aria-selected', k === p)); cap.textContent = C[p];
      const to = p === 1 ? 95 : V[p]; cancelAnimationFrame(raf);
      if (reduce) { cur = to; n.textContent = to + '%'; return; }
      const from = cur, t0 = performance.now();
      const tick = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); cur = Math.round(from + (to - from) * e); n.textContent = cur + '%'; if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    };
    set(0);
    b.forEach((x, k) => x.addEventListener('click', () => { tm.forEach(clearTimeout); set(k); }));
    if (reduce) return;
    let done = false;
    seen(m, .6, v => { if (v && !done) { done = true; tm = [setTimeout(() => set(1), 2600), setTimeout(() => set(2), 5600)]; } });
  })();

  /* отчёт: разделы сменяются сами, пока читатель не выберет свой */
  $$('.rpt').forEach(r => {
    const b = $$('.rpt-n button', r), p = $$('.rpt-p', r); let cur = 0, tm = 0, vis = false, hand = false;
    const show = k => { cur = k; b.forEach((e, i) => { e.setAttribute('aria-selected', i === k); e.tabIndex = i === k ? 0 : -1; }); p.forEach((e, i) => e.classList.toggle('a', i === k)); };
    const next = () => { clearTimeout(tm); r.classList.toggle('play', vis && !hand && !reduce); if (vis && !hand && !reduce) tm = setTimeout(() => { show((cur + 1) % p.length); next(); }, 5200); };
    b.forEach((e, i) => {
      e.addEventListener('click', () => { hand = true; show(i); next(); });
      e.addEventListener('keydown', ev => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (!d) return; ev.preventDefault(); hand = true; show((i + d + b.length) % b.length); b[cur].focus(); next(); });
    });
    show(0); seen(r, .45, v => { vis = v; if (v) r.classList.add('on'); next(); });
  });

  /* анимация после подвала: много серых линий, одна оранжевая волна. Работает, только когда видна */
  (function () {
    const c = $('#tail'); if (!c) return;
    const x = c.getContext('2d'); let W = 0, H = 0, raf = 0, vis = false;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); draw(4000); };
    const draw = t => {
      x.clearRect(0, 0, W, H); const st = W < 700 ? 7 : 9, n = Math.ceil(W / st), at = ((t / 9000) % 1.3 - .15) * W;
      for (let i = 0; i < n; i++) {
        const X = i * st + st / 2, u = i / n, a = Math.sin(u * 9 + t / 2600) * .5 + Math.sin(u * 23 - t / 3700) * .3 + Math.sin(u * 4 - t / 5200) * .2;
        const near = Math.exp(-Math.pow((X - at) / (W * .07), 2)), h = H * (.2 + .22 * (a + 1) / 2 + .5 * near);
        x.fillStyle = near > .04 ? `rgba(255,94,26,${(.16 + .84 * near).toFixed(3)})` : 'rgba(255,255,255,.13)'; x.fillRect(X, H - h, 2, h);
      }
    };
    const loop = t => { draw(t); if (vis) raf = requestAnimationFrame(loop); };
    new ResizeObserver(size).observe(c);
    if (!reduce) seen(c, 0, v => { vis = v; cancelAnimationFrame(raf); if (v) raf = requestAnimationFrame(loop); });
  })();
})();

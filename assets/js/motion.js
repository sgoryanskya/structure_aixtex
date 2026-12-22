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

  /* первый экран: поток → сигнал → ответ → клиент */
  (function () {
    const c = $('#clip'); if (!c) return;
    if (reduce) { c.dataset.s = 3; return; }
    let t = [];
    const run = () => { t.forEach(clearTimeout); c.removeAttribute('data-s'); t = [[60, 0], [2100, 1], [3500, 2], [5200, 3]].map(([ms, s]) => setTimeout(() => { c.dataset.s = s; }, ms)); };
    let on = false;
    seen(c, .3, v => { if (v && !on) { on = true; run(); } });
  })();

  /* 5% → 95% */
  (function () {
    const m = $('#mom'); if (!m) return;
    const n = $('.mom-n b', m), cap = $('.mom-n span', m), b = $$('.mom-s button', m);
    const V = [5, 50, 95], C = ['аудитории готовы купить прямо сейчас', 'остальных прогреваем полезными ответами', 'аудитории знают о вас, когда потребность появляется'];
    let cur = 5, raf = 0, tm = [];
    const set = p => {
      m.dataset.p = p; b.forEach((x, k) => x.setAttribute('aria-selected', k === p)); cap.textContent = C[p];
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
})();

/* АИТЕХ: движение. Плавная прокрутка колесом, появление кадров, ролик первого экрана, сцена 5% → 95% */
(function () {
  const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* плавная прокрутка: только колесо и тачпад, на телефоне остаётся системная */
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: .16, wheelMultiplier: 1.15, autoRaf: true, prevent: () => document.body.style.overflow === 'hidden' });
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

  /* 5% → 95%: две карточки переключают стену сообщений */
  (function () {
    const m = $('#mom'); if (!m) return;
    const f = m.closest('.f'), b = $$('.mom-s button', m); let tm = 0, done = false;
    const set = p => { f.dataset.p = p; b.forEach((x, k) => x.setAttribute('aria-selected', k === p)); };
    set(0);
    b.forEach((x, k) => x.addEventListener('click', () => { done = true; clearTimeout(tm); set(k); }));
    if (!reduce) seen(m, .6, v => { if (v && !done) { done = true; tm = setTimeout(() => set(1), 3200); } });
  })();

  /* разделы, которые сменяются сами, пока читатель не выберет свой: отчёт и «Как устроена работа» */
  $$('.rpt,.wrk').forEach(r => {
    const b = $$('[role=tab]', r), p = $$('[role=tabpanel]', r); let cur = 0, tm = 0, vis = false, hand = false;
    const show = k => { cur = k; b.forEach((e, i) => { e.setAttribute('aria-selected', i === k); e.tabIndex = i === k ? 0 : -1; }); p.forEach((e, i) => e.classList.toggle('a', i === k)); };
    const next = () => { clearTimeout(tm); r.classList.toggle('play', vis && !hand && !reduce); if (vis && !hand && !reduce) tm = setTimeout(() => { show((cur + 1) % p.length); next(); }, 5200); };
    b.forEach((e, i) => {
      e.addEventListener('click', () => { hand = true; show(i); next(); });
      e.addEventListener('keydown', ev => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (!d) return; ev.preventDefault(); hand = true; show((i + d + b.length) % b.length); b[cur].focus(); next(); });
    });
    show(0); seen(r, .35, v => { vis = v; if (v) r.classList.add('on'); next(); });
  });

  /* первые экраны внутренних страниц. Сцена никогда не пустеет: меняется состояние, а не окно */
  const scene = (el, run) => { let ts = []; const at = (t, fn) => ts.push(setTimeout(fn, t)), stop = () => { ts.forEach(clearTimeout); ts = []; }; seen(el, .3, v => { stop(); if (v) run(at, stop); }); return stop; };
  const count = (el, to) => {
    const P = /^(\D*?)([\d\s\u00a0]+(?:,\d+)?)(.*)$/, a = el.textContent.match(P), z = to.match(P); cancelAnimationFrame(el._r);
    if (reduce || !a || !z) { el.textContent = to; return; }
    const num = s => +s.replace(/[\s\u00a0]/g, '').replace(',', '.'), B = num(z[2]), A = a[3] === z[3] ? num(a[2]) : B * .5, d = (z[2].split(',')[1] || '').trim().length, t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 800), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? z[1] + (A + (B - A) * e).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + z[3] : to; if (k < 1) el._r = requestAnimationFrame(tick); };
    el._r = requestAnimationFrame(tick);
  };
  $$('[data-fx=cases]').forEach(el => {
    const D = JSON.parse(el.dataset.d), b = $$('button', el), li = $$('li', el), n = $('.hw-n b', el), w = $('.hw-n span', el); let cur = 0, hand = false;
    const show = k => { cur = k; const d = D[k]; b.forEach((x, i) => x.setAttribute('aria-selected', i === k)); count(n, d.b); w.textContent = d.w; li.forEach((l, i) => { const s = d.s[i]; l.children[0].textContent = s[0]; count(l.children[2], s[1]); l.children[3].textContent = s[2]; }); };
    b.forEach((x, k) => x.addEventListener('click', () => { hand = true; show(k); }));
    if (reduce) { el.classList.add('on'); return; }
    scene(el, at => { el.classList.add('on'); const go = () => at(5200, () => { if (hand) return; show((cur + 1) % 3); go(); }); go(); });
  });
  $$('[data-fx=split]').forEach(el => {
    const a = $$('.sys li', el), t = $$('.team li', el), all = [...a, ...t];
    if (reduce) { all.forEach(x => x.classList.add('v')); return; }
    const run = at => { a.forEach((x, i) => at(500 + i * 620, () => x.classList.add('v'))); t.forEach((x, i) => at(3300 + i * 420, () => x.classList.add('v'))); at(8800, () => { all.forEach((x, i) => at(i * 60, () => x.classList.remove('v'))); at(900, () => run(at)); }); };
    scene(el, at => { all.forEach(x => x.classList.remove('v')); run(at); });
  });
  $$('[data-fx=chat]').forEach(el => {
    const p = $$('.hw-log p', el), log = $('.hw-log div', el), inp = $('.hw-in span', el), full = p.map(x => x.textContent), ph = 'Сообщение';
    inp.textContent = ph; if (reduce) return;
    const put = (i, cls) => {
      const h = log.offsetHeight; p[i].hidden = false; p[i].className = p[i].className.split(' ')[0] + (cls ? ' ' + cls : '');
      const d = log.offsetHeight - h; if (d > 0) log.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,.8,.3,1)' });
    };
    const say = (at, t, i) => { const s = full[i], step = 34; at(t, () => { el.classList.add('typ'); }); for (let k = 1; k <= s.length; k++) at(t + k * step, () => { inp.textContent = s.slice(0, k); inp.scrollLeft = 9999; }); const e = t + s.length * step + 350; at(e, () => { inp.textContent = ph; el.classList.remove('typ'); put(i, 'new'); }); return e; };
    const ans = (at, t, i) => { at(t, () => { p[i].innerHTML = '<s></s><s></s><s></s>'; put(i, 'dots new'); }); at(t + 1300, () => { p[i].textContent = full[i]; put(i); }); return t + 1300; };
    const run = at => { log.classList.remove('out'); p.forEach((x, i) => { x.hidden = i > 0; x.textContent = full[i]; x.className = x.className.split(' ')[0]; }); inp.textContent = ph; let t = ans(at, 700, 1); t = say(at, t + 1500, 2); t = ans(at, t + 500, 3); at(t + 4200, () => log.classList.add('out')); at(t + 4700, () => run(at)); };
    scene(el, run);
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

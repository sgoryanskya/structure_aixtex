/* АИТЕХ: движение и вкладки. Плавная прокрутка колесом, появление разделов, отчёт, расчёт, сцены первых экранов */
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

  /* раздел появляется один раз */
  (function () {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.f,.s').forEach(f => { if (reduce) f.classList.add('in'); else io.observe(f); });
  })();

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

  /* Вкладки. Ничего не листается само: переключает только читатель, мышью, пальцем, стрелками или кнопками «вперёд» и «назад» */
  const tablist = (b, show) => {
    let cur = 0; b = [...b];
    const go = (k, focus) => {
      cur = (k + b.length) % b.length; b.forEach((e, i) => { e.setAttribute('aria-selected', i === cur); e.tabIndex = i === cur ? 0 : -1; }); show(cur);
      const e = b[cur], p = e.parentElement; if (p.scrollWidth > p.clientWidth + 4) p.scrollTo({ left: e.offsetLeft - (p.clientWidth - e.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      if (focus) e.focus({ preventScroll: true });
    };
    b.forEach((e, i) => {
      e.addEventListener('click', () => go(i));
      e.addEventListener('keydown', ev => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (d) { ev.preventDefault(); go(cur + d, true); } });
    });
    go(0); return d => go(cur + d);
  };
  $$('.rpt,.wrk').forEach(r => {
    const p = $$('[role=tabpanel]', r), pg = $('.rpt-pg', r), v = $('.rpt-v', r);
    const step = tablist($$('[role=tab]', r), k => { p.forEach((e, i) => e.classList.toggle('a', i === k)); if (v) v.scrollTop = 0; if (pg) $('span', pg).textContent = `${k + 1} из ${p.length}`; });
    if (pg) $$('button', pg).forEach(x => x.addEventListener('click', () => step(+x.dataset.d)));
    seen(r, .2, on => { if (on) r.classList.add('on'); });
  });
  $$('[data-tabs]').forEach(r => { const p = $$('[role=tabpanel]', r); tablist($$('[role=tab]', r), k => p.forEach((e, i) => { e.hidden = i !== k; })); });
  $$('[data-rpx]').forEach(r => { const p = $$('.rpt', r); tablist($$('.rpx-b [role=tab]', r), k => p.forEach((e, i) => { e.hidden = i !== k; })); });
  $$('#mom').forEach(m => { const f = m.closest('.f'); tablist($$('.mom-s button', m), k => { f.dataset.p = k; }); });
  $$('[data-md]').forEach(m => {
    const b = $$('[role=radio]', m), set = (k, focus) => { m.dataset.md = k; b.forEach((e, i) => { e.setAttribute('aria-checked', i === k); e.tabIndex = i === k ? 0 : -1; }); if (focus) b[k].focus(); };
    b.forEach((e, i) => { e.addEventListener('click', () => set(i)); e.addEventListener('keydown', ev => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 2, ArrowLeft: 2 }[ev.key]; if (d) { ev.preventDefault(); set((i + d) % 3, true); } }); });
    set(+m.dataset.md);
  });

  /* расчёт в отчёте Скаута: клиенты в месяц × доля покупок × чек × срок, по трём направлениям из отчёта */
  $$('[data-calc]').forEach(c => {
    const L = [[59, 670], [12, 500], [36, 1500]], o = k => $(`[data-o=${k}]`, c), inp = $$('input', c);
    const word = (n, a, b, d) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? d : y === 1 ? a : y > 1 && y < 5 ? b : d; };
    const run = () => {
      const v = Object.fromEntries(inp.map(i => [i.dataset.k, +i.value])), year = L.reduce((s, [n, r]) => s + n * r, 0) * v.p / 100 * v.t * 12, n = Math.round(107 * v.p / 100);
      o('y').textContent = (year / 1e6).toFixed(1).replace('.', ',') + '\u00a0млн\u00a0₽'; o('c').textContent = n; o('p').textContent = v.p + '%'; o('t').textContent = `${v.t}\u00a0${word(v.t, 'месяц', 'месяца', 'месяцев')}`;
      o('c').nextSibling.textContent = ' ' + word(n, 'новый клиент', 'новых клиента', 'новых клиентов') + ' в\u00a0месяц';
      inp.forEach(i => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'));
    };
    inp.forEach(i => i.addEventListener('input', run)); run();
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
    const D = JSON.parse(el.dataset.d), b = $$('button', el), li = $$('li', el), n = $('.hw-n b', el), w = $('.hw-n span', el); let cur = 0;
    const show = k => { cur = k; const d = D[k]; count(n, d.b); w.textContent = d.w; li.forEach((l, i) => { const s = d.s[i]; l.children[0].textContent = s[0]; count(l.children[2], s[1]); l.children[3].textContent = s[2]; }); };
    tablist(b, k => { if (k !== cur) show(k); });
    seen(el, .2, v => { if (v) el.classList.add('on'); });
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

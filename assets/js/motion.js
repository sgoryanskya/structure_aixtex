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

  /* раздел помечается один раз: от этого стартуют мелкие схемы внутри карточек */
  (function () {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.f,.s').forEach(f => { if (reduce) f.classList.add('in'); else io.observe(f); });
  })();
  /* первый экран: сообщения приходят в чат по одному, последнее загорается. Один раз за визит */
  (function () {
    const v = $('#hx'); if (!v) return;
    const W = 1720, H = 1480, light = () => v.classList.add('done', 'lit');
    // место в файле hero-parts.webp (x, y, ширина, высота) и на картинке; порядок в списке = порядок появления
    const P = [[0,372,416,178,648,409,693,296],[0,720,412,159,823,996,687,265],[693,720,216,139,1360,365,360,232],[332,554,451,161,389,222,752,269],[0,1145,350,115,271,1063,584,192],[585,883,341,125,0,788,569,208],[420,372,364,177,1113,108,607,295],[269,883,312,131,178,524,520,218],[930,883,112,125,1533,1016,187,208],[0,554,328,162,742,47,546,270],[727,1145,222,111,644,1295,370,185],[736,1018,65,118,1612,708,108,196],[0,1018,277,123,1258,0,462,205],[281,1018,451,123,968,1275,752,205],[416,720,273,148,257,98,455,246],[0,883,265,131,0,346,441,218],[354,1145,369,112,36,1288,615,187],[0,0,1022,368,500,609,1022,368]];
    const T = P.map((_, i) => i < 5 ? 200 + i * 300 : 1400 + (i - 4) * 100); T[P.length - 1] += 250;
    const play = img => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return light();
      c.setAttribute('aria-hidden', 'true'); $('.on', v).before(c);
      const D = 620, end = T[T.length - 1] + D, out = t => 1 - (1 - t) ** 3; let t0 = 0;
      const frame = now => {
        t0 = t0 || now; const t = now - t0, r = Math.min(devicePixelRatio || 1, 2), w = Math.round(v.clientWidth * r), h = Math.round(v.clientHeight * r);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const s = Math.max(w / W, h / H);
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - W * s) * .62, (h - H * s) * .52);
        P.forEach(([ax, ay, aw, ah, x, y, pw, ph], i) => {
          const k = (t - T[i]) / D; if (k <= 0) return;
          const e = out(Math.min(k, 1)), z = .93 + .07 * e, dy = 34 * (1 - e), X = x + pw * (1 - z) / 2, Y = y + ph * (1 - z) / 2 + dy, put = () => g.drawImage(img, ax, ay, aw, ah, X, Y, pw * z, ph * z);
          g.globalAlpha = Math.min(k * 2.2, 1); put();
          const f = 1 - (t - T[i]) / 900; if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * Math.min(k * 2.2, 1) * .9; put(); g.globalCompositeOperation = 'source-over'; }
        });
        if (t < end) requestAnimationFrame(frame);
        else { light(); setTimeout(() => c.remove(), 1600); }
      };
      requestAnimationFrame(frame);
    };
    if (reduce) light();
    else {
      const img = new Image(); let ready = 0, late = 0; img.src = 'assets/img/hero-parts.webp';
      const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); setTimeout(() => { if (!ready) { late = 1; light(); } }, 3000); img.decode().then(() => { ready = 1; if (!late) play(img); }, light); }, { threshold: .15 });
      io.observe(v);
    }
    if (reduce || !matchMedia('(hover:hover) and (min-width:1101px)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => { x += (tx - x) * .07; y += (ty - y) * .07; v.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .05 ? requestAnimationFrame(step) : 0; };
    v.parentElement.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * -18; ty = (e.clientY / innerHeight - .5) * -12; if (!raf) raf = requestAnimationFrame(step); });
  })();

  /* кнопки: заливка расходится от того места, где вошёл курсор, и уходит туда, где он вышел */
  const spot = e => { const b = e.target.closest && e.target.closest('.btn'); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); };
  document.addEventListener('pointerover', spot); document.addEventListener('pointerout', spot);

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
  /* 5% и 95%: сначала один за другим загораются три запроса, потом свет расходится по всей стене.
     Показ идёт один раз, дальше стену переключают карточки 5% и 95% */
  $$('#mom').forEach(m => {
    const f = m.closest('.f'), v = $('.mom-v', f), [, one, all] = $$('img', v), W = 1720, H = 1480;
    // контуры сообщений на картинке: горячее или нет, затем точки
    const M = [[0,-166,336,-157,260,118,205,137,219,130,297,-145,348],[0,98,273,104,191,374,139,392,153,387,237,117,285],[0,372,223,375,136,651,88,666,102,665,192,389,235],[0,652,177,652,88,1112,-10,1124,6,1127,100,668,190],[0,1123,71,1123,-24,1564,-101,1570,-81,1573,18,1134,88],[0,1587,-88,2193,-232,2207,-127,2208,-105,1601,28,1593,9],[0,-72,415,-63,334,203,298,221,310,214,393,-51,426],[0,186,369,188,282,462,234,479,245,478,334,205,379],[0,469,325,471,236,720,192,734,207,733,298,485,338],[0,732,288,735,198,1106,125,1119,141,1119,235,748,302],[0,1114,207,1115,112,1493,43,1501,62,1504,161,1127,224],[0,1511,33,1901,-40,1904,-22,1913,86,1525,152,1517,136],[0,-24,506,-20,421,253,376,271,386,270,474,-3,514],[0,253,461,258,373,524,321,543,334,540,425,274,472],[0,560,432,565,342,877,288,893,302,890,395,578,444],[1,894,384,897,290,1253,227,1265,243,1266,341,910,397],[0,1274,220,1653,155,1661,170,1667,276,1288,333,1276,321],[0,1673,149,2030,90,2043,200,2042,218,1685,271,1681,254],[0,-227,636,-216,556,107,504,128,515,120,600,-203,645],[0,127,597,134,513,482,446,502,457,498,547,149,607],[0,493,549,496,458,875,393,892,405,891,502,512,558],[0,885,479,885,380,1252,324,1264,336,1267,441,901,490],[0,1286,338,1674,290,1679,304,1684,412,1298,453,1288,441],[0,1692,280,2155,215,2169,332,2166,345,1704,402,1701,390],[0,13,725,20,641,385,589,404,598,399,688,35,733],[0,358,668,359,574,727,529,742,538,743,635,376,675],[1,752,635,756,539,1237,480,1249,492,1250,595,769,645],[0,1251,467,1797,396,1801,408,1810,520,1266,582,1255,573],[0,-170,832,-159,744,50,727,71,735,62,825,-148,839],[0,46,814,52,724,363,683,382,692,379,785,67,820],[0,374,794,380,699,683,658,701,668,698,767,395,802],[0,692,761,693,660,1018,630,1029,638,1031,743,707,768],[0,1045,639,1580,565,1590,577,1597,686,1061,750,1046,741],[0,1603,571,2137,507,2150,629,2150,638,1618,692,1611,685],[0,-167,943,-157,854,99,835,121,842,112,934,-144,949],[0,115,933,121,840,405,807,425,814,422,911,137,938],[0,420,908,424,810,738,789,753,796,751,897,438,913],[0,728,880,732,775,1015,758,1029,766,1027,874,744,886],[0,1039,865,1041,760,1489,733,1496,744,1498,855,1051,874],[0,1506,721,1956,682,1959,692,1969,812,1520,843,1511,835],[0,-142,1049,-131,959,196,944,216,951,208,1044,-119,1054],[0,205,1041,210,946,514,924,532,930,529,1029,226,1045],[1,500,1026,504,923,822,904,838,910,837,1016,519,1030],[0,842,909,1218,879,1230,886,1234,997,858,1020,843,1016],[0,1238,879,1671,850,1678,855,1686,975,1255,996,1242,993],[0,1696,848,2164,816,2166,826,2178,953,1709,975,1701,968],[0,-297,1177,-286,1089,4,1075,25,1080,16,1172,-274,1181],[0,-37,1165,-29,1071,367,1064,387,1067,382,1167,-14,1167],[0,363,1149,370,1049,811,1037,825,1042,822,1148,382,1153],[0,832,1145,832,1038,1290,1019,1303,1023,1306,1137,849,1147],[0,1314,1028,1757,1007,1763,1013,1771,1135,1328,1148,1317,1144],[0,-35,1292,-27,1194,219,1185,242,1189,236,1291,-11,1294],[0,248,1294,254,1194,702,1183,717,1186,716,1291,268,1295],[0,707,1188,1126,1178,1138,1179,1142,1294,1129,1295,707,1295],[0,1149,1178,1735,1179,1741,1181,1746,1306,1740,1306,1149,1291],[0,-210,1399,-201,1306,45,1305,69,1307,61,1407,37,1408],[0,12,1411,23,1311,254,1314,275,1317,266,1423,244,1423],[0,289,1417,298,1315,647,1322,666,1324,660,1432,311,1419],[0,653,1421,658,1312,1017,1319,1031,1320,1029,1437,1014,1438],[0,1035,1328,1398,1326,1410,1328,1414,1453,1402,1454,1035,1444],[0,1420,1324,2082,1341,2091,1476,1422,1448]].map(([hot, ...p]) => {
      const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]);
      const X = q.map(a => a[0]), Y = q.map(a => a[1]), x = Math.max(0, Math.min(...X)), y = Math.max(0, Math.min(...Y));
      return { hot, q, x, y, w: Math.min(W, Math.max(...X)) - x, h: Math.min(H, Math.max(...Y)) - y, a: 0, fl: 0 };
    }), hot = M.filter(k => k.hot);
    M.forEach(k => { k.far = Math.min(...hot.map(o => Math.hypot(k.x + k.w / 2 - o.x - o.w / 2, (k.y + k.h / 2 - o.y - o.h / 2) * 1.3))); });
    let c = null, g = null, raf = 0, run = 0, begun = false, ready = reduce, timer = 0;
    const settle = k => { f.dataset.s = k; };
    const draw = () => {
      const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(v.clientWidth * r), h = Math.round(v.clientHeight * r), s = Math.max(w / W, h / H);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - W * s) / 2, (h - H * s) / 2);
      M.forEach(k => {
        if (k.a <= .004) return;
        g.save(); g.beginPath(); k.q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.clip();
        const put = () => g.drawImage(k.hot && f.dataset.p === '0' ? one : all, k.x, k.y, k.w, k.h, k.x, k.y, k.w, k.h);
        g.globalAlpha = k.a; put(); if (k.fl > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k.fl * .55; put(); }
        g.restore();
      });
    };
    const to = (p, first) => {
      cancelAnimationFrame(raf); if (!ready || !begun) return; if (!c) return settle(p);
      delete f.dataset.s;
      M.forEach(k => { const t = p || k.hot ? 1 : 0; k.from = k.a; k.goal = t; k.at = t ? (k.hot ? (first ? 250 + hot.indexOf(k) * 520 : 0) : 120 + k.far * 1.7) : 500 - Math.min(480, k.far * .45); k.d = t ? 520 : 420; });
      const t0 = performance.now(), id = ++run, end = Math.max(...M.map(k => k.at + Math.max(k.d, 900)));
      const tick = now => {
        if (id !== run) return; const t = now - t0;
        M.forEach(k => { const e = Math.min(1, Math.max(0, (t - k.at) / k.d)); k.a = k.from + (k.goal - k.from) * (1 - (1 - e) ** 3); k.fl = k.goal && !k.from && e ? Math.max(0, 1 - (t - k.at) / 900) : 0; });
        draw(); if (t < end) raf = requestAnimationFrame(tick); else settle(p);
      };
      raf = requestAnimationFrame(tick);
    };
    const step = tablist($$('.mom-s button', m), k => { f.dataset.p = k; to(k); }), stop = () => clearTimeout(timer);
    ['pointerdown', 'keydown'].forEach(e => m.addEventListener(e, stop));
    if (reduce) { begun = true; settle(0); return; }
    one.loading = all.loading = 'eager';
    const load = Promise.all([one.decode(), all.decode()]).then(() => { c = document.createElement('canvas'); g = c.getContext('2d'); if (g) v.append(c); else c = null; }, () => { c = null; }).then(() => { ready = true; });
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); load.then(() => { begun = true; to(+f.dataset.p, true); if (f.dataset.p === '0' && !f.classList.contains('pin')) timer = setTimeout(() => step(1), 4200); }); }, { threshold: .45 });
    f.addEventListener('pin', e => { const k = e.detail > .42 ? 1 : 0; if (k === f._k) return; const was = f._k; f._k = k; if (was !== undefined && +f.dataset.p !== k) step(1); });
    io.observe(v); addEventListener('resize', () => { if (c && begun && f.dataset.s) draw(); });
  });
  $$('[data-md]').forEach(m => {
    const b = $$('[role=radio]', m), set = (k, focus) => { m.dataset.md = k; b.forEach((e, i) => { e.setAttribute('aria-checked', i === k); e.tabIndex = i === k ? 0 : -1; }); if (focus) b[k].focus(); };
    b.forEach((e, i) => { e.addEventListener('click', () => set(i)); e.addEventListener('keydown', ev => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 2, ArrowLeft: 2 }[ev.key]; if (d) { ev.preventDefault(); set((i + d) % 3, true); } }); });
    set(+m.dataset.md);
  });

  /* лента сценариев. На компьютере блок закрепляется, и прокрутка вниз везёт карточки вправо.
     На телефоне и планшете это обычная лента под палец. Сама не листается */
  $$('.sl').forEach(sl => {
    const all = $$('.sl-c', sl), f = sl.closest('.f'), tabs = $$('.tabs button', f), [prev, next] = $$('.sl-n button', f);
    let c = all, cur = -1, p = 0;
    const pinned = () => f.classList.contains('pin'), max = () => { if (!pinned()) return Math.max(0, sl.scrollWidth - sl.clientWidth); const z = c[c.length - 1]; return Math.max(0, z.offsetLeft + z.offsetWidth - c[0].offsetLeft - $('.fh', f).offsetWidth); }, pos = i => Math.min(max(), c[i].offsetLeft - c[0].offsetLeft);
    const on = k => { if (k === cur) return; cur = k; all.forEach(x => x.classList.toggle('on', x === c[k])); prev.disabled = k < 1; next.disabled = k > c.length - 2; };
    const near = () => { const x = sl.scrollLeft; if (x > max() - 4 && max()) return c.length - 1; let b = 0; c.forEach((e, i) => { if (Math.abs(pos(i) - x) < Math.abs(pos(b) - x)) b = i; }); return b; };
    const y = i => f._y0 + f._len * (c.length > 1 ? (i + .3) / (c.length - .4) : 0);
    const to = i => { i = Math.max(0, Math.min(c.length - 1, i)); if (pinned()) window.axGo(y(i)); else { sl.scrollTo({ left: pos(i), behavior: reduce ? 'auto' : 'smooth' }); on(i); } };
    const pick = name => { all.forEach(x => { x.hidden = x.dataset.p !== name; }); c = all.filter(x => !x.hidden); cur = -1; sl.scrollLeft = 0; on(0); sl.dispatchEvent(new CustomEvent('sl', { detail: c[0] })); };
    f._dist = () => max();
    f.addEventListener('pin', e => { p = e.detail; sl.scrollLeft = 0; $$('.sl-c', sl).forEach(x => { x.style.transform = `translate3d(${(-p * max()).toFixed(1)}px,0,0)`; }); on(Math.min(c.length - 1, Math.floor(p * c.length))); });
    f.addEventListener('unpin', () => { all.forEach(x => { x.style.transform = ''; }); on(near()); });
    [prev, next].forEach(b => b.addEventListener('click', () => to(cur + +b.dataset.d)));
    tabs.forEach(b => b.addEventListener('click', () => { pick(b.dataset.p); window.axMeasure && window.axMeasure(); if (pinned() && scrollY > f._y0) window.axGo(f._y0 + 1); }));
    sl.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); to(cur + d); } });
    sl.addEventListener('scroll', () => { if (!pinned()) on(near()); }, { passive: true });
    if (tabs[0]) pick(tabs[0].dataset.p);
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
  $$('[data-fx=cases]').forEach(el => {
    const D = JSON.parse(el.dataset.d), b = $$('button', el), li = $$('li', el), n = $('.hw-n b', el), w = $('.hw-n span', el); let cur = 0;
    const show = k => { cur = k; const d = D[k]; n.textContent = d.b; w.textContent = d.w; li.forEach((l, i) => { const s = d.s[i]; l.children[0].textContent = s[0]; l.children[2].textContent = s[1]; l.children[3].textContent = s[2]; }); };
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

  /* ДВИЖЕНИЕ ОТ ПРОКРУТКИ. Положение каждого элемента считается от того, где он на экране, а не от таймера:
     листаешь быстрее, собирается быстрее, остановился, и оно остановилось. Меняются только transform, opacity и clip-path.
     add(кого, функция(p от 0 до 1), {a, b}): a и b = где на экране верх элемента в начале и в конце (доля высоты экрана) */
  (function () {
    if (reduce) return;
    const L = [], wide = matchMedia('(min-width:1101px)'), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = t => 1 - (1 - t) ** 2.4;
    let vh = innerHeight, vw = innerWidth, raf = 0;
    const add = (el, fn, o = {}) => el && L.push({ el, fn, a: o.a ?? 1, b: o.b ?? .5, ref: o.ref || el, both: o.both, last: -1 });
    // место на странице без учёта собственных сдвигов. На время замера «липкие» элементы стоят на своих местах (класс mz)
const top = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
    const clear = (e, ...k) => k.forEach(n => { e.style[n] = ''; });

    /* заголовки проявляются слово за словом */
    $$('.fh h2,.mom h2,.fq-h h2,.x-ct h2').forEach(h => {
      if (h.id || h.closest('[hidden],.mnav,.cx-p')) return;
      const w = [], cut = n => [...n.childNodes].forEach(c => {
        if (c.nodeType === 1) return cut(c); if (c.nodeType !== 3) return;
        const fr = document.createDocumentFragment(); c.textContent.split(/([ \n]+)/).forEach(t => { if (!t.trim()) return fr.append(t); const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; w.push(s); fr.append(s); }); c.replaceWith(fr);
      });
      cut(h); const n = w.length;
      add(h, p => w.forEach((s, i) => { const k = cl(p * (n + 2.5) - i, 0, 2.5) / 2.5; s.style.opacity = k < 1 ? (.12 + .88 * k).toFixed(3) : ''; }), { a: .94, b: .58 });
      const l = h.nextElementSibling; if (l && l.matches('.fh p')) add(l, p => { l.style.opacity = p < 1 ? p.toFixed(3) : ''; l.style.transform = p < 1 ? `translateY(${(28 * (1 - p)).toFixed(1)}px)` : ''; }, { a: .92, b: .66 });
    });

    /* ряды карточек поднимаются с разной глубины: чем правее, тем дальше путь */
    const rise = (el, k, far = 1) => add(el, p => {
      const e = out(p), d = (wide.matches ? 70 + k * 85 : 56) * far;
      if (p >= 1) return clear(el, 'transform', 'opacity');
      el.style.transform = `translate3d(0,${(d * (1 - e)).toFixed(1)}px,0) scale(${(.94 + .06 * e).toFixed(4)})`; el.style.opacity = cl(p * 2.6).toFixed(3);
    }, { a: 1.02, b: .56 });
    $$('.trio,.three,.two,.four,.g-3,.g-4,.ucg,.x-rt,.stp').forEach(g => [...g.children].forEach((c, i, all) => rise(c, Math.min(3, all.filter((x, q) => q < i && x.offsetTop === c.offsetTop).length))));

    /* цифры рынка: плитки слетаются из россыпи в ровную сетку */
    $$('.bento').forEach(g => [...g.children].forEach((c, i) => add(c, p => {
      if (p >= 1) return clear(c, 'transform', 'opacity');
      const e = out(p), dx = wide.matches ? (c.offsetLeft + c.offsetWidth / 2 - g.clientWidth / 2) * .34 : 0, z = 1 - e, rot = wide.matches ? [-7, 5, 6, -5, 4][i % 5] : 0;
      c.style.transform = `translate3d(${(dx * z).toFixed(1)}px,${((90 + i % 3 * 45) * z).toFixed(1)}px,0) rotate(${(rot * z).toFixed(2)}deg) scale(${(.84 + .16 * e).toFixed(4)})`; c.style.opacity = cl(p * 2.4).toFixed(3);
    }, { a: 1.04, b: .5, ref: wide.matches ? g : c })));

    /* «сейчас» и «мы» съезжаются с двух сторон, затем на правой стороне завязывается диалог */
    $$('.vs').forEach(g => {
      const [a, n] = g.children, q = $('.m-q', g), m = $('.m-a', g), side = (c, d) => add(c, p => {
        if (p >= 1) return clear(c, 'transform', 'opacity'); const z = 1 - out(p);
        c.style.transform = wide.matches ? `translate3d(${(d * vw * .2 * z).toFixed(1)}px,${(60 * z).toFixed(1)}px,0) rotate(${(d * 5 * z).toFixed(2)}deg)` : `translate3d(0,${(60 * z).toFixed(1)}px,0)`; c.style.opacity = cl(p * 2.4).toFixed(3);
      }, { a: 1, b: .52 });
      side(a, -1); side(n, 1);
      const msg = (el, s, b, t) => add(el, p => { if (p >= 1) return clear(el, 'transform', 'opacity'); const e = out(p); el.style.transform = `translate3d(${(s * 90 * (1 - e)).toFixed(1)}px,${(40 * (1 - e)).toFixed(1)}px,0) scale(${(.8 + .2 * e).toFixed(4)})`; el.style.opacity = cl(p * 1.8).toFixed(3); }, { a: b, b: t, ref: n });
      msg(q, -1, .74, .46); msg(m, 1, .6, .32);
    });

    /* большие панели разворачиваются из глубины и встают ровно */
    $$('.wrk-v,.rpt,.wk3,.pl,.dm').forEach(c => add(c, p => {
      if (p >= 1) return clear(c, 'transform', 'opacity', 'transformOrigin'); const z = 1 - out(p);
      c.style.transformOrigin = '50% 0'; c.style.transform = `perspective(1400px) translate3d(0,${(70 * z).toFixed(1)}px,0) rotateX(${((wide.matches ? 26 : 12) * z).toFixed(2)}deg) scale(${(1 - .12 * z).toFixed(4)})`; c.style.opacity = cl(p * 2.6).toFixed(3);
    }, { a: 1, b: .46 }));

    /* неделя: полоса виртуальных сотрудников растёт вместе с прокруткой, пока не закроет все дни */
    $$('.wk3 .wk3-r p').forEach((c, i) => { c.style.transition = 'none'; add(c, p => { c.style.clipPath = `inset(0 ${(100 * (1 - p)).toFixed(1)}% 0 0 round 6.25rem)`; }, { a: .86 - i * .04, b: .5 - i * .04 }); });

    /* картинки внутри рамок плывут чуть медленнее страницы */
    $$('.emp .pic img').forEach(c => add(c, p => { c.style.transform = `translate3d(0,${((.5 - p) * 7).toFixed(2)}%,0) scale(1.08)`; }, { a: 1, b: -.7, ref: c.closest('.emp'), both: 1 }));

    /* первый экран уходит в глубину, пока следующий блок наезжает снизу */
    $$('.f-hero').forEach(f => { const t = $('.hx-t', f), v = $('.hx-v,.x-pv', f); add(f, p => {
      if (!p) { t && clear(t, 'transform', 'opacity'); v && clear(v, 'transform', 'opacity'); return; }
      if (t) { t.style.transform = `translate3d(0,${(p * vh * .22).toFixed(1)}px,0)`; t.style.opacity = cl(1.15 - p * 1.5).toFixed(3); }
      if (v) { v.style.transform = `translate3d(0,${(p * vh * .12).toFixed(1)}px,0) scale(${(1 + p * .12).toFixed(4)})`; v.style.opacity = cl(1.3 - p * 1.3).toFixed(3); }
    }, { a: 0, b: -1, both: 1 }); });

    /* закреплённые блоки: высота = экран + путь, внутри всё стоит, событие pin передаёт долю пути */
    const P = [[$('.f-mom'), () => vh * .85], [$('.f-scen'), f => Math.max(vh * .6, f._dist() * 1.05)]].filter(x => x[0]);
    const can = f => { const w = $('.w', f); return wide.matches && matchMedia('(hover:hover) and (pointer:fine)').matches && w.scrollHeight <= vh + 2; };
    const measure = () => {
      vh = innerHeight; vw = innerWidth; root.classList.add('mz');
      P.forEach(([f, len]) => {
        if (!f.offsetParent) return; f.classList.add('pin');
        if (can(f)) { f._len = Math.round(len(f)); f.style.height = vh + f._len + 'px'; f._y0 = top(f); f._last = -1; }
        else { f.classList.remove('pin'); f.style.height = ''; f.dispatchEvent(new CustomEvent('unpin')); }
      });
      const end = document.documentElement.scrollHeight - vh;
      L.forEach(o => {
        o.live = !!o.ref.offsetParent; if (!o.live) return; const y = top(o.ref); o.s = y - vh * o.a; o.e = y - vh * o.b;
        // то, что видно сразу, стоит собранным; внизу короткой страницы движение успевает закончиться
        if (!o.both) { if (y < vh * .96) { o.s = -2; o.e = -1; } else if (o.e > end) { o.s = Math.min(o.s, end - vh * .3); o.e = end; } }
        o.last = -1;
      });
      root.classList.remove('mz'); draw();
    };
    const draw = () => {
      raf = 0; const y = scrollY;
      P.forEach(([f]) => { if (!f.classList.contains('pin') || !f.offsetParent) return; const p = cl((y - f._y0) / f._len); if (p !== f._last) { f._last = p; f.dispatchEvent(new CustomEvent('pin', { detail: p })); } });
      for (const o of L) { if (!o.live) continue; const p = cl((y - o.s) / (o.e - o.s)); if (p !== o.last) { o.last = p; o.fn(p); } }
    };
    window.axGo = y => window.axLenis ? window.axLenis.scrollTo(y, { duration: .9 }) : scrollTo({ top: y, behavior: 'smooth' });
    window.axMeasure = measure;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
    let q = 0; const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(measure); };
    addEventListener('resize', later); addEventListener('hashchange', later); new ResizeObserver(later).observe(document.body); document.fonts && document.fonts.ready.then(later);
    measure();
  })();

  /* анимация после подвала: много серых линий, одна оранжевая волна. Работает, только когда видна */
  (function () {
    const c = $('#tail'); if (!c) return;
    const x = c.getContext('2d'); let W = 0, H = 0, k = 1, raf = 0, vis = false;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; k = Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); draw(4000); };
    const draw = t => {
      x.clearRect(0, 0, W, H); const st = (W < 700 ? 7 : 9) * k, n = Math.ceil(W / st), at = ((t / 9000) % 1.3 - .15) * W;
      for (let i = 0; i < n; i++) {
        const X = i * st + st / 2, u = i / n, a = Math.sin(u * 9 + t / 2600) * .5 + Math.sin(u * 23 - t / 3700) * .3 + Math.sin(u * 4 - t / 5200) * .2;
        const near = Math.exp(-Math.pow((X - at) / (W * .07), 2)), h = H * (.2 + .22 * (a + 1) / 2 + .5 * near);
        x.fillStyle = near > .04 ? `rgba(255,94,26,${(.16 + .84 * near).toFixed(3)})` : 'rgba(255,255,255,.13)'; x.fillRect(X, H - h, 2 * k, h);
      }
    };
    const loop = t => { draw(t); if (vis) raf = requestAnimationFrame(loop); };
    new ResizeObserver(size).observe(c);
    if (!reduce) seen(c, 0, v => { vis = v; cancelAnimationFrame(raf); if (v) raf = requestAnimationFrame(loop); });
  })();
})();

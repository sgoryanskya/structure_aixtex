/* ===================== АИТЕХ v10: поведение сайта ===================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NB = ' ';
  const SHORT = /(^|[\s(«"„—\-])(в|во|и|к|ко|с|со|о|об|обо|у|а|я|на|до|по|за|от|не|ни|из|изо|для|без|при|про|под|над|но|же|ли|№) (?=\S)/gi;
  const ty = s => {
    s = String(s == null ? '' : s);
    for (let k = 0; k < 2; k++) s = s.replace(SHORT, (m, a, w) => a + w + NB);
    return s.replace(/(\d[%+]?) (?=[А-Яа-яЁё₽≈])/g, '$1' + NB).replace(/ (—|–) /g, NB + '$1 ');
  };
  window.axTy = ty;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ---------- шапка ---------- */
  const hdr = $('#hdr');
  const onScroll = () => {
    hdr.classList.toggle('is-scrolled', scrollY > 8);
    const fab = $('#fab'); if (fab) fab.classList.toggle('vis', scrollY > 560);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const mnav = $('#mnav');
  const openMenu = () => { mnav.classList.add('open'); document.body.style.overflow = 'hidden'; $('#mclose').focus(); };
  const closeMenu = () => { mnav.classList.remove('open'); document.body.style.overflow = ''; };
  $('#burger').addEventListener('click', openMenu);
  $('#mclose').addEventListener('click', closeMenu);

  /* ---------- окно «Связаться» ---------- */
  const cx = $('#cx'); let last = null;
  function openCx() {
    last = document.activeElement; closeMenu(); cx.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => { cx.classList.add('on'); $('.cx-l a', cx).focus(); });
  }
  function closeCx() {
    cx.classList.remove('on'); document.body.style.overflow = '';
    setTimeout(() => { cx.hidden = true; }, 250); if (last && last.focus) last.focus();
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-contact]')) { e.preventDefault(); openCx(); }
    else if (e.target.closest('[data-cx-close]')) closeCx();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!cx.hidden) closeCx(); closeMenu(); }
    if (e.key === 'Tab' && !cx.hidden) {
      const f = $$('a[href],button', cx), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* ---------- сцены: окна интерфейса ---------- */
  const SC = new Map();
  function prep(scn) {
    if (SC.has(scn)) return SC.get(scn);
    const st = { scn, box: $('.scn-box', scn), dw: +scn.dataset.dw, dh: +scn.dataset.dh, dur: +scn.dataset.dur || 9000,
      els: $$('[data-t],[data-t2],[data-x]', scn), cur: $('.cur', scn), timers: [], s: 1, run: false };
    SC.set(scn, st); return st;
  }
  function fit(st) {
    const stg = st.scn.parentElement, W = stg.clientWidth, H = stg.clientHeight;
    if (!W) return;
    /* границы содержимого сцены в координатах макета */
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [...st.box.children].forEach(el => {
      if (el.classList.contains('cur')) return;
      x0 = Math.min(x0, el.offsetLeft); y0 = Math.min(y0, el.offsetTop);
      x1 = Math.max(x1, el.offsetLeft + el.offsetWidth); y1 = Math.max(y1, el.offsetTop + el.offsetHeight);
    });
    if (x1 < x0) { x0 = 0; y0 = 0; x1 = st.dw; y1 = st.dh; }
    const bw = x1 - x0, bh = y1 - y0, pad = stg.classList.contains('stg') ? (W < 560 ? 10 : Math.min(40, W * .06)) : 0;
    let s = Math.min((W - 2 * pad) / bw, ((H || bh) - 2 * pad) / bh, 1.12);
    s = Math.max(.46, s);
    st.s = s;
    let left = (W - bw * s) / 2 - x0 * s, top = H ? (H - bh * s) / 2 - y0 * s : -y0 * s;
    if (bw * s > W - 2 * pad) left = pad - x0 * s;
    if (H && bh * s > H - 2 * pad) top = pad - y0 * s;
    st.box.style.transform = `translate(${left}px,${top}px) scale(${s})`;
  }
  function stop(st) {
    st.timers.forEach(clearTimeout); st.timers = []; st.run = false;
    st.els.forEach(e => e.classList.remove('on', 'on2', 'fx'));
    if (st.cur) st.cur.classList.remove('on', 'clk');
    st.scn.classList.remove('done');
  }
  function finalState(st) {
    stop(st); st.scn.classList.add('done');
    st.els.forEach(e => { const d = e.dataset; if (d.t != null) e.classList.add('on'); if (d.t2 != null) e.classList.add('on2'); if (d.x != null) e.classList.add('fx'); });
  }
  function play(st) {
    fit(st);
    if (reduce) { finalState(st); return; }
    stop(st); st.run = true;
    const at = (t, fn) => st.timers.push(setTimeout(fn, t));
    st.els.forEach(e => {
      const d = e.dataset;
      if (d.t != null) { if (+d.t === 0) e.classList.add('on'); else at(+d.t, () => e.classList.add('on')); }
      if (d.t2 != null) at(+d.t2, () => e.classList.add('on2'));
      if (d.x != null) at(+d.x, () => e.classList.add('fx'));
    });
    if (st.cur) {
      let lastEl = null, first = true;
      st.cur.dataset.path.split(';').forEach(sp => {
        const [what, t] = sp.split('@');
        at(+t, () => {
          const c = st.cur;
          if (what === 'c') {
            c.classList.remove('clk'); void c.offsetWidth; c.classList.add('clk');
            if (lastEl) { const el = lastEl; el.classList.add('on2'); setTimeout(() => el.classList.remove('on2'), 240); }
            return;
          }
          let x, y;
          if (/^[#.]/.test(what)) {
            const el = $(what, st.scn); if (!el) return; lastEl = el;
            const r = el.getBoundingClientRect(), b = st.box.getBoundingClientRect();
            x = (r.left - b.left + r.width * .55) / st.s; y = (r.top - b.top + r.height * .62) / st.s;
          } else { [x, y] = what.split(',').map(Number); lastEl = null; }
          if (first) { c.style.transition = 'none'; c.style.left = x + 'px'; c.style.top = y + 'px'; void c.offsetWidth; c.style.transition = ''; c.classList.add('on'); first = false; }
          else { c.style.left = x + 'px'; c.style.top = y + 'px'; }
        });
      });
    }
    at(st.dur, () => play(st));
  }
  window.axScenes = { prep, play, stop, fit };
  const inShowIdle = scn => { const s = scn.closest('.show-r .stg'); return s && !s.classList.contains('a'); };
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(es => es.forEach(e => {
    const st = prep(e.target);
    if (reduce) { if (e.isIntersecting && !inShowIdle(e.target)) { fit(st); finalState(st); } return; }
    if (e.isIntersecting && !inShowIdle(e.target) && !st.run) play(st);
  }), { threshold: .2 }) : null;
  $$('.scn').forEach(s => { const st = prep(s); fit(st); if (io) io.observe(s); else play(st); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => SC.forEach(fit), 120); });

  /* ---------- витрина шагов ---------- */
  $$('.show').forEach(sh => {
    const btns = $$('.show-l button', sh), stgs = $$('.show-r .stg', sh), caps = $$('.show-cap', sh);
    const dur = +sh.dataset.dur || 6500; let i = 0, tm = null, vis = false;
    if (reduce) sh.classList.add('stop');
    function act(n) {
      i = n;
      btns.forEach((b, k) => { b.classList.toggle('a', k === n); b.setAttribute('aria-selected', k === n); });
      caps.forEach((c, k) => c.classList.toggle('a', k === n));
      stgs.forEach((s, k) => {
        const on = k === n; s.classList.toggle('a', on);
        const sc = $('.scn', s); if (!sc) return; const st = prep(sc);
        if (reduce) { if (on) { fit(st); finalState(st); } return; }
        if (on && vis) play(st); else stop(st);
      });
      clearTimeout(tm);
      if (vis && !reduce) tm = setTimeout(() => act((i + 1) % btns.length), dur);
    }
    btns.forEach((b, k) => b.addEventListener('click', () => act(k)));
    if (io) new IntersectionObserver(es => es.forEach(e => {
      vis = e.isIntersecting;
      if (vis) act(i); else clearTimeout(tm);
    }), { threshold: .25 }).observe(sh);
    act(0);
  });

  /* ---------- 5% → 95% ---------- */
  (function () {
    const box = $('#mo'); if (!box) return;
    const dots = $$('#moDots circle'), num = $('#moNum'), cap = $('#moCap'), steps = $$('#moSteps li'), bar = $('#moBar');
    const SEED = [23, 47, 58, 71, 86];
    const order = dots.map((_, k) => k).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101));
    const rest = order.filter(k => !SEED.includes(k));
    const keepOff = rest.slice(-5);
    let tm = [], vis = false;
    const caps = ['аудитории готовы купить прямо сейчас', 'остальных прогреваем полезными ответами', 'аудитории знают о вас, когда потребность появляется'];
    function count(to) {
      if (reduce) { num.textContent = to + '%'; return; }
      const from = parseInt(num.textContent, 10) || 5, t0 = performance.now(), d = 1400;
      const tick = t => { const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 3); num.textContent = Math.round(from + (to - from) * e) + '%'; if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    function phase(p) {
      steps.forEach((s, k) => s.classList.toggle('a', k === p)); cap.textContent = caps[p];
      dots.forEach((d, k) => {
        const seed = SEED.includes(k), warm = rest.indexOf(k) > -1 && rest.indexOf(k) < 45;
        d.setAttribute('class', p === 0 ? (seed ? 'h' : '') : p === 1 ? (seed ? 'h' : warm ? 'w' : '') : (keepOff.includes(k) ? '' : 'h'));
      });
      if (bar) bar.style.width = ['5%', '50%', '95%'][p];
      if (p === 0) num.textContent = '5%';
      if (p === 2) count(95);
    }
    function run() { tm.forEach(clearTimeout); tm = []; phase(0); if (reduce) { phase(2); return; }
      tm.push(setTimeout(() => phase(1), 2800), setTimeout(() => phase(2), 5600), setTimeout(() => vis && run(), 11000)); }
    phase(0);
    /* ручной режим: сценой управляет прокрутка (concept.js) */
    let manual = false, shown = '';
    window.axMoment = {
      manual(v) { manual = v; tm.forEach(clearTimeout); tm = []; shown = ''; if (!v) { phase(0); if (vis || reduce) run(); } },
      value(n, p) {
        const key = n + ':' + p; if (key === shown) return; shown = key;
        num.textContent = n + '%'; cap.textContent = caps[p];
        steps.forEach((s, k) => s.classList.toggle('a', k === p));
        const hot = new Set(SEED), rank = rest.slice(0, Math.max(0, n - 5)); rank.forEach(k => hot.add(k));
        dots.forEach((d, k) => d.setAttribute('class', hot.has(k) ? 'h' : ''));
      }
    };
    if (io) new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (manual) return; if (vis) run(); else { tm.forEach(clearTimeout); phase(0); } }), { threshold: .35 }).observe(box);
    else run();
  })();

  /* ---------- сценарии (главная) ---------- */
  (function () {
    const tabs = $('#scTabs'), list = $('#scList'), card = $('#scCard');
    if (!tabs || typeof UC === 'undefined') return;
    const names = Object.keys(UC); let prod = names[0], idx = 0;
    const lab = p => p === 'Виртуальный отдел продаж' ? 'виртуальный отдел продаж' : p;
    card.innerHTML = names.map(p => UC[p].map((u, i) => {
      const sig = u.msg ? `<span class="bubq">${ty(u.sig)}</span>` : ty(u.sig);
      const rep = u.rep ? `<div class="chips">${u.rep.split(' · ').map(x => `<span>${ty(x)}</span>`).join('')}</div>` : '<span></span>';
      return `<div class="sc-in" data-p="${p}" data-i="${i}"><h3 class="h3">${ty(u.t)}</h3><div class="tl4">`
        + `<div class="tl4-r"><span class="tl4-k">Сигнал</span><i></i><div class="tl4-v">${sig}</div></div>`
        + `<div class="tl4-r"><span class="tl4-k">Действие</span><i></i><div class="tl4-v">${ty(u.act)}</div></div>`
        + `<div class="tl4-r res"><span class="tl4-k">Результат</span><i></i><div class="tl4-v">${ty(u.res)}</div></div></div>`
        + `<div class="sc-foot">${rep}<a class="btn btn-d btn-s" href="${PRODUCTS[P_BY_NAME[p]].route}">Как работает ${lab(p)}</a></div></div>`;
    }).join('')).join('');
    function show() {
      tabs.innerHTML = names.map(n => `<button type="button" role="tab" aria-selected="${n === prod}" data-p="${n}">${n}</button>`).join('');
      list.innerHTML = UC[prod].map((u, i) => `<button type="button" role="tab" aria-selected="${i === idx}" data-i="${i}">${ty(u.t)}</button>`).join('');
      $$('.sc-in', card).forEach(c => c.classList.toggle('a', c.dataset.p === prod && +c.dataset.i === idx));
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; prod = b.dataset.p; idx = 0; show(); });
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; idx = +b.dataset.i; show(); });
    show();
  })();

  /* ---------- отчёт: подсветка зон ---------- */
  (function () {
    const l = $('#repL'), v = $('#repV'); if (!l || !v) return;
    const set = k => { $$('button', l).forEach(b => b.classList.toggle('a', b.dataset.k === k)); $$('.zone', v).forEach(z => z.classList.toggle('hl', z.dataset.k === k)); };
    $$('button', l).forEach(b => { ['mouseenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => set(b.dataset.k))); });
    l.addEventListener('mouseleave', () => set(null));
  })();

  /* ---------- кейсы с воронкой ---------- */
  function caseHTML(k, d, on) {
    const kp = d.kpi.map(([n, l]) => `<div><b>${ty(n)}</b><span>${ty(l)}</span></div>`).join('');
    const st = d.steps.map(([l, v, c, w]) => `<li><span>${ty(l)}</span><div class="bar"><i style="width:${w}%">${ty(v)}</i></div><b>${c}</b></li>`).join('');
    return `<div class="cz${on ? ' a' : ''}" data-k="${k}"><div class="panel"><span class="k">${ty(d.eyebrow)}</span><h3 class="h3">${ty(d.title)}</h3>`
      + `<div class="num">${d.big}</div><p class="what">${ty(d.what)}</p><p class="why">${ty(d.why)}</p><div class="kp">${kp}</div></div>`
      + `<div class="panel"><div class="fnl-h"><div><span class="k">Воронка</span><h3 class="h3">${ty(d.name)}</h3></div><span class="st o"><i></i>${ty(d.pill)}</span></div>`
      + `<ol class="fnl">${st}</ol><p class="sm" style="margin-top:auto">Процент показывает долю от предыдущего шага</p></div></div>`;
  }
  $$('.cz-wrap').forEach(el => {
    const key = el.dataset.case || 'current';
    el.innerHTML = `<div class="cz-tabs" role="tablist">${Object.entries(CASES).map(([k, c]) => `<button type="button" role="tab" aria-selected="${k === key}" data-c="${k}">${c.tab}</button>`).join('')}</div>`
      + `<div class="cz-stage">${Object.entries(CASES).map(([k, d]) => caseHTML(k, d, k === key)).join('')}</div>`;
    $('.cz-tabs', el).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('.cz-tabs button', el).forEach(x => x.setAttribute('aria-selected', x === b));
      $$('.cz', el).forEach(c => c.classList.toggle('a', c.dataset.k === b.dataset.c));
    });
  });

  /* ---------- сценарии: карточки ---------- */
  const ucCard = (u, p, showP) => {
    const sig = u.msg ? `<span class="bubq">${ty(u.sig)}</span>` : ty(u.sig);
    const pn = showP ? `<span class="pn"><a href="${PRODUCTS[P_BY_NAME[p]].route}">${p}</a></span>` : '';
    return `<div class="uc">${pn}<h3 class="h3">${ty(u.t)}</h3><p class="sig">${sig}</p><p class="act">${ty(u.act)}</p><p class="res">${ty(u.res)}</p></div>`;
  };
  $$('.ucg[data-uc]').forEach(el => { const p = el.dataset.uc; el.innerHTML = UC[p].map(u => ucCard(u, p, false)).join(''); });
  (function () {
    const f = $('#ucFilter'), all = $('#ucAll'); if (!f) return; let filt = 'Все';
    const render = () => {
      f.innerHTML = ['Все', ...Object.keys(UC)].map(k => `<button type="button" class="${k === filt ? 'on' : ''}" data-k="${k}">${k}</button>`).join('');
      all.innerHTML = Object.entries(UC).filter(([p]) => filt === 'Все' || p === filt).flatMap(([p, arr]) => arr.map(u => ucCard(u, p, true))).join('');
    };
    f.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filt = b.dataset.k; render(); } });
    render();
  })();

  /* ---------- вопросы ---------- */
  const qItem = (it, open) => `<details class="q"${open ? ' open' : ''}><summary>${ty(it.q)}</summary><p>${ty(it.a)}</p></details>`;
  const ALLQ = Object.fromEntries(FAQ.flatMap(g => g.items).map(i => [i.id, i]));
  $$('.faq').forEach(el => {
    const items = el.dataset.ids ? el.dataset.ids.split(',').map(i => ALLQ[i]).filter(Boolean) : (FAQ.find(g => g.g === el.dataset.group) || { items: [] }).items;
    el.innerHTML = items.map((it, i) => qItem(it, i === 0)).join('');
  });
  const fn = $('#faqNav'), fa = $('#faqAll');
  if (fn && fa) {
    fn.innerHTML = FAQ.map(g => `<button type="button" data-g="${g.g}">${g.name}</button>`).join('');
    fa.innerHTML = FAQ.map(g => `<div id="faq-${g.g}" style="scroll-margin-top:calc(var(--hh) + 24px);margin-top:clamp(40px,4vw,64px)"><h2 class="h3" style="margin-bottom:8px">${g.name}</h2><div class="qs">${g.items.map((it, i) => qItem(it, i === 0)).join('')}</div></div>`).join('');
    fn.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const t = document.getElementById('faq-' + b.dataset.g); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); } });
  }

  /* ---------- документы ---------- */
  const dl = $('#docList');
  if (dl) dl.innerHTML = Object.entries(DOCS).map(([k, d]) => `<a href="#/documents/${k}"><b>${ty(d.t)}</b><span>${ty(d.m)}</span></a>`).join('');
  const YA = 'https://disk.360.yandex.ru/i/VUEZJA3MUgSK3w';
  function fillDoc(id, d) {
    $('#docTitle').textContent = ty(d.t);
    const meta = $('#docMeta');
    if (id === 'scout-manual') meta.innerHTML = ty('Редакция от 19.11.2026. Руководство можно <a href="#" data-print>сохранить в PDF</a> или <a href="' + YA + '" target="_blank" rel="noopener">скачать файлом с Яндекс Диска</a>.');
    else meta.textContent = ty(d.m);
    $('#docBody').textContent = d.html ? '' : ty(d.b || 'Текст документа появится после согласования.');
    $('#docHtml').innerHTML = d.html || '';
    $('.doc').classList.toggle('is-man', id === 'scout-manual');
  }

  /* ---------- руководство: увеличение рисунков и PDF ---------- */
  document.addEventListener('click', e => {
    const pr = e.target.closest('[data-print]'); if (pr) { e.preventDefault(); window.print(); return; }
    const z = e.target.closest('.man-zoom'); if (!z) return;
    const img = z.querySelector('img'); const box = document.createElement('div');
    box.className = 'man-lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', img.alt);
    box.innerHTML = `<button type="button" class="man-lb-x" aria-label="Закрыть">✕</button><img src="${img.src}" alt="${esc(img.alt)}">`;
    const close = () => { box.remove(); document.removeEventListener('keydown', k); z.focus(); };
    const k = ev => { if (ev.key === 'Escape') close(); };
    box.addEventListener('click', ev => { if (ev.target === box || ev.target.closest('.man-lb-x')) close(); });
    document.addEventListener('keydown', k); document.body.appendChild(box); box.querySelector('.man-lb-x').focus();
  });

  /* ---------- меню: скользящая подложка ---------- */
  const navEl = $('.nav'), ind = $('.nav-ind');
  function moveInd(a) {
    if (!a || !navEl) { if (ind) ind.classList.remove('vis'); return; }
    ind.style.left = a.getBoundingClientRect().left - navEl.getBoundingClientRect().left + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.classList.add('vis');
  }
  function navInd() { moveInd($('.nav>a.on,.nav-g>a.on')); }
  if (navEl) {
    $$('.nav>a,.nav-g>a').forEach(a => a.addEventListener('mouseenter', () => moveInd(a)));
    navEl.addEventListener('mouseleave', navInd);
    addEventListener('resize', navInd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(navInd);
  }

  /* ---------- меню «Решения»: список из трёх продуктов ---------- */
  (function () {
    const g = $('#navSol'); if (!g) return;
    const top = $('.nav-l', g), links = $$('.nav-d a', g); let timer = 0;
    const isOpen = () => g.classList.contains('open');
    const set = v => { clearTimeout(timer); g.classList.toggle('open', v); top.setAttribute('aria-expanded', v); };
    /* небольшая задержка: список не мигает, если курсор срезал угол или просто прошёл мимо */
    const later = (v, ms) => { clearTimeout(timer); timer = setTimeout(() => set(v), ms); };
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(true, 60); });
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(false, 180); });
    /* касание: первое открывает список, второе ведёт на страницу решений */
    let touch = false;
    top.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse' && !isOpen(); });
    top.addEventListener('click', e => { if (touch) { e.preventDefault(); touch = false; set(true); } });
    document.addEventListener('pointerdown', e => { if (isOpen() && !g.contains(e.target)) set(false); });
    /* клавиатура */
    g.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) set(true); });
    g.addEventListener('focusout', e => { if (!g.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', e => {
      if (!isOpen()) { if (e.key === 'ArrowDown' && document.activeElement === top) { e.preventDefault(); set(true); } return; }
      if (e.key === 'Escape') { const inside = g.contains(document.activeElement); if (inside) top.focus(); set(false); return; }
      if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !g.contains(document.activeElement)) return;
      e.preventDefault();
      const all = [top, ...links], i = all.indexOf(document.activeElement), n = all.length;
      all[(i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n].focus();
    });
    links.concat(top).forEach(a => a.addEventListener('click', e => { if (!e.defaultPrevented) { set(false); a.blur(); } }));
    addEventListener('hashchange', () => set(false));
  })();

  /* ---------- мягкое появление плашек при прокрутке ---------- */
  const RV_SEL = '.tiles>div,.tiles>a,.facts>div,.panel,.modes>div,.chat3>div,.feat2>div,.dlg2>div,.prod,.ucg>.uc,.inds li,.timeline3>div,.approach>div,.flowN li,.q,.plt,.case,.spl,.pcard,.vsp,.segp';
  const rvIO = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target;
    const sib = el.parentElement ? [...el.parentElement.children].filter(x => x.classList.contains('rv')) : [el];
    el.style.transitionDelay = (Math.max(0, sib.indexOf(el)) % 4) * 90 + 'ms';
    el.classList.add('in'); rvIO.unobserve(el);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  function revealScan() {
    $$(RV_SEL).forEach(el => { if (!el.classList.contains('rv')) el.classList.add('rv'); });
    $$('.rv:not(.in)').forEach(el => { if (rvIO) rvIO.observe(el); else el.classList.add('in'); });
  }
  if (!rvIO) document.documentElement.classList.add('no-rv');

  /* ---------- неделя менеджера: бегущая неделя ---------- */
  (function () {
    const wk = $('#wk2'); if (!wk) return;
    let raf = 0, t0 = 0, vis = false, hold = 0;
    const D = 6500, H = 2600;
    const set = p => { wk.style.setProperty('--p', p.toFixed(4)); wk.classList.toggle('wk-done', p >= .875); };
    function frame(t) {
      if (!t0) t0 = t; const p = Math.min((t - t0) / D, 1); set(p);
      if (p < 1) raf = requestAnimationFrame(frame);
      else { wk.classList.remove('run'); hold = setTimeout(() => { if (vis) start(); }, H); }
    }
    function start() { cancelAnimationFrame(raf); clearTimeout(hold); t0 = 0; set(0); wk.classList.add('run'); raf = requestAnimationFrame(frame); }
    if (reduce || !('IntersectionObserver' in window)) { set(1); return; }
    set(0);
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis && !wk.classList.contains('run')) start(); }), { threshold: .4 }).observe(wk);
  })();

  /* ---------- роутер ---------- */
  function route() {
    let [path, anchor] = ((location.hash || '#/').slice(1) || '/').split('~'); path = path || '/';
    let view = $(`.view[data-route="${path}"]`);
    if (!view && path.startsWith('/documents/')) {
      const id = path.split('/')[2], d = DOCS[id];
      if (d) { view = $('.view[data-route="/documents/:id"]'); fillDoc(id, d); view.dataset.title = d.t; }
    }
    if (!view) view = $('.view[data-route="/404"]');
    $$('.view').forEach(v => v.classList.toggle('on', v === view));
    document.body.classList.toggle('is-home', path === '/');
    if (view.dataset.title) document.title = view.dataset.title;
    const sec = view.dataset.sec || '';
    $$('[data-nav]').forEach(a => { const on = a.dataset.nav.split(' ').includes(sec); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', a.getAttribute('href') === '#' + path ? 'page' : 'true'); else a.removeAttribute('aria-current'); });
    closeMenu();
    $$('.scn', view).forEach(s => fit(prep(s)));
    const t = anchor && view.querySelector('#' + CSS.escape(anchor));
    const de = document.documentElement; de.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); de.style.scrollBehavior = '';
    if (t) setTimeout(() => window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - (parseInt(getComputedStyle(de).getPropertyValue('--hh')) || 72) - 8, behavior: reduce ? 'auto' : 'smooth' }), 60);
    requestAnimationFrame(() => { navInd(); revealScan(); });
  }
  addEventListener('hashchange', route);
  route();
})();

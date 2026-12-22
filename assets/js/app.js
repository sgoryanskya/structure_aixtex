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

  const icon = p => P_BY_NAME[p] === 'virtual-sales' ? 'vop' : P_BY_NAME[p];

  /* ---------- сценарии (главная) ---------- */
  (function () {
    const tabs = $('#scTabs'), sl = $('#scSl');
    if (!tabs || !sl || typeof UC === 'undefined') return;
    const names = Object.keys(UC);
    tabs.innerHTML = names.map((n, i) => `<button type="button" aria-pressed="${!i}" data-p="${n}">${n}</button>`).join('');
    sl.innerHTML = names.map(p => UC[p].map(u => `<article class="sl-c" data-p="${p}"><div class="sl-t"><h3>${ty(u.t)}</h3><img src="assets/img/ic-${icon(p)}.webp" width="480" height="480" alt="" loading="lazy" decoding="async"></div>`
      + `<dl><div class="sig${u.msg ? ' bq' : ''}"><dt>Сигнал</dt><dd>${ty(u.sig)}</dd></div><div><dt>Действие</dt><dd>${ty(u.act)}</dd></div><div class="res"><dt>Результат</dt><dd>${ty(u.res)}</dd></div></dl>`
      + '</article>').join('')).join('');
    // какой продукт сейчас слева: его вкладка
    sl.addEventListener('sl', e => {
      const p = e.detail.dataset.p; $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p));
    });
  })();

  /* ---------- кейсы с воронкой ---------- */
  function caseHTML(k, d, on) {
    const kp = d.kpi.map(([n, l]) => `<div><b>${ty(n)}</b><span>${ty(l)}</span></div>`).join('');
    const st = d.steps.map(([l, v, c, w]) => `<li style="--w:${w}%"><span>${ty(l)}</span><i></i><b>${ty(v)}</b><em>${c}</em></li>`).join('');
    return `<div class="cz${on ? ' a' : ''}" data-k="${k}"><div class="card w1"><span class="x-k">${ty(d.eyebrow)}</span><h3>${ty(d.title)}</h3>`
      + `<b class="big">${d.big}</b><p class="what">${ty(d.what)}</p><p>${ty(d.why)}</p><div class="kp">${kp}</div></div>`
      + `<div class="card"><div class="fnl-h"><div><span class="x-k">Воронка</span><h3>${ty(d.name)}</h3></div><span class="pl0">${ty(d.pill)}</span></div>`
      + `<ol class="fun">${st}</ol></div></div>`;
  }
  $$('.cz-wrap').forEach(el => {
    const key = el.dataset.case || 'current';
    el.innerHTML = `<div class="tabs cz-tabs" role="tablist">${Object.entries(CASES).map(([k, c]) => `<button type="button" role="tab" aria-selected="${k === key}" data-c="${k}">${c.tab}</button>`).join('')}</div>`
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
    const pn = showP ? `<span class="x-k"><a href="${PRODUCTS[P_BY_NAME[p]].route}">${p}</a></span>` : '';
    return `<div class="card uc"><img class="uc-i" src="assets/img/ic-${icon(p)}.webp" width="480" height="480" alt="" loading="lazy" decoding="async">${pn}<h3>${ty(u.t)}</h3><p class="sig">${sig}</p><p class="act">${ty(u.act)}</p><p class="res">${ty(u.res)}</p></div>`;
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
    fa.innerHTML = FAQ.map(g => `<div id="faq-${g.g}"><h2>${g.name}</h2><div class="qs">${g.items.map((it, i) => qItem(it, i === 0)).join('')}</div></div>`).join('');
    fn.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const t = document.getElementById('faq-' + b.dataset.g); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: reduce ? 'auto' : 'smooth' }); } });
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
    const t = anchor && view.querySelector('#' + CSS.escape(anchor));
    const de = document.documentElement; de.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); de.style.scrollBehavior = '';
    if (t) setTimeout(() => window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - ($('.hdr').offsetHeight || 72) - 8, behavior: reduce ? 'auto' : 'smooth' }), 60);
  }
  addEventListener('hashchange', route);
  route();

  /* ---------- cookie и Яндекс.Метрика ----------
     Счётчик включается только после «Принять» и только на рабочем домене, чтобы просмотры черновика не портили статистику. */
  const YM = 102938224, LIVE = /^(www\.)?aixtex\.ru$/.test(location.hostname), ck = $('#ck'), CK = 'ax-cookie';
  const read = () => { try { return localStorage.getItem(CK); } catch (e) { return null; } };
  const metrika = () => {
    if (!LIVE || window.ym) return;
    window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments); }; window.ym.l = Date.now();
    const j = document.createElement('script'); j.async = true; j.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.append(j);
    window.ym(YM, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true, trackHash: true });
  };
  if (ck) {
    const was = read(); if (was === '1') metrika(); else if (was === null) ck.hidden = false;
    document.addEventListener('click', e => {
      if (e.target.closest('[data-ck-open]')) { ck.hidden = false; $('[data-ck]', ck).focus(); return; }
      const c = e.target.closest('[data-ck]'); if (!c) return;
      const yes = c.dataset.ck === '1'; try { localStorage.setItem(CK, yes ? '1' : '0'); } catch (e) {}
      ck.hidden = true; window['disableYaCounter' + YM] = !yes;
      if (yes) metrika();
      else document.cookie.split(';').map(x => x.split('=')[0].trim()).filter(x => x.startsWith('_ym')).forEach(n => ['', '; domain=.aixtex.ru'].forEach(d => { document.cookie = n + '=; Max-Age=0; path=/' + d; }));
    });
  }
})();

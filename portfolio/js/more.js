/* إضافات فوق plus.js: الهويات اللونية، تدوير الجزيئات، قبل وبعد، وراء المشروع، جزيئات داخل العارض، والعمل بدون إنترنت. */
(() => {
  const site = window.site, { P, HL, esc, short, still, sm } = site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
  const tx = (a, b) => site.lang() ? b : a, el = (tag, attrs, html = '') => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const calm = root.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches, go = e => e?.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' });

  /* ---------- identity picker ---------- */
  const NAMES = { night: ['ليل الشرقية', 'Eastern night', 'الأصل: كحلي وأزرق', 'The original: navy and blue', '#0c1c35,#8fb8ff'], clay: ['طين نجد', 'Najdi clay', 'بني ورملي وذهبي', 'Clay, sand and gold', '#6b2a12,#e9a55a'], paper: ['لوحة معمارية', 'Drawing sheet', 'أبيض وحبر أزرق وأحمر', 'White, blue ink and red', '#ffffff,#0f2f86'], dusk: ['مغرب الخبر', 'Khobar dusk', 'بحري يذوب في مرجاني', 'Teal melting into coral', '#07343f,#f39a63'] };
  const dl = el('dialog', { id: 'thm', class: 'sh' }), tb = el('button', { class: 'tbtn', id: 'tb', type: 'button' }, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/></svg>');
  document.body.append(dl);
  const pick = () => { dl.setAttribute('aria-label', tx('هوية الموقع', 'Site identity')); dl.innerHTML = `<div class="dh"><h3>${tx('هوية الموقع', 'Site identity')}</h3><button class="x" aria-label="${tx('إغلاق', 'Close')}">✕</button></div><div class="thm">${theme.list.map(k => { const n = NAMES[k], c = n[4].split(','); return `<button data-th="${k}" aria-pressed="${theme.id === k}"><i style="background:linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)"></i><span>${tx(n[0], n[1])}<small>${tx(n[2], n[3])}</small></span></button>`; }).join('')}</div>`; if (!dl.open) dl.showModal(); };
  dl.onclick = async e => { const b = e.target.closest('[data-th]'); if (b) { await theme.set(b.dataset.th); pick(); dl.querySelector(`[data-th=${b.dataset.th}]`).focus(); } else if (e.target === dl || e.target.closest('.x')) dl.close(); };
  if (window.theme) { tb.onclick = pick; $('.tools').insertBefore(tb, $('#lang')); document.fonts?.addEventListener('loadingdone', () => { clearTimeout(tb.k); tb.k = setTimeout(() => site.redraw(), 80); }); addEventListener('theme', () => { if (!$('#pv').hidden) { site.remount(); dots(false); } }); }

  /* ---------- turn the particle model by hand; a quick flick changes the project ---------- */
  for (const id of ['hero', 'work', 'exp', 'moments']) { const s = $('#s-' + id); if (!s) continue; let d = null;
    s.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; d = { x: e.clientX, x0: e.clientX, t: e.timeStamp, k: site.cur?.key }; s.setPointerCapture(e.pointerId); root.classList.add('turning'); });
    s.addEventListener('pointermove', e => { if (!d) return; site.spin = (site.spin || 0) + (e.clientX - d.x) * .009; d.x = e.clientX; });
    s.addEventListener('pointerup', e => { if (!d) return; const q = e.clientX - d.x0, fast = e.timeStamp - d.t < 280 && Math.abs(q) > 60, i = P.findIndex(p => 'p:' + p.id === d.k); if (fast && id === 'work' && i >= 0) site.jump('work', Math.max(0, Math.min(P.length - 1, i + ((q > 0) === !site.lang() ? 1 : -1)))); end(); });
    const end = () => { d = null; root.classList.remove('turning'); }; s.addEventListener('pointercancel', end); }

  /* ---------- scrolling: hide the menu going down on phones, and a way back up ---------- */
  const up = el('button', { class: 'up', type: 'button' }, '↑'); document.body.append(up); up.onclick = () => scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  let y0 = scrollY; addEventListener('scroll', () => { const y = scrollY; up.classList.toggle('on', y > innerHeight * 1.6); if (Math.abs(y - y0) < 12) return; root.classList.toggle('hidepill', y > y0 && y > 160 && !$('#nav').contains(document.activeElement)); y0 = y; }, { passive: true });
  $('#nav').addEventListener('focusin', () => root.classList.remove('hidepill'));

  /* ---------- home ---------- */
  function home() {
    tb.setAttribute('aria-label', tx('هوية الموقع وألوانه', 'Site identity and colours')); tb.title = tx('هوية الموقع', 'Site identity'); up.setAttribute('aria-label', tx('أعلى الصفحة', 'Back to top')); $('#wk').dataset.wait = tx('يتجمّع المجسم…', 'Gathering the model…');
    if (!site.m3) for (const a of $$('#works .work')) { const id = a.hash.slice(6); if (!P.find(p => p.id === id)?.imgs?.length || a.querySelector('.alt')) continue; const load = () => { if (a.querySelector('.alt')) return; const i = el('img', { class: 'alt', alt: '' }); i.onload = () => i.classList.add('ok'); i.src = sm(still(id)); a.querySelector('.ph').append(i); }; a.addEventListener('pointerenter', load, { once: true }); a.addEventListener('focus', load, { once: true }); }
  }

  /* ---------- project page ---------- */
  const PLACES = { d9: 'Al Khobar Corniche', rail: 'King Fahd International Airport Dammam', jish: 'الجش القطيف', theater: 'كورنيش المحيسنية القطيف', door: 'حي الطريف الدرعية', struct: 'حي الطريف الدرعية' };
  const BA = { jish: [['tower', 'برج المياه', 'The water tower'], ['sidra', 'ميدان السدرة', 'Al-Sidra Square']] };
  const slider = ([id, a, b]) => `<figure><div class="ba"><img src="img/ba/${id}-1.webp" width="640" height="1138" loading="lazy" alt="${tx(a, b)} — ${tx('بعد', 'after')}"><img class="b" src="img/ba/${id}-0.webp" width="640" height="1138" loading="lazy" alt="${tx(a, b)} — ${tx('قبل', 'before')}"><input type="range" min="0" max="100" value="50" aria-label="${tx('قارن قبل وبعد: ', 'Compare before and after: ')}${tx(a, b)}"><i></i><span class="l">${tx('قبل', 'Before')}</span><span class="r">${tx('بعد', 'After')}</span></div><figcaption>${tx(a, b)}</figcaption></figure>`;
  function project(p) {
    const body = $('#pvw .pbody'), gal = $('#pvw .gal'); if (!body || $('#pvw .toc')) return; const l = site.lang();
    if (PLACES[p.id]) { const dd = [...$$('#pvw .meta dd')].find(d => d.textContent === p.loc?.[l]); if (dd) dd.innerHTML = `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACES[p.id])}" target="_blank" rel="noopener" style="color:inherit;text-underline-offset:5px">${esc(p.loc[l])}</a>`; }
    if (BA[p.id]) gal.querySelector('.mbox').after(el('section', { class: 'bas', id: 'x-ba', 'aria-label': tx('قبل وبعد', 'Before and after') }, BA[p.id].map(slider).join('')));
    $$('#pvw .ba input').forEach(i => i.oninput = () => i.parentNode.style.setProperty('--x', i.value + '%'));
    // moments that belong to this project, without pictures the page already shows
    const own = HL.filter(h => h.p === p.id).map(h => ({ h, i: h.i.filter(u => !(p.imgs || []).includes(u)) }));
    if (own.length) body.after(el('section', { class: 'back', id: 'x-back' }, `<h2>${tx('وراء المشروع', 'Behind the project')}</h2>` + own.map(({ h, i }) => `<article><div><small><bdi>${esc(h.w[l])}</bdi></small><h3>${esc(h.n[l])}</h3><p>${esc(h.d[l])}</p></div>${i.length ? `<div class="shs">${i.map((u, k) => `<div class="shot"><img src="${sm(u)}" data-full="${u}" loading="lazy" tabindex="0" alt="${esc(h.n[l])} — ${k + 1}"></div>`).join('')}</div>` : ''}</article>`).join('')));
    // previous and next, with pictures
    const i = P.indexOf(p), nx = P[(i + 1) % P.length], pr = P[(i + P.length - 1) % P.length], card = (q, t) => `<a href="#work-${q.id}"><img src="${sm(q.imgs?.[0] || still(q.id))}" alt="" loading="lazy"><span><small>${t}</small><b>${esc(short(q))}</b></span></a>`;
    $('#pvw .next')?.replaceWith(el('nav', { class: 'duo', 'aria-label': tx('مشاريع أخرى', 'More projects') }, card(pr, tx('المشروع السابق', 'Previous project')) + card(nx, tx('المشروع التالي', 'Next project'))));
    const t = [['.mbox', tx('المجسم', 'Model')], BA[p.id] && ['#x-ba', tx('قبل وبعد', 'Before & after')], (p.imgs || []).length > 1 && ['.gal>.shot', tx('الصور', 'Images')], ['.side', tx('عن المشروع', 'About')], own.length && ['#x-back', tx('وراء المشروع', 'Behind it')]].filter(Boolean);
    const toc = el('nav', { class: 'toc', 'aria-label': tx('أقسام الصفحة', 'On this page') }, t.map(x => `<button type="button" data-to="${x[0]}">${x[1]}</button>`).join('') + `<a href="drive/?p=${p.id}">${tx('زره بالسيارة', 'Drive to it')}</a>`); $('#pvw .phead').after(toc);
    toc.onclick = e => { const b = e.target.closest('[data-to]'); if (b) go($('#pvw ' + b.dataset.to)); };
    const grp = $('#pvw .m2 .grp'); if (grp) { grp.append(el('button', { type: 'button', 'data-dots': '', 'aria-pressed': 'false' }, tx('جزيئات', 'Particles'))); on = false; }
  }

  /* ---------- particles inside the model viewer: works for all ten models ---------- */
  let on = false; const hid = [];
  function dots(v) {
    const v3 = site.v3(), G = window.THREE, b = $('[data-dots]'); on = v; b?.setAttribute('aria-pressed', v); while (hid.length) { const [o, m] = hid.pop(); o.material = m; } if (!v3 || !G) return;
    for (const m of [...v3.x.g.children]) for (const c of [...m.children]) if (c.userData.dots) { m.remove(c); c.geometry.dispose(); c.material.dispose(); } if (!v) return;
    const kids = v3.x.g.children.filter(o => o.isMesh || o.isLineSegments), none = new G.LineBasicMaterial({ visible: false }), t = window.theme?.c || {}, mk = (o, arr, k) => { const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(arr, 3)); const c = new G.Points(g, new G.PointsMaterial({ size: (k ? 1.7 : 1.3) * Math.min(devicePixelRatio, 2), sizeAttenuation: false, transparent: true, opacity: k ? 1 : .62, color: new G.Color(...(k ? t.hi : t.lo) || [.6, .8, 1]) })); c.userData.dots = true; o.add(c); };
    const jobs = kids.map(o => { const p = o.geometry.attributes.position, ix = o.isMesh ? o.geometry.index : null, n = ix ? ix.count : p.count, st = o.isMesh ? 3 : 2, at = (i, q) => q.fromBufferAttribute(p, ix ? ix.getX(i) : i), a = new G.Vector3(), c = new G.Vector3(), d = new G.Vector3(), cum = new Float64Array(n / st | 0); let s = 0; for (let i = 0; i < cum.length; i++) { at(i * st, a); at(i * st + 1, c); if (st === 3) { at(i * st + 2, d); s += c.sub(a).cross(d.sub(a)).length(); } else s += c.distanceTo(a); cum[i] = s; } return { o, st, at, cum, s }; });
    for (const st of [3, 2]) { const js = jobs.filter(j => j.st === st), tot = js.reduce((s, j) => s + j.s, 0), N = innerWidth < 700 ? 30000 : 52000; for (const j of js) { const n = Math.round(N * j.s / tot), out = new Float32Array(n * 3), a = new G.Vector3(), c = new G.Vector3(), d = new G.Vector3(); for (let i = 0; i < n; i++) { const r = Math.random() * j.s; let lo = 0, hi = j.cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; j.cum[m] < r ? lo = m + 1 : hi = m; } j.at(lo * st, a); j.at(lo * st + 1, c); let u = Math.random(), w = Math.random(); if (st === 3) { j.at(lo * st + 2, d); if (u + w > 1) { u = 1 - u; w = 1 - w; } a.multiplyScalar(1 - u - w).addScaledVector(c, u).addScaledVector(d, w); } else a.lerp(c, u); out.set([a.x, a.y, a.z], i * 3); } mk(j.o, out, st === 2); } }
    for (const { o, st } of jobs) if (st === 2) { hid.push([o, o.material]); o.material = none; }
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-dots]')) { if (!on) { const b = $('.m2 [data-p=line]'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); } dots(!on); } else if (on && e.target.closest('.m2 :is([data-p=line],[data-p=mass],[data-p=xray],[data-p=sun])')) dots(false); }, true);

  /* ---------- offline: only on the published site ---------- */
  if ('serviceWorker' in navigator && /(^|\.)pages\.dev$/.test(location.hostname)) navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch(() => { });

  const plus = window.plus; if (plus) { const h = plus.home, q = plus.project; plus.home = (...a) => { h?.(...a); home(); }; plus.project = p => { q?.(p); project(p); }; }
  home(); if (!$('#pv').hidden) { const p = P.find(p => p.id === $('#pc3d')?.dataset.id || p.id === $('#pvw .mbox')?.dataset.id); if (p) project(p); }
})();

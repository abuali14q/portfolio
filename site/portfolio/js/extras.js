/* مميزات إضافية فوق الصفحة: بحث سريع، عرض تقديمي، أدوات المجسم، مشاركة وQR، ورقة PDF، رسالة جاهزة.
   index.html ينادي extras.home() بعد رسم الرئيسية و extras.project(p) بعد رسم صفحة مشروع. */
(() => {
  const site = window.site, { P, HL, esc, toast, short, still } = site, $ = s => document.querySelector(s), L = () => site.lang();
  const W = {
    search: ['بحث', 'Search'], ph: ['ابحث عن مشروع أو قسم…', 'Find a project or section…'], none: ['لا توجد نتائج', 'No results'], close: ['إغلاق', 'Close'],
    show: ['عرض تقديمي', 'Slideshow'], pdf: ['PDF', 'PDF'], share: ['مشاركة', 'Share'], prev: ['السابق', 'Previous'], next: ['التالي', 'Next'], play: ['تشغيل', 'Play'], pause: ['إيقاف', 'Pause'],
    persp: ['منظور', 'Perspective'], plan: ['مسقط', 'Plan'], elev: ['واجهة', 'Elevation'], cut: ['قطع', 'Section'], cutAt: ['موضع القطع', 'Section position'], zin: ['تكبير', 'Zoom in'], zout: ['تصغير', 'Zoom out'], full: ['ملء الشاشة', 'Full screen'], save: ['حفظ صورة', 'Save image'],
    copy: ['نسخ الرابط', 'Copy link'], copied: ['تم نسخ الرابط', 'Link copied'], more: ['تطبيقات أخرى', 'More apps'], qr: ['امسح الرمز لفتح المشروع', 'Scan to open the project'], dlqr: ['تنزيل الرمز', 'Download QR'],
    msgH: ['رسالة جاهزة', 'Ready-made message'], msgP: ['اختر الموضوع وعدّل النص كما تحب.', 'Pick a topic and edit the text as you like.'], send: ['انسخ وافتح المحادثة', 'Copy and open chat'], msgOk: ['تم نسخ الرسالة، الصقها في المحادثة', 'Message copied — paste it in the chat'],
    project: ['مشروع', 'Project'], section: ['قسم', 'Section'], moment: ['محطة', 'Moment'], exp: ['خبرة', 'Experience'], link: ['رابط', 'Link'], action: ['أمر', 'Action']
  };
  const t = k => W[k][L()];
  const urlOf = p => new URL('p/' + p.id + '/' + (L() ? '?lang=en' : ''), document.baseURI).href;
  const el = (tag, attrs, html = '') => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast(ok); return true; } catch { toast(text); return false; } };
  const save = (href, name) => { const a = el('a', { href, download: name }); document.body.append(a); a.click(); a.remove(); };
  const current = () => $('#pv').hidden ? null : P.find(p => p.id === $('#pvw .mbox, body>.mbox')?.dataset.id);

  /* ---------- 1. quick search: Ctrl+K or / ---------- */
  const cmd = el('dialog', { id: 'cmd', class: 'cmd' }, '<input type="search" id="cq" role="combobox" aria-expanded="true" aria-controls="cl" autocomplete="off" spellcheck="false"><ul id="cl" role="listbox"></ul>');
  document.body.append(cmd);
  const norm = s => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’'`]/g, '');
  let hits = [], at = 0;
  const go = h => () => { if (location.hash === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };
  const toHome = (sec, i) => () => { if ($('#pv').hidden) site.jump(sec, i); else { location.hash = sec; setTimeout(() => site.jump(sec, i), 120); } };
  const items = () => { const l = L(); return [
    ...P.map(p => ({ k: 'project', n: short(p), s: p.k[l] + (p.year ? ' · ' + p.year : ''), q: [...p.t, ...p.k, ...(p.loc || []), p.tools || '', p.year || '', p.id].join(' '), f: go('#work-' + p.id) })),
    { k: 'action', n: t('show'), s: '', q: W.show.join(' ') + ' عرض presentation', f: () => slides(null) },
    ...[['all', 'كل المشاريع', 'All projects'], ['about', 'عنّي', 'About'], ['exp', 'الخبرة', 'Experience'], ['more', 'أدوار وشهادات ومهارات', 'Roles, certificates & skills'], ['moments', 'محطات مميزة', 'Key moments'], ['contact', 'تواصل', 'Contact']].map(s => ({ k: 'section', n: s[1 + l], s: '', q: s[1] + ' ' + s[2], f: go('#' + s[0]) })),
    ...HL.map((h, i) => ({ k: 'moment', n: h.n[l], s: h.w[l], q: h.n.join(' ') + ' ' + h.d.join(' '), f: toHome('moments', i) })),
    ...site.XP().map((x, i) => ({ k: 'exp', n: x.n, s: x.when, q: x.n + ' ' + x.o, f: toHome('exp', i) })),
    ...[[P[0].tour, 'جولة رويال ويف ثلاثية الأبعاد', 'Royal Wave 3D tour'], ['https://qaffas.pages.dev/jish/', 'جولة الجش سكوير ثلاثية الأبعاد', 'Al-Jish Square 3D tour'], ['drive/', 'جولة بالسيارة بين المشاريع', 'Drive through my work'], ['https://flowcv.com/resume/dji90tm0504e', 'السيرة الذاتية', 'Résumé']].map(x => ({ k: 'link', n: x[1 + l], s: '', q: x[1] + ' ' + x[2] + ' cv 3d', f: () => { if (/flowcv/.test(x[0])) open(x[0], '_blank', 'noopener'); else location.href = new URL(x[0], document.baseURI).href; } })),
    ...(window.plus ? window.plus.items() : [])
  ]; };
  const mark = i => { at = hits.length ? (i + hits.length) % hits.length : 0; [...$('#cl').children].forEach((e, j) => { const on = j === at && !!hits.length; e.classList.toggle('on', on); e.setAttribute('aria-selected', on); if (on) { e.scrollIntoView({ block: 'nearest' }); $('#cq').setAttribute('aria-activedescendant', e.id); } }); };
  const find = () => { const q = norm($('#cq').value).split(/\s+/).filter(Boolean); hits = items().filter(x => { const s = norm(x.q + ' ' + x.n); return q.every(w => s.includes(w)); });
    $('#cl').innerHTML = hits.map((h, i) => `<li role="option" id="co${i}" data-i="${i}"><b>${esc(h.n)}</b><span>${esc(h.s)}</span><i>${t(h.k)}</i></li>`).join('') || `<li class="no">${t('none')}</li>`; mark(0); };
  const openCmd = () => { if (cmd.open || document.querySelector('dialog[open]') || !show.hidden) return; const q = $('#cq'); q.value = ''; q.placeholder = t('ph'); q.setAttribute('aria-label', t('search')); find(); cmd.showModal(); q.focus(); };
  const run = i => { const h = hits[i]; if (!h) return; cmd.close(); h.f(); };
  $('#cq').addEventListener('input', find);
  $('#cl').addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) run(+li.dataset.i); });
  cmd.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); run(at); } });
  cmd.addEventListener('click', e => { if (e.target === cmd) cmd.close(); });
  addEventListener('keydown', e => { const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK' || !typing && !e.ctrlKey && !e.altKey && !e.metaKey && e.key === '/') { e.preventDefault(); openCmd(); } });
  const sb = el('button', { class: 'tbtn sbtn', id: 'sb', type: 'button' }, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>');
  sb.onclick = openCmd; $('.tools').insertBefore(sb, $('#lang'));

  /* ---------- 2. slideshow ---------- */
  const show = el('div', { id: 'show', class: 'show', role: 'dialog', 'aria-modal': 'true', tabindex: '-1', hidden: '' }, '<img alt=""><div class="scap"><small></small><b></b></div><div class="sbar"><button data-s="prev"></button><button data-s="play"></button><button data-s="next"></button><span></span><button data-s="close">✕</button></div><i class="sp"></i>');
  document.body.append(show);
  let S = [], si = 0, timer = 0, playing = false, back = null; const rest = () => [...document.body.children].filter(e => e !== show && !/^(SCRIPT|STYLE|DIALOG)$/.test(e.tagName) && e.id !== 'toast');
  const still2 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beat = () => { clearTimeout(timer); const b = show.querySelector('.sp'); b.style.animation = 'none'; if (playing) { b.offsetWidth; b.style.animation = ''; timer = setTimeout(() => slide(si + 1), 6000); } show.classList.toggle('playing', playing); const pb = show.querySelector('[data-s=play]'); pb.textContent = playing ? '❚❚' : '▶'; pb.setAttribute('aria-label', t(playing ? 'pause' : 'play')); };
  const slide = i => { si = (i + S.length) % S.length; const s = S[si], im = show.querySelector('img'); im.src = s.u; im.alt = s.n; im.style.animation = 'none'; im.offsetWidth; im.style.animation = '';
    show.querySelector('.scap b').textContent = s.n; show.querySelector('.scap small').textContent = s.k; show.querySelector('.sbar span').textContent = si + 1 + ' / ' + S.length; new Image().src = S[(si + 1) % S.length].u; beat(); };
  function slides(p) {
    const of = q => (q.imgs && q.imgs.length ? q.imgs : [still(q.id)]).map(u => ({ u, n: short(q), k: q.k[L()] + (q.year ? ' · ' + q.year : '') }));
    S = p ? of(p) : P.flatMap(q => of(q).slice(0, 2)); back = document.activeElement; playing = !still2 && S.length > 1; show.hidden = false; show.classList.toggle('one', S.length < 2); rest().forEach(e => e.inert = true);
    show.setAttribute('aria-label', t('show')); for (const k of ['prev', 'next', 'close']) show.querySelector(`[data-s=${k}]`).setAttribute('aria-label', t(k)); show.querySelector('[data-s=prev]').textContent = L() ? '‹' : '›'; show.querySelector('[data-s=next]').textContent = L() ? '›' : '‹';
    show.focus(); slide(0); if (show.requestFullscreen) show.requestFullscreen().catch(() => {});
  }
  const endShow = () => { if (show.hidden) return; clearTimeout(timer); playing = false; show.hidden = true; rest().forEach(e => e.inert = false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); back?.isConnected && back.focus(); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) endShow(); });
  const act = { prev: () => slide(si - 1), next: () => slide(si + 1), play: () => { playing = !playing; beat(); }, close: endShow };
  show.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) act[b.dataset.s](); });
  show.addEventListener('keydown', e => { const d = L() ? 1 : -1; if (e.key === 'ArrowRight') slide(si + d); else if (e.key === 'ArrowLeft') slide(si - d); else if (e.key === 'Escape') endShow(); else if (e.key === ' ' && e.target === show) { e.preventDefault(); act.play(); } });
  let sx = null; show.addEventListener('touchstart', e => sx = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
  show.addEventListener('touchend', e => { if (sx === null) return; const q = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(q) > 45) slide(si + ((q < 0) === !!L() ? 1 : -1)); }, { passive: true });

  /* ---------- 3–6. model tools: views, section, full screen, save image ---------- */
  let slot = null;
  const shrinkBox = () => { const b = $('body>.mbox'); document.documentElement.classList.remove('lock'); if (!b) return; b.classList.remove('fs'); if (slot?.isConnected) slot.replaceWith(b); else b.remove(); slot = null; b.querySelector('[data-m=full]')?.focus({ preventScroll: true }); };
  const growBox = b => { slot = el('div', { style: `height:${b.offsetHeight}px` }); b.replaceWith(slot); b.classList.add('fs'); document.body.append(b); document.documentElement.classList.add('lock'); b.querySelector('[data-m=full]').focus(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('body>.mbox')) shrinkBox(); });
  addEventListener('hashchange', () => { slot = null; shrinkBox(); });
  const bar = (box, p) => {
    const b = el('div', { class: 'mbar', role: 'toolbar', 'aria-label': t('persp') }, `<div class="grp">${['persp', 'plan', 'elev'].map((k, i) => `<button data-m="${k}" aria-pressed="${!i}">${t(k)}</button>`).join('')}</div><button data-m="cut" aria-pressed="false">${t('cut')}</button><div class="grp"><button data-m="zout" aria-label="${t('zout')}">−</button><button data-m="zin" aria-label="${t('zin')}">+</button></div><button data-m="save">${t('save')}</button><button data-m="full">${t('full')}</button><input type="range" min="0" max="100" value="55" aria-label="${t('cutAt')}" hidden>`);
    box.append(b); const r = b.querySelector('input'), press = (k, v) => b.querySelector(`[data-m=${k}]`).setAttribute('aria-pressed', v);
    r.oninput = () => site.v3()?.cut(r.value / 100);
    b.onclick = e => { const x = e.target.closest('[data-m]'), v = site.v3(); if (!x || !v) return; const k = x.dataset.m;
      if (k === 'persp' || k === 'plan' || k === 'elev') { v.view(k); for (const q of ['persp', 'plan', 'elev']) press(q, q === k); if (!r.hidden) v.cut(r.value / 100); }
      else if (k === 'cut') { r.hidden = !r.hidden; press('cut', !r.hidden); v.cut(r.hidden ? null : r.value / 100); }
      else if (k === 'zin') v.zoom(.8); else if (k === 'zout') v.zoom(1.25);
      else if (k === 'full') box.classList.contains('fs') ? shrinkBox() : growBox(box);
      else if (k === 'save') save(v.shot(short(p)), 'qaffas-' + p.id + '-model.png'); };
  };

  /* ---------- 7. share + QR ---------- */
  const sh = el('dialog', { id: 'sh', class: 'sh' }); document.body.append(sh);
  sh.addEventListener('click', e => { if (e.target === sh || e.target.closest('.x')) sh.close(); });
  const share = p => { const u = urlOf(p), tx = short(p) + (L() ? ' — Abdullah Al-Qaffas' : ' — عبدالله القفاص'), q = encodeURIComponent, qr = 'img/qr/' + p.id + '.svg';
    sh.innerHTML = `<div class="dh"><h3>${esc(short(p))}</h3><button class="x" aria-label="${t('close')}">✕</button></div><div class="shb"><img src="${qr}" alt="QR" width="220" height="220"><p>${t('qr')}</p><div class="shl"><button data-h="copy">${t('copy')}</button><a href="https://wa.me/?text=${q(tx + '\n' + u)}" target="_blank" rel="noopener">WhatsApp</a><a href="https://x.com/intent/post?text=${q(tx)}&url=${q(u)}" target="_blank" rel="noopener">X</a>${navigator.share ? `<button data-h="more">${t('more')}</button>` : ''}<a href="${qr}" download="qaffas-${p.id}-qr.svg">${t('dlqr')}</a></div></div>`;
    sh.onclick = e => { const h = e.target.closest('[data-h]')?.dataset.h; if (h === 'copy') { sh.close(); copy(u, t('copied')); } else if (h === 'more') navigator.share({ title: tx, url: u }).catch(() => {}); };
    sh.setAttribute('aria-label', t('share')); sh.showModal(); };

  /* ---------- 8. one-page PDF sheet (browser print) ---------- */
  const sheet = el('div', { id: 'sheet', class: 'sheet' }); document.body.append(sheet);
  const page = p => { const l = L(), im = p.imgs && p.imgs.length ? p.imgs : [], m = [[['السنة', 'Year'], p.year], [['الموقع', 'Location'], p.loc && p.loc[l]], [['الأدوات', 'Tools'], p.tools], [['الفريق', 'Team'], p.team && '\u2066' + p.team + '\u2069']].filter(x => x[1]);
    return `<header><b>${l ? 'Abdullah Al-Qaffas' : 'عبدالله القفاص'}</b><span>${esc(p.k[l])}</span></header><h1>${esc(p.t[l])}</h1><img class="c" src="${im[0] || still(p.id)}" alt=""><dl>${m.map(x => `<div><dt>${x[0][l]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><p>${esc(p.d[l])}</p><footer>${[...im.slice(1, 3), im.length ? still(p.id) : null].filter(Boolean).slice(0, 2).map(u => `<img src="${u}" alt="">`).join('')}<figure><img src="img/qr/${p.id}.svg" alt=""><figcaption dir="ltr">qaffas.pages.dev/portfolio</figcaption></figure></footer>`; };
  const fill = p => { sheet.innerHTML = page(p);
    return Promise.all([...sheet.querySelectorAll('img')].map(i => i.decode().catch(() => {}))); };
  const pdf = async p => { await fill(p); const d = document.title; document.title = 'qaffas-' + p.id; print(); document.title = d; };
  addEventListener('beforeprint', () => { const p = current(); document.documentElement.classList.toggle('sheeton', !!p && !document.documentElement.classList.contains('bookon')); if (p && sheet.dataset.k !== p.id + L()) fill(p); });

  /* ---------- 10. ready-made message ---------- */
  const TOPICS = [
    ['arch.qaffas', 'مشروع تصميم', 'Design project', 'هلا عبدالله، شفت موقعك وعندي مشروع تصميم أبغى أناقشه معك.\nنوع المشروع: \nالموقع: \nالموعد المتوقع: ', 'Hi Abdullah, I saw your portfolio and have a design project to discuss.\nProject type: \nLocation: \nTimeline: '],
    ['arch.qaffas', 'تعاون أو تدريب', 'Collaboration', 'هلا عبدالله، شفت أعمالك وأبغى أتواصل معك بخصوص تعاون.\nالجهة: \nالفكرة: ', 'Hi Abdullah, I saw your work and would like to talk about a collaboration.\nOrganisation: \nIdea: '],
    ['model.zone3', 'مجسم أو طباعة 3D', 'Model or 3D print', 'السلام عليكم، أحتاج مجسماً معمارياً.\nالمقياس: \nالأبعاد: \nموعد التسليم: ', 'Hello, I need an architectural model.\nScale: \nDimensions: \nDue date: '],
    ['bird.eye2', 'تصوير جوي', 'Aerial photography', 'السلام عليكم، أحتاج تصويراً جوياً.\nالموقع: \nالتاريخ: \nالغرض: ', 'Hello, I need aerial photography.\nLocation: \nDate: \nPurpose: ']];
  let topic = -1;
  const msg = () => { let b = $('#msg'); if (!b) { b = el('div', { id: 'msg', class: 'msg' }); $('#contact .handle').after(b); }
    const l = L(); b.innerHTML = `<h3 class="h3">${t('msgH')}</h3><p>${t('msgP')}</p><div class="filters">${TOPICS.map((x, i) => `<button class="chip${i === topic ? ' on' : ''}" data-tp="${i}" aria-pressed="${i === topic}">${x[1 + l]}</button>`).join('')}</div>${topic < 0 ? '' : `<textarea rows="5" aria-label="${t('msgH')}">${TOPICS[topic][3 + l]}</textarea><button class="cta" data-send>${t('send')} <bdi>@${TOPICS[topic][0]}</bdi></button>`}`;
    b.onclick = e => { const c = e.target.closest('[data-tp]'); if (c) { topic = +c.dataset.tp; msg(); $('#msg textarea').focus({ preventScroll: true }); return; }
      if (e.target.closest('[data-send]')) { copy($('#msg textarea').value, t('msgOk')); open('https://ig.me/m/' + TOPICS[topic][0], '_blank', 'noopener'); } }; };

  window.extras = { sheet: page,
    home() { sb.setAttribute('aria-label', t('search')); sb.title = t('search') + ' (Ctrl+K)'; let b = $('#sl'); if (!b) { b = el('button', { class: 'lnk lb0', id: 'sl', type: 'button' }); $('#work .ctas').append(b); b.onclick = () => slides(null); } b.textContent = t('show'); msg(); window.plus?.home(); },
    project(p) { const box = $('#pvw .mbox'); if (box && !box.querySelector('.mbar')) bar(box, p);
      const a = $('#pvw .pa'); a.innerHTML = `<button data-a="show">${t('show')}</button><button data-a="pdf">${t('pdf')}</button><button data-a="share">${t('share')}</button>`;
      a.onclick = e => { const k = e.target.closest('[data-a]')?.dataset.a; if (k) ({ show: slides, pdf, share })[k](p); }; window.plus?.project(p); }
  };
  window.extras.home(); const now = current(); if (now) window.extras.project(now);
})();

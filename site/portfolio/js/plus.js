/* 30 ميزة في 5 مجموعات (القائمة في GROUPS). كل ميزة لها رقم ودالة في DO باسم مفتاحها، ولوحة «الأدوات» تعرضها كلها.
   extras.js ينادي plus.home() و plus.project(p). التفضيلات في localStorage: qPref, qFav, qSeen, qLast. */
(() => {
  const site = window.site, { P, esc, toast, short, still } = site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], L = () => site.lang(), root = document.documentElement;
  const tx = (a, b) => L() ? b : a;
  const el = (tag, attrs, html = '') => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const wait = ms => new Promise(r => setTimeout(r, ms)), calm = root.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = (href, name) => { const a = el('a', { href, download: name }); document.body.append(a); a.click(); a.remove(); };
  const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast(text); } };
  const current = () => $('#pv').hidden ? null : P.find(p => p.id === $('#pvw .mbox, body>.mbox')?.dataset.id);
  const dialog = (id, cls) => { const d = el('dialog', { id, class: cls }); document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) d.close(); }); return d; };
  const head = t => `<div class="dh"><h3>${esc(t)}</h3><button class="x" aria-label="${tx('إغلاق', 'Close')}">✕</button></div>`;
  const pref = Object.assign({ fz: 0, acc: 0, con: 0, calm: 0, lite: 0 }, get('qPref', {}));
  const valid = a => (Array.isArray(a) ? a : []).filter(id => P.some(p => p.id === id));
  site.fav = new Set(valid(get('qFav', []))); const seen = new Set(valid(get('qSeen', [])));
  const base = 'https://qaffas.pages.dev/portfolio/';

  const GROUPS = [
    ['المجسم', '3D model', [
      ['mass', 'كتلة بيضاء وظلال', 'White massing', 'المجسم ككتلة بيضاء بظل حقيقي', 'A white model with real shadows'],
      ['xray', 'أشعة', 'X-ray', 'تشوف الداخل والخلف مع بعض', 'See through every part'],
      ['sun', 'مسار الشمس', 'Sun path', 'حرّك الساعة والفصل وشاهد الظل', 'Move the hour and season, watch the shade'],
      ['explode', 'تفكيك', 'Exploded view', 'افصل أجزاء المجسم عن بعض', 'Pull the parts away from each other'],
      ['build', 'مراحل البناء', 'Build-up', 'المبنى يرتفع جزءاً بعد جزء', 'The building rises piece by piece'],
      ['video', 'فيديو دوران', 'Turntable video', 'سجّل لفة كاملة واحفظها', 'Record one full turn and save it']]],
    ['صفحة المشروع', 'Project page', [
      ['speak', 'استمع للوصف', 'Listen', 'قراءة صوتية لوصف المشروع', 'The description read aloud'],
      ['similar', 'مشاريع مشابهة', 'Similar projects', 'من نفس التصنيف', 'From the same category'],
      ['zoomin', 'تكبير داخل الصورة', 'Zoom into images', 'اضغط الصورة للتكبير واسحبها', 'Click to zoom, drag to move'],
      ['strip', 'شريط المصغّرات', 'Thumbnail strip', 'تنقّل سريع بين صور المشروع', 'Jump between the images'],
      ['progress', 'شريط التقدّم', 'Reading progress', 'خط أعلى الصفحة يبيّن وين وصلت', 'A line at the top shows how far you are'],
      ['arrows', 'تنقّل بالأسهم', 'Arrow keys', 'السهم ينقلك للمشروع التالي', 'Arrows move to the next project']]],
    ['تصفّح الأعمال', 'Browse', [
      ['fav', 'المفضلة', 'Favourites', 'احفظ المشاريع اللي تعجبك', 'Keep the projects you like'],
      ['compare', 'قارن مشروعين', 'Compare two', 'جنباً إلى جنب', 'Side by side'],
      ['sort', 'ترتيب الأعمال', 'Sort', 'الأحدث أو الأقدم أو بالاسم', 'Newest, oldest or by name'],
      ['models', 'عرض المجسمات', 'Show models', 'بدّل صور البطاقات بمجسماتها', 'Swap card photos for models'],
      ['random', 'فاجئني', 'Surprise me', 'مشروع لم تشاهده بعد', 'A project you have not seen'],
      ['seen', 'ما شاهدته', 'Seen so far', 'علامة على كل مشروع فتحته', 'A mark on each project you opened']]],
    ['المظهر والراحة', 'Display', [
      ['fz', 'حجم الخط', 'Text size', 'ثلاثة أحجام', 'Three sizes'],
      ['acc', 'لون الموقع', 'Accent colour', 'أزرق أو ذهبي أو أخضر أو وردي', 'Blue, gold, green or pink'],
      ['con', 'تباين أعلى', 'Higher contrast', 'نصوص أوضح للقراءة', 'Clearer text'],
      ['calm', 'تهدئة الحركة', 'Less motion', 'بدون انتقالات متحركة', 'No animated transitions'],
      ['lite', 'وضع خفيف', 'Battery saver', 'يوقف جزيئات الخلفية ويوفّر البطارية', 'Stops the particles, saves battery'],
      ['keys', 'اختصارات اللوحة', 'Keyboard shortcuts', 'كل المفاتيح في مكان واحد', 'Every key in one place']]],
    ['مشاركة وتواصل', 'Share & contact', [
      ['guide', 'جولة إرشادية', 'Guided tour', 'سبع محطات تعرّفك بالموقع', 'Seven stops through the site'],
      ['resume', 'أكمل من حيث توقفت', 'Pick up again', 'يرجّعك لآخر مشروع فتحته', 'Back to the last project you opened'],
      ['book', 'كتيّب PDF', 'PDF booklet', 'كل المشاريع في ملف واحد', 'All projects in one file'],
      ['sharefav', 'شارك مختاراتك', 'Share a selection', 'رابط يعرض المشاريع التي اخترتها', 'A link that shows your picks'],
      ['card', 'بطاقة رقمية', 'Digital card', 'بياناتي مع رمز QR', 'My details with a QR code'],
      ['vcard', 'احفظ جهة الاتصال', 'Save contact', 'ملف يفتح في جهات الاتصال', 'A file for your contacts app']]]
  ];

  /* ---------- 1–6 model ---------- */
  const st = { mode: 'line', sun: false, hour: 10, winter: false, k: 0, job: 0 };
  let tools3 = null; // materials and lights of the open viewer
  const parts = v => { const c = v.x.g.children, o = []; for (let i = 0; i < c.length; i += 2) o.push([c[i], c[i + 1]]); return o; };
  const kit = v => { if (tools3?.v === v) return tools3; const G = window.THREE, x = v.x, r = x.rad, off = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: G.DoubleSide };
    const mass = new G.MeshLambertMaterial({ color: window.real?.ready($('#pc3d').dataset.id) ? 0xb4b0a8 : 0xf1ede4, ...off }), ray = new G.MeshBasicMaterial({ color: 0x5f9bff, transparent: true, opacity: .09, depthWrite: false, side: G.DoubleSide }); x.extra.push(mass, ray);
    const hemi = new G.HemisphereLight(0xdfe9ff, 0x54606f, .62), sun = new G.DirectionalLight(0xfff1d8, .85); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = r * .004; sun.shadow.bias = -.0006;
    Object.assign(sun.shadow.camera, { left: -r * 1.7, right: r * 1.7, top: r * 1.7, bottom: -r * 1.7, near: .1, far: r * 9 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.position.copy(x.ctr);
    const floor = new G.Mesh(new G.PlaneGeometry(r * 12, r * 12).rotateX(-Math.PI / 2), new G.ShadowMaterial({ opacity: .55 })); floor.position.set(x.ctr.x, Math.min(0, x.bb.min.y) - r * .002, x.ctr.z); floor.receiveShadow = true;
    const grp = new G.Group(); grp.add(hemi, sun, sun.target, floor); grp.visible = false; x.scene.add(grp); x.R.shadowMap.enabled = true; x.R.shadowMap.type = G.PCFSoftShadowMap;
    return tools3 = { v, mass, ray, sun, grp, fill: parts(v)[0][0].material, line: parts(v)[0][1].material }; };
  const light = v => { const t = kit(v), f = 26.4 * Math.PI / 180, d = (st.winter ? -1 : 1) * 23.44 * Math.PI / 180, H = (st.hour - 12) * Math.PI / 12, r = v.x.rad * 4, c = v.x.ctr; // Dammam, north = top of the plan
    const y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), n = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H); t.sun.position.set(c.x - Math.cos(d) * Math.sin(H) * r, c.y + Math.max(.04, y) * r, c.z - n * r); };
  const setMode = m => { const v = site.v3(); if (!v) return; const t = kit(v); st.mode = m; if (m !== 'mass') st.sun = false; t.grp.visible = m === 'mass'; for (const [a] of parts(v)) a.material = m === 'mass' ? t.mass : m === 'xray' ? t.ray : t.fill;
    t.line.color.set(m === 'mass' ? 0x33415c : window.theme?.c.line ?? 0x9cc2ff); t.line.opacity = m === 'mass' ? .55 : m === 'xray' ? .6 : .92; light(v); v.recut(); paintBar(); };
  const spread = k => { const v = site.v3(); if (!v) return; const x = v.x, G = window.THREE; st.k = k; for (const pr of parts(v)) { const g = pr[0].geometry; if (!g.boundingBox) g.computeBoundingBox(); const c = g.boundingBox.getCenter(new G.Vector3()); for (const o of pr) o.position.set((c.x - x.ctr.x) * k * .75, (c.y - x.base.min.y) * k * 1.5, (c.z - x.ctr.z) * k * .75); }
    x.bb = new G.Box3().setFromObject(x.g); x.far = 1 + k * .75; v.recut(); };
  const rise = async () => { const v = site.v3(); if (!v) return; const job = ++st.job; spread(0); paintBar(); const ps = parts(v).map(pr => { pr[0].geometry.computeBoundingBox(); return [pr, pr[0].geometry.boundingBox.min.y + pr[0].geometry.boundingBox.max.y]; }).sort((a, b) => a[1] - b[1]).map(a => a[0]), h = v.x.rad * .5, D = calm ? 0 : 4500, t0 = performance.now();
    if (!D) return; const step = () => { const live = site.v3() === v && st.job === job, t = live ? (performance.now() - t0) / D : 1; ps.forEach((pr, i) => { const q = Math.max(0, Math.min(1, (t * 1.25 - i / ps.length) * 4)); for (const o of pr) { o.visible = q > 0; o.position.y = h * Math.pow(1 - q, 3); } }); if (t < 1) requestAnimationFrame(step); }; step(); };
  let rec = null;
  const video = async () => { const v = site.v3(), cv = $('#pc3d'); if (!v || rec) return; const type = window.MediaRecorder && cv.captureStream && ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) return toast(tx('متصفحك لا يدعم تسجيل الفيديو', 'This browser cannot record video'));
    const chunks = [], id = cv.dataset.id, D = 8000, a0 = v.x.theta, G = window.THREE; v.x.scene.background = new G.Color(0x050c1c); rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 }); rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(r => rec.onstop = r); rec.start(500); toast(tx('جاري التسجيل… 8 ثوانٍ', 'Recording… 8 seconds')); paintBar(); const t0 = performance.now(); let ok = true;
    while (performance.now() - t0 < D) { if (site.v3() !== v || document.hidden) { ok = false; break; } v.x.turn(a0 + (performance.now() - t0) / D * Math.PI * 2); await new Promise(r => { const k = setTimeout(r, 200); requestAnimationFrame(() => { clearTimeout(k); r(); }); }); }
    if (rec.state !== 'inactive') rec.stop(); await done; rec = null; v.x.scene.background = null; paintBar(); if (!ok) return toast(tx('توقف التسجيل', 'Recording stopped')); const u = URL.createObjectURL(new Blob(chunks, { type })); save(u, `qaffas-${id}-360.${type.includes('mp4') ? 'mp4' : 'webm'}`); setTimeout(() => URL.revokeObjectURL(u), 60000); toast(tx('تم حفظ الفيديو', 'Video saved')); };
  const hourText = h => String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
  function paintBar() { const b = $('.m2'); if (!b) return; for (const m of ['line', 'mass', 'xray']) b.querySelector(`[data-p=${m}]`).setAttribute('aria-pressed', st.mode === m); b.querySelector('[data-p=sun]').setAttribute('aria-pressed', st.sun); b.querySelector('.sunr').hidden = !st.sun; b.querySelector('[data-p=season]').textContent = st.winter ? tx('شتاء', 'Winter') : tx('صيف', 'Summer'); b.querySelector('output').textContent = hourText(st.hour);
    const ex = b.querySelector('[data-p=explode]'), er = b.querySelector('.exr'); ex.setAttribute('aria-pressed', !er.hidden); er.querySelector('input').value = st.k * 100; b.querySelector('[data-p=video]').disabled = !!rec; }
  const bar = box => { Object.assign(st, { mode: 'line', sun: false, k: 0 }); st.job++; tools3 = null;
    const b = el('div', { class: 'mbar m2', role: 'toolbar', 'aria-label': tx('استوديو المجسم', 'Model studio') }, `<div class="grp"><button data-p="line">${tx('خطوط', 'Lines')}</button><button data-p="mass">${tx('كتلة', 'Mass')}</button><button data-p="xray">${tx('أشعة', 'X-ray')}</button></div><button data-p="sun">${tx('الشمس', 'Sun')}</button><button data-p="explode">${tx('تفكيك', 'Explode')}</button><button data-p="build">${tx('مراحل البناء', 'Build-up')}</button><button data-p="video">${tx('فيديو', 'Video')}</button><div class="row sunr" hidden><button data-p="season"></button><input type="range" min="7" max="17" step=".5" value="${st.hour}" aria-label="${tx('ساعة النهار', 'Hour of the day')}"><output></output><small>${tx('دراسة تقريبية لموقع الدمام، والشمال أعلى المسقط', 'Approximate, for Dammam; north is up in plan')}</small></div><div class="row exr" hidden><input type="range" min="0" max="100" value="0" aria-label="${tx('مقدار التفكيك', 'Explode amount')}"></div>`);
    box.append(b); b.querySelector('.sunr input').oninput = e => { st.hour = +e.target.value; light(site.v3()); paintBar(); }; b.querySelector('.exr input').oninput = e => { st.job++; parts(site.v3()).flat().forEach(o => o.visible = true); spread(e.target.value / 100); };
    b.onclick = e => { const k = e.target.closest('[data-p]')?.dataset.p; if (!k || !site.v3()) return; if (k === 'line' || k === 'mass' || k === 'xray') setMode(k); else if (k === 'season') { st.winter = !st.winter; light(site.v3()); paintBar(); } else if (k === 'sun') { if (st.sun) { st.sun = false; paintBar(); } else { setMode('mass'); st.sun = true; paintBar(); } } else if (k === 'explode') { const r = b.querySelector('.exr'); r.hidden = !r.hidden; st.job++; parts(site.v3()).flat().forEach(o => o.visible = true); spread(r.hidden ? 0 : .6); paintBar(); } else if (k === 'build') { b.querySelector('.exr').hidden = true; rise(); } else if (k === 'video') video(); };
    paintBar(); };
  // model tools need an open project: from the home page open the selected one first
  const withProject = async f => { if (!current()) { location.hash = ($('#wo').getAttribute('href') || '#work-d9').slice(1); for (let i = 0; i < 60 && !current(); i++) await wait(50); } await wait(60); const p = current(); if (p) f(p); };
  const withModel = f => withProject(async () => { for (let i = 0; i < 100 && !site.v3(); i++) await wait(50); if (!site.v3()) return toast(tx('المجسم غير متاح على هذا الجهاز', 'The model is not available on this device')); $('.mbox').scrollIntoView({ block: 'center', behavior: 'instant' }); f(); });
  const press3 = k => () => withModel(() => { const b = $(`.m2 [data-p=${k}]`); if (b.getAttribute('aria-pressed') !== 'true') b.click(); });

  /* ---------- 7–12 project page ---------- */
  const talk = p => { const s = window.speechSynthesis; if (!s) return toast(tx('القراءة الصوتية غير مدعومة هنا', 'Reading aloud is not supported here')); if (s.speaking) { s.cancel(); return; }
    const lang = L() ? 'en' : 'ar', voice = s.getVoices().find(v => v.lang.toLowerCase().startsWith(lang)); if (s.getVoices().length && !voice) return toast(tx('جهازك لا يحتوي صوتاً عربياً', 'No English voice on this device'));
    const say = p.d[L()].split(/(?<=[.؟!])\s+/), btn = $('[data-x=speak]'), on = v => { if (btn) { btn.setAttribute('aria-pressed', v); btn.textContent = v ? tx('إيقاف القراءة', 'Stop') : tx('استمع', 'Listen'); } }; [short(p) + '.', ...say].forEach((q, i, a) => { const u = new SpeechSynthesisUtterance(q); u.lang = L() ? 'en-US' : 'ar-SA'; if (voice) u.voice = voice; u.rate = .95; if (i === a.length - 1) u.onend = () => on(false); u.onerror = e => { on(false); if (!/cancel|interrupt/.test(e.error)) toast(tx('القراءة الصوتية غير متاحة على هذا الجهاز', 'Reading aloud is not available on this device')); }; s.speak(u); }); on(true); };
  window.speechSynthesis?.getVoices(); // the list loads in the background
  const cardOf = q => `<a class="work" href="#work-${q.id}"><div class="ph"><img src="${site.sm(q.imgs?.[0] || still(q.id))}" alt="" loading="lazy"></div><h3><span>${esc(short(q))}</span></h3><span class="kind">${esc(q.k[L()])}</span></a>`;
  // lightbox: click to zoom, drag to move, wheel for steps; thumbnails under it
  const lb = $('#lb'), li = lb.querySelector('img'), strip = el('div', { class: 'strip' }); lb.append(strip); let z = 1, zx = 0, zy = 0, dr = null, moved = false;
  const zset = (n, x, y) => { const r = li.getBoundingClientRect(), cx = r.left + r.width / 2 - zx, cy = r.top + r.height / 2 - zy, px = (x ?? cx) - cx, py = (y ?? cy) - cy; n = Math.max(1, Math.min(6, n)); zx = px - (px - zx) * n / z; zy = py - (py - zy) * n / z; z = n; if (z === 1) zx = zy = 0; pan(); };
  const pan = () => { const mx = li.offsetWidth * (z - 1) / 2, my = li.offsetHeight * (z - 1) / 2; zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy)); li.style.transform = z > 1 ? `translate(${zx}px,${zy}px) scale(${z})` : ''; lb.classList.toggle('zoomed', z > 1); };
  const fingers = new Map(); let pinch = 0;
  li.draggable = false;
  li.addEventListener('pointerdown', e => { fingers.set(e.pointerId, e); moved = false; dr = { x: e.clientX, y: e.clientY }; if (z > 1) li.setPointerCapture(e.pointerId); });
  li.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, e); if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zset(z * d / pinch, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); pinch = d; moved = true; return; } if (!dr) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; if (z > 1 && moved) { zx += dx; zy += dy; dr = { x: e.clientX, y: e.clientY }; pan(); } });
  for (const k of ['pointerup', 'pointercancel']) li.addEventListener(k, e => { fingers.delete(e.pointerId); pinch = 0; dr = null; });
  lb.addEventListener('click', e => { if (e.target === li) { e.stopImmediatePropagation(); if (!moved) zset(z > 1 ? 1 : 2.5, e.clientX, e.clientY); moved = false; } const b = e.target.closest('[data-n]'); if (b) { e.stopImmediatePropagation(); site.lb()[2](+b.dataset.n); } }, true);
  for (const k of ['touchstart', 'touchend']) lb.addEventListener(k, e => { if (z > 1 || e.touches.length > 1 || pinch) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  lb.addEventListener('wheel', e => { e.preventDefault(); zset(z * (e.deltaY > 0 ? .85 : 1.18), e.clientX, e.clientY); }, { passive: false });
  lb.addEventListener('close', () => { fingers.clear(); z = 1; zx = zy = 0; pan(); });
  new MutationObserver(() => { z = 1; zx = zy = 0; pan(); const [a, i] = site.lb(); strip.innerHTML = a.length > 1 ? a.map((m, j) => `<button data-n="${j}"${j === i ? ' class="on" aria-current="true"' : ''} aria-label="${j + 1}"><img src="${m.src}" alt=""></button>`).join('') : ''; strip.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }).observe(li, { attributes: true, attributeFilter: ['src'] });
  const prog = el('i', { class: 'prog', 'aria-hidden': 'true' }); document.body.append(prog); const tick = () => { const h = root.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; }; addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
  const free = e => !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !$('dialog[open]') && !$('body>.mbox') && $('#show').hidden;
  addEventListener('keydown', e => { if (!free(e)) return; if (e.key === '?' || e.key === '؟') { e.preventDefault(); DO.keys(); return; } const p = current(); if (!p || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault(); const d = (e.key === 'ArrowRight') === !!L() ? 1 : -1; location.hash = 'work-' + P[(P.indexOf(p) + d + P.length) % P.length].id; });
  addEventListener('hashchange', () => window.speechSynthesis?.cancel()); addEventListener('pagehide', () => window.speechSynthesis?.cancel());

  /* ---------- 13–18 browse ---------- */
  const toWorks = () => { if (!$('#pv').hidden) location.hash = 'all'; else $('#all').scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); };
  const flipFav = p => { site.fav.has(p.id) ? site.fav.delete(p.id) : site.fav.add(p.id); put('qFav', [...site.fav]); if (site.pick) { site.pick = null; } toast(site.fav.has(p.id) ? tx('أضيف للمفضلة', 'Added to favourites') : tx('أزيل من المفضلة', 'Removed from favourites')); site.redraw(); heart(p); };
  const heart = p => { const b = $('[data-x=fav]'); if (b) { const on = site.fav.has(p.id); b.textContent = (on ? '♥ ' : '♡ ') + tx('المفضلة', 'Favourite'); b.setAttribute('aria-pressed', on); } };
  const cmp = dialog('cmp', 'cmp'); let pair = ['d9', 'jish'];
  const compare = () => { const l = L(), opt = v => P.map(p => `<option value="${p.id}"${p.id === v ? ' selected' : ''}>${esc(short(p))}</option>`).join(''), Q = pair.map(id => P.find(p => p.id === id)), row = (n, f) => `<tr><th scope="row">${n}</th>${Q.map(p => `<td>${esc(f(p) || '—')}</td>`).join('')}</tr>`;
    cmp.innerHTML = head(tx('قارن مشروعين', 'Compare two projects')) + `<div class="db"><table><thead><tr><td></td>${pair.map((v, i) => `<th><select data-c2="${i}" aria-label="${tx('المشروع', 'Project')} ${i + 1}">${opt(v)}</select></th>`).join('')}</tr></thead><tbody><tr><th scope="row">${tx('الصورة', 'Image')}</th>${Q.map(p => `<td><img src="${p.imgs?.[0] || still(p.id)}" alt=""></td>`).join('')}</tr><tr><th scope="row">${tx('المجسم', 'Model')}</th>${Q.map(p => `<td><img src="${still(p.id)}" alt=""></td>`).join('')}</tr>${row(tx('النوع', 'Type'), p => p.k[l])}${row(tx('السنة', 'Year'), p => p.year)}${row(tx('الموقع', 'Location'), p => p.loc?.[l])}${row(tx('الفكرة', 'Idea'), p => p.d[l].split(/(?<=[.؟!])\s+/)[0])}<tr><td></td>${Q.map(p => `<td><a href="#work-${p.id}">${tx('افتح المشروع', 'Open project')}</a></td>`).join('')}</tr></tbody></table></div>`;
    cmp.querySelectorAll('select').forEach(s => s.onchange = () => { const i = +s.dataset.c2; pair[i] = s.value; compare(); cmp.querySelector(`[data-c2="${i}"]`).focus(); }); cmp.querySelectorAll('a').forEach(a => a.onclick = () => cmp.close()); if (!cmp.open) cmp.showModal(); };
  const random = () => { const now = current(), left = P.filter(p => p !== now && !seen.has(p.id)), from = left.length ? left : P.filter(p => p !== now); location.hash = 'work-' + from[Math.floor(Math.random() * from.length)].id; };
  const SORT = [['def', 'ترتيبي', 'My order'], ['new', 'الأحدث', 'Newest'], ['old', 'الأقدم', 'Oldest'], ['az', 'بالاسم', 'By name']];
  const fbar = () => { let b = $('#fbar'); if (!b) { b = el('div', { id: 'fbar', class: 'fbar' }); $('#filters').after(b); }
    b.innerHTML = `<label>${tx('الترتيب', 'Sort')} <select>${SORT.map(s => `<option value="${s[0]}"${site.sort === s[0] ? ' selected' : ''}>${s[1 + L()]}</option>`).join('')}</select></label><button data-b="models" aria-pressed="${!!site.m3}">${tx('المجسمات', 'Models')}</button><button data-b="compare">${tx('قارن', 'Compare')}</button><button data-b="random">${tx('فاجئني', 'Surprise me')}</button>${site.fav.size ? `<button data-b="sharefav">${tx('شارك المفضلة', 'Share favourites')}</button>` : ''}<span>${tx(`شاهدت ${seen.size} من ${P.length}`, `Seen ${seen.size} of ${P.length}`)}</span>`;
    b.querySelector('select').onchange = e => { site.sort = e.target.value; site.redraw(); $('#fbar select').focus(); }; b.onclick = e => { const k = e.target.closest('[data-b]')?.dataset.b; if (k === 'models') { site.m3 = !site.m3; site.redraw(); $('[data-b=models]').focus(); } else if (k) DO[k](); };
    for (const a of $$('#works .work')) { const id = a.hash.slice(6), s = (site.fav.has(id) ? '<b>♥</b>' : '') + (seen.has(id) ? `<b title="${tx('شاهدته', 'Seen')}">✓</b>` : ''); if (s) a.querySelector('.ph').append(el('span', { class: 'bd' }, s)); } };

  /* ---------- 19–24 display ---------- */
  const ACC = [['أزرق', 'Blue'], ['ذهبي', 'Gold'], ['أخضر', 'Green'], ['وردي', 'Pink']], FZ = [['عادي', 'Normal'], ['كبير', 'Large'], ['أكبر', 'Larger']];
  const apply = () => { root.dataset.fz = pref.fz; root.dataset.acc = pref.acc; root.classList.toggle('con', !!pref.con); root.classList.toggle('lite', !!pref.lite); site.off = !!pref.lite; put('qPref', pref); dispatchEvent(new Event('resize')); };
  const keys = dialog('keys', 'sh');
  /* ---------- 25–30 share ---------- */
  const STOPS = [['top', 'هلا! هذه جولة سريعة من سبع محطات.', 'Hi! A quick tour in seven stops.'], ['work', 'مشاريعي المختارة: انزل، والمجسم يتغيّر مع كل مشروع.', 'Selected work: scroll and the model changes with each project.'], ['all', 'كل المشاريع مع التصفية والترتيب والمقارنة.', 'Every project, with filters, sorting and comparison.'], ['about', 'نبذة عنّي وما أهتم به.', 'About me and what I care about.'], ['exp', 'خبرتي ودراستي ومشاريعي الريادية.', 'Experience, studies and my ventures.'], ['moments', 'محطات مميزة: مجسمات ومعارض وزيارات.', 'Key moments: models, exhibitions and visits.'], ['contact', 'وهنا نتواصل. شكراً لوقتك!', 'And here is how to reach me. Thanks for your time!']];
  const gd = el('div', { class: 'gd', role: 'region', hidden: '' }); document.body.append(gd); let gi = 0;
  const stop = i => { gi = i; const s = STOPS[i], n = $('#' + s[0]); gd.setAttribute('aria-label', tx('جولة إرشادية', 'Guided tour')); gd.innerHTML = `<small>${i + 1} / ${STOPS.length}</small><p aria-live="polite">${s[1 + L()]}</p><div>${i ? `<button data-g="-1">${tx('السابق', 'Back')}</button>` : ''}<button class="go" data-g="1">${i === STOPS.length - 1 ? tx('إنهاء', 'Finish') : tx('التالي', 'Next')}</button><button data-g="x">${tx('إغلاق', 'Close')}</button></div>`; gd.hidden = false; n.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); gd.querySelector('.go').focus({ preventScroll: true }); };
  const endGuide = () => gd.hidden = true; gd.onclick = e => { const k = e.target.closest('[data-g]')?.dataset.g; if (!k) return; if (k === 'x' || gi + +k >= STOPS.length) endGuide(); else stop(gi + +k); }; addEventListener('hashchange', () => { if (/^#work-/.test(location.hash)) endGuide(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !gd.hidden) endGuide(); });
  const book = el('div', { id: 'book' }); document.body.append(book);
  const booklet = async () => { toast(tx('نجهّز الكتيّب…', 'Preparing the booklet…')); const l = L(); book.innerHTML = `<div class="sheet cov"><img src="favicon.svg" alt=""><h1>${l ? 'Abdullah Al-Qaffas' : 'عبدالله القفاص'}</h1><p>${l ? 'Architecture portfolio' : 'بورتفوليو معماري'}</p><ol>${P.map(p => `<li>${esc(short(p))}${p.year ? ` <small>${p.year}</small>` : ''}</li>`).join('')}</ol><figure><img src="img/qr/home.svg" alt=""><figcaption dir="ltr">qaffas.pages.dev/portfolio</figcaption></figure></div>` + P.map(p => `<div class="sheet">${window.extras.sheet(p)}</div>`).join('');
    await Promise.all([...book.querySelectorAll('img')].map(i => i.decode().catch(() => { }))); root.classList.add('bookon'); const d = document.title; document.title = 'qaffas-portfolio'; print(); document.title = d; };
  addEventListener('afterprint', () => { root.classList.remove('bookon'); book.innerHTML = ''; });
  const card = dialog('card', 'sh card');
  const vcf = () => { const u = URL.createObjectURL(new Blob([['BEGIN:VCARD', 'VERSION:3.0', 'N:القفاص;عبدالله;;;', 'FN:عبدالله القفاص', 'NICKNAME:Abdullah Al-Qaffas', 'TITLE:طالب عمارة', 'ORG:جامعة الإمام عبدالرحمن بن فيصل', 'URL:' + base, 'URL:https://www.linkedin.com/in/abdullah-al-qaffas-2a471a1ba/', 'X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/arch.qaffas/', 'END:VCARD'].join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' })); save(u, 'abdullah-al-qaffas.vcf'); setTimeout(() => URL.revokeObjectURL(u), 9000); };
  const last = get('qLast', null);

  const cycle = (k, n) => () => { pref[k] = (pref[k] + 1) % n; apply(); };
  const DO = {
    mass: press3('mass'), xray: press3('xray'), sun: press3('sun'), explode: press3('explode'), build: () => withModel(() => $('.m2 [data-p=build]').click()), video: () => withModel(video),
    speak: () => withProject(talk), similar: () => withProject(() => $('.sim')?.scrollIntoView({ block: 'center', behavior: 'instant' })), zoomin: () => withProject(() => { $('#pvw .heroimg img')?.click(); setTimeout(() => zset(2.5), 250); }), strip: () => withProject(() => $('#pvw .heroimg img')?.click()),
    progress: () => { scrollTo({ top: root.scrollHeight / 2, behavior: calm ? 'instant' : 'smooth' }); }, arrows: () => withProject(p => location.hash = 'work-' + P[(P.indexOf(p) + 1) % P.length].id),
    fav: () => { if (current()) flipFav(current()); else if (site.fav.size) { site.setCat('fav'); toWorks(); } else toast(tx('افتح مشروعاً واضغط «المفضلة»', 'Open a project and press “Favourite”')); }, compare, sort: () => { toWorks(); setTimeout(() => $('#fbar select').focus({ preventScroll: true }), 300); }, models: () => { site.m3 = !site.m3; site.redraw(); toWorks(); }, random, seen: toWorks,
    fz: cycle('fz', 3), acc: cycle('acc', 4), con: cycle('con', 2), lite: cycle('lite', 2), calm: () => { pref.calm = pref.calm ? 0 : 1; put('qPref', pref); location.reload(); },
    keys: () => { const R = [['Ctrl K  /', tx('بحث سريع', 'Quick search')], ['?', tx('هذه القائمة', 'This list')], ['← →', tx('المشروع السابق والتالي، أو الصور', 'Previous and next project, or images')], ['Space', tx('تشغيل وإيقاف العرض التقديمي', 'Play or pause the slideshow')], ['Esc', tx('إغلاق أي نافذة', 'Close any window')]]; keys.innerHTML = head(tx('اختصارات اللوحة', 'Keyboard shortcuts')) + `<div class="db"><dl class="kd">${R.map(r => `<dt dir="ltr">${r[0].split('  ').map(k => `<kbd>${k}</kbd>`).join(' ')}</dt><dd>${r[1]}</dd>`).join('')}</dl></div>`; keys.showModal(); },
    guide: () => { if ($('#pv').hidden) stop(0); else { location.hash = 'top'; setTimeout(() => stop(0), 200); } }, resume: () => { const p = last && P.find(q => q.id === last); if (p) location.hash = 'work-' + p.id; else toast(tx('لا يوجد مشروع سابق بعد', 'Nothing to return to yet')); }, book: booklet,
    sharefav: () => { if (!site.fav.size) return DO.fav(); const u = new URL(base); u.searchParams.set('pick', [...site.fav].join('.')); if (L()) u.searchParams.set('lang', 'en'); copy(u.href, tx('تم نسخ رابط مختاراتك', 'Link to your picks copied')); },
    card: () => { card.innerHTML = head(tx('عبدالله القفاص', 'Abdullah Al-Qaffas')) + `<div class="shb"><p>${tx('طالب عمارة · جامعة الإمام عبدالرحمن بن فيصل', 'Architecture student · Imam Abdulrahman Bin Faisal University')}</p><img src="img/qr/home.svg" alt="QR" width="230" height="230"><p dir="ltr">qaffas.pages.dev/portfolio</p><div class="shl"><button data-v>${tx('احفظ جهة الاتصال', 'Save contact')}</button><a href="https://www.instagram.com/arch.qaffas/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/abdullah-al-qaffas-2a471a1ba/" target="_blank" rel="noopener">LinkedIn</a></div></div>`; card.querySelector('[data-v]').onclick = vcf; card.showModal(); }, vcard: vcf
  };

  /* ---------- the panel ---------- */
  const panel = dialog('panel', 'panel'); let tab = 0;
  const state = k => k === 'fz' ? FZ[pref.fz][L()] : k === 'acc' ? ACC[pref.acc][L()] : ['con', 'calm', 'lite'].includes(k) ? (pref[k] ? tx('مفعّل', 'On') : tx('متوقف', 'Off')) : k === 'fav' ? site.fav.size || '' : k === 'seen' ? seen.size + '/' + P.length : '';
  const stays = ['fz', 'acc', 'con', 'lite', 'vcard', 'sharefav'];
  const drawPanel = () => { const l = L(), g = GROUPS[tab]; panel.innerHTML = head(tx('أدوات الموقع', 'Site tools')) + `<div class="ptabs" role="tablist">${GROUPS.map((x, i) => `<button role="tab" id="pt${i}" aria-selected="${i === tab}" tabindex="${i === tab ? 0 : -1}" data-tab="${i}">${x[l]}</button>`).join('')}</div><ol class="plist" role="tabpanel" aria-labelledby="pt${tab}" start="${tab * 6 + 1}">${g[2].map((f, i) => `<li><button data-do="${f[0]}"><small>${String(tab * 6 + i + 1).padStart(2, '0')}</small><span><b>${f[1 + l]}</b><i>${f[3 + l]}</i></span><em>${state(f[0])}</em></button></li>`).join('')}</ol>`; panel.querySelector('[role=tab][aria-selected=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); };
  panel.addEventListener('click', e => { const t = e.target.closest('[data-tab]'), d = e.target.closest('[data-do]'); if (t) { tab = +t.dataset.tab; drawPanel(); $('#pt' + tab).focus(); } else if (d) { const k = d.dataset.do; if (stays.includes(k)) { DO[k](); drawPanel(); panel.querySelector(`[data-do=${k}]`).focus(); } else { panel.close(); DO[k](); } } });
  panel.addEventListener('keydown', e => { if (e.target.dataset.tab === undefined || !/^Arrow(Left|Right)$/.test(e.key)) return; tab = (tab + ((e.key === 'ArrowRight') === !!L() ? 1 : -1) + 5) % 5; drawPanel(); $('#pt' + tab).focus(); });
  const pb = el('button', { class: 'tbtn sbtn', id: 'pb', type: 'button' }, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>'); $('.tools').insertBefore(pb, $('#lang')); pb.onclick = () => { drawPanel(); panel.showModal(); };

  window.plus = { DO, GROUPS,
    items: () => GROUPS.flatMap(g => g[2]).map(f => ({ k: 'action', n: f[1 + L()], s: f[3 + L()], q: f.slice(1).join(' '), f: DO[f[0]] })),
    home() { pb.setAttribute('aria-label', tx('أدوات الموقع', 'Site tools')); pb.title = tx('أدوات الموقع', 'Site tools'); fbar(); if (!gd.hidden) stop(gi); },
    project(p) { seen.add(p.id); put('qSeen', [...seen]); put('qLast', p.id); const box = $('#pvw .mbox'); if (box && !box.querySelector('.m2')) bar(box);
      const sd = $('#pvw .side'); if (!sd.querySelector('.px')) { const x = el('div', { class: 'px' }, `<button data-x="fav"></button><button data-x="speak" aria-pressed="false">${tx('استمع', 'Listen')}</button>`); sd.append(x); x.onclick = e => { const k = e.target.closest('[data-x]')?.dataset.x; if (k === 'fav') flipFav(p); else if (k) talk(p); }; heart(p);
        const m = P.filter(q => q.cat === p.cat && q !== p).slice(0, 3); if (m.length) $('#pvw .next').before(el('section', { class: 'sim' }, `<h2>${tx('مشاريع مشابهة', 'Similar projects')}</h2><div class="works">${m.map(cardOf).join('')}</div>`)); }
      tick(); } };
  apply();
  const pick = valid((new URLSearchParams(location.search).get('pick') || '').split('.')); if (pick.length) { site.pick = new Set(pick); site.setCat('fav'); if ($('#pv').hidden) setTimeout(() => $('#all').scrollIntoView({ behavior: 'instant' }), 60); }
  window.plus.home(); const now = current(); if (now) window.plus.project(now); tick();
  // offer to continue, once per visit
  try { const p = !now && !pick.length && !location.hash && last && P.find(q => q.id === last); if (p && !sessionStorage.qR) { const b = el('div', { class: 'res' }, `<span>${tx('أكمل من حيث توقفت؟', 'Pick up where you left off?')}</span><button data-r="1">${esc(short(p))}</button><button data-r="0" aria-label="${tx('إغلاق', 'Close')}">✕</button>`); document.body.append(b); b.onclick = e => { const r = e.target.closest('[data-r]'); if (!r) return; b.remove(); if (r.dataset.r === '1') location.hash = 'work-' + p.id; }; setTimeout(() => b.remove(), 12000); addEventListener('hashchange', () => b.remove(), { once: true }); } sessionStorage.qR = 1; } catch { }
})();

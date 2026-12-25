/* أربع هويات لونية للموقع: ليلي (الأصل)، طين نجد، لوحة معمارية، مغرب الخبر.
   نعيد تلوين نفس ملفات CSS بدل نسخها، ونرسل ألوان الجزيئات والمجسم عبر theme.c. الاختيار محفوظ في qTheme. */
(() => {
  const S = {
    night: { c: { lo: [.2, .46, 1], hi: [.84, .93, 1], ln: [.36, .62, 1], ink: 0, line: 0x9cc2ff, fill: 0x040a18, edge: 0xffffff, ring: 0x2f5fb8 }, bar: '#010103' },
    clay: { c: { lo: [.86, .36, .14], hi: [1, .88, .66], ln: [1, .6, .3], ink: 0, line: 0xf0b878, fill: 0x1c0d07, edge: 0xffffff, ring: 0x9a4a20 }, bar: '#1d0d07', font: 'El+Messiri:wght@500;600&family=Tajawal:wght@400;500;700',
      map: (h, s, l) => l < .2 ? [17, .5, l * 1.25 + .035] : s < .3 ? [30, .28, l + .04] : [l > .8 ? 38 : 30, l > .8 ? .7 : .75, l],
      css: ':root{--bg:#1d0d07;--ink:#fdeed6;--mute:#d3b594;--dim:#bd9d7c}body::before{background:radial-gradient(90% 70% at 30% 78%,#6b2a12 0,#38160a 45%,#1d0d07 85%)}html body{font-family:Tajawal,"Readex Pro",sans-serif}h1,h2,h3,.wheel button,.xl button{font-family:"El Messiri","Readex Pro",sans-serif;font-weight:600}.hero::after{content:"";position:absolute;inset:auto 0 0;height:22px;background:conic-gradient(from 135deg at 50% 0,#e9a55a 90deg,#0000 0) 50% 0/22px 22px}.hero .clock{bottom:40px}img[src*="-3d."]{filter:hue-rotate(170deg) saturate(.9)}' },
    paper: { c: { lo: [.05, .14, .42], hi: [.02, .07, .25], ln: [.12, .25, .6], ink: 1, line: 0x0f2f86, fill: 0xf4f7fb, edge: 0xd8341f, ring: 0x8fa6d6 }, bar: '#fbfcfd', font: 'IBM+Plex+Sans+Arabic:wght@400;500;700',
      map: (h, s, l) => [218, l > .6 && l < .9 ? .75 : .55, l > .9 ? .13 : l > .6 ? .36 : l > .3 ? .42 : .985 - l * .25],
      css: ':root{color-scheme:light;--bg:#fbfcfd;--navy:#e4ebf6;--ink:#0c1a3a;--mute:#46557a;--dim:#5b688a;--blue:#c92f1b;--btn:#0f2f86;--btnInk:#fff}body::before{background:linear-gradient(#0f2f8612 1px,#0000 1px) 0 0/40px 40px,linear-gradient(90deg,#0f2f8612 1px,#0000 1px) 0 0/40px 40px,#fbfcfd}html body{font-family:"IBM Plex Sans Arabic","Readex Pro",sans-serif}h1,h2,h3{font-weight:700}.pill{background:#fffffff0;box-shadow:none;border-color:#0f2f86}.top.sc{background:linear-gradient(#fbfcfd,#fbfcfd00)}.logo path[fill="#fff"]{fill:#0c1a3a}img[src*="-3d."]{filter:invert(1) hue-rotate(180deg)}.lb,.lb .ct,.show{color:#fff}.lb::backdrop,.show{background:#0b1226f2}.lb{background:none}' },
    dusk: { c: { lo: [.96, .32, .28], hi: [1, .9, .72], ln: [1, .55, .4], ink: 0, line: 0xffb59a, fill: 0x062a33, edge: 0xffffff, ring: 0x2f7c88 }, bar: '#04222b', font: 'Alexandria:wght@400;500;700',
      map: (h, s, l) => l < .2 ? [188, .7, l * 1.2 + .03] : s < .3 ? [185, .16, l + .08] : [l > .8 ? 40 : 14, .95, Math.max(l, .62)],
      css: ':root{--bg:#04222b;--ink:#fff6e9;--mute:#c5d6d6;--dim:#a5bdbf}body::before{background:linear-gradient(#03191f 0,#07343f 48%,#1f5560 72%,#a35848 100%)}html body{font-family:Alexandria,"Readex Pro",sans-serif}h1,h2,h3{font-weight:700}img[src*="-3d."]{filter:hue-rotate(-28deg)}' } };
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; return [0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const rgb = (h, s, l) => { l = Math.min(1, l); const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
  const paint = (css, map) => css.replace(/#([0-9a-f]{6})\b/gi, (m, x) => 'rgb(' + rgb(...map(...hsl(...[0, 2, 4].map(i => parseInt(x.substr(i, 2), 16))))) + ')').replace(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/g, (m, r, g, b, a) => 'rgba(' + rgb(...map(...hsl(+r, +g, +b))) + ',' + a + ')');
  const inline = document.querySelector('style').textContent.replace(/@font-face\{[^}]*\}/g, ''); let files = null, run = 0;
  const api = window.theme = { list: Object.keys(S), id: 'night', c: S.night.c,
    async set(id) {
      if (!S[id]) id = 'night'; const t = S[id], me = ++run; try { localStorage.setItem('qTheme', id); } catch { }
      if (id !== 'night') {
        files ??= Promise.all(['js/plus.css', 'js/more.css'].map(u => fetch(u).then(r => r.ok ? r.text() : '').catch(() => ''))); const f = await files; if (me !== run) return;
        if (!document.getElementById('tf-' + id)) document.head.insertAdjacentHTML('beforeend', `<link id="tf-${id}" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${t.font}&display=swap">`);
        let e = document.getElementById('themecss'); if (!e) { e = document.createElement('style'); e.id = 'themecss'; } e.textContent = paint([inline, ...f].join('\n'), t.map) + t.css; document.head.append(e);
      } else document.getElementById('themecss')?.remove();
      api.id = id; api.c = t.c; document.documentElement.dataset.theme = id; document.querySelector('meta[name=theme-color]').content = t.bar; dispatchEvent(new Event('theme'));
    } };
  let id = 'night'; try { id = localStorage.getItem('qTheme') || id; } catch { } if (id !== 'night') api.set(id);
})();

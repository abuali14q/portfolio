/* Google Analytics — على المواقع المنشورة فقط، وليس على localhost.
   الصفحة تغيّر المشروع عبر الـ hash، فنرسل فتح كل مشروع وضغطات الأزرار كأحداث. */
(() => {
  const ID = 'G-SKNFJV43TY';
  if (!/(^|\.)(pages\.dev|netlify\.app)$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', ID);
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.appendChild(s);
  const project = () => { const m = location.hash.match(/^#work-([\w-]+)$/); if (m) gtag('event', 'view_project', { project: m[1] }); };
  project(); addEventListener('hashchange', project);
  addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('a,button'); if (!b) return;
    const name = (b.getAttribute('aria-label') || b.textContent || b.id).trim().replace(/\s+/g, ' ').slice(0, 60);
    if (name) gtag('event', 'press', { button: name, page: location.pathname });
  }, true);
})();

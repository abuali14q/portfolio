# portfolio

موقع أعمال عبدالله القفاص. مجلد `portfolio/` هو نفس المسار المنشور على `qaffas.pages.dev/portfolio`.

- النسخة مأخوذة من الموقع المنشور في 24 ديسمبر 2026، وفوقها المجسمات الحقيقية لأربعة مشاريع (الجش، مدار، المسرح، المسجد). ملفات إعدادات Cloudflare غير موجودة هنا.
- `portfolio/js/real.js` يقرأ المجسمات من `portfolio/model/`.
- `tools/build-models.mjs` يولّد ملفات `model/` من ملف `model.bin` لكل جولة: `npm i meshoptimizer` ثم `node tools/build-models.mjs <مجلد فيه theater/model.bin وغيره> portfolio/model`.
- للتجربة محلياً: `python3 -m http.server` ثم افتح `/portfolio/`.

# portfolio

موقع أعمال عبدالله القفاص. مجلد `site/portfolio/` هو نفس المسار المنشور على `qaffas.pages.dev/portfolio`.

- النسخة مأخوذة من الموقع المنشور في 24 ديسمبر 2026، وفوقها المجسمات الحقيقية لأربعة مشاريع (الجش، مدار، المسرح، المسجد). ملفات إعدادات Cloudflare غير موجودة هنا.
- `site/portfolio/js/real.js` يقرأ المجسمات من `site/portfolio/model/`.
- `tools/build-models.mjs` يولّد ملفات `model/` من ملف `model.bin` لكل جولة: `npm i meshoptimizer` ثم `node tools/build-models.mjs <مجلد فيه theater/model.bin وغيره> portfolio/model`.
- للتجربة محلياً: `python3 -m http.server` ثم افتح `/portfolio/`.
- الجزيئات: `*-points.bin` فيها النقاط بتظليلها ومعها كتلة مخفية تحجب اللي ورا الجدران (`tools/cloud.mjs`). رويال ويف له سكربته `tools/royal-wave.mjs`، وياخذ `rw.json` من `tools/export-structure.js`.
- `site/portfolio/js/theme.js` الهويات اللونية الأربع، و`site/portfolio/js/more.js` الإضافات (قبل وبعد، وراء المشروع، تدوير الجزيئات…).
- الخط العربي مضمّن داخل الصفحات، ونسخته في `site/portfolio/lib/fonts/`.
- `site/_headers` لمدة التخزين المؤقت في Cloudflare. لو عندك ملف بنفس الاسم في مصدرك ادمجهم ولا تستبدله.
- `site/portfolio/sw.js` يشغّل الموقع بدون إنترنت. غيّر الرقم في `qaffas-v1` لو احتجت تمسح النسخ المحفوظة عند الزوار.
- واجهة الفندق وتوهّج الجزيئات من النسخة المنشورة في 25 ديسمبر، مدموجة هنا مع بقية التحسينات.

## النشر

    npx wrangler pages deploy site --project-name qaffas-portfolio --branch main

مهم: مجلد `site` هو اللي ينرفع، والموقع داخله في `portfolio`، لأن qaffas.pages.dev يقرأ الملفات من هذا المسار. ولو انرفع مجلد `portfolio` لحاله، `site/portfolio/_redirects` يخلّي الروابط تشتغل.
- `site/portfolio/2/` النسخة الثانية (خزانة المجسمات): `core.js` الراسم والأصوات، و`cabinet.js` البابان والرفوف، و`hero.js` و`desk.js` و`tools.js` الأقسام، و`app.js` الباقي، و`tour.js` الجولة بالسيارة والطيارة (`tour.html`)، و`projects.js` مشاريع هذي النسخة وصورها ومكان الصورة الشخصية (`PHOTO`)، و`builders.js` مجسمات الشرفة والمنارة وكلمة Soon. باقي المحتوى يُقرأ من `site/portfolio/js/data.js` نفسه. الفيزياء من Matter.js (رخصة MIT).

# سجل التغييرات / Changelog

## 1.0.1 — صور بانر حقيقية للصفحة الرئيسية + تغيير الاسم لسلة / Real hero banner photos + renamed for Salla

- تغيير الاسم لسلة: اسم الثيم في سلة أصبح «عنبر» (Anbar) بدلاً من «مهابة» (Mahaba)، لأن شروط سلة تمنع استخدام اسم الثيم نفسه على منصة أخرى (الاسم القديم مستخدم في نسخة زد). تغيّر الاسم في `twilight.json` وعناوين أقسام الثيم الخاصة وREADME؛ معرّفات الأقسام والإعدادات كما هي، فلا يتأثر أي متجر مثبّت عليه الثيم.
- Renamed for Salla: the theme is now «عنبر» (Anbar), was «مهابة» (Mahaba) — Salla does not allow a theme name that is used on another platform (the old name is the Zid version's). Name changed in `twilight.json`, the theme's own section titles and the README; section and setting ids are unchanged.
- README: معلومات الدعم الفني (البريد، الموقع، الجوال وواتساب، صفحة الشرح) والسعر / support info and price.

- البنر الأول في الصفحة الرئيسية يعرض صورة حقيقية مرفقة داخل ملفات الثيم (`app/assets/hero/hero-banner.jpg` ونسخة مقصوصة للجوال `hero-banner-m.jpg`) يجمعها Vite مع الثيم — بدون روابط خارجية.
- خيار جديد في البنر: «إظهار صورة الثيم عند عدم رفع صورة» (مفعّل افتراضياً). عند رفع صورتك تظهر صورتك بدلاً منها.
- مع صورة الثيم يوضع النص في الجهة اليسرى الفارغة من الصورة على الشاشات الكبيرة.
- The first home banner shows a real photo bundled inside the theme (`app/assets/hero/hero-banner.jpg`, plus a mobile crop `hero-banner-m.jpg`) — no external URLs.
- New banner switch "Use the theme's photo when no image is uploaded" (on by default); an uploaded image always replaces it.
- With the theme photo, the text sits in the photo's empty left side on wide screens.

## 1.0.0 — الإصدار الأول / First release

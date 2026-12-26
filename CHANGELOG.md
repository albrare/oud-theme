# سجل التغييرات / Changelog

## 1.0.2 — تحسينات قبل الرفع / Polish before upload

- روابط الدعم: `support_url` في `twilight.json` وجدول الدعم في README يشيران الآن إلى صفحة الشرح https://albarari-themes-docs.pages.dev/oud/، وأُزيل رابط الموقع القديم؛ الجوال وواتساب 0530909028.
- صورة البنر صورة توضيحية (مولّدة)، فصار وصفها «صورة توضيحية»: صُحّح وصفها في الإعدادات وREADME وسجل التغييرات، ونص بديل (alt) خاص بها بالعربية والإنجليزية من `blocks.theme.hero_demo_alt`.
- فُحص العرض على الجوال بعرض 390 و320 بكسل: لا تمرير أفقي.

- Support links: `support_url` in `twilight.json` and the README support table now point to https://albarari-themes-docs.pages.dev/oud/; the old website link was removed; phone & WhatsApp 0530909028.
- The hero banner is an illustrative (generated) image, now described as such: wording fixed in the settings, README and changelog, and it has its own AR/EN alt text (`blocks.theme.hero_demo_alt`).
- Checked on phones at 390 px and 320 px wide: no sideways scroll.

## 1.0.1 — صور بانر توضيحية للصفحة الرئيسية + تغيير الاسم لسلة / Illustrative hero banner images + renamed for Salla

- تغيير الاسم لسلة: اسم الثيم في سلة أصبح «عنبر» (Anbar) بدلاً من «مهابة» (Mahaba)، لأن شروط سلة تمنع استخدام اسم الثيم نفسه على منصة أخرى (الاسم القديم مستخدم في نسخة زد). تغيّر الاسم في `twilight.json` وعناوين أقسام الثيم الخاصة وREADME؛ معرّفات الأقسام والإعدادات كما هي، فلا يتأثر أي متجر مثبّت عليه الثيم.
- Renamed for Salla: the theme is now «عنبر» (Anbar), was «مهابة» (Mahaba) — Salla does not allow a theme name that is used on another platform (the old name is the Zid version's). Name changed in `twilight.json`, the theme's own section titles and the README; section and setting ids are unchanged.
- README: معلومات الدعم الفني (البريد، الموقع، الجوال وواتساب، صفحة الشرح) والسعر / support info and price.

- البنر الأول في الصفحة الرئيسية يعرض صورة توضيحية مرفقة داخل ملفات الثيم (`app/assets/hero/hero-banner.jpg` ونسخة مقصوصة للجوال `hero-banner-m.jpg`) يجمعها Vite مع الثيم — بدون روابط خارجية.
- خيار جديد في البنر: «إظهار صورة الثيم عند عدم رفع صورة» (مفعّل افتراضياً). عند رفع صورتك تظهر صورتك بدلاً منها.
- مع صورة الثيم يوضع النص في الجهة اليسرى الفارغة من الصورة على الشاشات الكبيرة.
- The first home banner shows an illustrative image bundled inside the theme (`app/assets/hero/hero-banner.jpg`, plus a mobile crop `hero-banner-m.jpg`) — no external URLs.
- New banner switch "Use the theme's image when no image is uploaded" (on by default); an uploaded image always replaces it.
- With the theme image, the text sits in the image's empty left side on wide screens.

## 1.0.0 — الإصدار الأول / First release

# نقل الموقع من Cloudflare Pages إلى Workers (شرط ترقية Astro 7)

الإصدار الحالي من `@astrojs/cloudflare` (14.x، المطلوب لـ Astro 7) يُخرج **Worker** (`dist/server/wrangler.json`) بدل Pages Functions.
نشره على مشروع Pages يعطي **404** (جُرّب). لذلك يُنقل النشر إلى **Workers (Workers Builds)** من نفس المستودع.

الكود جاهز: Astro 7.5 + adapter 14، والأسرار تُقرأ من `cloudflare:workers` (`src/lib/runtime-env.ts`)، و`wrangler.jsonc` يحدد
اسم الـ Worker `vacanthr-site` وربط `SESSION` (KV للجلسات). المتحقَّق منه محليًا على workerd: `npm run build` ثم `wrangler deploy --dry-run`،
وتشغيل `wrangler dev` (كل الصفحات 200)، وقراءة سر بـ `--var`، واختبارات `npm test` و`npm run test:e2e`.

> الخطوات 1–5 **لا تمس الموقع الفعلي** (الدومين يبقى على Pages). الخطوة 6 هي التحويل، ولها خطة رجوع.

## 1) إنشاء الـ Worker من المستودع
Cloudflare ← **Workers & Pages** ← **Create** ← **Import a repository** (GitHub) ← `mostafaalseadawy1990/vacantHR`.
- اسم المشروع: **vacanthr-site** (يجب أن يطابق `name` في `wrangler.jsonc`).
- Production branch: `main`.
- **Build command:** `npm ci && npm run build`
- **Deploy command:** `npx wrangler deploy`
- فعّل **Builds for non-production branches** لتحصل على رابط معاينة لكل Pull Request.

## 2) متغيرات وقت البناء (Build variables)
Settings ← **Build** ← Variables:
| المتغير | القيمة |
|---|---|
| `PUBLIC_SUPABASE_URL` | نفس قيمة مشروع Pages |
| `PUBLIC_SUPABASE_ANON_KEY` | نفس قيمة مشروع Pages |
| `NODE_VERSION` | `22` |

> قيم `PUBLIC_*` تُدمج في الكود وقت البناء. أضفها أيضًا لبيئة المعاينة (non-production) إن أردت معاينات تعرض بيانات حقيقية.

## 3) متغيرات وأسرار وقت التشغيل (Runtime)
Settings ← **Variables and secrets**. انسخها من مشروع Pages القديم (الأسرار بنوع **Secret**):
`RESEND_API_KEY`، `EMAIL_FROM`، `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID` (اختياري)، `META_PIXEL_ID`، `META_CAPI_TOKEN`،
`META_TEST_EVENT_CODE` (اختياري/مؤقت)، `IMAGE_RESIZE`، `SUPABASE_IMAGE_TRANSFORM`.
راجع `docs/env-vars.md` لوظيفة كل متغير.

## 4) ربط KV للجلسات
ربط `SESSION` معرَّف في `wrangler.jsonc` ويُنشأ تلقائيًا عند أول `wrangler deploy`. تأكد في Settings ← **Bindings** أنه ظاهر
(`SESSION` ← KV namespace). لا حاجة لمعرّف يدوي.

## 5) اختبار على رابط `workers.dev` (قبل التحويل)
افتح `https://vacanthr-site.<حسابك>.workers.dev` وتأكد من:
- [ ] الرئيسية، `/blog`، `/pricing`، `/glossary`، `/solutions/factories`، `/hrm-saas`.
- [ ] صفحة غير موجودة ترجع **404** وليس خطأ.
- [ ] فورم **التواصل**: يصل لصفحة الشكر ويصلك إشعار تيليجرام/إيميل.
- [ ] تسجيل الدخول (مرشح وأدمن) واستمرار الجلسة بعد التحديث.
- [ ] رفع صورة/ملف من لوحة الإدارة، وتحميل ملف Word من `/jd-templates`.
- [ ] `/sitemap.xml` و`/rss.xml` و`/robots.txt`.
- [ ] الصور عبر `/img/...` (وتصغير الصور إن فعّلت `IMAGE_RESIZE`).

## 6) التحويل (الدومين)
نفّذه في وقت هادئ:
1. في مشروع **Pages** (`vacanthr`) ← Custom domains: أزل `vacanthr.com` و`www.vacanthr.com`.
2. في الـ Worker `vacanthr-site` ← Settings ← **Domains & Routes** ← **Add** ← Custom Domain: أضف `vacanthr.com` ثم `www.vacanthr.com`.
3. قاعدة **Redirect Rule** لتحويل `www` → apex تبقى كما هي (على مستوى الدومين وليست في المشروع).
4. افتح `https://vacanthr.com` وأعد قايمة الاختبار السريعة (الرئيسية، فورم التواصل، دخول الأدمن).

**خطة الرجوع (دقيقتان):** أزل الدومين من الـ Worker وأعد إضافته لمشروع Pages. نسخة Pages القديمة تبقى سليمة طالما لم تُحذف.

## 7) بعد الاستقرار (أسبوع)
- عطّل الربط بـ Git في مشروع Pages القديم (أو احذفه).
- حدّث أي مرجع لـ «Cloudflare Pages» في الوثائق.

## ملاحظات
- `public/_headers` و`public/_redirects` تعمل كما هي مع Workers Static Assets.
- حجم الـ Worker حوالي 2.6 ميجابايت (576 ك.ب مضغوطًا)، ضمن حدود الخطة.
- المعاينات تحتاج متغيرات `PUBLIC_SUPABASE_*` وإلا تظهر الصفحات بلا بيانات (الصفحات العامة مهيّأة لتتحمّل ذلك).

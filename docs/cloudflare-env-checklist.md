# قايمة متغيرات Cloudflare (للنقل إلى Workers)

مراجَعة من الكود (`src/lib/supabase.ts`، `runtime-env.ts`، `notify.ts`، `email.ts`، `capi.ts`، `pages/img/[...path].ts`).
القيم الفعلية غير مسجَّلة هنا؛ علّم ☑ عند إضافة كل متغير. للخطوات الكاملة: `cloudflare-workers-migration.md`، ولوصف كل متغير: `env-vars.md`.

## أ) وقت البناء — Worker ← Settings ← Build ← Variables
| ☐ | المتغير | النوع | مطلوب | المصدر |
|---|---|---|---|---|
| ☐ | `PUBLIC_SUPABASE_URL` | Text | **نعم** | Supabase ← Project Settings ← API ← Project URL |
| ☐ | `PUBLIC_SUPABASE_ANON_KEY` | Text | **نعم** | Supabase ← Project Settings ← API ← anon / publishable key |
| ☐ | `NODE_VERSION` | Text | موصى به | `22` |

> تُدمج قيم `PUBLIC_*` في الكود وقت البناء. أضفها أيضًا لبيئة الفروع غير الإنتاجية إن أردت معاينات ببيانات حقيقية.

## ب) وقت التشغيل — Worker ← Settings ← Variables and secrets
| ☐ | المتغير | النوع | مطلوب | الغرض | المصدر |
|---|---|---|---|---|---|
| ☐ | `RESEND_API_KEY` | **Secret** | اختياري* | إرسال الإيميلات (إشعارات الإدارة + رسائل المرشحين) | resend.com ← API Keys |
| ☐ | `EMAIL_FROM` | Text | اختياري | المرسل؛ الافتراضي `Vacant HR <noreply@vacanthr.com>` | — |
| ☐ | `TELEGRAM_BOT_TOKEN` | **Secret** | اختياري* | إشعارات تيليجرام الفورية | @BotFather ← `/mybots` ← API Token |
| ☐ | `TELEGRAM_CHAT_ID` | Text | اختياري | يتجاوز المحادثة المحفوظة في إعدادات الأدمن | لوحة الإدارة ← الإعدادات ← اكتشاف محادثة تيليجرام |
| ☐ | `META_PIXEL_ID` | Text | اختياري | تتبع التحويلات من السيرفر (Meta CAPI) | Meta Events Manager |
| ☐ | `META_CAPI_TOKEN` | **Secret** | اختياري | توكن Conversions API | Events Manager ← Pixel ← Settings ← Conversions API |
| ☐ | `META_TEST_EVENT_CODE` | Text | مؤقت | مشاهدة الأحداث في «Test events»؛ يُحذف بعد التأكد | Events Manager ← Test events |
| ☐ | `IMAGE_RESIZE` | Text | اختياري | `1` لتصغير الصور عبر Cloudflare Image Transformations | — |
| ☐ | `SUPABASE_IMAGE_TRANSFORM` | Text | اختياري | `1` لتصغير الصور عبر Supabase (خطة Pro) | — |

\* اختياري تقنيًا؛ إن كان مفعّلًا على Pages فأضفه هنا وإلا تتوقف الإشعارات.

## كيف تعرف ما هو مفعّل الآن على Pages
Cloudflare ← Workers & Pages ← **vacanthr** (Pages) ← Settings ← **Variables and secrets** ← Production.
القيم النصية تظهر، أما **الأسرار فمشفّرة ولا تُعرض** بعد حفظها، فيلزم الرجوع إلى مصدرها (العمود الأخير). أي متغير غير موجود هناك لا حاجة لإضافته هنا.

## تحقق بعد الإضافة (على رابط `workers.dev`)
- [ ] فورم التواصل ينجح ويصل إشعار (إيميل و/أو تيليجرام).
- [ ] أحداث Meta تظهر في Events Manager (استخدم `META_TEST_EVENT_CODE` مؤقتًا).
- [ ] الصور تُحمَّل عبر `/img/...`.
- [ ] لا يوجد أي متغير سري مكتوب كـ Text.

# repo-map — Aya Elagha Portfolio

> موقع معرض أعمال ثابت (HTML/CSS/JS) منشور على GitHub Pages: `dev-saged.github.io/Aya` — الخلفية Supabase.
> أول ما تفتح: هذا الملف ثم `.claude/session-handoff.md`. ابحث عن الرموز بـ `Grep` في `docs/code-index.md`.

## Quick index (ميزة → ملف → ابحث بـ)
- إعداد السحابة العام → `js/config.js` → `AYA_CONFIG` (مفتاح anon عام بطبيعته)
- تحميل/حفظ/تعارض → `js/store.js` → `loadState`, `saveState`, `conflictError`, `rpc`
- تحقق كلمة المرور/تغييرها → `js/store.js` → `verifyPassword`, `changePassword`
- رفع الصور (webp مضغوط، أسماء فريدة) → `js/store.js` → `uploadBlobToCloud`, `uploadImages`
- رادار المزامنة → `js/store.js` `runPublicDiagnostic` + `js/admin.js` `refreshSyncRadar`
- حفظ اللوحة وحل التعارض → `js/admin.js` → `persist`, `resolveConflict`
- العرض العام + سحب كل 15ث → `js/site.js` → `render`, `pullLatestFromCloud`, `checkCloudFreshness`
- قاعدة البيانات → `supabase-setup.sql` (v5: `save_portfolio`, `verify_admin`, `change_admin_password`, `portfolio_secret`)

## Decisions
- الكتابة فقط عبر RPC بكلمة مرور bcrypt على الخادم؛ الجدول قراءة عامة فقط. السبب: مفتاح anon مكشوف في الموقع.
- منع التعارض بـ `p_base` (آخر `updated_at` حمّله الجهاز)؛ المطابقة على مستوى الميلي ثانية.
- `store.js` يرجع تلقائياً للوضع القديم (upsert مباشر + فحص تعارض من العميل) إن لم تُنشأ الدوال بعد، حتى لا يتوقف الحفظ قبل تنفيذ SQL.
- Storage: رفع ملفات جديدة فقط (بلا update/delete للعموم)، `x-upsert:false`، حد 5MB، webp/png/jpeg.

## Solved bugs (never reintroduce)
- صور تختفي عند جهاز آخر: الحفظ كان يستبدل الوثيقة كاملة من جهاز يحمل نسخة قديمة → فحص `p_base` + نافذة حل التعارض.
- أي زائر يقدر يكتب/يحذف: سياسة `Public write` + update/delete على الصور → أُزيلت، الكتابة عبر RPC فقط.
- كلمة المرور في JSON العام → تُحذف `security` من البيانات وتُخزَّن مشفّرة في `portfolio_secret`.
- `unsynced:true` كان يُرسل للسحابة → الحمولة تُرسل بـ `unsynced:false`.
- كاش ملفات قديم على الأجهزة → رفع `?v=` عند كل تغيير في js/css.

## Open issues
- يجب تنفيذ `supabase-setup.sql` v5 مرة واحدة في Supabase لتفعيل الحماية (الرادار يُظهر الحالة).
- كلمة المرور الابتدائية بعد SQL: `aya2026` — تُغيَّر من اللوحة (6 أحرف على الأقل).

# دليل النشر المجاني 100% (بدون بطاقة بنكية)

## 1. رفع المشروع على GitHub (مستودع `Dev-saged/Aya`)
بعد فك ضغط الملف داخل مجلد المشروع في **Termux**:
```bash
git add .
git commit -m "Upgrade portfolio: Custom logo intro + Full CMS + Supabase"
git push origin main
```

## 2. الاستضافة المجانية (اختر واحدة فقط)
* **الخيار الأسرع — GitHub Pages:**
  1. افتح مستودع `Dev-saged/Aya` في GitHub -> **Settings** -> **Pages**.
  2. تحت **Branch** اختر `main` والمجلد `/ (root)` ثم اضغط **Save**.
  3. خلال دقيقة سيعمل الموقع مجاناً على: `https://dev-saged.github.io/Aya/`
* **أو Netlify المجاني:** اربط مستودع `Dev-saged/Aya` من لوحة Netlify (بدون بطاقة)، وسيُنشر كل تعديل تلقائياً.

## 3. تفعيل قاعدة البيانات ورفع الصور مجاناً (Supabase — 3 دقائق)
1. أنشئ حساباً مجانياً على [supabase.com](https://supabase.com) (بدون بطاقة) وأنشئ مشروعاً جديداً.
2. افتح **SQL Editor** -> الصق محتوى ملف `supabase-setup.sql` واضغط **Run**.
3. من **Project Settings -> API** انسخ:
   * **Project URL**
   * **anon public key**
4. ضعهما داخل ملف `js/config.js` (ليعمل الربط لكل الزوار تلقائياً) أو من داخل لوحة التحكم (`admin.html` -> **الإعدادات والسحابة**).

## 4. الدخول للوحة التحكم
* الرابط: `/admin.html` (أو `/admin` على Netlify).
* كلمة المرور الافتراضية: `aya2026` (يمكن تغييرها فوراً من قسم **الإعدادات والسحابة**).

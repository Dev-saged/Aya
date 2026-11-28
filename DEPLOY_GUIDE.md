# دليل النشر والمزامنة العالمية الفورية (v6)

## لماذا لا يمسح هذا التحديث مفتاحك أبداً؟
تم استبدال `js/config.js` بملف نموذج `js/config.example.js` داخل الحزمة حتى لا يقوم `unpack-zip.yml` بمسح مفتاح Supabase من مستودعك عند أي تحديث مستقبلي.

## تفعيل المزامنة الفورية على اللابتوب وجميع الأجهزة (مرة واحدة فقط — 30 ثانية)
1. تأكد من تنفيذ ملف **`supabase-setup.sql`** في Supabase → SQL Editor → **Run**.
2. افتح ملف **`js/config.js`** داخل مستودعك في GitHub (`Dev-saged/Aya`)، وضع رابط ومفتاح Supabase بداخله ثم احفظ (**Commit changes**):
```javascript
window.AYA_CONFIG = {
  supabaseUrl: "https://uzorxcowgrxpinzglosi.supabase.co",
  supabaseAnonKey: "الصق_مفتاح_Supabase_هنا",
  storageBucket: "portfolio-images",
  defaultPassword: "aya2026"
};
```
3. افتح لوحة التحكم (`admin.html`) وتأكد من ظهور الشارة الخضراء **`متزامن عالمياً للجميع ✓`** وجميع مؤشرات **رادار المزامنة العالمية** باللون الأخضر.

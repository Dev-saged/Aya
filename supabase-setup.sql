-- =====================================================================
-- AYA ELAGHA PORTFOLIO — Supabase Setup v5 (حماية الكتابة + منع تعارض الأجهزة)
-- الصق هذا الكود كاملاً في Supabase -> SQL Editor -> اضغط Run
-- آمن للتكرار: لا يحذف أي بيانات أو صور موجودة.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 1. جدول بيانات الموقع (قراءة عامة، الكتابة فقط عبر دالة محمية بكلمة المرور)
CREATE TABLE IF NOT EXISTS public.portfolio_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.portfolio_state ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.portfolio_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.portfolio_state FROM anon, authenticated;
GRANT SELECT ON TABLE public.portfolio_state TO anon, authenticated;

DROP POLICY IF EXISTS "Public write portfolio" ON public.portfolio_state;
DROP POLICY IF EXISTS "Public read portfolio" ON public.portfolio_state;
CREATE POLICY "Public read portfolio"
  ON public.portfolio_state FOR SELECT
  TO anon, authenticated
  USING (true);

-- إزالة أي كلمة مرور قديمة محفوظة داخل البيانات العامة
UPDATE public.portfolio_state SET data = data - 'security' WHERE data ? 'security';

-- 2. كلمة مرور اللوحة (مشفّرة، غير مقروءة للعموم)
CREATE TABLE IF NOT EXISTS public.portfolio_secret (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  pass_hash TEXT NOT NULL
);
ALTER TABLE public.portfolio_secret ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.portfolio_secret FROM anon, authenticated;

-- كلمة المرور الابتدائية aya2026 — غيّريها من اللوحة فوراً (الإعدادات ← كلمة المرور)
INSERT INTO public.portfolio_secret (id, pass_hash)
VALUES (1, extensions.crypt('aya2026', extensions.gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.verify_admin(p_password TEXT)
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.portfolio_secret
    WHERE id = 1 AND pass_hash = extensions.crypt(p_password, pass_hash)
  );
$$;

DROP FUNCTION IF EXISTS public.save_portfolio(TEXT, JSONB, TIMESTAMPTZ);

-- حفظ محمي: يرفض كلمة مرور خاطئة، ويرفض الحفظ من جهاز يحمل نسخة أقدم (رمز AYA409)
CREATE OR REPLACE FUNCTION public.save_portfolio(p_password TEXT, p_data JSONB, p_base TIMESTAMPTZ DEFAULT NULL, p_force BOOLEAN DEFAULT FALSE)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions
AS $$
DECLARE
  cur TIMESTAMPTZ;
  now_ts TIMESTAMPTZ := clock_timestamp();
BEGIN
  IF NOT public.verify_admin(p_password) THEN
    RAISE EXCEPTION 'AYA401' USING ERRCODE = '28000';
  END IF;
  SELECT updated_at INTO cur FROM public.portfolio_state WHERE id = 'main' FOR UPDATE;
  IF NOT p_force AND cur IS NOT NULL
     AND (p_base IS NULL OR date_trunc('milliseconds', cur) <> date_trunc('milliseconds', p_base)) THEN
    RAISE EXCEPTION 'AYA409 %', cur USING ERRCODE = 'P0409';
  END IF;
  INSERT INTO public.portfolio_state (id, data, updated_at)
  VALUES ('main', p_data - 'security', now_ts)
  ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at;
  RETURN now_ts;
END;
$$;

CREATE OR REPLACE FUNCTION public.change_admin_password(p_old TEXT, p_new TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions
AS $$
BEGIN
  IF NOT public.verify_admin(p_old) THEN
    RAISE EXCEPTION 'AYA401' USING ERRCODE = '28000';
  END IF;
  IF length(coalesce(p_new, '')) < 6 THEN
    RAISE EXCEPTION 'AYA422' USING ERRCODE = '22023';
  END IF;
  UPDATE public.portfolio_secret SET pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf')) WHERE id = 1;
  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.verify_admin(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.save_portfolio(TEXT, JSONB, TIMESTAMPTZ, BOOLEAN) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.change_admin_password(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_admin(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_portfolio(TEXT, JSONB, TIMESTAMPTZ, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.change_admin_password(TEXT, TEXT) TO anon, authenticated;

-- 3. مجلد الصور العام: قراءة للجميع، رفع ملفات جديدة فقط (لا تعديل ولا حذف من الخارج)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portfolio-images', 'portfolio-images', true, 5242880, ARRAY['image/webp','image/png','image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/webp','image/png','image/jpeg'];

DROP POLICY IF EXISTS "Public read images" ON storage.objects;
CREATE POLICY "Public read images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public upload images" ON storage.objects;
CREATE POLICY "Public upload images"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public update images" ON storage.objects;
DROP POLICY IF EXISTS "Public delete images" ON storage.objects;

NOTIFY pgrst, 'reload schema';

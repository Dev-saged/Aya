-- =====================================================================
-- AYA ELAGHA PORTFOLIO — Supabase Free Backend Setup (1-Click SQL)
-- الصق هذا الكود كاملاً في Supabase -> SQL Editor -> اضغط Run
-- =====================================================================

-- 1. جدول حفظ كامل بيانات الموقع (الأقسام، المشاريع، السوشيال، التواصل)
CREATE TABLE IF NOT EXISTS public.portfolio_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- تفعيل الصلاحيات للقراءة والكتابة عبر API
ALTER TABLE public.portfolio_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read portfolio" ON public.portfolio_state;
CREATE POLICY "Public read portfolio"
  ON public.portfolio_state FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public write portfolio" ON public.portfolio_state;
CREATE POLICY "Public write portfolio"
  ON public.portfolio_state FOR ALL
  USING (true)
  WITH CHECK (true);

-- 2. إنشاء مجلد تخزين الصور العام (Storage Bucket)
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read images" ON storage.objects;
CREATE POLICY "Public read images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public upload images" ON storage.objects;
CREATE POLICY "Public upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public update images" ON storage.objects;
CREATE POLICY "Public update images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'portfolio-images');

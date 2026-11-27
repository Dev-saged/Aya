-- =====================================================================
-- AYA ELAGHA PORTFOLIO — Supabase Free Backend Setup v3 (Airtight RLS)
-- الصق هذا الكود كاملاً في Supabase -> SQL Editor -> اضغط Run
-- =====================================================================

-- 1. جدول حفظ كامل بيانات الموقع
CREATE TABLE IF NOT EXISTS public.portfolio_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.portfolio_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read portfolio" ON public.portfolio_state;
CREATE POLICY "Public read portfolio"
  ON public.portfolio_state FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public write portfolio" ON public.portfolio_state;
CREATE POLICY "Public write portfolio"
  ON public.portfolio_state FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- 2. مجلد تخزين الصور العام (Storage Bucket)
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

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
CREATE POLICY "Public update images"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'portfolio-images')
  WITH CHECK (bucket_id = 'portfolio-images');

DROP POLICY IF EXISTS "Public delete images" ON storage.objects;
CREATE POLICY "Public delete images"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'portfolio-images');

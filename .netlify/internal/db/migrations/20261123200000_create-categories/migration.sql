CREATE TABLE categories (
  slug TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO categories (slug, name_ar, name_en, enabled, sort_order) VALUES
  ('branding',  'الهويات البصرية',  'Brand identity',   TRUE, 1),
  ('profiles',  'بروفايلات الشركات', 'Company profiles', TRUE, 2),
  ('social',    'السوشيال ميديا',    'Social media',     TRUE, 3),
  ('print',     'المطبوعات',         'Print',            TRUE, 4),
  ('kids',      'تصاميم الأطفال',    'Kids corner',      TRUE, 5),
  ('packaging', 'التغليف',           'Packaging',        TRUE, 6);

-- ============================================================================
-- 00003_storage_buckets.sql
-- Storage buckets & RLS policies for public and private draft portfolio media
-- ============================================================================

-- 1. Public bucket for published project images, profile photo, resume, logo, favicon
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-public',
  'portfolio-public',
  true,
  10485760, -- 10 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml',
    'image/x-icon',
    'image/vnd.microsoft.icon',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Private bucket for draft project media (only accessible via signed URLs / admin)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-drafts',
  'portfolio-drafts',
  false,
  10485760, -- 10 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ── Storage Object RLS Policies ─────────────────────────────────────────────

-- Public read on portfolio-public
DROP POLICY IF EXISTS "portfolio_public_read" ON storage.objects;
CREATE POLICY "portfolio_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-public');

-- Admin-only insert/update/delete on portfolio-public
DROP POLICY IF EXISTS "portfolio_public_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_public_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-public' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_public_admin_update" ON storage.objects;
CREATE POLICY "portfolio_public_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-public' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-public' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_public_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_public_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-public' AND public.is_admin());

-- Admin-only read/insert/update/delete on portfolio-drafts
DROP POLICY IF EXISTS "portfolio_drafts_admin_read" ON storage.objects;
CREATE POLICY "portfolio_drafts_admin_read"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'portfolio-drafts' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_drafts_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_drafts_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-drafts' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_drafts_admin_update" ON storage.objects;
CREATE POLICY "portfolio_drafts_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-drafts' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-drafts' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_drafts_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_drafts_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-drafts' AND public.is_admin());

-- ============================================================================
-- 00002_rls_policies.sql
-- Strict Row Level Security policies for Single-Owner Portfolio
-- ============================================================================

-- Helper function: verifies the caller is in public.admin_users.
-- SECURITY DEFINER avoids RLS recursion when inspecting admin_users.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
     AND EXISTS (
       SELECT 1
       FROM public.admin_users
       WHERE user_id = auth.uid()
     );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- ── Enable RLS on all tables ────────────────────────────────────────────────
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designer_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- ── admin_users ─────────────────────────────────────────────────────────────
-- An authenticated user may only verify whether their own UID is listed.
-- Inserts/updates/deletes are restricted to the Supabase service role / SQL console.
DROP POLICY IF EXISTS "admin_users_select_own" ON public.admin_users;
CREATE POLICY "admin_users_select_own"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ── designer_profile ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "designer_profile_public_read" ON public.designer_profile;
CREATE POLICY "designer_profile_public_read"
  ON public.designer_profile
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "designer_profile_admin_write" ON public.designer_profile;
CREATE POLICY "designer_profile_admin_write"
  ON public.designer_profile
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── categories ──────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write"
  ON public.categories
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── projects ────────────────────────────────────────────────────────────────
-- Public visitors can ONLY read published projects. Drafts are strictly hidden.
DROP POLICY IF EXISTS "projects_public_read_published" ON public.projects;
CREATE POLICY "projects_public_read_published"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
CREATE POLICY "projects_admin_insert"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
CREATE POLICY "projects_admin_update"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;
CREATE POLICY "projects_admin_delete"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── project_images ──────────────────────────────────────────────────────────
-- Public visitors can ONLY see images belonging to published projects.
DROP POLICY IF EXISTS "project_images_public_read_published" ON public.project_images;
CREATE POLICY "project_images_public_read_published"
  ON public.project_images
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.projects p
      WHERE p.id = project_id
        AND p.status = 'published'
    )
  );

DROP POLICY IF EXISTS "project_images_admin_write" ON public.project_images;
CREATE POLICY "project_images_admin_write"
  ON public.project_images
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── services ────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "services_admin_write" ON public.services;
CREATE POLICY "services_admin_write"
  ON public.services
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── skills ──────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read"
  ON public.skills
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
CREATE POLICY "skills_admin_write"
  ON public.skills
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── contact_messages ────────────────────────────────────────────────────────
-- Only admin can read, update (mark read), or delete messages.
-- Public submissions are routed through /api/contact (rate-limited + validated)
-- using the server-side service role client.
DROP POLICY IF EXISTS "contact_messages_admin_all" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_all"
  ON public.contact_messages
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── website_settings ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "website_settings_public_read" ON public.website_settings;
CREATE POLICY "website_settings_public_read"
  ON public.website_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "website_settings_admin_write" ON public.website_settings;
CREATE POLICY "website_settings_admin_write"
  ON public.website_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

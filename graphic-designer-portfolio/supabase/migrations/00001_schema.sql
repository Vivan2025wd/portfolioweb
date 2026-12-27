-- ============================================================================
-- 00001_schema.sql
-- Complete PostgreSQL schema for Single-Owner Graphic Designer Portfolio
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── Trigger helper for updated_at ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ── 1. Admin Authorization ──────────────────────────────────────────────────
-- Stores the single authorized administrator user UUID (linked to auth.users).
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── 2. Designer Profile (single-row public profile) ─────────────────────────
CREATE TABLE IF NOT EXISTS public.designer_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  title text NOT NULL,
  bio text,
  hero_intro text,
  profile_image text,
  email text,
  phone text,
  whatsapp text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  years_experience integer DEFAULT 0 CHECK (years_experience >= 0),
  philosophy text,
  availability text DEFAULT 'Available for select projects',
  resume_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_designer_profile_updated_at
  BEFORE UPDATE ON public.designer_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 3. Categories ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON public.categories (sort_order ASC, name ASC);

-- ── 4. Projects ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_desc text,
  description text,
  objectives text,
  creative_process text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  client_name text,
  completed_at date,
  tools text[] NOT NULL DEFAULT '{}',
  cover_image text,
  external_url text,
  featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  sort_order integer NOT NULL DEFAULT 0,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_status_sort ON public.projects (status, sort_order ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects (category_id);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects (featured, status, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects (slug);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 5. Project Images ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  url text NOT NULL,
  storage_path text,
  bucket text NOT NULL DEFAULT 'portfolio-drafts' CHECK (bucket IN ('portfolio-public', 'portfolio-drafts')),
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_images_project ON public.project_images (project_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_project_images_storage_path ON public.project_images (storage_path);

-- ── 6. Services ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text DEFAULT 'Palette',
  starting_price numeric(10, 2) CHECK (starting_price IS NULL OR starting_price >= 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_sort_order ON public.services (sort_order ASC, created_at ASC);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 7. Skills & Tools ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'skill' CHECK (kind IN ('skill', 'tool')),
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (name, kind)
);

CREATE INDEX IF NOT EXISTS idx_skills_kind_sort ON public.skills (kind, sort_order ASC, name ASC);

-- ── 8. Contact Messages ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_read ON public.contact_messages (read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created ON public.contact_messages (ip_hash, created_at DESC);

-- ── 9. Website Settings ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.website_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  logo_url text,
  favicon_url text,
  accent_color text DEFAULT '#E85D2A',
  footer_text text,
  meta_title text,
  meta_description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

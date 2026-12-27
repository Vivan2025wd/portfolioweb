# Functional & Security Testing Checklist

Run through each check before launching to production.

## 1. Public Portfolio Website
- [ ] **Navigation:** Home, About, Projects, Services, Contact, Theme Toggle, and "Hire Me" button work on desktop and mobile drawer.
- [ ] **Theme Support:** Dark and light modes toggle cleanly with legible contrast and borders in both modes.
- [ ] **Hero Section:** Displays designer name, title, intro, portrait, availability badge, experience count, View My Work CTA, Hire Me CTA, and configured social links.
- [ ] **About Page:** Displays biography, portrait, experience years, philosophy, skills, software/tools, and downloadable CV/résumé link when uploaded.
- [ ] **Projects Archive:** Category tabs filter dynamically; search filters by title/summary/client/tools; Featured filter works; Load More pagination appears when > 9 projects; empty state reset works.
- [ ] **Individual Project Page:** Cover image, category, client, completion date, overview, design objectives, creative process, tools, fullscreen lightbox gallery (with Left/Right/Escape keyboard navigation), external link, prev/next navigation, and related projects render correctly.
- [ ] **Services Page:** Displays editable services, Lucide icons, descriptions, and starting prices (or "Custom quote").
- [ ] **Contact Form:** Client + server Zod validation rejects invalid inputs; valid submission saves to `contact_messages`; honeypot and rate limiting block spam/rapid repeat submissions.

## 2. Authentication & Authorization Security
- [ ] Visiting `/admin/dashboard` (or any `/admin/*` route) while logged out redirects to `/admin/login`.
- [ ] Invalid login credentials display an error message without leaking details.
- [ ] Signing in as a non-admin Supabase user (if any test user exists) is rejected, signed out immediately, and redirected with an unauthorized notice.
- [ ] Public sign-up is disabled in Supabase Authentication settings.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` never appears in client bundles or browser network responses.
- [ ] Password recovery flow ("Forgot password?" → `/auth/callback` → `/admin/reset-password`) updates the admin password cleanly.
- [ ] Clicking **Logout** clears the session and redirects to `/admin/login`.

## 3. Database & Storage Row Level Security (RLS)
- [ ] Querying `projects` with the public anon key returns **only** `status = 'published'` rows; draft slugs return `404` on `/projects/[slug]`.
- [ ] Querying `contact_messages` with the public anon key returns zero rows and rejects inserts/updates/deletes.
- [ ] Draft project images stored in `portfolio-drafts` cannot be accessed via unauthenticated public URLs; admin previews use signed URLs.
- [ ] Publishing a draft project promotes its images to `portfolio-public` and immediately makes the project visible on `/projects` and `/sitemap.xml`.
- [ ] Deleting a project removes unused images from storage while preserving any image still referenced by another project.

## 4. Admin Dashboard & Content Management
- [ ] **Overview:** Accurate live counts for total, published, draft, featured projects, total/unread inquiries, and recent lists.
- [ ] **Project CRUD:** Create, edit, preview modal, duplicate as draft, publish/unpublish, toggle featured, reorder `sort_order`, and delete with confirmation.
- [ ] **Image Uploader:** Drag-and-drop multi-upload shows real progress %, validates MIME & magic bytes (JPEG, PNG, WebP, AVIF <= 10 MB), optimizes via Sharp, supports alt text editing, cover selection, gallery reordering, and image replacement.
- [ ] **Categories & Services:** Create, edit, reorder, and delete categories and services; changes reflect immediately on public pages.
- [ ] **Media Library:** Lists public and private draft assets, shows project usage tags, copies URLs, and blocks deleting files still in use.
- [ ] **Profile & Website Settings:** Updating name, bio, public email, WhatsApp, socials, CV PDF, logo, favicon, accent color, and footer text reflects automatically on the live portfolio without redeployment.

## 5. SEO & Performance
- [ ] `/sitemap.xml` includes only published project URLs and static public pages.
- [ ] `/robots.txt` allows public pages and disallows `/admin` and `/api`.
- [ ] Project detail pages output unique `<title>`, meta description, canonical URL, Open Graph metadata, and JSON-LD `CreativeWork` schema.
- [ ] `prefers-reduced-motion: reduce` disables decorative motion transitions.

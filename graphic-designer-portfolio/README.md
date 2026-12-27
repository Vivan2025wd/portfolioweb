# Graphic Designer Portfolio & Admin Studio

> A public portfolio and single-owner content management studio for an independent graphic designer.

## 📖 Overview

This project combines an editorial portfolio website with a protected administration dashboard for managing projects, categories, services, media, profile information, and contact inquiries. It is designed for a single designer who needs to publish work and update website content without direct database access.

Supabase provides authentication, PostgreSQL storage, image hosting, and Row Level Security. The public site and admin dashboard are implemented with the Next.js App Router.

## ✨ Features

- Public home, about, project archive, project detail, services, and contact pages
- Featured projects, category filtering, search, pagination, and related projects
- Dark and light themes with persistent preferences
- Protected single-owner admin dashboard
- Project creation, editing, publishing, duplication, reordering, and deletion
- Draft and public media buckets with signed draft previews
- Image upload validation, resizing, optimization, alt text, and gallery ordering
- Editable profile, services, categories, website settings, skills, and tools
- Contact form validation, sanitization, honeypot protection, and rate limiting
- Supabase Row Level Security policies and server-side authorization
- Sitemap, robots configuration, Open Graph metadata, and JSON-LD project metadata
- Resume, profile, logo, favicon, and media uploads

## 🏗️ Tech Stack

**Languages**

- TypeScript
- SQL
- JavaScript

**Frameworks**

- Next.js 15
- React 19
- Tailwind CSS

**Libraries**

- Supabase SSR and JavaScript clients
- React Hook Form
- Zod
- Framer Motion
- `next-themes`
- Sonner
- Sharp
- Lucide React
- date-fns

**Databases and Services**

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Vercel-compatible hosting

**Developer Tooling**

- npm
- TypeScript
- ESLint
- PostCSS
- PostCSS Autoprefixer

## 📁 Project Structure

```text
app/
├── (public)/       Public portfolio pages
├── (admin)/        Protected admin dashboard pages
├── api/            Contact, upload, and revalidation routes
├── auth/           Password recovery callback
└── layout.tsx      Root layout and metadata

components/
├── public/         Public portfolio components
├── admin/          Admin management components
├── shared/         Shared layout and motion components
└── ui/             Reusable interface primitives

lib/
├── actions/        Server Actions for content mutations
├── auth/           Admin authorization helpers
├── queries/        Public database queries
├── supabase/       Supabase clients and storage helpers
├── types/          Database and application types
├── utils/          Formatting and security utilities
└── validations/    Zod schemas

supabase/
├── migrations/     PostgreSQL schema and RLS migrations
└── seed.sql        Initial categories and placeholder content

public/             Static assets and placeholder images
```

## 🚀 Getting Started

### Prerequisites

- Node.js `^18.18.0 || ^19.8.0 || >=20.0.0`
  <!-- inferred: Node.js requirement comes from the installed Next.js package; no .nvmrc is present. -->
- npm
- A Supabase project
- A Supabase Auth user for the administrator

### Installation

```bash
cd graphic-designer-portfolio
npm install
cp .env.example .env.local
```

Configure `.env.local` as described below, then run the Supabase migrations.

### Environment Variables

| Variable | Description | Required | Default |
|---|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL used by browser and server clients | Yes | None |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase anonymous key | Yes | None |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service-role key used for privileged operations | Yes | None |
| `ADMIN_USER_ID` | UUID of the single authorized Supabase administrator | Yes | None |
| `NEXT_PUBLIC_SITE_URL` | Public site origin used for metadata and redirects | Yes | `http://localhost:3000` |

Never expose `SUPABASE_SERVICE_ROLE_KEY` through a `NEXT_PUBLIC_` variable.

### Running the Project

Development:

```bash
npm run dev
```

Open `http://localhost:3000`. The admin login is at `http://localhost:3000/admin/login`.

Type-check:

```bash
npm run typecheck
```

Lint:

```bash
npm run lint
```

Production build:

```bash
npm run build
```

Production server:

```bash
npm start
```

### Running Tests

No automated test command or test framework is configured. Use `TESTING.md` for the manual public, admin, security, database, and SEO checklist.

## ⚙️ Configuration

- `package.json` — npm scripts and dependencies
- `tsconfig.json` — strict TypeScript and alias configuration
- `next.config.ts` — image hosts and Server Action upload limit
- `tailwind.config.ts` — Tailwind theme and content paths
- `middleware.ts` — admin route protection
- `supabase/migrations/00001_schema.sql` — database schema
- `supabase/migrations/00002_rls_policies.sql` — authorization policies
- `supabase/migrations/00003_storage_buckets.sql` — storage buckets and storage policies

### Supabase Setup

Run the migration SQL files in numeric order, then run `supabase/seed.sql` to populate placeholder content.

For a single-owner deployment:

1. Disable public sign-ups in Supabase Auth.
2. Create an administrator account.
3. Add the account UUID to `public.admin_users`.
4. Set `ADMIN_USER_ID` to the same UUID.
5. Configure the Supabase Site URL and `/auth/callback` redirect URL.

## 🧪 Usage / Examples

Submit a public contact inquiry:

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Example Client",
    "email": "client@example.com",
    "subject": "Brand identity inquiry",
    "message": "I would like to discuss a new brand identity project.",
    "website_hp": "",
    "started_at": 0
  }'
```

Successful responses return HTTP `201` with an acknowledgment message. The `started_at` value must represent an interaction timestamp less than 1.5 seconds before submission or the request may be rate-limited.

## 🤝 Contributing

1. Fork the repository and create a focused feature branch.
2. Keep changes consistent with the existing App Router and Server Action patterns.
3. Run `npm run typecheck` and `npm run lint` before submitting.
4. Follow the security checklist in `TESTING.md`.
5. Open a pull request describing the behavior change and verification performed.

## 📄 License

No license specified.

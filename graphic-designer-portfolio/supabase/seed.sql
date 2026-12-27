-- ============================================================================
-- seed.sql
-- Initial placeholder data for the Graphic Designer Portfolio.
-- Replace placeholder profile text and sample projects via the Admin Dashboard.
-- ============================================================================

-- ── 1. Categories ───────────────────────────────────────────────────────────
INSERT INTO public.categories (name, slug, sort_order) VALUES
  ('Logo Design', 'logo-design', 1),
  ('Brand Identity', 'brand-identity', 2),
  ('Social Media Design', 'social-media-design', 3),
  ('Poster Design', 'poster-design', 4),
  ('Packaging Design', 'packaging-design', 5),
  ('Typography', 'typography', 6),
  ('UI/UX Design', 'ui-ux-design', 7),
  ('Illustration', 'illustration', 8),
  ('Advertising', 'advertising', 9),
  ('Other', 'other', 10)
ON CONFLICT (slug) DO NOTHING;

-- ── 2. Designer Profile (editable placeholder) ──────────────────────────────
INSERT INTO public.designer_profile (
  name,
  title,
  hero_intro,
  bio,
  philosophy,
  years_experience,
  availability,
  email,
  phone,
  whatsapp,
  social_links
)
SELECT
  'Studio Designer',
  'Visual & Brand Identity Designer',
  'Crafting expressive brand systems, editorial typography, and tactile visual identities for ambitious studios and cultural institutions.',
  'I am an independent graphic designer focused on building cohesive visual languages across print, packaging, and digital interfaces. Every project starts with deep research into form, grid systems, and brand voice so the final work feels unmistakable and enduring.',
  'Great design balances restraint with character. Typography carries voice, whitespace creates breathing room, and disciplined systems give brands the freedom to evolve without losing coherence.',
  6,
  'Available for select projects',
  'hello@example-studio.com',
  '+1 (555) 019-2834',
  '+15550192834',
  jsonb_build_object(
    'instagram', 'https://instagram.com',
    'dribbble', 'https://dribbble.com',
    'behance', 'https://behance.net',
    'linkedin', 'https://linkedin.com'
  )
WHERE NOT EXISTS (SELECT 1 FROM public.designer_profile);

-- ── 3. Website Settings (editable placeholder) ──────────────────────────────
INSERT INTO public.website_settings (
  accent_color,
  footer_text,
  meta_title,
  meta_description
)
SELECT
  '#E85D2A',
  'Independent Graphic Design Studio. Crafted with precision and editorial restraint.',
  'Studio Designer — Brand Identity & Graphic Design Portfolio',
  'Selected brand identity, typography, packaging, and editorial design works.'
WHERE NOT EXISTS (SELECT 1 FROM public.website_settings);

-- ── 4. Services ─────────────────────────────────────────────────────────────
INSERT INTO public.services (title, description, icon, starting_price, sort_order)
SELECT v.title, v.description, v.icon, v.starting_price, v.sort_order
FROM (
  VALUES
    (
      'Logo Design',
      'Distinctive logotypes, wordmarks, and geometric marks engineered to scale effortlessly from favicon to architectural signage.',
      'Shapes',
      1500.00,
      1
    ),
    (
      'Brand Identity Design',
      'Comprehensive visual systems encompassing typography, color architecture, grid rules, art direction, and brand guidelines.',
      'Layers',
      3800.00,
      2
    ),
    (
      'Social Media Graphics',
      'Cohesive campaign templates, motion-ready key visuals, and editorial grid kits tailored for high-impact social storytelling.',
      'Sparkles',
      1200.00,
      3
    ),
    (
      'Marketing Materials',
      'Print-ready brochures, pitch decks, exhibition catalogs, and campaign collateral designed for persuasive clarity.',
      'BookOpen',
      1400.00,
      4
    ),
    (
      'Packaging Design',
      'Tactile structural graphics, label systems, dieline typography, and sustainable unboxing experiences that command shelf presence.',
      'Package',
      2600.00,
      5
    ),
    (
      'Custom Graphic Design',
      'Bespoke poster series, editorial layouts, custom lettering, and creative direction for cultural and commercial briefs.',
      'PenTool',
      950.00,
      6
    )
) AS v(title, description, icon, starting_price, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.services);

-- ── 5. Skills & Design Tools ────────────────────────────────────────────────
INSERT INTO public.skills (name, kind, sort_order) VALUES
  ('Brand Strategy & Systems', 'skill', 1),
  ('Editorial Typography', 'skill', 2),
  ('Packaging & Print Production', 'skill', 3),
  ('Art Direction', 'skill', 4),
  ('Logo & Iconography', 'skill', 5),
  ('Design Systems', 'skill', 6),
  ('Adobe Illustrator', 'tool', 1),
  ('Adobe InDesign', 'tool', 2),
  ('Adobe Photoshop', 'tool', 3),
  ('Figma', 'tool', 4),
  ('Glyphs', 'tool', 5),
  ('Blender', 'tool', 6)
ON CONFLICT (name, kind) DO NOTHING;

-- ── 6. Sample Placeholder Projects ──────────────────────────────────────────
INSERT INTO public.projects (
  title,
  slug,
  short_desc,
  description,
  objectives,
  creative_process,
  category_id,
  client_name,
  completed_at,
  tools,
  cover_image,
  featured,
  status,
  sort_order,
  seo_title,
  seo_description
)
SELECT
  'Kanso Botanicals — Packaging System',
  'kanso-botanicals-packaging-system',
  'Minimalist apothecary packaging and tactile typographic labels built on a modular Swiss grid.',
  'An editorial packaging system created as a showcase example. Designed around tactile uncoated stock, restrained foil accents, and high-legibility typographic hierarchy.',
  'Establish immediate shelf recognition across twelve SKU formats while keeping production economical using single-ink foil and modular label dimensions.',
  'Explored typographic proportions, custom apothecary numbering, and tactile paper pairings before finalizing print-ready mechanicals and 3D mockups.',
  c.id,
  'Sample Concept Client',
  '2025-11-15',
  ARRAY['Adobe Illustrator', 'Adobe InDesign', 'Blender'],
  '/placeholder-01.jpg',
  true,
  'published',
  1,
  'Kanso Botanicals Packaging Design Case Study',
  'Minimalist apothecary packaging and modular label design case study.'
FROM public.categories c
WHERE c.slug = 'packaging-design'
  AND NOT EXISTS (SELECT 1 FROM public.projects WHERE slug = 'kanso-botanicals-packaging-system');

INSERT INTO public.projects (
  title,
  slug,
  short_desc,
  description,
  objectives,
  creative_process,
  category_id,
  client_name,
  completed_at,
  tools,
  cover_image,
  featured,
  status,
  sort_order,
  seo_title,
  seo_description
)
SELECT
  'Monolith Cultural Forum — Identity',
  'monolith-cultural-forum-identity',
  'Dynamic brutalist identity and exhibition poster series anchored by bespoke display typography.',
  'A comprehensive visual identity showcase built for an annual architecture and visual arts symposium, pairing bold serif headlines with strict modular grids.',
  'Create an adaptable identity system spanning environmental wayfinding, print programs, and kinetic social announcements.',
  'Developed custom typographic lockups, tested high-contrast ink combinations on newsprint and coated stock, and codified spacing rules in a 48-page guide.',
  c.id,
  'Sample Cultural Initiative',
  '2025-09-20',
  ARRAY['Adobe InDesign', 'Adobe Illustrator', 'Figma'],
  '/placeholder-02.jpg',
  true,
  'published',
  2,
  'Monolith Cultural Forum Brand Identity',
  'Editorial brand identity and poster design system for an architecture forum.'
FROM public.categories c
WHERE c.slug = 'brand-identity'
  AND NOT EXISTS (SELECT 1 FROM public.projects WHERE slug = 'monolith-cultural-forum-identity');

INSERT INTO public.projects (
  title,
  slug,
  short_desc,
  description,
  objectives,
  creative_process,
  category_id,
  client_name,
  completed_at,
  tools,
  cover_image,
  featured,
  status,
  sort_order,
  seo_title,
  seo_description
)
SELECT
  'Solstice Type Specimen & Posters',
  'solstice-type-specimen-posters',
  'Experimental poster series celebrating high-contrast display letterforms and asymmetrical rhythm.',
  'A limited-edition print specimen and poster triptych exploring optical tension, negative space, and contemporary editorial proportions.',
  'Demonstrate expressive typographic range across large-format silkscreen prints and digital specimen layouts.',
  'Sketched optical curves by hand, refined bezier geometry in Glyphs, and composed three layered print compositions.',
  c.id,
  'Self-Initiated Study',
  '2025-07-04',
  ARRAY['Glyphs', 'Adobe Illustrator', 'Adobe Photoshop'],
  '/placeholder-03.jpg',
  true,
  'published',
  3,
  'Solstice Type Specimen & Poster Series',
  'Editorial typography specimen and print poster exploration.'
FROM public.categories c
WHERE c.slug = 'typography'
  AND NOT EXISTS (SELECT 1 FROM public.projects WHERE slug = 'solstice-type-specimen-posters');

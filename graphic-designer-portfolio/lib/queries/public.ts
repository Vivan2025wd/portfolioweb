import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type {
  Category,
  DesignerProfile,
  ProjectImage,
  ProjectWithCategory,
  ProjectWithDetails,
  Service,
  Skill,
  WebsiteSettings,
} from '@/lib/types'

export async function getPublicProfile(): Promise<DesignerProfile | null> {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('designer_profile').select('*').limit(1).maybeSingle()
    return data ?? null
  } catch {
    return null
  }
}

export async function getWebsiteSettings(): Promise<WebsiteSettings | null> {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('website_settings').select('*').limit(1).maybeSingle()
    return data ?? null
  } catch {
    return null
  }
}

export async function getPublicCategories(): Promise<Category[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
    return data ?? []
  } catch {
    return []
  }
}

export async function getPublicServices(): Promise<Service[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
    return data ?? []
  } catch {
    return []
  }
}

export async function getPublicSkills(): Promise<Skill[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('skills')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
    return data ?? []
  } catch {
    return []
  }
}

export async function getFeaturedProjects(limit = 4): Promise<ProjectWithCategory[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('projects')
      .select('*, category:categories(id,name,slug)')
      .eq('status', 'published')
      .eq('featured', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(limit)

    return (data as unknown as ProjectWithCategory[]) ?? []
  } catch {
    return []
  }
}

export async function getAllPublishedProjects(): Promise<ProjectWithCategory[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('projects')
      .select('*, category:categories(id,name,slug)')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    return (data as unknown as ProjectWithCategory[]) ?? []
  } catch {
    return []
  }
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectWithDetails | null> {
  try {
    const supabase = await createClient()
    const { data: project } = await supabase
      .from('projects')
      .select('*, category:categories(id,name,slug)')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()

    if (!project) return null

    const { data: images } = await supabase
      .from('project_images')
      .select('*')
      .eq('project_id', project.id)
      .order('sort_order', { ascending: true })

    return {
      ...(project as unknown as ProjectWithCategory),
      images: (images as ProjectImage[]) ?? [],
    }
  } catch {
    return null
  }
}

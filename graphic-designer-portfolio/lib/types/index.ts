import type { Database, SocialLinks } from './database'

export type DesignerProfile = Database['public']['Tables']['designer_profile']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type ProjectImage = Database['public']['Tables']['project_images']['Row']
export type Service = Database['public']['Tables']['services']['Row']
export type Skill = Database['public']['Tables']['skills']['Row']
export type ContactMessage = Database['public']['Tables']['contact_messages']['Row']
export type WebsiteSettings = Database['public']['Tables']['website_settings']['Row']

export interface ProjectWithCategory extends Project {
  category: Pick<Category, 'id' | 'name' | 'slug'> | null
}

export interface ProjectWithDetails extends ProjectWithCategory {
  images: ProjectImage[]
}

export interface MediaAsset {
  name: string
  path: string
  bucket: 'portfolio-public' | 'portfolio-drafts'
  url: string
  size: number
  mimeType: string
  createdAt: string
  usedInProjects: { id: string; title: string }[]
  usedInProfileOrSettings: boolean
}

export type { SocialLinks }

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

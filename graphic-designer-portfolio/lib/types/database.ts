export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type ProjectStatus = 'draft' | 'published'
export type SkillKind = 'skill' | 'tool'

export interface SocialLinks {
  instagram?: string
  dribbble?: string
  behance?: string
  linkedin?: string
  twitter?: string
  github?: string
  website?: string
  [key: string]: string | undefined
}

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      designer_profile: {
        Row: {
          id: string
          name: string
          title: string
          bio: string | null
          hero_intro: string | null
          profile_image: string | null
          email: string | null
          phone: string | null
          whatsapp: string | null
          social_links: Json
          years_experience: number | null
          philosophy: string | null
          availability: string | null
          resume_url: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          title: string
          bio?: string | null
          hero_intro?: string | null
          profile_image?: string | null
          email?: string | null
          phone?: string | null
          whatsapp?: string | null
          social_links?: Json
          years_experience?: number | null
          philosophy?: string | null
          availability?: string | null
          resume_url?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          title?: string
          bio?: string | null
          hero_intro?: string | null
          profile_image?: string | null
          email?: string | null
          phone?: string | null
          whatsapp?: string | null
          social_links?: Json
          years_experience?: number | null
          philosophy?: string | null
          availability?: string | null
          resume_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          id: string
          title: string
          slug: string
          short_desc: string | null
          description: string | null
          objectives: string | null
          creative_process: string | null
          category_id: string | null
          client_name: string | null
          completed_at: string | null
          tools: string[] | null
          cover_image: string | null
          external_url: string | null
          featured: boolean
          status: ProjectStatus
          sort_order: number
          seo_title: string | null
          seo_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          short_desc?: string | null
          description?: string | null
          objectives?: string | null
          creative_process?: string | null
          category_id?: string | null
          client_name?: string | null
          completed_at?: string | null
          tools?: string[] | null
          cover_image?: string | null
          external_url?: string | null
          featured?: boolean
          status?: ProjectStatus
          sort_order?: number
          seo_title?: string | null
          seo_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          short_desc?: string | null
          description?: string | null
          objectives?: string | null
          creative_process?: string | null
          category_id?: string | null
          client_name?: string | null
          completed_at?: string | null
          tools?: string[] | null
          cover_image?: string | null
          external_url?: string | null
          featured?: boolean
          status?: ProjectStatus
          sort_order?: number
          seo_title?: string | null
          seo_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'projects_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          }
        ]
      }
      project_images: {
        Row: {
          id: string
          project_id: string
          url: string
          storage_path: string | null
          bucket: string
          alt_text: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          url: string
          storage_path?: string | null
          bucket?: string
          alt_text?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          url?: string
          storage_path?: string | null
          bucket?: string
          alt_text?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'project_images_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          }
        ]
      }
      services: {
        Row: {
          id: string
          title: string
          description: string | null
          icon: string | null
          starting_price: number | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          icon?: string | null
          starting_price?: number | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          icon?: string | null
          starting_price?: number | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          id: string
          name: string
          kind: SkillKind
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          kind?: SkillKind
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          kind?: SkillKind
          sort_order?: number
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          subject: string | null
          message: string
          read: boolean
          ip_hash: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          subject?: string | null
          message: string
          read?: boolean
          ip_hash?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          subject?: string | null
          message?: string
          read?: boolean
          ip_hash?: string | null
          created_at?: string
        }
        Relationships: []
      }
      website_settings: {
        Row: {
          id: string
          logo_url: string | null
          favicon_url: string | null
          accent_color: string | null
          footer_text: string | null
          meta_title: string | null
          meta_description: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          logo_url?: string | null
          favicon_url?: string | null
          accent_color?: string | null
          footer_text?: string | null
          meta_title?: string | null
          meta_description?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          logo_url?: string | null
          favicon_url?: string | null
          accent_color?: string | null
          footer_text?: string | null
          meta_title?: string | null
          meta_description?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      project_status: ProjectStatus
      skill_kind: SkillKind
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

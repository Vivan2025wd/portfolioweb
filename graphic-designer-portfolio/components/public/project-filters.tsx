'use client'

import { Search, Sparkles, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import type { Category } from '@/lib/types'

interface ProjectFiltersProps {
  categories: Category[]
  selectedCategory: string
  onCategoryChange: (slug: string) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  onlyFeatured: boolean
  onToggleFeatured: () => void
  totalCount: number
}

export function ProjectFilters({
  categories,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onlyFeatured,
  onToggleFeatured,
  totalCount,
}: ProjectFiltersProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))]"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects, clients, or tools..."
            aria-label="Search projects"
            className="pl-10 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleFeatured}
            aria-pressed={onlyFeatured}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition',
              onlyFeatured
                ? 'border-accent bg-accent text-[hsl(var(--accent-foreground))]'
                : 'border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:border-accent/40 hover:text-[hsl(var(--foreground))]'
            )}
          >
            <Sparkles size={14} />
            Featured Only
          </button>
          <span className="text-xs text-[hsl(var(--muted))]">
            {totalCount} {totalCount === 1 ? 'project' : 'projects'}
          </span>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => onCategoryChange('all')}
          className={cn(
            'rounded-full px-4 py-2 text-xs font-semibold transition',
            selectedCategory === 'all'
              ? 'bg-[hsl(var(--foreground))] text-[hsl(var(--background))]'
              : 'border border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:border-[hsl(var(--foreground))]/30 hover:text-[hsl(var(--foreground))]'
          )}
        >
          All Work
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.slug
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(cat.slug)}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-semibold transition',
                active
                  ? 'bg-[hsl(var(--foreground))] text-[hsl(var(--background))]'
                  : 'border border-[hsl(var(--border))] text-[hsl(var(--muted))] hover:border-[hsl(var(--foreground))]/30 hover:text-[hsl(var(--foreground))]'
              )}
            >
              {cat.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

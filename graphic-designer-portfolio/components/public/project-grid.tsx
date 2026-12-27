'use client'

import { useMemo, useState } from 'react'
import { FolderSearch } from 'lucide-react'
import { ProjectCard } from './project-card'
import { ProjectFilters } from './project-filters'
import { Button } from '@/components/ui/button'
import type { Category, ProjectWithCategory } from '@/lib/types'

interface ProjectGridProps {
  projects: ProjectWithCategory[]
  categories: Category[]
  initialCategory?: string
}

const PAGE_SIZE = 9

export function ProjectGrid({
  projects,
  categories,
  initialCategory = 'all',
}: ProjectGridProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [searchQuery, setSearchQuery] = useState('')
  const [onlyFeatured, setOnlyFeatured] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return projects.filter((p) => {
      if (selectedCategory !== 'all' && p.category?.slug !== selectedCategory) {
        return false
      }
      if (onlyFeatured && !p.featured) {
        return false
      }
      if (!q) return true
      const haystack = [
        p.title,
        p.short_desc ?? '',
        p.client_name ?? '',
        p.category?.name ?? '',
        ...(p.tools ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [projects, selectedCategory, searchQuery, onlyFeatured])

  const visibleProjects = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  const resetFilters = () => {
    setSelectedCategory('all')
    setSearchQuery('')
    setOnlyFeatured(false)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <div className="space-y-12">
      <ProjectFilters
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={(slug) => {
          setSelectedCategory(slug)
          setVisibleCount(PAGE_SIZE)
        }}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val)
          setVisibleCount(PAGE_SIZE)
        }}
        onlyFeatured={onlyFeatured}
        onToggleFeatured={() => {
          setOnlyFeatured((prev) => !prev)
          setVisibleCount(PAGE_SIZE)
        }}
        totalCount={filtered.length}
      />

      {visibleProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[hsl(var(--border))] px-6 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[hsl(var(--surface))] text-[hsl(var(--muted))]">
            <FolderSearch size={24} />
          </div>
          <h3 className="mt-5 font-display text-2xl font-bold">No matching projects</h3>
          <p className="mt-2 max-w-md text-sm text-[hsl(var(--muted))]">
            Try adjusting your category filter or clearing your search terms to explore the full archive.
          </p>
          <Button variant="outline" className="mt-6" onClick={resetFilters}>
            Reset filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                bentoSpan={
                  selectedCategory === 'all' &&
                  !searchQuery &&
                  !onlyFeatured &&
                  visibleProjects.length >= 3
                }
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Load More Projects ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

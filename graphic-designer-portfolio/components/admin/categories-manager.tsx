'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Edit3, Plus, Tags, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { createCategory, deleteCategory, updateCategory } from '@/lib/actions/categories'
import { generateSlug } from '@/lib/utils/slug'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Category } from '@/lib/types'

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setName('')
    setSlug('')
    setSortOrder(categories.length + 1)
    setModalOpen(true)
  }

  const openEdit = (cat: Category) => {
    setEditing(cat)
    setName(cat.name)
    setSlug(cat.slug)
    setSortOrder(cat.sort_order)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = editing
      ? await updateCategory(editing.id, { name, slug, sort_order: sortOrder })
      : await createCategory({ name, slug, sort_order: sortOrder })
    setSaving(false)

    if (!res.success) {
      toast.error(res.error || 'Failed to save category.')
      return
    }

    toast.success(editing ? 'Category updated.' : 'Category created.')
    setModalOpen(false)
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    const res = await deleteCategory(deleteTarget.id)
    setSaving(false)
    if (!res.success) {
      toast.error(res.error || 'Failed to delete category.')
      return
    }
    toast.success('Category deleted.')
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus size={15} />
          Add Category
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create categories such as Brand Identity, Typography, or Packaging Design."
          action={<Button onClick={openCreate}>Add Category</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))]/80 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Slug</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[hsl(var(--foreground))]/[0.02]">
                  <td className="px-4 py-3.5 font-semibold">{cat.name}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[hsl(var(--muted))]">
                    {cat.slug}
                  </td>
                  <td className="px-4 py-3.5 text-xs">{cat.sort_order}</td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Name *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value
                setName(val)
                if (!editing) setSlug(generateSlug(val))
              }}
              placeholder="Brand Identity"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Slug *
            </label>
            <Input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="brand-identity"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Display Order
            </label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Projects assigned to this category will become uncategorized.`}
        confirmLabel="Delete"
      />
    </div>
  )
}

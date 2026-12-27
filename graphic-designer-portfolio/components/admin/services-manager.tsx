'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Briefcase, Edit3, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { createService, deleteService, updateService } from '@/lib/actions/services'
import { formatCurrency } from '@/lib/utils/format'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import type { Service } from '@/lib/types'

const ICON_OPTIONS = [
  'Palette',
  'Shapes',
  'Layers',
  'Sparkles',
  'BookOpen',
  'Package',
  'PenTool',
  'Type',
  'Layout',
  'Frame',
  'Compass',
  'Feather',
]

export function ServicesManager({ services }: { services: Service[] }) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('Palette')
  const [startingPrice, setStartingPrice] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setTitle('')
    setDescription('')
    setIcon('Palette')
    setStartingPrice('')
    setSortOrder(services.length + 1)
    setModalOpen(true)
  }

  const openEdit = (svc: Service) => {
    setEditing(svc)
    setTitle(svc.title)
    setDescription(svc.description ?? '')
    setIcon(svc.icon ?? 'Palette')
    setStartingPrice(svc.starting_price !== null ? String(svc.starting_price) : '')
    setSortOrder(svc.sort_order)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title,
      description,
      icon,
      starting_price: startingPrice === '' ? null : Number(startingPrice),
      sort_order: sortOrder,
    }
    const res = editing
      ? await updateService(editing.id, payload)
      : await createService(payload)
    setSaving(false)

    if (!res.success) {
      toast.error(res.error || 'Failed to save service.')
      return
    }
    toast.success(editing ? 'Service updated.' : 'Service created.')
    setModalOpen(false)
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    const res = await deleteService(deleteTarget.id)
    setSaving(false)
    if (!res.success) {
      toast.error(res.error || 'Failed to delete service.')
      return
    }
    toast.success('Service deleted.')
    setDeleteTarget(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus size={15} />
          Add Service
        </Button>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No services configured"
          description="Add the graphic design services you offer, complete with starting prices."
          action={<Button onClick={openCreate}>Add Service</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/45 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium text-accent">{svc.icon}</span>
                    <h3 className="mt-1 font-display text-xl font-bold">{svc.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      aria-label={`Edit ${svc.title}`}
                      className="rounded-lg p-1.5 text-[hsl(var(--muted))] hover:bg-[hsl(var(--foreground))]/5 hover:text-[hsl(var(--foreground))]"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(svc)}
                      aria-label={`Delete ${svc.title}`}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {svc.description && (
                  <p className="mt-2 text-sm text-[hsl(var(--muted))]">{svc.description}</p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[hsl(var(--border))] pt-3 text-xs">
                <span className="text-[hsl(var(--muted))]">Order: {svc.sort_order}</span>
                <span className="font-semibold">
                  {svc.starting_price !== null
                    ? `From ${formatCurrency(svc.starting_price)}`
                    : 'Custom quote'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Service' : 'Add Service'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Service Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brand Identity Design"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Description
            </label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe deliverables and approach..."
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                Icon
              </label>
              <Select value={icon} onChange={(e) => setIcon(e.target.value)}>
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                Starting ($)
              </label>
              <Input
                type="number"
                min={0}
                step="50"
                placeholder="Optional"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
                Order
              </label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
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
        title="Delete Service"
        description={`Remove "${deleteTarget?.title}" from your public services page?`}
        confirmLabel="Delete"
      />
    </div>
  )
}

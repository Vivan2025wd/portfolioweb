import { requireAdminPage } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { CategoriesManager } from '@/components/admin/categories-manager'

export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  await requireAdminPage()
  const admin = createAdminClient()

  const { data: categories } = await admin
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Taxonomy
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Project Categories
        </h1>
      </div>

      <CategoriesManager categories={categories ?? []} />
    </div>
  )
}

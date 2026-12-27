import { redirect } from 'next/navigation'
import { getVerifiedAdmin } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'

export default async function AdminIndexPage() {
  const admin = await getVerifiedAdmin()
  if (admin) {
    redirect('/admin/dashboard')
  }
  redirect('/admin/login')
}

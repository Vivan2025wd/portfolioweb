import { requireAdminPage } from '@/lib/auth/admin'
import { ResetPasswordForm } from '@/components/admin/reset-password-form'

export const dynamic = 'force-dynamic'

export default async function ResetPasswordPage() {
  await requireAdminPage()
  return <ResetPasswordForm />
}

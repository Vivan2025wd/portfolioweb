'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { updateAdminPassword } from '@/lib/actions/auth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function ResetPasswordForm() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await updateAdminPassword({ password, confirmPassword })
    setLoading(false)

    if (!res.success) {
      setError(res.error || 'Could not update password.')
      return
    }

    toast.success('Password updated successfully.')
    router.push('/admin/dashboard')
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-md py-16">
      <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <KeyRound size={20} />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold">Set New Password</h1>
        <p className="mt-1 text-sm text-[hsl(var(--muted))]">
          Choose a strong password of at least 8 characters.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="new-pw" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              New Password
            </label>
            <Input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="confirm-pw" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              Confirm Password
            </label>
            <Input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  )
}

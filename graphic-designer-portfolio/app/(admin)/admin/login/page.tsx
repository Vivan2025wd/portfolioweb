'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, KeyRound, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { loginAdmin, requestPasswordReset } from '@/lib/actions/auth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTarget = searchParams.get('redirect') || '/admin/dashboard'
  const urlError = searchParams.get('error')

  const [mode, setMode] = useState<'login' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(
    urlError === 'unauthorized'
      ? 'This account is not authorized to access the studio dashboard.'
      : urlError === 'recovery_failed'
      ? 'Password recovery link is invalid or expired. Please request a new one.'
      : null
  )
  const [resetSent, setResetSent] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setLoading(true)

    const res = await loginAdmin({ email, password })
    setLoading(false)

    if (!res.success) {
      setErrorMsg(res.error || 'Invalid email or password.')
      return
    }

    toast.success('Welcome back to Studio Admin.')
    const safeRedirect =
      redirectTarget.startsWith('/admin/') && redirectTarget !== '/admin/login'
        ? redirectTarget
        : '/admin/dashboard'
    router.push(safeRedirect)
    router.refresh()
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setLoading(true)

    const res = await requestPasswordReset({ email })
    setLoading(false)

    if (!res.success) {
      setErrorMsg(res.error || 'Unable to send reset link.')
      return
    }

    setResetSent(true)
    toast.success('If this email matches the admin account, a recovery link has been sent.')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[hsl(var(--background))] px-6 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted))] transition hover:text-accent"
          >
            <ArrowLeft size={14} />
            Back to Portfolio
          </Link>
          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight">
            Studio Admin<span className="text-accent">.</span>
          </h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted))]">
            {mode === 'login'
              ? 'Sign in with your administrator credentials.'
              : 'Request a password recovery link for the owner account.'}
          </p>
        </div>

        <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/50 p-7 shadow-xl">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500"
            >
              {errorMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]"
                >
                  Admin Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))]"
                  />
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="designer@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot')
                      setErrorMsg(null)
                      setResetSent(false)
                    }}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))]"
                  />
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" loading={loading} className="w-full" size="lg">
                Sign In to Dashboard
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-5">
              {resetSent ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-500">
                  Check your inbox for a secure password reset link. Once clicked, you will be able to choose a new password.
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="reset-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]"
                  >
                    Registered Admin Email
                  </label>
                  <Input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="designer@example.com"
                  />
                </div>
              )}

              {!resetSent && (
                <Button type="submit" loading={loading} className="w-full" size="lg">
                  <KeyRound size={16} />
                  Send Recovery Link
                </Button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setErrorMsg(null)
                }}
                className="block w-full text-center text-xs font-medium text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
              >
                Return to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[hsl(var(--muted))]">
          Loading studio login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  )
}

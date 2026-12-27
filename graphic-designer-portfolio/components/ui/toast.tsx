'use client'

import { toast } from 'sonner'

export { toast }

export function notifySuccess(message: string) {
  toast.success(message)
}

export function notifyError(message: string) {
  toast.error(message)
}

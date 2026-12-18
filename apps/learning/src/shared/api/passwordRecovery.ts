import { authApi } from './auth'

interface RecoverySession {
  email: string
  resetUrl?: string
}

let pending: RecoverySession | null = null
let timer: ReturnType<typeof setTimeout> | undefined

function clearRecovery() {
  pending = null

  if (timer !== undefined) {
    clearTimeout(timer)
    timer = undefined
  }
}

export const passwordRecovery = {
  async start(email: string) {
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      throw new Error('Please enter your email address.')
    }

    clearRecovery()

    await authApi.requestPasswordReset(normalizedEmail)

    pending = { email: normalizedEmail }

    timer = setTimeout(
      clearRecovery,
      15 * 60 * 1000,
    )
  },

  getPending() {
    return pending ? { email: pending.email } : null
  },

  canReset() {
    return Boolean(pending?.resetUrl)
  },

  async resend() {
    if (!pending) {
      throw new Error(
        'Recovery session expired. Please start again.',
      )
    }

    await authApi.requestPasswordReset(pending.email)
  },

  async verify(code: string) {
    const current = pending

    if (!current) {
      throw new Error(
        'Recovery session expired. Please start again.',
      )
    }

    if (!/^\d{6}$/.test(code.trim())) {
      throw new Error('Enter a valid verification code.')
    }

    const response = await authApi.verifyPasswordReset(
      current.email,
      code.trim(),
    )

    if (
      typeof response?.url !== 'string' ||
      !response.url
    ) {
      throw new Error('Invalid password recovery response.')
    }

    const origin = new URL(
      import.meta.env.VITE_API_URL ||
      'https://backend.allnovas.com',
    )

    const resetUrl = new URL(response.url, origin)

    if (
      resetUrl.origin !== origin.origin ||
      !/^\/api\/v1\/learning\/auth\/password\/reset-password\/[A-Za-z0-9_.-]{1,2048}\/$/.test(
        resetUrl.pathname,
      ) ||
      resetUrl.search ||
      resetUrl.hash
    ) {
      throw new Error('Invalid password recovery endpoint.')
    }

    if (pending !== current) {
      throw new Error('Recovery session expired.')
    }

    current.resetUrl = resetUrl.pathname
  },

  async reset(password: string, confirmPassword: string) {
    const current = pending

    if (!current?.resetUrl) {
      throw new Error(
        'Please verify your recovery code first.',
      )
    }

    if (!password || password !== confirmPassword) {
      throw new Error('Your passwords do not match.')
    }

    await authApi.resetPassword(
      current.resetUrl,
      password,
      confirmPassword,
    )

    if (pending === current) {
      clearRecovery()
    }
  },

  clear: clearRecovery,
}

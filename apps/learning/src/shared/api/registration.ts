import { authApi } from './auth'
import type { RegistrationRole } from '../context/sessionRoleContext'

interface RegistrationDetails {
  email: string
  role: RegistrationRole
  password: string
  confirmPassword: string
}

interface PendingRegistration extends RegistrationDetails {
  verificationToken?: string
  verificationExpiresAt?: number
}

let pendingRegistration: PendingRegistration | null = null
let registrationTimer: ReturnType<typeof setTimeout> | undefined

function clearRegistration() {
  pendingRegistration = null

  if (registrationTimer !== undefined) {
    clearTimeout(registrationTimer)
    registrationTimer = undefined
  }
}

export const registrationService = {
  async start(
    details: RegistrationDetails,
  ) {
    const email = details.email.trim().toLowerCase()

    if (!email || !details.password) {
      throw new Error('Email and password are required.')
    }

    if (
      details.role !== 'student' &&
      details.role !== 'tutor'
    ) {
      throw new Error('Please select an account type.')
    }

    if (details.password !== details.confirmPassword) {
      throw new Error('Passwords do not match.')
    }

    clearRegistration()

    const response = await authApi.signup(
      email,
      details.role,
    )

    pendingRegistration = {
      ...details,
      email,
    }

    registrationTimer = setTimeout(
      clearRegistration,
      15 * 60 * 1000,
    )

    return response
  },

  getPending() {
    if (!pendingRegistration) return null

    return {
      email: pendingRegistration.email,
      role: pendingRegistration.role,
    }
  },

  async resend() {
    const pending = pendingRegistration

    if (!pending) {
      throw new Error(
        'Registration session expired. Please sign up again.',
      )
    }

    return authApi.resendSignupCode(
      pending.email,
    )
  },

  canComplete() {
    return Boolean(
      pendingRegistration?.verificationToken &&
      pendingRegistration.verificationExpiresAt &&
      pendingRegistration.verificationExpiresAt > Date.now()
    )
  },

  async complete(password: string, confirmPassword: string) {
    const pending = pendingRegistration

    if (
      !pending?.verificationToken ||
      !pending.verificationExpiresAt ||
      pending.verificationExpiresAt <= Date.now()
    ) {
      throw new Error(
        'Verification expired. Please request a new code.',
      )
    }

    if (!password || password !== confirmPassword) {
      throw new Error('Passwords do not match.')
    }

    await authApi.createPassword(
      pending.verificationToken,
      password,
      confirmPassword,
    )

    if (pendingRegistration === pending) {
      clearRegistration()
    }
  },

  async verify(code: string) {
    const pending = pendingRegistration

    if (!pending) {
      throw new Error(
        'Registration session expired. Please sign up again.',
      )
    }

    const verificationCode = code.trim()

    if (!/^\d{6}$/.test(verificationCode)) {
      throw new Error(
        'Please enter a valid six-digit verification code.',
      )
    }

    if (
      !pending.verificationToken ||
      !pending.verificationExpiresAt ||
      pending.verificationExpiresAt <= Date.now()
    ) {
      const verification = await authApi.verifySignup(
        pending.email,
        verificationCode,
      )

      if (
        typeof verification.token !== 'string' ||
        !verification.token
      ) {
        throw new Error('Invalid verification response.')
      }

      const expiresAt = Date.parse(verification.expire_at)

      if (
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now()
      ) {
        throw new Error('Verification session expired.')
      }

      if (pendingRegistration !== pending) {
        throw new Error('Registration session expired.')
      }

      pending.verificationToken = verification.token
      pending.verificationExpiresAt = expiresAt
    }

    const password = pending.password
    const confirmPassword = pending.confirmPassword

    pending.password = ''
    pending.confirmPassword = ''

    await this.complete(password, confirmPassword)
  },

  clear() {
    clearRegistration()
  },
}

import { apiRequest } from './client'
import type { RegistrationRole } from '../context/sessionRoleContext'

const AUTH = '/api/v1/auth/'

export interface LearningProfile {
  id: string | number
  email: string
  first_name: string
  last_name: string
  role: RegistrationRole
  onboarding_completed: boolean
  created_at: string
}

export interface LoginResponse {
  token: string
  expires_at: string
  user_role: string
}

interface VerificationResponse {
  token: string
  expire_at: string
}

interface SignupResponse {
  message?: string
  beta_signup_code?: string
}

interface BetaAccessResponse {
  session_token: string
  expires_at: string
}

interface BetaStatus {
  private_beta_enabled: boolean
  active: boolean
  expires_at: string | null
}

export const authApi = {
  login(email: string, password: string, betaSession?: string) {
    return apiRequest<LoginResponse>(`${AUTH}login/`, {
      method: 'POST',
      body: { email, password },
      betaSession,
    })
  },

  signup(email: string, role: RegistrationRole, betaSession?: string) {
    return apiRequest<SignupResponse>(`${AUTH}signup/email/`, {
      method: 'POST',
      body: {
        email,
        user_type: role === 'student' ? 'Student' : 'Tutor',
      },
      betaSession,
    })
  },

  verifySignup(email: string, code: string, betaSession?: string) {
    return apiRequest<VerificationResponse>(
      `${AUTH}signup/verify-token/`,
      {
        method: 'POST',
        body: { email, token: code },
        betaSession,
      },
    )
  },

  resendSignupCode(email: string, betaSession?: string) {
    return apiRequest<SignupResponse>(
      `${AUTH}signup/resend-code/`,
      {
        method: 'POST',
        body: { email },
        betaSession,
      },
    )
  },

  createPassword(
    token: string,
    password: string,
    confirmPassword: string,
    betaSession?: string,
  ) {
    return apiRequest<unknown>(
      `${AUTH}signup/create-password/`,
      {
        method: 'POST',
        token,
        betaSession,
        body: {
          password,
          confirm_password: confirmPassword,
        },
      },
    )
  },

  profile(token: string, betaSession?: string, signal?: AbortSignal) {
    return apiRequest<LearningProfile>(
      '/api/v1/learning/profile/',
      { token, betaSession, signal },
    )
  },

  logout(token: string, betaSession?: string) {
    return apiRequest<unknown>(`${AUTH}logout/`, {
      method: 'POST',
      token,
      betaSession,
    })
  },

  logoutAll(token: string) {
    return apiRequest<unknown>(`${AUTH}logoutall/`, {
      method: 'POST',
      token,
    })
  },

  betaStatus(betaSession?: string) {
    return apiRequest<BetaStatus>(
      `${AUTH}beta/access/session/`,
      { betaSession },
    )
  },

  validateInvitation(code: string) {
    return apiRequest<BetaAccessResponse>(
      `${AUTH}beta/access/validate/`,
      {
        method: 'POST',
        body: { code },
      },
    )
  },

  requestPasswordReset(email: string, betaSession?: string) {
    return apiRequest<unknown>(
      `${AUTH}password/send-email-token/`,
      {
        method: 'POST',
        body: { email },
        betaSession,
      },
    )
  },

  verifyPasswordReset(
    email: string,
    code: string,
    betaSession?: string,
  ) {
    return apiRequest<{ url: string }>(
      `${AUTH}password/verify-email-token/`,
      {
        method: 'POST',
        body: { email, code },
        betaSession,
      },
    )
  },

  resetPassword(
    resetUrl: string,
    password: string,
    confirmPassword: string,
    betaSession?: string,
  ) {
    return apiRequest<unknown>(resetUrl, {
      method: 'POST',
      betaSession,
      body: {
        password,
        confirm_password: confirmPassword,
      },
    })
  },
}

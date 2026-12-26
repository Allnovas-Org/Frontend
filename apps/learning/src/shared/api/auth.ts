import { apiRequest } from './client'
import type { RegistrationRole } from '../context/sessionRoleContext'

const LEARNING_AUTH = '/api/v1/learning/auth/'
const SESSION = '/api/v1/learning/session/'

export interface LearningProfile {
  id: string | number
  email: string
  first_name: string
  last_name: string
  role: RegistrationRole
  onboarding_completed: boolean
  created_at: string
}


interface VerificationResponse {
  token: string
  expire_at: string
}

interface SignupResponse {
  message?: string
}



export interface CookieSessionResponse {
  profile: LearningProfile
  expires_at: string
}

export const authApi = {
  async csrfToken() {
    const result = await apiRequest<{ csrf_token: string }>(
      `${SESSION}csrf/`,
      { includeCookies: true },
    )

    if (
      typeof result?.csrf_token !== 'string' ||
      !result.csrf_token
    ) {
      throw new Error('Unable to establish a secure session.')
    }

    return result.csrf_token
  },

  async loginWithCookie(
    email: string,
    password: string,
    rememberMe: boolean,
    role?: 'student' | 'tutor',
  ) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<CookieSessionResponse>(
      `${SESSION}login/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body: {
          email,
          password,
          remember_me: rememberMe, ...(role ? { role } : {}),
        },
      },
    )
  },

  async switchRole(
    role: RegistrationRole,
    activate = false,
  ) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<CookieSessionResponse>(
      `${SESSION}switch-role/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body: { role, activate },
      },
    )
  },

  currentSession(signal?: AbortSignal) {
    return apiRequest<CookieSessionResponse>(
      `${SESSION}current/`,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async logoutWithCookie() {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<unknown>(
      `${SESSION}logout/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
      },
    )
  },

  async logoutAllWithCookie() {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<unknown>(
      `${SESSION}logout-all/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
      },
    )
  },


  signup(email: string, role: RegistrationRole) {
    return apiRequest<SignupResponse>(`${LEARNING_AUTH}signup/email/`, {
      method: 'POST',
      body: {
        email,
        user_type: role === 'student' ? 'Student' : 'Tutor',
      },
    })
  },

  verifySignup(email: string, code: string) {
    return apiRequest<VerificationResponse>(
      `${LEARNING_AUTH}signup/verify-token/`,
      {
        method: 'POST',
        body: { email, token: code },
      },
    )
  },

  resendSignupCode(email: string) {
    return apiRequest<SignupResponse>(
      `${LEARNING_AUTH}signup/resend-code/`,
      {
        method: 'POST',
        body: { email },
      },
    )
  },

  createPassword(
    token: string,
    password: string,
    confirmPassword: string,
  ) {
    return apiRequest<unknown>(
      `${LEARNING_AUTH}signup/create-password/`,
      {
        method: 'POST',
        token,
        body: {
          password,
          confirm_password: confirmPassword,
        },
      },
    )
  },






  requestPasswordReset(email: string) {
    return apiRequest<unknown>(
      `${LEARNING_AUTH}password/send-email-token/`,
      {
        method: 'POST',
        body: { email },
      },
    )
  },

  verifyPasswordReset(
    email: string,
    code: string,
  ) {
    return apiRequest<{ url: string }>(
      `${LEARNING_AUTH}password/verify-email-token/`,
      {
        method: 'POST',
        body: { email, code },
      },
    )
  },

  resetPassword(
    resetUrl: string,
    password: string,
    confirmPassword: string,
  ) {
    return apiRequest<unknown>(resetUrl, {
      method: 'POST',
      body: {
        password,
        confirm_password: confirmPassword,
      },
    })
  },
}

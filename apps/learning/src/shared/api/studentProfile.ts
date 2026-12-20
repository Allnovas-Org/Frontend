import { apiRequest, ApiError } from './client'
import { authApi } from './auth'

const BASE = '/api/v1/learning/student/profile/'

export type SkillLevel =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert'

export type OpportunityPreference =
  | 'internships'
  | 'volunteering'
  | 'freelance'
  | 'not_looking'

export type WorkPreference =
  | 'remote'
  | 'hybrid'
  | 'on_site'

export interface StudentSkill {
  name: string
  level: SkillLevel
}

export interface StudentProfileFields {
  first_name: string
  last_name: string
  location: string
  professional_headline: string
  biography: string
  career_goal: string
  linkedin_url: string
  github_url: string
  skills: StudentSkill[]
  interests: string[]
  opportunity_preferences: OpportunityPreference[]
  work_preferences: WorkPreference[]
}

export interface StudentProfileRecord
  extends StudentProfileFields {
  email: string
  has_photo: boolean
  completion_percentage: number
  onboarding_step: 1 | 2 | 3
  setup_completed: boolean
  completed_at: string | null
  updated_at: string | null
}

async function write(
  path: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
) {
  const csrfToken = await authApi.csrfToken()

  return apiRequest<StudentProfileRecord>(path, {
    method,
    body,
    csrfToken,
    includeCookies: true,
  })
}

export function validateStudentPhoto(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    throw new Error('Choose a JPEG or PNG image.')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Your profile photo must be 5 MB or smaller.')
  }

  if (!file.size) {
    throw new Error('The selected image is empty.')
  }
}

export const studentProfileApi = {
  get(signal?: AbortSignal) {
    return apiRequest<StudentProfileRecord>(BASE, {
      includeCookies: true,
      signal,
    })
  },

  save(fields: Partial<StudentProfileFields>) {
    return write(BASE, 'PATCH', fields)
  },

  progress(step: 1 | 2 | 3) {
    return write(BASE + 'progress/', 'POST', { step })
  },

  complete() {
    return write(BASE + 'complete/', 'POST', {})
  },

  uploadPhoto(file: File) {
    validateStudentPhoto(file)

    const body = new FormData()
    body.append('file', file)

    return write(BASE + 'photo/', 'POST', body)
  },

  removePhoto() {
    return write(BASE + 'photo/', 'DELETE')
  },

  async photo(signal?: AbortSignal): Promise<Blob> {
    const origin = (
      import.meta.env.VITE_API_URL ||
      'https://backend.allnovas.com'
    ).replace(/\/+$/, '')

    const url = new URL(BASE + 'photo/', origin)

    if (
      url.protocol !== 'https:' &&
      !['localhost', '127.0.0.1'].includes(url.hostname)
    ) {
      throw new Error('The Learning API requires HTTPS.')
    }

    const response = await fetch(url, {
      credentials: 'include',
      cache: 'no-store',
      redirect: 'error',
      headers: { Accept: '*/*' },
      signal,
    })

    if (!response.ok) {
      throw new ApiError(
        response.status,
        'Unable to load your profile photo.',
        null,
      )
    }

    const blob = await response.blob()

    if (
      !['image/jpeg', 'image/png'].includes(blob.type) ||
      blob.size > 5 * 1024 * 1024 ||
      !blob.size
    ) {
      throw new Error('Invalid profile photo response.')
    }

    return blob
  },
}

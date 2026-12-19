import { apiRequest } from './client'
import { authApi } from './auth'

import type {
  TutorExperienceRange,
  TutorIdentityDocumentType,
  TutorVerificationMethod,
  TutorOnboardingState,
} from '../../tutor/onboardingTypes'

const ENDPOINT = '/api/v1/learning/tutor/application/'

export type TutorApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'corrections_required'
  | 'approved'
  | 'rejected'

export type TutorDocumentKind =
  | 'profile_photo'
  | 'identity'
  | 'professional'

export interface TutorApplicationFields {
  first_name: string
  last_name: string
  phone_number: string
  location: string
  professional_title: string
  years_of_experience: TutorExperienceRange | ''
  current_organization: string
  portfolio_url: string
  subject_ids: string[]
  biography: string
  verification_method: TutorVerificationMethod | ''
}

export interface TutorApplicationRecord
  extends TutorApplicationFields {
  id: number | null
  status: TutorApplicationStatus
  onboarding_completed: boolean
  identity_verified: boolean
  professional_verified: boolean
  review_feedback: string
  submitted_at: string | null
  reviewed_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface TutorDocumentRecord {
  id: number
  kind: TutorDocumentKind
  document_type: TutorIdentityDocumentType | ''
  content_type: string
  size: number
  created_at: string
}

export function tutorApplicationFields(
  values: TutorOnboardingState,
): TutorApplicationFields {
  return {
    first_name:
      values.personalInformation.firstName.trim(),
    last_name:
      values.personalInformation.lastName.trim(),
    phone_number:
      values.personalInformation.phoneNumber.trim(),
    location:
      values.personalInformation.location.trim(),
    professional_title:
      values.professionalExperience.professionalTitle.trim(),
    years_of_experience:
      values.professionalExperience.yearsOfExperience,
    current_organization:
      values.professionalExperience.currentOrganization.trim(),
    portfolio_url:
      values.professionalExperience.portfolioUrl.trim(),
    subject_ids:
      [...values.expertise.subjectIds],
    biography:
      values.profile.biography.trim(),
    verification_method:
      values.verificationMethod ?? '',
  }
}

export function restoreTutorApplication(
  record: TutorApplicationRecord,
  documents: TutorDocumentRecord[],
): TutorOnboardingState {
  const identity = documents.find(
    (document) => document.kind === 'identity',
  )

  return {
    personalInformation: {
      firstName: record.first_name,
      lastName: record.last_name,
      phoneNumber: record.phone_number,
      location: record.location,
    },
    professionalExperience: {
      professionalTitle: record.professional_title,
      yearsOfExperience: record.years_of_experience,
      currentOrganization: record.current_organization,
      portfolioUrl: record.portfolio_url,
    },
    expertise: {
      subjectIds: [...record.subject_ids],
    },
    profile: {
      biography: record.biography,
      profileImage: null,
    },
    verificationMethod:
      record.verification_method || null,
    identityVerification: {
      documentType: identity?.document_type ?? '',
      frontDocument: null,
    },
    professionalVerification: {
      qualificationDocuments: [],
    },
  }
}

export function isEditableTutorApplication(
  status: TutorApplicationStatus,
) {
  return (
    status === 'draft' ||
    status === 'corrections_required'
  )
}

export const tutorOnboardingApi = {
  get(signal?: AbortSignal) {
    return apiRequest<TutorApplicationRecord>(
      ENDPOINT,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async save(fields: Partial<TutorApplicationFields>) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<TutorApplicationRecord>(
      ENDPOINT,
      {
        method: 'PATCH',
        includeCookies: true,
        csrfToken,
        body: fields,
      },
    )
  },

  documents(signal?: AbortSignal) {
    return apiRequest<TutorDocumentRecord[]>(
      `${ENDPOINT}documents/`,
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async upload(
    kind: TutorDocumentKind,
    file: File,
    documentType?: TutorIdentityDocumentType,
  ) {
    const csrfToken = await authApi.csrfToken()

    const body = new FormData()

    body.append('kind', kind)
    body.append('file', file)

    if (documentType) {
      body.append('document_type', documentType)
    }

    return apiRequest<TutorDocumentRecord>(
      `${ENDPOINT}documents/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body,
      },
    )
  },

  async removeDocument(documentId: number) {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<unknown>(
      `${ENDPOINT}documents/${documentId}/`,
      {
        method: 'DELETE',
        includeCookies: true,
        csrfToken,
      },
    )
  },

  async completeOnboarding() {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<TutorApplicationRecord>(
      `${ENDPOINT}complete-onboarding/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body: {},
      },
    )
  },

  async submit() {
    const csrfToken = await authApi.csrfToken()

    return apiRequest<TutorApplicationRecord>(
      `${ENDPOINT}submit/`,
      {
        method: 'POST',
        includeCookies: true,
        csrfToken,
        body: {},
      },
    )
  },
}

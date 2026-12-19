export type TutorExperienceRange =
  | 'Less than 1 year'
  | '1–3 years'
  | '3–5 years'
  | '5–10 years'
  | '10+ years'

export type TutorIdentityDocumentType =
  | 'National ID'
  | 'International Passport'
  | "Driver's License"

export type TutorVerificationMethod =
  | 'identity'
  | 'professional'

export interface TutorPersonalInformation {
  firstName: string
  lastName: string
  phoneNumber: string
  location: string
}

export interface TutorProfessionalExperience {
  professionalTitle: string
  yearsOfExperience: TutorExperienceRange | ''
  currentOrganization: string
  portfolioUrl: string
}

export interface TutorExpertiseSelection {
  subjectIds: string[]
}

export interface TutorProfileInformation {
  biography: string
  profileImage: File | null
}

export interface TutorIdentityVerification {
  documentType: TutorIdentityDocumentType | ''
  frontDocument: File | null
}

export interface TutorProfessionalVerification {
  qualificationDocuments: File[]
}

export interface TutorOnboardingState {
  personalInformation: TutorPersonalInformation
  professionalExperience: TutorProfessionalExperience
  expertise: TutorExpertiseSelection
  profile: TutorProfileInformation
  verificationMethod: TutorVerificationMethod | null
  identityVerification: TutorIdentityVerification
  professionalVerification: TutorProfessionalVerification
}

export interface TutorPersonalInformationPayload {
  firstName: string
  lastName: string
  phoneNumber: string
  location: string
}

export interface TutorProfessionalExperiencePayload {
  professionalTitle: string
  yearsOfExperience: TutorExperienceRange
  currentOrganization: string
  portfolioUrl?: string
}

export interface TutorProfilePayload {
  biography: string
  profileImage: File | null
}

export interface TutorIdentityVerificationPayload {
  method: 'identity'
  documentType: TutorIdentityDocumentType
  frontDocument: File
}

export interface TutorProfessionalVerificationPayload {
  method: 'professional'
  qualificationDocuments: File[]
}

export interface TutorOnboardingPayload {
  personalInformation: TutorPersonalInformationPayload
  professionalExperience: TutorProfessionalExperiencePayload
  expertise: TutorExpertiseSelection
  profile: TutorProfilePayload
  verification:
    | TutorIdentityVerificationPayload
    | TutorProfessionalVerificationPayload
}

export interface TutorSubject {
  id: string
  name: string
  expertise: string
}

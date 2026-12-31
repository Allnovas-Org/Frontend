import { AllnovaSignatureArrow as ArrowRight } from "../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react'
import { ArrowLeft, Camera, Check, ChevronDown, FileText, Info, Search, Trash2, Upload, UserRound, X } from "lucide-react";
import { useNavigate } from 'react-router-dom'
import {
  tutorOnboardingApi,
  tutorApplicationFields,
  restoreTutorApplication,
  isEditableTutorApplication,
  type TutorApplicationRecord,
  type TutorDocumentRecord,
} from '../shared/api/tutorOnboarding'
import { useAuthSession } from '../shared/hooks/useAuthSession'
import type {
  TutorExperienceRange,
  TutorIdentityDocumentType,
  TutorOnboardingState,
  TutorSubject,
  TutorVerificationMethod,
} from './onboardingTypes'

const stages = [
  'personal info',
  'experience',
  'diverse skill sets',
  'profile',
  'Verification',
] as const

const experienceRanges: readonly TutorExperienceRange[] = [
  'Less than 1 year',
  '1–3 years',
  '3–5 years',
  '5–10 years',
  '10+ years',
]

const identityTypes: readonly TutorIdentityDocumentType[] = [
  'National ID',
  'International Passport',
  "Driver's License",
]

const subjects: readonly TutorSubject[] = [
  { id: 'ui-ux-design', name: 'UI/UX Design', expertise: 'wireframing, prototyping' },
  { id: 'graphic-design', name: 'Graphic Design', expertise: 'branding, illustration' },
  { id: 'web-development', name: 'Web Development', expertise: 'HTML, CSS, JavaScript' },
  { id: 'mobile-development', name: 'Mobile Development', expertise: 'iOS, Android, React Native' },
  { id: 'data-analysis', name: 'Data Analysis', expertise: 'data visualization, statistics' },
  { id: 'content-strategy', name: 'Content Strategy', expertise: 'copywriting, SEO' },
  { id: 'digital-marketing', name: 'Digital Marketing', expertise: 'social media, email marketing' },
  { id: 'project-management', name: 'Project Management', expertise: 'agile, scrum, kanban' },
]

const titleSuggestions = [
  'Product Designer',
  'developer',
  'Data Analysis',
  'Interaction Designer',
] as const

interface LocalFile {
  file: File
  previewUrl: string | null
  documentId?: number
  storedSize?: number
}

type VerificationDialog = 'identity-type' | 'identity-document' | 'professional' | null

const initialState = (
  firstName = '',
  lastName = '',
): TutorOnboardingState => ({
  personalInformation: {
    firstName,
    lastName,
    phoneNumber: '',
    location: '',
  },
  professionalExperience: {
    professionalTitle: '',
    yearsOfExperience: '',
    currentOrganization: '',
    portfolioUrl: '',
  },
  expertise: { subjectIds: [] },
  profile: { biography: '', profileImage: null },
  verificationMethod: null,
  identityVerification: {
    documentType: '',
    frontDocument: null,
  },
  professionalVerification: {
    qualificationDocuments: [],
  },
})

function savedLocalFile(document: TutorDocumentRecord): LocalFile {
  const extension = document.content_type === 'application/pdf'
    ? 'pdf'
    : document.content_type === 'image/png'
      ? 'png'
      : 'jpg'

  return {
    file: new File(
      [],
      `Saved-${document.kind}-${document.id}.${extension}`,
      { type: document.content_type },
    ),
    previewUrl: null,
    documentId: document.id,
    storedSize: document.size,
  }
}

const maxProfileImageSize = 5 * 1024 * 1024
const maxVerificationFileSize = 10 * 1024 * 1024

export function TutorOnboardingPage() {
  const navigate = useNavigate()
  const { session } = useAuthSession()
  const [values, setValues] = useState<TutorOnboardingState>(() =>
    initialState(
      session?.profile.first_name ?? '',
      session?.profile.last_name ?? '',
    ),
  )
  const [application, setApplication] =
    useState<TutorApplicationRecord | null>(null)
  const [savedDocuments, setSavedDocuments] =
    useState<TutorDocumentRecord[]>([])
  const [loadingApplication, setLoadingApplication] = useState(true)
  const [applicationError, setApplicationError] = useState('')
  const [reloadApplication, setReloadApplication] = useState(0)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)

  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')
  const [completedVerificationMethod, setCompletedVerificationMethod] =
    useState<TutorVerificationMethod | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [exitDialogOpen, setExitDialogOpen] = useState(false)
  const [verificationDialog, setVerificationDialog] =
    useState<VerificationDialog>(null)
  const [subjectSearch, setSubjectSearch] = useState('')
  const [profileImage, setProfileImage] = useState<LocalFile | null>(null)
  const [identityDocument, setIdentityDocument] = useState<LocalFile | null>(null)
  const [professionalDocuments, setProfessionalDocuments] = useState<LocalFile[]>([])
  const professionalDocumentsRef = useRef(professionalDocuments)
  professionalDocumentsRef.current = professionalDocuments

  useEffect(() => {
    if (!profileImage?.previewUrl) return
    return () => URL.revokeObjectURL(profileImage.previewUrl!)
  }, [profileImage])

  useEffect(() => {
    if (!identityDocument?.previewUrl) return
    return () => URL.revokeObjectURL(identityDocument.previewUrl!)
  }, [identityDocument])

  useEffect(
    () => () => professionalDocumentsRef.current.forEach(({ previewUrl }) => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }),
    [],
  )

  useEffect(() => {
    const controller = new AbortController()

    async function loadApplication() {
      setLoadingApplication(true)
      setApplicationError('')

      try {
        const [record, documents] = await Promise.all([
          tutorOnboardingApi.get(controller.signal),
          tutorOnboardingApi.documents(controller.signal),
        ])

        if (controller.signal.aborted) return

        setApplication(record)
        setSavedDocuments(documents)
        setValues(restoreTutorApplication(record, documents))

        const identity = documents.find(
          (document) => document.kind === 'identity',
        )

        const photo = documents.find(
          (document) => document.kind === 'profile_photo',
        )

        const qualifications = documents.filter(
          (document) => document.kind === 'professional',
        )

        setIdentityDocument(
          identity ? savedLocalFile(identity) : null,
        )

        setProfileImage(
          photo ? savedLocalFile(photo) : null,
        )

        setCompletedVerificationMethod(null)

        setProfessionalDocuments(
          qualifications.map(savedLocalFile),
        )

        if (
          record.verification_method === 'identity' &&
          identity
        ) {
          setCompletedVerificationMethod('identity')
        } else if (
          record.verification_method === 'professional' &&
          identity &&
          qualifications.length > 0 &&
          qualifications.length <= 5
        ) {
          setCompletedVerificationMethod('professional')
        }

        if (record.status === 'corrections_required') {
          setNotice(record.review_feedback)
        }
      } catch (error) {
        if (controller.signal.aborted) return

        setApplicationError(
          error instanceof Error
            ? error.message
            : 'Unable to load your application.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoadingApplication(false)
        }
      }
    }

    void loadApplication()

    return () => controller.abort()
  }, [reloadApplication, session?.profile.id])

  function updatePersonalInformation(
    field: keyof TutorOnboardingState['personalInformation'],
    value: string,
  ) {
    setValues((current) => ({
      ...current,
      personalInformation: {
        ...current.personalInformation,
        [field]: value,
      },
    }))
    clearError(`personal.${field}`)
  }

  function updateExperience(
    field: keyof TutorOnboardingState['professionalExperience'],
    value: string,
  ) {
    setValues((current) => ({
      ...current,
      professionalExperience: {
        ...current.professionalExperience,
        [field]: value,
      },
    }))
    clearError(`experience.${field}`)
  }

  function clearError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function validateCurrentStep() {
    const nextErrors: Record<string, string> = {}

    if (step === 0) {
      const { firstName, lastName, phoneNumber, location } =
        values.personalInformation
      if (!firstName.trim()) nextErrors['personal.firstName'] = 'Enter your first name.'
      if (!lastName.trim()) nextErrors['personal.lastName'] = 'Enter your last name.'
      const phoneDigits = phoneNumber.replace(/\D/g, '')
      if (!phoneDigits) {
        nextErrors['personal.phoneNumber'] = 'Enter your phone number.'
      } else if (phoneDigits.length < 10 || phoneDigits.length > 11) {
        nextErrors['personal.phoneNumber'] = 'Enter a valid phone number.'
      }
      if (!location.trim()) nextErrors['personal.location'] = 'Enter your location.'
    }

    if (step === 1) {
      const { professionalTitle, yearsOfExperience, currentOrganization, portfolioUrl } =
        values.professionalExperience
      if (!professionalTitle.trim()) {
        nextErrors['experience.professionalTitle'] = 'Enter your professional title.'
      }
      if (!yearsOfExperience) {
        nextErrors['experience.yearsOfExperience'] = 'Select your years of experience.'
      }
      if (!currentOrganization.trim()) {
        nextErrors['experience.currentOrganization'] = 'Enter your current company or organization.'
      }
      if (portfolioUrl.trim() && !isValidHttpUrl(portfolioUrl.trim())) {
        nextErrors['experience.portfolioUrl'] = 'Enter a valid LinkedIn or portfolio URL.'
      }
    }

    if (step === 2 && values.expertise.subjectIds.length === 0) {
      nextErrors.expertise = 'Select at least one area you teach.'
    }

    if (step === 4 && !values.verificationMethod) {
      nextErrors.verificationMethod = 'Select a verification option to continue.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setNotice('')
      return false
    }
    return true
  }

  async function deferVerification() {
    if (savingRef.current || !application) return
    if (application.status !== 'draft' || step !== 4) return

    savingRef.current = true
    setSaving(true)
    setNotice('')

    try {
      const record = await tutorOnboardingApi.completeOnboarding()

      if (record.onboarding_completed !== true) {
        throw new Error('Unable to confirm onboarding completion.')
      }

      setApplication(record)
      navigate('/tutor/dashboard', { replace: true })
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to complete onboarding. Please try again.',
      )
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function continueStep() {
    if (savingRef.current || !application) return
    if (!isEditableTutorApplication(application.status)) return
    if (!validateCurrentStep()) return

    savingRef.current = true
    setSaving(true)
    setNotice('')

    try {
      const fields = tutorApplicationFields(values)

      const stepFields = [
        {
          first_name: fields.first_name,
          last_name: fields.last_name,
          phone_number: fields.phone_number,
          location: fields.location,
        },
        {
          professional_title: fields.professional_title,
          years_of_experience: fields.years_of_experience,
          current_organization: fields.current_organization,
          portfolio_url: fields.portfolio_url,
        },
        { subject_ids: fields.subject_ids },
        { biography: fields.biography },
        { verification_method: fields.verification_method },
      ]

      if (step === 3 && profileImage) {
        const uploaded = await saveDocument(
          'profile_photo',
          profileImage,
        )
        setProfileImage(uploaded)
      }

      const record = await tutorOnboardingApi.save(stepFields[step])

      setApplication(record)

      if (step < stages.length - 1) {
        setStep((current) => current + 1)
        return
      }

      if (
        completedVerificationMethod !== values.verificationMethod
      ) {
        throw new Error('Complete your document upload first.')
      }

      const submitted = await tutorOnboardingApi.submit()

      setApplication(submitted)
      setReviewOpen(false)
      setNotice('Your application has been submitted successfully.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to save your information. Please try again.',
      )
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  function previousStep() {
    if (savingRef.current) return
    setNotice('')
    setErrors({})
    setStep((current) => Math.max(0, current - 1))
  }

  function toggleSubject(subjectId: string) {
    setValues((current) => {
      const isSelected = current.expertise.subjectIds.includes(subjectId)
      return {
        ...current,
        expertise: {
          subjectIds: isSelected
            ? current.expertise.subjectIds.filter((id) => id !== subjectId)
            : [...current.expertise.subjectIds, subjectId],
        },
      }
    })
    clearError('expertise')
  }

  function handleProfileImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    const error = validateImage(file, maxProfileImageSize, true)
    if (error) {
      setErrors((current) => ({ ...current, profileImage: error }))
      return
    }

    const imageUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(imageUrl)
      if (image.width < 400 || image.height < 400) {
        setErrors((current) => ({
          ...current,
          profileImage: 'Choose a JPG or PNG image at least 400 × 400 pixels.',
        }))
        return
      }

      const previewUrl = URL.createObjectURL(file)
      setProfileImage({ file, previewUrl })
      setValues((current) => ({
        ...current,
        profile: { ...current.profile, profileImage: file },
      }))
      clearError('profileImage')
    }
    image.onerror = () => {
      URL.revokeObjectURL(imageUrl)
      setErrors((current) => ({
        ...current,
        profileImage: 'This image could not be opened. Choose a valid JPG or PNG.',
      }))
    }
    image.src = imageUrl
  }

  async function removeProfileImage() {
    if (savingRef.current) return

    const savedPhoto = savedDocuments.find(
      (document) => document.kind === 'profile_photo',
    )

    const target = profileImage?.documentId
      ? profileImage
      : savedPhoto
        ? savedLocalFile(savedPhoto)
        : profileImage

    if (!(await deleteSavedDocument(target))) return

    setProfileImage(null)
    setValues((current) => ({
      ...current,
      profile: { ...current.profile, profileImage: null },
    }))
    clearError('profileImage')
  }

  function handleIdentityDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    const error = validateImage(file, maxVerificationFileSize, false)
    if (error) {
      setErrors((current) => ({ ...current, identityDocument: error }))
      return
    }

    setCompletedVerificationMethod(null)
    const previewUrl = URL.createObjectURL(file)
    setIdentityDocument({ file, previewUrl })
    setValues((current) => ({
      ...current,
      identityVerification: {
        ...current.identityVerification,
        frontDocument: file,
      },
    }))
    clearError('identityDocument')
  }

  async function removeIdentityDocument() {
    if (savingRef.current) return

    const savedIdentity = savedDocuments.find(
      (document) => document.kind === 'identity',
    )

    const target = identityDocument?.documentId
      ? identityDocument
      : savedIdentity
        ? savedLocalFile(savedIdentity)
        : identityDocument

    if (!(await deleteSavedDocument(target))) return

    setCompletedVerificationMethod(null)
    setIdentityDocument(null)
    setValues((current) => ({
      ...current,
      identityVerification: {
        ...current.identityVerification,
        frontDocument: null,
      },
    }))
  }

  function addProfessionalDocuments(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (files.length === 0) return

    if (professionalDocuments.length + files.length > 5) {
      setErrors((current) => ({
        ...current,
        professionalDocuments:
          'A maximum of five professional documents is allowed.',
      }))
      return
    }

    const valid: LocalFile[] = []
    const nextErrors: string[] = []
    files.forEach((file) => {
      const error = validateVerificationFile(file, maxVerificationFileSize)
      if (error) {
        nextErrors.push(`${file.name}: ${error}`)
      } else {
        valid.push({
          file,
          previewUrl: file.type.startsWith('image/')
            ? URL.createObjectURL(file)
            : null,
        })
      }
    })

    if (valid.length > 0) {
      setCompletedVerificationMethod(null)
      setProfessionalDocuments((current) => [...current, ...valid])
      setValues((current) => ({
        ...current,
        professionalVerification: {
          ...current.professionalVerification,
          qualificationDocuments: [
            ...current.professionalVerification.qualificationDocuments,
            ...valid.map(({ file }) => file),
          ],
        },
      }))
      clearError('professionalDocuments')
    }
    if (nextErrors.length > 0) {
      setErrors((current) => ({
        ...current,
        professionalDocuments: nextErrors.join(' '),
      }))
    }
  }

  async function removeProfessionalDocument(index: number) {
    if (savingRef.current) return

    if (!(await deleteSavedDocument(professionalDocuments[index]))) return

    setCompletedVerificationMethod(null)
    const removed = professionalDocuments[index]
    if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl)
    setProfessionalDocuments((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    )
    setValues((current) => ({
      ...current,
      professionalVerification: {
        ...current.professionalVerification,
        qualificationDocuments:
          current.professionalVerification.qualificationDocuments.filter(
            (_, itemIndex) => itemIndex !== index,
          ),
      },
    }))
  }

  async function deleteSavedDocument(item: LocalFile | null) {
    if (!item?.documentId) return true

    savingRef.current = true
    setSaving(true)

    try {
      await tutorOnboardingApi.removeDocument(item.documentId)

      setSavedDocuments((current) =>
        current.filter((document) => document.id !== item.documentId),
      )

      return true
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to remove your document.'

      setNotice(message)
      setErrors((current) => ({
        ...current,
        profileImage: message,
        identityDocument: message,
        professionalDocuments: message,
      }))

      return false
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function saveDocument(
    kind: 'profile_photo' | 'identity' | 'professional',
    item: LocalFile,
  ): Promise<LocalFile> {
    if (item.documentId) {
      if (kind === 'identity') {
        const stored = savedDocuments.find(
          (document) => document.id === item.documentId,
        )

        if (
          stored?.document_type !==
          values.identityVerification.documentType
        ) {
          throw new Error(
            'Choose a new document matching your selected ID type.',
          )
        }
      }

      return item
    }

    const documentType = values.identityVerification.documentType

    if (kind === 'identity' && !documentType) {
      throw new Error('Select your identity document type.')
    }

    const document = await tutorOnboardingApi.upload(
      kind,
      item.file,
      kind === 'identity' && documentType
        ? documentType
        : undefined,
    )

    setSavedDocuments((current) => [
      ...current.filter((existing) =>
        kind === 'professional'
          ? existing.id !== document.id
          : existing.kind !== kind,
      ),
      document,
    ])

    return {
      ...item,
      documentId: document.id,
      storedSize: document.size,
    }
  }

  async function continueIdentityDocument() {
    if (savingRef.current) return

    if (!identityDocument) {
      setErrors((current) => ({
        ...current,
        identityDocument: 'Choose a photo of the front of your ID.',
      }))
      return
    }

    savingRef.current = true
    setSaving(true)

    try {
      const uploaded = await saveDocument(
        'identity',
        identityDocument,
      )

      setIdentityDocument(uploaded)

      if (values.verificationMethod === 'professional') {
        setCompletedVerificationMethod(null)
        setVerificationDialog('professional')
        setNotice('Identity document saved. Add your qualifications.')
        return
      }

      const record = await tutorOnboardingApi.save({
        verification_method: 'identity',
      })

      setApplication(record)
      setCompletedVerificationMethod('identity')
      setVerificationDialog(null)
      setNotice('Identity document saved. Verification is pending.')
    } catch (error) {
      setErrors((current) => ({
        ...current,
        identityDocument: error instanceof Error
          ? error.message
          : 'Unable to upload your document.',
      }))
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function finishProfessionalVerification() {
    if (savingRef.current) return

    const storedIdentity = savedDocuments.find(
      (document) => document.kind === 'identity',
    )

    if (
      !identityDocument?.documentId ||
      storedIdentity?.id !== identityDocument.documentId ||
      storedIdentity?.document_type !==
        values.identityVerification.documentType
    ) {
      setCompletedVerificationMethod(null)
      setVerificationDialog('identity-type')
      setNotice('Identity evidence is required before professional verification.')
      return
    }

    if (!professionalDocuments.length ||
        professionalDocuments.length > 5) {
      setErrors((current) => ({
        ...current,
        professionalDocuments:
          'Add between one and five professional documents.',
      }))
      return
    }

    savingRef.current = true
    setSaving(true)

    try {
      for (let index = 0; index < professionalDocuments.length; index++) {
        const uploaded = await saveDocument(
          'professional',
          professionalDocuments[index],
        )

        setProfessionalDocuments((current) =>
          current.map((item, position) =>
            position === index ? uploaded : item,
          ),
        )
      }

      const record = await tutorOnboardingApi.save({
        verification_method: 'professional',
      })

      setApplication(record)
      setCompletedVerificationMethod('professional')
      setVerificationDialog(null)
      setNotice('Professional documents saved. Review is pending.')
    } catch (error) {
      setErrors((current) => ({
        ...current,
        professionalDocuments: error instanceof Error
          ? error.message
          : 'Unable to upload your documents.',
      }))
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const filteredSubjects = subjects.filter((subject) =>
    `${subject.name} ${subject.expertise}`
      .toLowerCase()
      .includes(subjectSearch.trim().toLowerCase()),
  )

  if (loadingApplication || applicationError || !application) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <section className="max-w-md text-center">
          <p role="status">
            {loadingApplication
              ? 'Loading your application...'
              : applicationError || 'Application unavailable.'}
          </p>
          {!loadingApplication && (
            <button
              type="button"
              className="mt-4 rounded-md bg-primary px-5 py-2 text-white"
              onClick={() => setReloadApplication((current) => current + 1)}
            >
              Try again
            </button>
          )}
        </section>
      </main>
    )
  }

  if (!isEditableTutorApplication(application.status)) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <section className="max-w-md space-y-3 text-center">
          <h1 className="text-lg font-semibold">
            {application.status === 'submitted'
              ? 'Application submitted'
              : application.status === 'approved'
                ? 'Application approved'
                : 'Application not approved'}
          </h1>
          <p>
            {application.status === 'submitted'
              ? 'Your application is awaiting review and verification.'
              : application.review_feedback || 'Your application has been reviewed.'}
          </p>
          <button
            type="button"
            className="rounded-md bg-primary px-5 py-2 text-white"
            onClick={() => navigate('/tutor/dashboard')}
          >
            Go to dashboard
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white px-4 py-8 text-[#211827] sm:py-12">
      <div className="mx-auto w-full max-w-[584px]">
        <header className="mb-5 text-center">
          <h1 className="text-xl font-semibold leading-7 text-[#211827] sm:text-[22px]">
            {step === 0
              ? 'Let’s set up your tutor profile'
              : step === 1
                ? 'Tell us about your experience'
                : step === 2
                  ? 'What do you teach?'
                  : step === 3
                    ? 'Make your profile stand out'
                    : 'Verify your tutor account'}
          </h1>
          <p className="mt-1 text-[11px] leading-5 text-[#77717c]">
            {step === 0
              ? 'Tell us a little about yourself so learners know who they’ll be learning from.'
              : step === 1
                ? 'Help learners understand your professional background.'
                : step === 2
                  ? 'Select the areas you have expertise in.'
                  : step === 3
                    ? 'Add a photo and short introduction so learners can get to know you.'
                    : 'We verify tutor profiles to maintain a safe and trusted learning community.'}
          </p>
        </header>

        <section
          aria-busy={saving}
          inert={saving}
          className="rounded-lg border border-[#c6c4ce] bg-white p-4 sm:p-5"
        >
          <ProgressTracker step={step} />
          {step === 0 && (
            <PersonalInformationStep
              values={values.personalInformation}
              errors={errors}
              onChange={updatePersonalInformation}
            />
          )}
          {step === 1 && (
            <ExperienceStep
              values={values.professionalExperience}
              errors={errors}
              onChange={updateExperience}
            />
          )}
          {step === 2 && (
            <ExpertiseStep
              subjects={filteredSubjects}
              selectedIds={values.expertise.subjectIds}
              search={subjectSearch}
              error={errors.expertise}
              onSearch={setSubjectSearch}
              onToggle={toggleSubject}
            />
          )}
          {step === 3 && (
            <ProfileStep
              biography={values.profile.biography}
              profileImage={profileImage}
              imageError={errors.profileImage}
              onBiographyChange={(biography) =>
                setValues((current) => ({
                  ...current,
                  profile: { ...current.profile, biography },
                }))
              }
              onImageChange={handleProfileImage}
              onImageRemove={removeProfileImage}
            />
          )}
          {step === 4 && (
            <VerificationStep
              selectedMethod={values.verificationMethod}
              error={errors.verificationMethod}
              hasIdentityDocument={Boolean(identityDocument)}
              hasProfessionalDocuments={professionalDocuments.length > 0}
              notice={saving
                ? 'Saving your information...'
                : notice || application.review_feedback ||
                  (savedDocuments.length
                    ? `${savedDocuments.length} document(s) securely stored.`
                    : '')}
              onSelect={(method) => {
                setValues((current) => ({
                  ...current,
                  verificationMethod: method,
                }))
                setCompletedVerificationMethod(null)
                setReviewOpen(false)
                setNotice('')
                clearError('verificationMethod')
              }}
            />
          )}

          {step === 4 &&
            values.verificationMethod &&
            completedVerificationMethod === values.verificationMethod && (
              <>
                <button
                  type="button"
                  aria-expanded={reviewOpen}
                  onClick={() => {
                    setReviewOpen((current) => !current)
                    setNotice('')
                  }}
                  className="mt-4 min-h-9 w-full rounded-md border border-[#ded9e3] px-3 text-xs font-medium text-[#5f5269] hover:bg-[#faf8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
                >
                  {reviewOpen ? 'Hide application review' : 'Review application'}
                </button>
                {reviewOpen && (
                  <ApplicationReview
                    values={values}
                    subjects={subjects.filter((subject) =>
                      values.expertise.subjectIds.includes(subject.id),
                    )}
                    identityDocument={identityDocument}
                    professionalDocuments={professionalDocuments}
                  />
                )}
              </>
            )}

          {step === 4 && application.status === 'draft' && (
            <div className="mt-4">
              <p className="mb-2 text-xs leading-5 text-[#77717c]">
                You can access your dashboard and complete verification later.
                Verification is required before publishing courses.
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={deferVerification}
                className="min-h-9 w-full rounded-md border border-[#ded9e3] px-3 text-xs font-medium text-[#5f5269] hover:bg-[#faf8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
              >
                {application.onboarding_completed
                  ? 'Return to dashboard'
                  : 'Verify later'}
              </button>
            </div>
          )}

          {notice && step !== 4 && (
            <p role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {notice}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={step === 0 ? () => setExitDialogOpen(true) : previousStep}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#eceaf0] px-3 py-1.5 text-sm text-[#625b68] hover:bg-[#faf8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
            >
              {step > 0 && <ArrowLeft size={15} aria-hidden="true" />}
              {step === 0 ? 'Back' : 'Back'}
            </button>
            <button
              type="button"
              onClick={step === 4 ? openVerification : continueStep}
              className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#7410b6] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#5e0c94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
            >
              {step === 4
                ? values.verificationMethod
                  ? 'Continue'
                  : 'Continue'
                : 'Continue'}
              {step < 4 && <ArrowRight size={15} aria-hidden="true" />}
              {step === 4 && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          </div>
          {step === 4 &&
            values.verificationMethod &&
            completedVerificationMethod === values.verificationMethod &&
            reviewOpen && (
            <button
              type="button"
              onClick={continueStep}
              className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-[#ded9e3] px-3 text-xs font-medium text-[#5f5269] hover:bg-[#faf8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
            >
              Submit application
            </button>
          )}
        </section>

        <button
          type="button"
          disabled={saving}
          onClick={() => setExitDialogOpen(true)}
          className="mx-auto mt-4 block rounded-md px-3 py-2 text-xs text-[#7b7480] hover:text-[#5e0c94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
        >
          Exit onboarding
        </button>
      </div>

      {verificationDialog && (
        <VerificationDialog
          kind={verificationDialog}
          busy={saving}
          values={values}
          errors={errors}
          identityDocument={identityDocument}
          professionalDocuments={professionalDocuments}
          onClose={() => {
            setVerificationDialog(null)
            setErrors({})
          }}
          onBack={() => {
            if (verificationDialog === 'identity-document') {
              setVerificationDialog('identity-type')
            } else {
              setVerificationDialog(null)
            }
          }}
          onDocumentTypeChange={(documentType) => {
            setCompletedVerificationMethod(null)
            setValues((current) => ({
              ...current,
              identityVerification: {
                ...current.identityVerification,
                documentType,
              },
            }))
          }}
          onIdentityDocument={handleIdentityDocument}
          onIdentityDocumentRemove={removeIdentityDocument}
          onAddProfessionalDocuments={addProfessionalDocuments}
          onRemoveProfessionalDocument={removeProfessionalDocument}
          onContinueIdentityType={() => {
            if (!values.identityVerification.documentType) {
              setErrors((current) => ({
                ...current,
                identityType: 'Select an identity document type.',
              }))
              return
            }
            clearError('identityType')
            setVerificationDialog('identity-document')
          }}
          onContinueIdentity={continueIdentityDocument}
          onFinishProfessional={finishProfessionalVerification}
        />
      )}

      {exitDialogOpen && (
        <ExitConfirmation
          onCancel={() => setExitDialogOpen(false)}
          onConfirm={() => navigate('/', { replace: true })}
        />
      )}
    </main>
  )

  function openVerification() {
    if (savingRef.current) return
    if (!validateCurrentStep()) return
    setNotice('')
    setErrors({})
    if (values.verificationMethod === 'identity') {
      setVerificationDialog('identity-type')
    } else if (values.verificationMethod === 'professional') {
      setVerificationDialog(
        identityDocument?.documentId &&
        savedDocuments.some((document) =>
          document.kind === 'identity' &&
          document.id === identityDocument.documentId &&
          document.document_type === values.identityVerification.documentType
        )
          ? 'professional'
          : 'identity-type'
      )
    }
  }
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function validateImage(file: File, maxSize: number, profile: boolean) {
  const allowedTypes = profile
    ? ['image/jpeg', 'image/png']
    : ['image/jpeg', 'image/png']
  if (!allowedTypes.includes(file.type)) {
    return 'Choose a JPG or PNG image.'
  }
  if (file.size > maxSize) {
    return `Choose an image smaller than ${Math.floor(maxSize / 1024 / 1024)} MB.`
  }
  if (file.size === 0) return 'This file is empty. Choose another image.'
  return ''
}

function validateVerificationFile(file: File, maxSize: number) {
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
    return 'Use a PDF, JPG, or PNG file.'
  }
  if (file.size > maxSize) return 'File must be 10 MB or smaller.'
  if (file.size === 0) return 'This file is empty.'
  return ''
}

function ProgressTracker({ step }: { step: number }) {
  return (
    <div className="mb-5" aria-label={`Onboarding step ${step + 1} of ${stages.length}`}>
      <div
        className="h-[6px] overflow-hidden rounded-full bg-[#d7d9de]"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={stages.length}
        aria-valuenow={step + 1}
        aria-label="Tutor onboarding progress"
      >
        <span
          className="block h-full rounded-full bg-[#7410b6] transition-[width]"
          style={{ width: `${((step + 1) / stages.length) * 100}%` }}
        />
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-1">
        {stages.map((stage, index) => (
          <li
            key={stage}
            className={`flex min-w-0 items-center justify-center gap-1 text-center text-[8px] leading-3 sm:text-[9px] ${
              index <= step ? 'text-[#7410b6]' : 'text-[#a4a0aa]'
            }`}
          >
            <span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-current text-[7px] text-white">
              {index < step ? <Check size={8} /> : index + 1}
            </span>
            <span className="truncate">{stage}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PersonalInformationStep({
  values,
  errors,
  onChange,
}: {
  values: TutorOnboardingState['personalInformation']
  errors: Record<string, string>
  onChange: (
    field: keyof TutorOnboardingState['personalInformation'],
    value: string,
  ) => void
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="First name"
          value={values.firstName}
          placeholder="Enter your first name"
          error={errors['personal.firstName']}
          required
          onChange={(value) => onChange('firstName', value)}
        />
        <TextField
          label="Last name"
          value={values.lastName}
          placeholder="Enter your last name"
          error={errors['personal.lastName']}
          required
          onChange={(value) => onChange('lastName', value)}
        />
      </div>
      <div>
        <label
          htmlFor="tutor-phone"
          className="mb-1.5 block text-xs text-[#6d6671]"
        >
          Phone number <Required />
        </label>
        <div className={`flex min-h-10 items-center overflow-hidden rounded-md border bg-white focus-within:border-[#7410b6] ${
          errors['personal.phoneNumber'] ? 'border-[#ff6b5f]' : 'border-[#d5d7de]'
        }`}>
          <span className="inline-flex h-full min-h-10 shrink-0 items-center gap-2 border-r border-[#e5e3e9] px-3 text-xs text-[#625b68]">
            <span aria-hidden="true">🇳🇬</span>
            <span>+234</span>
          </span>
          <input
            id="tutor-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={values.phoneNumber}
            onChange={(event) =>
              onChange('phoneNumber', formatPhone(event.currentTarget.value))
            }
            aria-invalid={Boolean(errors['personal.phoneNumber'])}
            aria-describedby={errors['personal.phoneNumber'] ? 'tutor-phone-error' : undefined}
            placeholder="801 234 5678"
            className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-xs outline-none placeholder:text-[#b6bbc5]"
          />
        </div>
        <FieldError id="tutor-phone-error" message={errors['personal.phoneNumber']} />
      </div>
      <TextField
        label="Location"
        value={values.location}
        placeholder="City currently in, e.g. Lagos"
        error={errors['personal.location']}
        required
        onChange={(value) => onChange('location', value)}
      />
    </div>
  )
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
}

function ExperienceStep({
  values,
  errors,
  onChange,
}: {
  values: TutorOnboardingState['professionalExperience']
  errors: Record<string, string>
  onChange: (
    field: keyof TutorOnboardingState['professionalExperience'],
    value: string,
  ) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <TextField
          label="Professional title"
          value={values.professionalTitle}
          placeholder="e.g. product designer"
          error={errors['experience.professionalTitle']}
          required
          onChange={(value) => onChange('professionalTitle', value)}
        />
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px]">
          <span className="mr-1 text-[#a19ca7]">Suggested:</span>
          {titleSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onChange('professionalTitle', suggestion)}
              className="rounded-full bg-[#f7f6f8] px-2.5 py-1 text-[#908a96] hover:bg-[#f1e7f8] hover:text-[#7410b6] focus-visible:outline-2 focus-visible:outline-[#7410b6]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="tutor-years-experience"
          className="mb-1.5 block text-xs text-[#6d6671]"
        >
          Years of Experience <Required />
        </label>
        <div className="relative">
          <AllnovaPremiumSelect
            id="tutor-years-experience"
            value={values.yearsOfExperience}
            onChange={(event) => onChange('yearsOfExperience', event.currentTarget.value)}
            aria-invalid={Boolean(errors['experience.yearsOfExperience'])}
            className="min-h-10 w-full appearance-none rounded-md border border-[#d5d7de] bg-white px-3 py-2.5 pr-9 text-xs text-[#4c4652] outline-none focus:border-[#7410b6]"
          >
            <option value="">Select years of experience</option>
            {experienceRanges.map((range) => (
              <option key={range} value={range}>{range}</option>
            ))}
          </AllnovaPremiumSelect>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#625b68]"
            aria-hidden="true"
          />
        </div>
        <FieldError message={errors['experience.yearsOfExperience']} />
      </div>

      <TextField
        label="Current company / organization"
        value={values.currentOrganization}
        placeholder="Enter your current company or organization"
        error={errors['experience.currentOrganization']}
        required
        onChange={(value) => onChange('currentOrganization', value)}
      />
      <TextField
        label="LinkedIn or Portfolio URL"
        value={values.portfolioUrl}
        placeholder="https://www.linkedin.com/in/your-profile"
        error={errors['experience.portfolioUrl']}
        onChange={(value) => onChange('portfolioUrl', value)}
      />
      <p className="-mt-2 text-[10px] leading-4 text-[#aaa5ae]">
        Helps verify your credibility faster during tutor profile approval.
      </p>
    </div>
  )
}

function ExpertiseStep({
  subjects: visibleSubjects,
  selectedIds,
  search,
  error,
  onSearch,
  onToggle,
}: {
  subjects: readonly TutorSubject[]
  selectedIds: string[]
  search: string
  error?: string
  onSearch: (value: string) => void
  onToggle: (subjectId: string) => void
}) {
  const selectedSubjects = subjects.filter((subject) => selectedIds.includes(subject.id))
  const hiddenSelected = selectedIds
    .filter((id) => !visibleSubjects.some((subject) => subject.id === id))
    .map((id) => subjects.find((subject) => subject.id === id))
    .filter((subject): subject is TutorSubject => Boolean(subject))

  return (
    <section>
      {selectedIds.length > 0 && (
        <ul aria-label="Selected teaching areas" className="mb-3 flex min-h-11 flex-wrap gap-1.5 rounded-md border border-[#eceaf0] bg-[#fbfafc] p-2">
          {[...selectedSubjects, ...hiddenSelected].map((subject) => (
            <li key={subject.id}>
              <button
                type="button"
                onClick={() => onToggle(subject.id)}
                aria-label={`Remove ${subject.name}`}
                className="inline-flex min-h-7 items-center gap-1 rounded-md bg-[#7410b6] px-2 text-[10px] text-white hover:bg-[#5e0c94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7410b6]"
              >
                {subject.name}
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="mb-3 flex min-h-9 items-center gap-2 rounded-md border border-[#e3e0e8] px-2.5 text-[#918a98] focus-within:border-[#7410b6]">
        <Search size={14} aria-hidden="true" />
        <span className="sr-only">Search subject areas</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.currentTarget.value)}
          placeholder="Search subject areas"
          className="min-w-0 flex-1 bg-transparent text-xs text-[#4c4652] outline-none placeholder:text-[#a7a3ad]"
        />
      </label>
      <ul className="max-h-[390px] space-y-2 overflow-y-auto pr-1">
        {visibleSubjects.map((subject) => {
          const selected = selectedIds.includes(subject.id)
          return (
            <li key={subject.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(subject.id)}
                className={`flex min-h-[42px] w-full items-center gap-3 overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6] ${
                  selected
                    ? 'border-[#d6b7ed] bg-[#fcf8ff]'
                    : 'border-[#e8e6eb] bg-white hover:border-[#d6b7ed]'
                }`}
              >
                <span className="min-w-0 flex-1 px-2.5 py-1.5">
                  <span className="block truncate text-[11px] font-medium text-[#312a36]">
                    {subject.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[9px] text-[#99939f]">
                    {subject.expertise}
                  </span>
                </span>
                <span className={`flex min-h-[40px] w-8 shrink-0 items-center justify-center border-l ${
                  selected
                    ? 'border-[#7410b6] bg-[#7410b6] text-white'
                    : 'border-[#e8e6eb] bg-[#f7f6f8] text-[#c2bec6]'
                }`}>
                  <span className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                    selected ? 'border-white bg-white text-[#7410b6]' : 'border-current'
                  }`}>
                    {selected && <Check size={10} aria-hidden="true" />}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
        {visibleSubjects.length === 0 && (
          <li className="rounded-lg border border-dashed border-[#ded9e3] px-3 py-6 text-center text-xs text-[#817a88]">
            No subject areas match “{search}”.
          </li>
        )}
      </ul>
      {error && <FieldError message={error} />}
    </section>
  )
}

function ProfileStep({
  biography,
  profileImage,
  imageError,
  onBiographyChange,
  onImageChange,
  onImageRemove,
}: {
  biography: string
  profileImage: LocalFile | null
  imageError?: string
  onBiographyChange: (value: string) => void
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void
  onImageRemove: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-[70px] w-[70px] shrink-0">
          {profileImage ? (
            <img
              src={profileImage.previewUrl ?? ''}
              alt="Tutor profile preview"
              className="h-full w-full rounded-lg border border-dashed border-[#7410b6] object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-[#cbb2de] bg-[#f8f3fc] text-[#9688a0]">
              <UserRound size={30} aria-hidden="true" />
            </span>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={profileImage ? 'Replace profile picture' : 'Choose profile picture'}
            className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-md bg-[#7410b6] text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
          >
            <Camera size={15} aria-hidden="true" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={onImageChange}
            className="sr-only"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] leading-5 text-[#77717c]">
            Recommended: High-resolution square JPG or PNG. Minimum 400×400px.
          </p>
          {profileImage && (
            <div className="mt-1 flex items-center gap-2">
              <span className="max-w-[210px] truncate text-[10px] text-[#625b68]">
                {profileImage.file.name}
              </span>
              <button
                type="button"
                onClick={onImageRemove}
                className="inline-flex items-center gap-1 text-[10px] text-[#7a7181] hover:text-[#b42318]"
              >
                <Trash2 size={12} aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
          {imageError && <FieldError message={imageError} />}
        </div>
      </div>
      <label
        htmlFor="tutor-biography"
        className="mt-4 flex min-h-[185px] flex-col rounded-xl border border-[#dfe0e5] px-4 py-3 focus-within:border-[#7410b6]"
      >
        <span className="flex items-center justify-between text-xs font-medium text-[#39313f]">
          About
          <span className="text-[#9b94a0]" aria-hidden="true">✎</span>
        </span>
        <textarea
          id="tutor-biography"
          value={biography}
          onChange={(event) => onBiographyChange(event.currentTarget.value)}
          rows={6}
          aria-label="About"
          className="mt-2 min-h-[135px] w-full flex-1 resize-y border-0 bg-transparent text-sm leading-6 text-[#39313f] outline-none placeholder:text-[#b6b1bb]"
        />
      </label>
      <p className="mt-2 text-[10px] text-[#99939f]">
        Tell learners about your background, teaching approach, and what they can expect.
      </p>
    </section>
  )
}

function VerificationStep({
  selectedMethod,
  error,
  hasIdentityDocument,
  hasProfessionalDocuments,
  notice,
  onSelect,
}: {
  selectedMethod: TutorVerificationMethod | null
  error?: string
  hasIdentityDocument: boolean
  hasProfessionalDocuments: boolean
  notice: string
  onSelect: (method: TutorVerificationMethod) => void
}) {
  return (
    <section>
      <fieldset>
        <legend className="mb-2 text-[10px] font-medium text-[#6d6671]">
          Select verification method <Required />
        </legend>
        <div className="space-y-2">
          <VerificationChoice
            value="identity"
            selected={selectedMethod === 'identity'}
            title="Identity Verification"
            description="Verify your identity with a valid government-issued ID"
            onSelect={onSelect}
          />
          <VerificationChoice
            value="professional"
            selected={selectedMethod === 'professional'}
            title="Professional Verification"
            description="Provide a valid government-issued ID and evidence of your qualifications."
            onSelect={onSelect}
          />
        </div>
      </fieldset>
      {error && <FieldError message={error} />}
      <p className="mt-2 flex items-start gap-1 text-[9px] leading-4 text-[#9b96a0]">
        <Info size={11} className="mt-0.5 shrink-0" aria-hidden="true" />
        Your profile will be reviewed by the Allnova team. Verification and approval are not automatic.
      </p>
      {(hasIdentityDocument || hasProfessionalDocuments) && (
        <div className="mt-3 rounded-lg border border-[#e5e0ea] bg-[#fbf9fc] p-3 text-[10px] leading-4 text-[#645b6d]">
          {hasIdentityDocument && Boolean(selectedMethod) && (
            <p>Identity document selected. Upload and verification are separate steps.</p>
          )}
          {hasProfessionalDocuments && selectedMethod === 'professional' && (
            <p>{hasProfessionalDocuments ? 'Professional document(s)' : 'No documents'} selected. Upload and review are separate steps.</p>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-900">
          {notice}
        </p>
      )}
    </section>
  )
}

function ApplicationReview({
  values,
  subjects: selectedSubjects,
  identityDocument,
  professionalDocuments,
}: {
  values: TutorOnboardingState
  subjects: readonly TutorSubject[]
  identityDocument: LocalFile | null
  professionalDocuments: LocalFile[]
}) {
  const { personalInformation, professionalExperience, profile } = values
  const verificationDocuments =
    values.verificationMethod === 'identity'
      ? identityDocument
        ? [identityDocument.file.name]
        : []
      : [
          ...(identityDocument ? [identityDocument.file.name] : []),
          ...professionalDocuments.map(({ file }) => file.name),
        ]

  return (
    <section
      aria-labelledby="tutor-application-review-title"
      className="mt-4 space-y-3 rounded-md border border-[#e8e4eb] bg-[#fcfbfd] p-3"
    >
      <h2
        id="tutor-application-review-title"
        className="text-sm font-medium text-[#39313f]"
      >
        Review your information
      </h2>
      <ReviewGroup title="Personal information">
        <p>{personalInformation.firstName} {personalInformation.lastName}</p>
        <p>{personalInformation.phoneNumber} · {personalInformation.location}</p>
      </ReviewGroup>
      <ReviewGroup title="Professional experience">
        <p>{professionalExperience.professionalTitle}</p>
        <p>
          {professionalExperience.yearsOfExperience} · {professionalExperience.currentOrganization}
        </p>
        {professionalExperience.portfolioUrl && <p>{professionalExperience.portfolioUrl}</p>}
      </ReviewGroup>
      <ReviewGroup title="Teaching expertise">
        <p>{selectedSubjects.map(({ name }) => name).join(', ')}</p>
      </ReviewGroup>
      <ReviewGroup title="Profile">
        <p>{profile.profileImage ? 'Profile photo selected' : 'No profile photo selected'}</p>
        <p>{profile.biography || 'No biography provided'}</p>
      </ReviewGroup>
      <ReviewGroup title="Verification documents">
        <p>
          {values.verificationMethod === 'identity'
            ? `Identity · ${values.identityVerification.documentType}`
            : 'Professional credentials'}
        </p>
        <ul className="list-inside list-disc">
          {verificationDocuments.map((name, index) => (
            <li key={`${name}-${index}`} className="break-all">{name}</li>
          ))}
        </ul>
        <p>Identity verification is pending authorized review.</p>
      </ReviewGroup>
      <p className="text-[10px] leading-4 text-[#776f7c]">
        Review your saved information before submitting your application.
        Submission does not mean verification or approval.
      </p>
    </section>
  )
}

function ReviewGroup({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="space-y-0.5 text-[10px] leading-4 text-[#6d6671]">
      <h3 className="font-medium text-[#39313f]">{title}</h3>
      {children}
    </div>
  )
}

function VerificationChoice({
  value,
  selected,
  title,
  description,
  onSelect,
}: {
  value: TutorVerificationMethod
  selected: boolean
  title: string
  description: string
  onSelect: (method: TutorVerificationMethod) => void
}) {
  return (
    <label className={`flex min-h-[52px] cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-[#7410b6]/30 ${
      selected ? 'border-[#cda7e9] bg-[#fcf8ff]' : 'border-[#dfe0e5] bg-[#fcfdfd]'
    }`}>
      <input
        type="radio"
        name="verification-method"
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
        className="mt-1 h-3.5 w-3.5 accent-[#7410b6]"
      />
      <span className="min-w-0">
        <span className="block text-xs font-medium text-[#39313f]">{title}</span>
        <span className="mt-0.5 block text-[10px] leading-4 text-[#8d8792]">{description}</span>
      </span>
    </label>
  )
}

function VerificationDialog({
  kind,
  busy,
  values,
  errors,
  identityDocument,
  professionalDocuments,
  onClose,
  onBack,
  onDocumentTypeChange,
  onIdentityDocument,
  onIdentityDocumentRemove,
  onAddProfessionalDocuments,
  onRemoveProfessionalDocument,
  onContinueIdentityType,
  onContinueIdentity,
  onFinishProfessional,
}: {
  kind: Exclude<VerificationDialog, null>
  busy: boolean
  values: TutorOnboardingState
  errors: Record<string, string>
  identityDocument: LocalFile | null
  professionalDocuments: LocalFile[]
  onClose: () => void
  onBack: () => void
  onDocumentTypeChange: (value: TutorIdentityDocumentType) => void
  onIdentityDocument: (event: ChangeEvent<HTMLInputElement>) => void
  onIdentityDocumentRemove: () => void
  onAddProfessionalDocuments: (event: ChangeEvent<HTMLInputElement>) => void
  onRemoveProfessionalDocument: (index: number) => void
  onContinueIdentityType: () => void
  onContinueIdentity: () => void
  onFinishProfessional: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isIdentityType = kind === 'identity-type'
  const isIdentityDocument = kind === 'identity-document'

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const title = isIdentityType
    ? 'Identity Verification'
    : isIdentityDocument
      ? 'Identity Verification'
      : 'Professional Verification'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="verification-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-[550px] overflow-y-auto rounded-lg border border-[#d7d4dc] bg-white p-0 text-[#211827] shadow-2xl backdrop:bg-black/50"
    >
      {busy && <p role="status" className="p-3 text-xs">Saving documents securely...</p>}
      <section inert={busy} className="p-4 sm:p-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="verification-dialog-title" className="text-lg font-medium text-[#261b2d]">
              {title}
            </h2>
            <p className="mt-1 text-[10px] text-[#8e8793]">
              {isIdentityType
                ? 'Government ID validation'
                : isIdentityDocument
                  ? 'Capture the front of your selected ID'
                  : 'Certificates, diplomas & proof of work'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close verification dialog"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#716a76] hover:bg-[#f4f1f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </header>

        {isIdentityType && (
          <section className="mt-4">
            <h3 className="mb-2 text-[10px] text-[#76707b]">Select ID Type</h3>
            <div className="space-y-1.5">
              {identityTypes.map((documentType) => (
                <label
                  key={documentType}
                  className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 text-xs transition ${
                    values.identityVerification.documentType === documentType
                      ? 'border-[#c79be7] text-[#7410b6] shadow-[0_0_0_2px_rgba(116,16,182,0.12)]'
                      : 'border-[#dedbe3] text-[#77717c] hover:border-[#c79be7]'
                  }`}
                >
                  <input
                    type="radio"
                    name="identity-document-type"
                    value={documentType}
                    checked={values.identityVerification.documentType === documentType}
                    onChange={() => onDocumentTypeChange(documentType)}
                    className="h-3.5 w-3.5 accent-[#7410b6]"
                  />
                  {documentType}
                </label>
              ))}
            </div>
            <VerificationHint>
              Your profile will be reviewed by the Allnova team. We&apos;ll notify you once your account is approved.
            </VerificationHint>
            <ModalActions onBack={onBack} onContinue={onContinueIdentityType} continueLabel="Continue" />
            {errors.identityType && <FieldError message={errors.identityType} />}
          </section>
        )}

        {isIdentityDocument && (
          <section className="mt-4 space-y-3">
            <p className="text-[10px] text-[#8e8793]">
              Capture the front of your {values.identityVerification.documentType || 'ID'}.
            </p>
            <DocumentDropzone
              title="Your ID will appear here"
              file={identityDocument}
              imageOnly
              onChange={onIdentityDocument}
              onRemove={onIdentityDocumentRemove}
            />
            <p className="text-[10px] text-[#8e8793]">Upload ID</p>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-[#dedbe3] px-3 text-xs text-[#8d8792] hover:border-[#c79be7]">
              <Upload size={15} aria-hidden="true" />
              Choose Existing Photo
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={onIdentityDocument}
                className="sr-only"
              />
            </label>
            <VerificationHint>
              BVN/NIN verification is not currently available.
              Do not enter or send your number.
            </VerificationHint>
            <VerificationHint>
              Documents are stored privately and reviewed by authorized personnel.
            </VerificationHint>
            <ModalActions
              onBack={onBack}
              onContinue={onContinueIdentity}
              continueLabel="Continue"
            />
            {errors.identityDocument && <FieldError message={errors.identityDocument} />}
          </section>
        )}

        {!isIdentityType && !isIdentityDocument && (
          <section className="mt-4 space-y-3">
            <div className="text-[10px] text-[#8e8793]">
              <span>Upload Qualifications</span>
              <DocumentDropzone
                title="Your document will appear here"
                file={professionalDocuments[professionalDocuments.length - 1] ?? null}
                onChange={onAddProfessionalDocuments}
              />
            </div>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-dashed border-[#cbc4d1] px-3 text-xs text-[#77717c] hover:border-[#7410b6] hover:bg-[#fcf8ff]">
              <Upload size={15} aria-hidden="true" />
              Add qualification or proof-of-work documents
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png"
                multiple
                onChange={onAddProfessionalDocuments}
                className="sr-only"
              />
            </label>
            <ul className="space-y-1.5" aria-label="Attached qualification documents">
              {professionalDocuments.map((item, index) => (
                <li
                  key={`${item.file.name}-${item.file.lastModified}-${index}`}
                  className="flex min-h-10 items-center gap-2 rounded-md border border-[#dedbe3] px-2.5 py-1.5"
                >
                  {item.previewUrl ? (
                    <img src={item.previewUrl} alt="" className="h-7 w-7 rounded object-cover" />
                  ) : (
                    <FileText size={17} className="shrink-0 text-[#7410b6]" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] text-[#77717c]">{item.file.name}</span>
                    <span className="block text-[9px] text-[#9d97a2]">
                      {formatDocumentType(item.file)} · {formatFileSize(item.storedSize ?? item.file.size)}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => onRemoveProfessionalDocument(index)}
                    className="rounded p-1.5 text-[#817a86] hover:bg-[#f5f2f7] hover:text-[#b42318]"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <VerificationHint>
              BVN/NIN verification is not currently available.
              Do not enter or send your number.
            </VerificationHint>
            <VerificationHint>
              Documents are stored privately and reviewed by authorized personnel.
            </VerificationHint>
            {errors.professionalDocuments && <FieldError message={errors.professionalDocuments} />}
            <ModalActions
              onBack={onBack}
              onContinue={onFinishProfessional}
              continueLabel="Done"
            />
          </section>
        )}
      </section>
    </dialog>
  )
}

function DocumentDropzone({
  title,
  file,
  imageOnly = false,
  onChange,
  onRemove,
}: {
  title: string
  file: LocalFile | null
  imageOnly?: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove?: () => void
}) {
  const inputId = useId()
  return (
    <div className="mt-2">
      <label
        htmlFor={inputId}
        className="flex min-h-[112px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-md border border-dashed border-[#d4cddd] bg-white text-center hover:border-[#7410b6] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#7410b6]"
      >
        {file?.previewUrl ? (
          <img src={file.previewUrl} alt={`${file.file.name} local preview`} className="max-h-[150px] w-full object-contain" />
        ) : (
          <>
            {file ? (
              <FileText size={19} className="text-[#81778b]" aria-hidden="true" />
            ) : (
              <Camera size={19} className="text-[#8e8793]" aria-hidden="true" />
            )}
            <span className="mt-1 text-[10px] text-[#8e8793]">
              {file ? file.file.name : title}
            </span>
            {!file && (
              <span className="mt-1 text-[9px] text-[#a7a1ab]">
                {imageOnly ? 'JPG or PNG · up to 10 MB' : 'PDF, JPG or PNG · up to 10 MB'}
              </span>
            )}
          </>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept={imageOnly ? 'image/jpeg,image/png' : 'application/pdf,image/jpeg,image/png'}
        onChange={onChange}
        className="sr-only"
      />
      {file && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-1 inline-flex items-center gap-1 rounded text-[10px] text-[#b42318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b42318]"
        >
          <Trash2 size={12} aria-hidden="true" />
          Remove
        </button>
      )}
    </div>
  )
}

function ModalActions({
  onBack,
  onContinue,
  continueLabel,
}: {
  onBack: () => void
  onContinue: () => void
  continueLabel: string
}) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="min-h-9 rounded-md border border-[#eceaf0] px-3 text-sm text-[#625b68] hover:bg-[#faf8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
      >
        Back
      </button>
      <button
        type="button"
        onClick={onContinue}
        className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#7410b6] px-3.5 text-sm font-medium text-white hover:bg-[#5e0c94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7410b6]"
      >
        {continueLabel}
        {continueLabel !== 'Done' && <ArrowRight size={15} aria-hidden="true" />}
      </button>
    </div>
  )
}

function VerificationHint({ children }: { children: string }) {
  return (
    <p className="mt-2 flex items-center gap-1 text-[9px] leading-4 text-[#99939f]">
      <Info size={11} aria-hidden="true" />
      {children}
    </p>
  )
}

function ExitConfirmation({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void
  onConfirm: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tutor-exit-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-[#ded9e3] bg-white p-0 text-[#211827] shadow-2xl backdrop:bg-black/40"
    >
      <section className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="tutor-exit-title" className="text-base font-semibold">Exit onboarding?</h2>
            <p className="mt-2 text-sm leading-5 text-[#77717c]">
              Your details and selected documents are temporary and will be lost when you leave this page.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Keep editing profile"
            className="rounded p-1 text-[#77717c] hover:bg-[#f5f2f7]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#ded9e3] px-3 py-2 text-xs font-medium"
          >
            Keep editing
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-md bg-[#7410b6] px-3 py-2 text-xs font-medium text-white"
          >
            Exit onboarding
          </button>
        </div>
      </section>
    </dialog>
  )
}

function TextField({
  label,
  value,
  placeholder,
  error,
  required = false,
  inputMode,
  maxLength,
  onChange,
}: {
  label: string
  value: string
  placeholder: string
  error?: string
  required?: boolean
  inputMode?: 'numeric' | 'text' | 'url'
  maxLength?: number
  onChange: (value: string) => void
}) {
  const id = `tutor-field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs text-[#6d6671]">
        {label} {required && <Required />}
      </label>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-10 w-full rounded-md border bg-white px-3 py-2.5 text-xs text-[#39313f] outline-none placeholder:text-[#b6bbc5] focus:border-[#7410b6] ${
          error ? 'border-[#ff6b5f]' : 'border-[#d5d7de]'
        }`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function Required() {
  return <span aria-hidden="true" className="font-semibold text-[#eb5147]">*</span>
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1 text-[10px] leading-4 text-[#eb5147]">
      {message}
    </p>
  )
}

function formatDocumentType(file: File) {
  if (file.type === 'application/pdf') return 'Document'
  return file.type === 'image/png' ? 'PNG image' : 'JPG image'
}

function formatFileSize(size: number) {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`
}

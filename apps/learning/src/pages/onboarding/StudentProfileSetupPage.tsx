import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Camera, Check, UserRound } from "lucide-react";
import { useNavigate } from 'react-router-dom'
import logo from '../../assets/allnova-logo.png'

import {
  studentProfileApi,
  validateStudentPhoto,
  type StudentProfileFields,
  type StudentProfileRecord,
  type SkillLevel,
  type OpportunityPreference,
  type WorkPreference,
} from '../../shared/api/studentProfile'

import {
  useStudentProfile,
} from '../../shared/context/studentProfileContext'

const inputClass =
  'mt-2 w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#6a0dad]'

const levels: SkillLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
]

const opportunities: {
  value: OpportunityPreference
  label: string
}[] = [
  { value: 'internships', label: 'Internships' },
  { value: 'volunteering', label: 'Volunteering' },
  { value: 'freelance', label: 'Freelance opportunities' },
  { value: 'not_looking', label: 'Not looking right now' },
]

const workOptions: {
  value: WorkPreference
  label: string
}[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'on_site', label: 'On-site' },
]

const stages = [
  {
    title: 'Tell us about yourself',
    description: 'Let us personalize your learning experience.',
  },
  {
    title: 'Your professional profile',
    description: 'Tell us where you are and where you want to go.',
  },
  {
    title: 'Your skills and interests',
    description: 'Help us understand your interests and opportunities.',
  },
]

function ProfileSetupForm({
  initial,
}: {
  initial: StudentProfileRecord
}) {
  const navigate = useNavigate()
  const { photo, acceptProfile, photoError } =
    useStudentProfile()

  const [step, setStep] = useState(initial.onboarding_step)
  const [fields, setFields] =
    useState<StudentProfileFields>(initial)

  const [interestText, setInterestText] =
    useState(initial.interests.join(', '))

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  function update<K extends keyof StudentProfileFields>(
    key: K,
    value: StudentProfileFields[K],
  ) {
    setFields(current => ({
      ...current,
      [key]: value,
    }))
  }

  async function uploadPhoto(file?: File) {
    if (!file || lock.current) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      validateStudentPhoto(file)

      const record = await studentProfileApi.uploadPhoto(file)

      acceptProfile(record, true)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to upload your photo.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  async function removePhoto() {
    if (lock.current) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      acceptProfile(
        await studentProfileApi.removePhoto(),
        true,
      )
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to remove your photo.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  async function advance(skip = false) {
    if (lock.current) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      let payload: Partial<StudentProfileFields> = {}

      if (step === 1) {
        if (
          !fields.first_name.trim() ||
          !fields.last_name.trim()
        ) {
          throw new Error('Enter your first and last names.')
        }

        payload = {
          first_name: fields.first_name.trim(),
          last_name: fields.last_name.trim(),
          location: fields.location.trim(),
        }
      }

      if (step === 2 && !skip) {
        payload = {
          professional_headline: fields.professional_headline.trim(),
          biography: fields.biography.trim(),
          career_goal: fields.career_goal.trim(),
          linkedin_url: fields.linkedin_url.trim(),
          github_url: fields.github_url.trim(),
        }
      }

      if (step === 3 && !skip) {
        payload = {
          skills: fields.skills
            .map(skill => ({
              ...skill,
              name: skill.name.trim(),
            }))
            .filter(skill => skill.name),
          interests: interestText
            .split(',')
            .map(value => value.trim())
            .filter(Boolean),
          opportunity_preferences:
            fields.opportunity_preferences,
          work_preferences: fields.work_preferences,
        }
      }

      if (Object.keys(payload).length) {
        const saved = await studentProfileApi.save(payload)
        acceptProfile(saved)
        setFields(saved)
        setInterestText(saved.interests.join(', '))
      }

      if (step < 3) {
        const next = (step + 1) as 2 | 3
        const record = await studentProfileApi.progress(next)

        acceptProfile(record)
        setFields(record)
        setInterestText(record.interests.join(', '))
        setStep(record.onboarding_step)
      } else {
        const record = await studentProfileApi.complete()

        if (!record.setup_completed) {
          throw new Error('Profile completion was not confirmed.')
        }

        acceptProfile(record)
        navigate('/dashboard', { replace: true })
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to save your profile.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  async function goBack() {
    if (step === 1 || lock.current) return

    lock.current = true
    setBusy(true)
    setError('')

    try {
      const previous = (step - 1) as 1 | 2
      const record = await studentProfileApi.progress(previous)

      acceptProfile(record)
      setStep(record.onboarding_step)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to return to the previous step.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  function toggleOpportunity(value: OpportunityPreference) {
    const current = fields.opportunity_preferences

    if (current.includes(value)) {
      update(
        'opportunity_preferences',
        current.filter(item => item !== value),
      )
      return
    }

    update(
      'opportunity_preferences',
      value === 'not_looking'
        ? ['not_looking']
        : [
            ...current.filter(item => item !== 'not_looking'),
            value,
          ],
    )
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void advance()
  }

  return (
    <main className="min-h-screen bg-[#fcfbfd] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <img
          src={logo}
          alt="Allnova"
          className="mx-auto mb-8 h-10 w-auto object-contain"
        />

        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-9">
          <div className="mb-7">
            <p className="text-sm font-medium text-[#6a0dad]">
              Profile setup · Step {step} of 3
            </p>

            <div className="mt-3 flex gap-2">
              {[1, 2, 3].map(value => (
                <div
                  key={value}
                  className={`h-1.5 flex-1 rounded-full ${
                    value <= step
                      ? 'bg-[#6a0dad]'
                      : 'bg-gray-100'
                  }`}
                />
              ))}
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-950">
              {stages[step - 1].title}
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {stages[step - 1].description}
            </p>
          </div>

          {error && (
            <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </p>
          )}

          <form onSubmit={submit}>
            <fieldset disabled={busy} className="space-y-5">

              {step === 1 && (
                <>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-violet-50 text-[#6a0dad]">
                      {photo ? (
                        <img
                          src={photo}
                          alt="Your profile"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound size={32} />
                      )}
                    </div>

                    <div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium">
                        <Camera size={16} />
                        Upload photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png"
                          className="sr-only"
                          onChange={event => {
                            const file = event.target.files?.[0]
                            event.target.value = ''
                            void uploadPhoto(file)
                          }}
                        />
                      </label>

                      {photo && (
                        <button
                          type="button"
                          onClick={() => void removePhoto()}
                          className="ml-3 text-xs text-rose-600"
                        >
                          Remove
                        </button>
                      )}

                      <p className="mt-2 text-xs text-gray-500">
                        Optional · JPG or PNG · Max 5 MB
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Minimum 400 × 400 pixels
                      </p>

                      {photoError && (
                        <p className="mt-1 text-xs text-gray-500">
                          {photoError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-gray-700">
                      First name *
                      <input
                        required
                        maxLength={150}
                        autoComplete="given-name"
                        value={fields.first_name}
                        onChange={event => update('first_name', event.target.value)}
                        className={inputClass}
                      />
                    </label>

                    <label className="text-sm font-medium text-gray-700">
                      Last name *
                      <input
                        required
                        maxLength={150}
                        autoComplete="family-name"
                        value={fields.last_name}
                        onChange={event => update('last_name', event.target.value)}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block text-sm font-medium text-gray-700">
                    Email address
                    <input
                      readOnly
                      type="email"
                      value={initial.email}
                      className={`${inputClass} bg-gray-50 text-gray-500`}
                    />
                  </label>

                  <label className="block text-sm font-medium text-gray-700">
                    Location (optional)
                    <input
                      maxLength={255}
                      value={fields.location}
                      placeholder="City, Country"
                      onChange={event => update('location', event.target.value)}
                      className={inputClass}
                    />
                  </label>
                </>
              )}

              {step === 2 && (
                <>
                  <label className="block text-sm font-medium text-gray-700">
                    Professional headline
                    <input
                      maxLength={150}
                      value={fields.professional_headline}
                      placeholder="e.g. Aspiring Product Designer"
                      onChange={event => update('professional_headline', event.target.value)}
                      className={inputClass}
                    />
                  </label>

                  <label className="block text-sm font-medium text-gray-700">
                    About you
                    <textarea
                      rows={4}
                      maxLength={3000}
                      value={fields.biography}
                      onChange={event => update('biography', event.target.value)}
                      className={inputClass}
                    />
                  </label>

                  <label className="block text-sm font-medium text-gray-700">
                    Career goal
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={fields.career_goal}
                      onChange={event => update('career_goal', event.target.value)}
                      className={inputClass}
                    />
                  </label>

                  {(['linkedin_url', 'github_url'] as const).map(key => (
                    <label key={key} className="block text-sm font-medium text-gray-700">
                      {key === 'linkedin_url' ? 'LinkedIn' : 'GitHub'}
                      <input
                        type="url"
                        maxLength={500}
                        value={fields[key]}
                        placeholder="https://"
                        onChange={event => update(key, event.target.value)}
                        className={inputClass}
                      />
                    </label>
                  ))}

                  <p className="text-xs text-gray-500">
                    All fields in this step are optional.
                  </p>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <h2 className="text-sm font-semibold text-gray-800">
                      Your skills
                    </h2>

                    <div className="mt-3 space-y-2">
                      {fields.skills.map((skill, index) => (
                        <div key={index} className="grid items-center gap-2 sm:grid-cols-[1fr_140px_auto]">
                          <input
                            aria-label={`Skill ${index + 1}`}
                            maxLength={100}
                            placeholder="Skill name"
                            value={skill.name}
                            className={inputClass}
                            onChange={event => update(
                              'skills',
                              fields.skills.map((item, i) =>
                                i === index
                                  ? { ...item, name: event.target.value }
                                  : item,
                              ),
                            )}
                          />

                          <AllnovaPremiumSelect
                            aria-label={`Skill level ${index + 1}`}
                            value={skill.level}
                            className={inputClass}
                            onChange={event => update(
                              'skills',
                              fields.skills.map((item, i) =>
                                i === index
                                  ? { ...item, level: event.target.value as SkillLevel }
                                  : item,
                              ),
                            )}
                          >
                            {levels.map(level => (
                              <option key={level}>{level}</option>
                            ))}
                          </AllnovaPremiumSelect>

                          <button
                            type="button"
                            className="text-xs text-rose-600"
                            onClick={() => update(
                              'skills',
                              fields.skills.filter((_, i) => i !== index),
                            )}
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        disabled={fields.skills.length >= 50}
                        onClick={() => update(
                          'skills',
                          [...fields.skills, { name: '', level: 'Beginner' }],
                        )}
                        className="w-full rounded-lg border border-dashed border-gray-300 py-3 text-sm text-[#6a0dad] disabled:opacity-50"
                      >
                        + Add skill
                      </button>
                    </div>
                  </div>

                  <label className="block text-sm font-medium text-gray-700">
                    Interests
                    <textarea
                      rows={3}
                      value={interestText}
                      placeholder="Design, Coding, Marketing..."
                      onChange={event => setInterestText(event.target.value)}
                      className={inputClass}
                    />
                    <span className="mt-1 block text-xs font-normal text-gray-500">
                      Separate your interests with commas.
                    </span>
                  </label>

                  <div>
                    <h2 className="mb-3 text-sm font-semibold text-gray-800">
                      What opportunities are you open to?
                    </h2>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {opportunities.map(option => {
                        const selected =
                          fields.opportunity_preferences.includes(option.value)

                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleOpportunity(option.value)}
                            className={`flex items-center justify-between rounded-lg border p-3 text-left text-sm ${
                              selected
                                ? 'border-[#6a0dad] bg-violet-50 text-[#6a0dad]'
                                : 'border-gray-200 text-gray-600'
                            }`}
                          >
                            {option.label}
                            {selected && <Check size={16} />}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <h2 className="mb-3 text-sm font-semibold text-gray-800">
                      Preferred work arrangement
                    </h2>

                    <div className="flex flex-wrap gap-2">
                      {workOptions.map(option => {
                        const selected =
                          fields.work_preferences.includes(option.value)

                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => update(
                              'work_preferences',
                              selected
                                ? fields.work_preferences.filter(
                                    value => value !== option.value,
                                  )
                                : [...fields.work_preferences, option.value],
                            )}
                            className={`rounded-lg border px-4 py-2 text-sm ${
                              selected
                                ? 'border-[#6a0dad] bg-violet-50 text-[#6a0dad]'
                                : 'border-gray-200 text-gray-600'
                            }`}
                          >
                            {option.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => void goBack()}
                    className="inline-flex items-center gap-2 text-sm font-medium text-gray-600"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-4">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => void advance(true)}
                      className="text-sm text-gray-500"
                    >
                      Skip for now
                    </button>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#6a0dad] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {busy
                      ? 'Saving...'
                      : step === 3
                        ? 'Complete profile'
                        : 'Continue'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </fieldset>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-gray-500">
          Your profile information is saved securely.
          You can update it later.
        </p>
      </div>
    </main>
  )
}

export function StudentProfileSetupPage() {
  const { profile } = useStudentProfile()

  if (!profile) return null

  return <ProfileSetupForm initial={profile} />
}

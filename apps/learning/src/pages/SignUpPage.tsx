import { AllnovaSignatureArrow as ArrowRight } from "../../../../shared/ui/AllnovaArrows";
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, BriefcaseBusiness, Check, Eye, EyeOff, GraduationCap, Sparkles } from "lucide-react";
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { type RegistrationRole } from '../shared/context/sessionRoleContext'
import { useSessionRole } from '../shared/hooks/useSessionRole'
import { registrationService } from '../shared/api/registration'

import { useAuthSession } from '../shared/hooks/useAuthSession'

const roleOptions: {
  id: RegistrationRole
  title: string
  description: string
  benefits: string[]
  icon: typeof GraduationCap
}[] = [
  {
    id: 'student',
    title: 'Student',
    description: 'Build your skills and create a future you are proud of.',
    benefits: [
      'Learn in-demand technology skills',
      'Follow structured career paths',
      'Complete practical projects',
      'Connect with mentors and opportunities',
    ],
    icon: GraduationCap,
  },
  {
    id: 'tutor',
    title: 'Tutor',
    description: 'Share your expertise and help the next generation grow.',
    benefits: [
      'Create and publish courses',
      'Teach and mentor students',
      'Manage learning content',
      'Track student performance and earn through teaching and mentorship',
    ],
    icon: BriefcaseBusiness,
  },
]

export function SignUpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuthSession()
  const activating = location.state?.activateLearning === true
  const activationEmail = activating &&
    typeof location.state?.email === 'string'
      ? location.state.email
      : ''

  const { registrationRole, setRegistrationRole } = useSessionRole()
  const [step, setStep] = useState<'role' | 'account'>('role')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [serviceMessage, setServiceMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (submitting) return

    if (!registrationRole) {
      setStep('role')
      return
    }

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '')
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (!activating && password !== confirmPassword) {
      setPasswordError('Your passwords do not match.')
      return
    }

    setPasswordError('')
    setServiceMessage('')
    setSubmitting(true)

    try {
      if (activating) {
        const profile = await signIn(
          email,
          password,
          location.state?.rememberMe === true,
          registrationRole,
        )

        setRegistrationRole(profile.role)

        navigate(
          profile.role === 'tutor'
            ? '/tutor/dashboard'
            : '/dashboard',
          { replace: true },
        )
        return
      }

      await registrationService.start({
        email,
        role: registrationRole,
        password,
        confirmPassword,
      })

      navigate('/email-sent', {
        state: { flow: 'registration' },
      })
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : 'Unable to register. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      {step === 'role' ? (
        <section aria-labelledby="signup-heading">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-primary">
              <Sparkles size={22} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your Allnova journey</p>
            <h2 id="signup-heading" className="mt-2 text-2xl font-bold text-slate-900">How will you use Allnova?</h2>
            <p className="mt-2 text-sm text-slate-500">Choose the experience that fits what you want to do.</p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {roleOptions.map(({ id, title, description, benefits, icon: Icon }) => {
              const isSelected = registrationRole === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setRegistrationRole(id)}
                  className={`group relative rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isSelected
                      ? 'border-primary bg-violet-50/70 shadow-[0_8px_24px_rgba(106,13,173,0.10)]'
                      : 'border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${isSelected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-violet-100 group-hover:text-primary'}`}>
                    <Icon size={20} />
                  </span>
                  <span className="mt-3 block font-semibold text-slate-900">{title}</span>
                  <span className="mt-1 block min-h-10 text-xs leading-5 text-slate-500">{description}</span>
                  <span className="mt-3 flex flex-col gap-2">
                    {benefits.map((benefit) => (
                      <span key={benefit} className="flex items-start gap-2 text-[11px] leading-4 text-slate-600">
                        <Check size={13} className="mt-0.5 shrink-0 text-primary" />
                        {benefit}
                      </span>
                    ))}
                  </span>
                  <span className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border ${isSelected ? 'border-primary bg-primary text-white' : 'border-slate-300 text-transparent'}`}>
                    <Check size={12} />
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            disabled={!registrationRole}
            onClick={() => setStep('account')}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition hover:bg-[#570a91] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Continue <ArrowRight size={17} />
          </button>
          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account? <Link to="/signin" className="font-bold text-primary hover:underline">Sign in</Link>
          </p>
        </section>
      ) : (
        <>
      <div className="text-center">
        <button type="button" disabled={submitting} onClick={() => setStep('role')} className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          <BookOpen size={14} /> {registrationRole === 'tutor' ? 'Tutor' : 'Student'} account · Change
        </button>
        <h2 className="text-2xl font-bold text-slate-900">{activating ? 'Activate your Learning account' : 'Create your Allnova account'}</h2>
        <p className="mt-2 text-sm text-slate-500">Your {registrationRole} workspace is ready to set up.</p>
      </div>

      <div className="mt-8 space-y-3">
        <button onClick={() => setServiceMessage('Google sign-up is not connected yet.')} className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 py-3 font-medium transition hover:bg-slate-50" type="button">
          <img src="/google.png" alt="Google logo" className="h-5 w-5" />
          Continue with Google
        </button>
        <button onClick={() => setServiceMessage('LinkedIn sign-up is not connected yet.')} className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 py-3 font-medium transition hover:bg-slate-50" type="button">
          <img src="/linkedin.png" alt="LinkedIn logo" className="h-5 w-5" />
          Continue with LinkedIn
        </button>
      </div>

      <div className="relative my-8 text-center text-sm">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-200" />
        </div>
        <span className="relative bg-white px-4 text-slate-400">or sign up with email</span>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="signup-email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
          <input
            id="signup-email"
            type="email"
            name="email" autoComplete="email" disabled={submitting}
            defaultValue={activationEmail}
            readOnly={activating && Boolean(activationEmail)}
            required
            placeholder="Adeyemoaduke@gmail.com"
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none ring-1 ring-slate-200 focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label htmlFor="signup-password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
          <div className="relative">
            <input
              id="signup-password"
              name="password" autoComplete={activating ? 'current-password' : 'new-password'} disabled={submitting}
              type={showPassword ? 'text' : 'password'}
              required
              placeholder={activating ? 'Enter your existing password' : 'Enter password'}
              className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none ring-1 ring-slate-200 focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>
        {!activating && (
        <div>
          <label htmlFor="signup-confirm-password" className="mb-2 block text-sm font-medium text-slate-700">Confirm Password</label>
          <div className="relative">
            <input
              id="signup-confirm-password"
              name="confirmPassword" autoComplete="new-password" disabled={submitting}
              type={showConfirmPassword ? 'text' : 'password'}
              required
              placeholder="Confirm password"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none ring-1 ring-slate-200 focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>
        )}

        {passwordError && <p role="alert" className="text-sm text-rose-600">{passwordError}</p>}
        {serviceMessage && <p role="status" className="text-sm text-amber-700">{serviceMessage}</p>}
        <button className="w-full rounded-lg bg-primary py-3.5 text-white transition hover:bg-[#570a91]" type="submit" disabled={submitting}>
          {submitting
            ? activating ? 'Activating account...' : 'Creating account...'
            : 'Continue'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/signin" className="font-bold text-[#6B11B0] hover:underline">
          Sign in
        </Link>
      </p>
        </>
      )}
    </AuthLayout>
  )
}

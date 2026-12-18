import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { registrationService } from '../shared/api/registration'
import { passwordRecovery } from '../shared/api/passwordRecovery'

export function EmailSentPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const isRegistration =
    location.state?.flow === 'registration'

  const isRecovery =
    location.state?.flow === 'recovery'

  const pending = isRecovery
    ? passwordRecovery.getPending()
    : isRegistration
      ? registrationService.getPending()
      : null

  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleVerify = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (isRecovery) {
        await passwordRecovery.verify(code)
        navigate('/create-password', { replace: true })
      } else {
        await registrationService.verify(code)

        navigate('/signin', {
          replace: true,
          state: { registrationCompleted: true },
        })
      }
    } catch (err) {
      if (
        isRegistration &&
        registrationService.canComplete()
      ) {
        navigate('/create-password', {
          replace: true,
          state: {
            flow: 'registration',
            passwordError: err instanceof Error
              ? err.message
              : 'Please choose your password again.',
          },
        })
        return
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to verify your email.',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    if (busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (isRecovery) {
        await passwordRecovery.resend()
      } else {
        await registrationService.resend()
      }
      setCode('')
      setMessage(
        'If eligible, a verification code has been sent.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to resend verification code.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <div className="py-10 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-50 text-[#F08E6E]">
          <MailCheck size={48} />
        </div>

        <h2 className="text-2xl font-bold">{isRegistration ? 'Verify your email' : 'Email Sent'}</h2>

        <p className="mt-2 text-sm text-slate-500">
          Check your mail
        </p>

        {isRegistration || isRecovery ? (
          pending ? (
            <form
              className="mt-6 space-y-5"
              onSubmit={handleVerify}
            >
              <p className="text-sm text-slate-500">
                If eligible, a verification code will be sent to
                {' '}
                <span className="font-medium text-slate-700">
                  {pending.email}
                </span>
              </p>

              <div className="text-left">
                <label
                  htmlFor="verification-code"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Verification code
                </label>

                <input
                  id="verification-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  disabled={busy}
                  value={code}
                  onChange={(event) =>
                    setCode(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6),
                    )
                  }
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-center outline-none ring-1 ring-slate-200 focus:ring-1 focus:ring-primary"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-rose-600">
                  {error}
                </p>
              )}

              {message && (
                <p role="status" className="text-sm text-slate-600">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || code.length !== 6}
                className="w-full rounded-lg bg-[#6B11B0] py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? 'Please wait...' : 'Continue'}
              </button>

              <p className="text-sm text-slate-600">
                Didn't receive a code?{' '}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResend}
                  className="font-bold text-primary hover:underline"
                >
                  Resend code
                </button>
              </p>

              {isRegistration && (
                <p className="text-sm text-slate-600">
                  Already have an Allnova account?{' '}
                  <Link
                    to="/signin"
                    onClick={() => registrationService.clear()}
                    className="font-bold text-primary hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              )}

              <Link
                to={isRecovery ? '/forgot-password' : '/signup'}
                onClick={() => {
                  if (isRecovery) {
                    passwordRecovery.clear()
                  } else {
                    registrationService.clear()
                  }
                }}
                className="text-sm font-medium text-primary hover:underline"
              >
                Change email address
              </Link>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <p role="alert" className="text-sm text-slate-600">
                Your verification session has expired.
                Please start again.
              </p>
              <Link
                to={isRecovery ? '/forgot-password' : '/signup'}
                className="block w-full rounded-lg bg-[#6B11B0] py-3.5 font-bold text-white"
              >
                {isRecovery ? 'Restart password recovery' : 'Return to signup'}
              </Link>
            </div>
          )
        ) : (
          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            className="mt-10 w-full rounded-lg bg-[#6B11B0] py-3.5 font-bold text-white"
          >
            Continue
          </button>
        )}
      </div>
    </AuthLayout>
  )
}

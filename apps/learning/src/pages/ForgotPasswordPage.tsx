import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { passwordRecovery } from '../shared/api/passwordRecovery'
import { registrationService } from '../shared/api/registration'

export function ForgotPasswordPage() {
  const navigate = useNavigate()

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (busy) return

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '')

    setBusy(true)
    setError('')

    try {
      registrationService.clear()
      await passwordRecovery.start(email)

      navigate('/email-sent', {
        state: { flow: 'recovery' },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to request password recovery.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <div className="text-center">
        <h2 className="text-2xl font-bold">Forgot Password</h2>
        <p className="mt-2 text-sm text-slate-500">Please enter your registered email ID</p>
      </div>
      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-sm font-medium">Email</label>
          <input
            type="email" name="email" autoComplete="email" disabled={busy}
            required
            placeholder="Adeyemoaduke@gmail.com"
            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none ring-1 ring-slate-200 focus:ring-1 focus:border-primary"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-[#6B11B0] py-3.5 font-bold text-white">
          {busy ? 'Please wait...' : 'Continue'}
        </button>
      </form>
    </AuthLayout>
  )
}

import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthSession } from '../shared/hooks/useAuthSession'
import { useSessionRole } from '../shared/hooks/useSessionRole'
import { AuthLayout } from '../components/auth/AuthLayout.tsx'
import { registrationService } from '../shared/api/registration'
import { passwordRecovery } from '../shared/api/passwordRecovery'

export function LogoutPage() {
  const navigate = useNavigate()
  const { signOut } = useAuthSession()
  const { setRegistrationRole } = useSessionRole()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    registrationService.clear()
    passwordRecovery.clear()
    setRegistrationRole(null)

    void signOut().then(
      () => navigate('/signin', {
        replace: true,
        state: { signedOut: true },
      }),
      () => navigate('/signin', {
        replace: true,
        state: { logoutUnconfirmed: true },
      }),
    )
  }, [signOut, navigate, setRegistrationRole])

  return (
    <AuthLayout>
      <div className="py-10 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Signing out
        </h2>
        <p role="status" className="mt-2 text-sm text-slate-500">
          Please wait...
        </p>
      </div>
    </AuthLayout>
  )
}

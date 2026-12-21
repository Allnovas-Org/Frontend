import type { ReactNode } from 'react'
import allnovaLogo from '../../assets/allnova-logo.png'
import './auth-glass.css'

type AuthLayoutProps = {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="allnova-auth-glass font-sans">
      <div className="allnova-auth-card">
        <div className="allnova-auth-brand">
          <img src={allnovaLogo} alt="Allnova" />
          <span>Learning</span>
        </div>

        {children}
      </div>
    </main>
  )
}

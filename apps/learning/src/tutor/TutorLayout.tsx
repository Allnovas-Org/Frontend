import { useTutorPhoto } from './components/useTutorPhoto'
import { useTutorIdentity } from './components/useTutorIdentity'
import { useEffect, useState } from 'react'
import './tutor-premium.css'
import { Bell, ChevronDown, Menu, Search, Settings, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/allnova-logo.png'
import { tutorAccountNavigation, tutorNavigation } from './data'

export function TutorLayout() {
  const { tutorName, initials } = useTutorIdentity()
  const photo = useTutorPhoto()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setProfileOpen(false)
    setNotificationsOpen(false)
    setMobileNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileOpen(false)
        setNotificationsOpen(false)
        setMobileNavOpen(false)
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  const searchTo = () => {
    const query = search.trim().toLowerCase()
    if (!query) return
    const destination = query.includes('student')
      ? '/tutor/students'
      : query.includes('earning') || query.includes('payment')
        ? '/tutor/earnings'
        : query.includes('review') || query.includes('submission')
          ? '/tutor/submissions'
          : '/tutor/courses'
    navigate(destination)
    setSearch('')
  }

  const closeNav = () => setMobileNavOpen(false)

  return (
    <div className="td-shell min-h-screen text-[#1b1721]">
      <header className="td-header fixed inset-x-0 top-0 z-50 flex h-[68px] items-center gap-4 border-b border-[#eeeaf2] bg-white px-4 sm:px-7 lg:px-9">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <NavLink to="/tutor/dashboard" aria-label="Allnova Tutor dashboard" className="shrink-0">
          <img src={logo} alt="Allnova" className="h-7 w-auto" />
        </NavLink>
        <form
          className="ml-auto hidden w-full max-w-[410px] sm:block"
          onSubmit={(event) => {
            event.preventDefault()
            searchTo()
          }}
        >
          <label className="td-search flex h-10 items-center gap-2 rounded-lg border border-[#ded9e3] px-3 text-slate-400 focus-within:border-primary">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search courses, students, earnings..."
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              aria-label="Search Tutor dashboard"
            />
            <button type="submit" className="sr-only">Search</button>
          </label>
        </form>
        <div className="relative ml-auto flex items-center gap-2 sm:ml-0">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="relative rounded-lg p-2 text-slate-700 hover:bg-violet-50 hover:text-primary"
            onClick={() => {
              setProfileOpen(false)
              setNotificationsOpen(open => !open)
            }}
          >
            <Bell size={20} strokeWidth={1.6} />
          </button>
          {notificationsOpen && (
            <div className="absolute right-14 top-12 z-50 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Notifications</h2>
                <button type="button" className="text-xs font-medium text-primary" onClick={() => setNotificationsOpen(false)}>Done</button>
              </div>
              <div className="td-notification-empty">
                <Bell size={25} />
                <strong>Notifications</strong>
                <p>Live notification delivery is not connected yet.</p>
              </div>
            </div>
          )}
          <button type="button"
            aria-expanded={profileOpen}
            aria-label="Open tutor account menu"
            onClick={() => {
              setNotificationsOpen(false)
              setProfileOpen(open => !open)
            }}
            className="td-account-trigger">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#f0e2fb] text-xs font-semibold text-primary">
              {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold">{tutorName}</span>
              <span className="block text-[10px] text-slate-500">Tutor account</span>
            </span>
            <ChevronDown size={15} className={profileOpen ? 'rotate-180 transition' : 'transition'} />
          </button>

          {profileOpen && (
            <div className="td-account-menu">
              <div className="td-account-menu-heading">
                <strong>{tutorName}</strong>
                <span>Tutor workspace</span>
              </div>
              <NavLink to="/tutor/profile" onClick={() => setProfileOpen(false)}>My profile</NavLink>
              <NavLink to="/tutor/settings" onClick={() => setProfileOpen(false)}>Account settings</NavLink>
              <NavLink to="/tutor/onboarding" onClick={() => setProfileOpen(false)}>Verification</NavLink>
              <NavLink to="/logout" onClick={() => setProfileOpen(false)}>Sign out</NavLink>
            </div>
          )}
          <NavLink to="/tutor/settings" aria-label="Tutor settings" className="hidden rounded-lg p-2 text-slate-600 hover:bg-violet-50 hover:text-primary md:inline-flex">
            <Settings size={19} />
          </NavLink>
        </div>
      </header>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeNav}
          className="fixed inset-0 z-30 bg-[#10051a]/45 lg:hidden"
        />
      )}
      <aside className={`td-sidebar fixed bottom-0 left-0 top-[68px] z-40 flex w-[248px] flex-col bg-[#100519] px-3 py-5 text-white transition-transform duration-200 lg:translate-x-0 ${
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="td-sidebar-label">WORKSPACE</div>
        <nav aria-label="Tutor navigation" className="space-y-1">
          {tutorNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeNav}
              className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] transition ${
                isActive ||
                (to === '/tutor/courses' && location.pathname.includes('/courses/')) ||
                (to === '/tutor/paths' && location.pathname.includes('/paths/')) ||
                (to === '/tutor/assessments' && location.pathname.includes('/tutor/submissions'))
                  ? 'td-nav-active bg-[#7410b6] text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={17} strokeWidth={1.6} />
              {label}
            </NavLink>
          ))}
        </nav>
        <nav aria-label="Tutor account navigation" className="mt-auto space-y-1 border-t border-white/10 pt-4">
          {tutorAccountNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeNav}
              className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] transition ${
                isActive ? 'td-nav-active bg-[#7410b6] text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={17} strokeWidth={1.6} />
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/logout"
            onClick={closeNav}
            className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X size={17} strokeWidth={1.6} />
            Sign out
          </NavLink>
        </nav>
      </aside>

      <main className="td-main min-h-screen pt-[68px] lg:pl-[248px]">
        <div className="mx-auto min-h-[calc(100vh-68px)] max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

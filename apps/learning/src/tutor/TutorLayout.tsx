import { useAuthSession } from '../shared/hooks/useAuthSession'
import { useState } from 'react'
import { Bell, ChevronDown, Menu, Search, Settings, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/allnova-logo.png'
import { tutorAccountNavigation, tutorNavigation } from './data'

export function TutorLayout() {
  const { session } = useAuthSession()
  const profile = session?.profile
  const tutorName = [
    profile?.first_name,
    profile?.last_name,
  ].filter(Boolean).join(' ').trim() || 'Tutor'

  const initials = tutorName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('')

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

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
    <div className="min-h-screen bg-white text-[#1b1721]">
      <header className="fixed inset-x-0 top-0 z-50 flex h-[68px] items-center gap-4 border-b border-[#eeeaf2] bg-white px-4 sm:px-7 lg:px-9">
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
          <label className="flex h-10 items-center gap-2 rounded-lg border border-[#ded9e3] px-3 text-slate-400 focus-within:border-primary">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search lessons, students..."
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
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <Bell size={20} strokeWidth={1.6} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>
          {notificationsOpen && (
            <div className="absolute right-14 top-12 z-50 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Notifications</h2>
                <button type="button" className="text-xs font-medium text-primary" onClick={() => setNotificationsOpen(false)}>Done</button>
              </div>
              <div className="mt-3 space-y-3">
                <p className="rounded-xl bg-violet-50 p-3 text-xs leading-5 text-slate-700"><strong>New submission</strong><br />Sarah Johnson submitted a UX Research Case Study.</p>
                <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-700"><strong>Course activity</strong><br />Your UI/UX course has 12 new enrollments this week.</p>
              </div>
              <p className="mt-3 text-[11px] text-slate-400">Demo notifications · delivery is not connected</p>
            </div>
          )}
          <NavLink to="/tutor/profile" className="flex items-center gap-2 rounded-full p-1.5 hover:bg-slate-50">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0e2fb] text-xs font-semibold text-primary">{initials}</span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold leading-4">{tutorName}</span>
              <span className="block text-[10px] text-slate-500">Tutor</span>
            </span>
            <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
          </NavLink>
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
      <aside className={`fixed bottom-0 left-0 top-[68px] z-40 flex w-[248px] flex-col bg-[#100519] px-3 py-5 text-white transition-transform duration-200 lg:translate-x-0 ${
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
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
                  ? 'bg-[#7410b6] text-white'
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
                isActive ? 'bg-[#7410b6] text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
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

      <main className="min-h-screen pt-[68px] lg:pl-[248px]">
        <div className="mx-auto min-h-[calc(100vh-68px)] max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

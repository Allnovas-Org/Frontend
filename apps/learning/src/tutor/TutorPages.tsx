import "./assessment-premium.css"
import { LoadingSkeleton } from '../shared/components/LoadingSkeleton'
import "./learning-paths-premium.css"
import { Layers3, Globe, FileText, Sparkles, LayoutGrid, List, Trash2 } from "lucide-react"
import { LearningMessaging } from "../shared/components/LearningMessaging"
import TutorFinancialOverview from './TutorFinancialOverview'
import {
  tutorOnboardingApi as verificationApi,
  type TutorApplicationRecord as VerificationRecord,
} from '../shared/api/tutorOnboarding'

import { tutorFinancesApi, type WithdrawalQuote } from '../shared/api/tutorFinances'
import { formatMinor } from '../shared/api/studentPayments'
import { useAuthSession } from '../shared/hooks/useAuthSession'
import { dashboardApi, type TutorDashboard } from '../shared/api/dashboard'
import { PathSubmissionsPanel } from './PathSubmissionsPanel'

import { useRef } from 'react'
import {
  tutorAssessmentApi,
  type TutorAttemptSummary,
  type TutorAttemptDetail,
  type AssessmentPage,
  type AttemptStatus,
} from '../shared/api/courseAssessments'
import type { SavedQuestion } from '../shared/api/learningContent'
import { useTutorIdentity } from './components/useTutorIdentity'
import { useTutorPhoto } from './components/useTutorPhoto'
import { isEditableTutorApplication } from '../shared/api/tutorOnboarding'
import type { TutorExperienceRange } from './onboardingTypes'
import ContentThumbnail from './components/ContentThumbnail'
import { useEffect, useState, type ReactNode } from 'react'
import {
  tutorOnboardingApi,
  type TutorApplicationRecord,
} from '../shared/api/tutorOnboarding'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  Filter,
  GraduationCap,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatNaira } from './data'
import {
  tutorStudentsApi,
  type TutorStudentRecord,
  type TutorStudentDetail,
  type TutorStudentPage,
} from '../shared/api/tutorStudents'
import courseArtwork from '../assets/learningcourse.png'
import {
  learningContentApi,
  publicationLabels,
  canEditDraft,
  type CourseRecord,
  type PathRecord,
} from '../shared/api/learningContent'

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
        <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[#1b1721] sm:text-[25px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}

function PrimaryButton({ children, onClick, type = 'button', disabled = false }: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-[#570a91] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function SecondaryButton({ children, onClick, to }: {
  children: ReactNode
  onClick?: () => void
  to?: string
}) {
  const className = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#ded9e3] bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:bg-violet-50'
  if (to) return <Link className={className} to={to}>{children}</Link>
  return <button type="button" className={className} onClick={onClick}>{children}</button>
}

function DemoNotice({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div role="status" className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
      <span>{children}</span>
      {onClose && <button type="button" aria-label="Dismiss notice" onClick={onClose}><X size={15} /></button>}
    </div>
  )
}

function StatusBadge({ children }: { children: string }) {
  const styles: Record<string, string> = {
    Published: 'bg-emerald-50 text-emerald-700',
    Graded: 'bg-emerald-50 text-emerald-700',
    'Under Review': 'bg-amber-50 text-amber-700',
    Draft: 'bg-slate-100 text-slate-600',
    Active: 'bg-violet-50 text-violet-700',
    'At Risk': 'bg-amber-50 text-amber-800',
    Completed: 'bg-emerald-50 text-emerald-700',
    'Pending Review': 'bg-amber-50 text-amber-800',
    Approved: 'bg-emerald-50 text-emerald-700',
    'Revision Requested': 'bg-violet-50 text-violet-700',
    Pending: 'bg-amber-50 text-amber-700',
  }
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${styles[children] ?? 'bg-slate-100 text-slate-600'}`}>{children}</span>
}

function StatCard({ label, value, note, icon: Icon, tone = 'purple' }: {
  label: string
  value: string
  note: string
  icon: typeof Users
  tone?: 'purple' | 'green' | 'amber' | 'blue'
}) {
  const colors = {
    purple: 'border-t-violet-600 bg-violet-50 text-violet-700',
    green: 'border-t-emerald-500 bg-emerald-50 text-emerald-700',
    amber: 'border-t-amber-500 bg-amber-50 text-amber-700',
    blue: 'border-t-blue-500 bg-blue-50 text-blue-700',
  }
  return (
    <article className="rounded-xl border border-slate-100 border-t-2 border-t-violet-600 bg-white p-4 shadow-[0_6px_18px_rgba(27,23,33,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-tight text-[#241c2a]">{value}</p>
          <p className="mt-2 text-[10px] text-slate-400">{note}</p>
        </div>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors[tone]}`}>
          <Icon size={17} />
        </span>
      </div>
    </article>
  )
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-[#ece8ef] bg-white ${className}`}>{children}</section>
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold text-[#201a25]">{children}</h2>
      {action}
    </div>
  )
}

export function TutorDashboardPage() {
  const { session } = useAuthSession()

  return (
    <TutorDashboardContent
      key={JSON.stringify(session)}
    />
  )
}

function TutorDashboardContent() {
  const [stats, setStats] = useState<TutorDashboard | null>(null)
  const [statsError, setStatsError] = useState(false)
  const [statsRevision, setStatsRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setStats(null)
    setStatsError(false)

    dashboardApi.tutor(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setStats(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatsError(true)
      })

    return () => controller.abort()
  }, [statsRevision])

  const metric = (value?: number) =>
    value === undefined ? '—' : value.toLocaleString()

  const [application, setApplication] =
    useState<TutorApplicationRecord | null>(null)

  const [applicationError, setApplicationError] =
    useState(false)

  useEffect(() => {
    const controller = new AbortController()

    tutorOnboardingApi.get(controller.signal)
      .then((record) => {
        if (!controller.signal.aborted) {
          setApplication(record)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApplicationError(true)
        }
      })

    return () => controller.abort()
  }, [])

  const applicationStatus = application
    ? {
        draft: application.onboarding_completed
          ? 'Unverified — verification pending'
          : 'Incomplete application',
        submitted: 'Awaiting review and verification',
        corrections_required: 'Corrections required',
        approved: 'Approved',
        rejected: 'Not approved',
      }[application.status]
    : applicationError
      ? 'Status unavailable'
      : 'Loading status...'

  const { tutorName, initials } = useTutorIdentity()
  const photo = useTutorPhoto()
  const [photoFailed, setPhotoFailed] = useState(false)

  useEffect(() => setPhotoFailed(false), [photo])

  const firstName = application?.first_name?.trim()
    || tutorName?.trim().split(/\\s+/)[0]
    || 'Tutor'

  const completion = Math.max(0, Math.min(100,
    Number(stats?.completion_rate) || 0
  ))

  const ratio = (value: number, total: number) =>
    total > 0 ? Math.max(0, Math.min(100, value / total * 100)) : 0

  const navigate = useNavigate()

  return (
    <div className="td-dashboard">
      <section className="td-hero td-enter">
        <div className="td-hero-decoration" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <div className="td-hero-content">
          <div className="td-eyebrow">
            <GraduationCap size={16} /> TUTOR WORKSPACE
          </div>
          <h1>Welcome back, {firstName}!</h1>
          <p>Manage your courses, mentor students, and track your teaching impact.</p>
          <div className="td-hero-actions">
            <Link to="/tutor/courses/new" className="td-hero-primary">
              <Plus size={18} /> Add course
            </Link>
            <Link to="/tutor/onboarding" className="td-hero-secondary">
              View application <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="td-hero-summary">
          <BookOpen size={25} />
          <strong>{metric(stats?.published_courses)}</strong>
          <span>Published courses</span>
          <Link to="/tutor/courses">Manage courses <ArrowRight size={14} /></Link>
        </div>
      </section>
      {statsError && (
        <div role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          Unable to load dashboard statistics.
          <button
            type="button"
            className="ml-2 font-semibold underline"
            onClick={() => setStatsRevision(value => value + 1)}
          >
            Retry
          </button>
        </div>
      )}
      <div className="td-stat-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Eligible students" value={metric(stats?.total_students)} note="Currently enrolled" icon={Users} />
        <StatCard label="Certificates issued" value={metric(stats?.certificates_issued ?? undefined)} note="Valid certificates" icon={GraduationCap} tone="blue" />
        <StatCard label="Pending reviews" value={metric(stats ? stats.pending_assessments + stats.pending_path_submissions : undefined)} note="Awaiting review" icon={Clock3} tone="amber" />
        <StatCard label="Issued this month" value={metric(stats?.certificates_issued_this_month ?? undefined)} note="Valid certificates this month" icon={BookOpen} tone="green" />
      </div>
      <TutorFinancialOverview />
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.9fr)]">
        <Card className="td-panel td-enter p-5 sm:p-6">
          <div className="td-section-heading">
            <div>
              <h2>Course performance</h2>
              <p>Current learning outcomes</p>
            </div>
            <span className="td-live-label">Overview</span>
          </div>

          <div className="td-performance">
            <div className="td-ring-wrap">
              <svg viewBox="0 0 140 140" className="td-ring" aria-hidden="true">
                <circle cx="70" cy="70" r="58" fill="none"
                  stroke="#f0e8f6" strokeWidth="11" />
                <circle cx="70" cy="70" r="58" fill="none"
                  stroke="#7410b6" strokeWidth="11"
                  strokeLinecap="round"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - completion}
                  transform="rotate(-90 70 70)"
                  className="td-ring-value" />
              </svg>
              <div className="td-ring-text">
                <strong>{stats ? `${stats.completion_rate}%` : '—'}</strong>
                <span>Completion rate</span>
              </div>
            </div>

            <div className="td-performance-details">
              {[
                {
                  label: 'Total enrolments',
                  value: stats?.total_enrollments,
                  progress: stats?.total_enrollments ? 100 : 0,
                  tone: 'purple',
                },
                {
                  label: 'Completed enrolments',
                  value: stats?.completed_enrollments,
                  progress: ratio(stats?.completed_enrollments ?? 0, stats?.total_enrollments ?? 0),
                  tone: 'green',
                },
                {
                  label: 'Published courses',
                  value: stats?.published_courses,
                  progress: ratio(stats?.published_courses ?? 0, stats?.total_courses ?? 0),
                  tone: 'blue',
                },
              ].map(item => (
                <div key={item.label} className="td-progress-item">
                  <div>
                    <span>{item.label}</span>
                    <strong>{metric(item.value)}</strong>
                  </div>
                  <div className="td-progress-track">
                    <div className={`td-progress-fill td-${item.tone}`}
                      style={{ width: `${item.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="td-performance-footer">
            <span>Current course statistics</span>
            <Link to="/tutor/courses">Courses <ArrowRight size={14} /></Link>
            <Link to="/tutor/earnings">Revenue <ArrowRight size={14} /></Link>
          </div>
        </Card>
        <Card className="td-panel td-enter p-5 sm:p-6">
          <div className="td-section-heading">
            <div>
              <h2>Tutor profile</h2>
              <p>Your professional identity</p>
            </div>
            <Link to="/tutor/profile" className="td-text-link">Edit profile</Link>
          </div>

          <div className="td-profile-cover" />

          <div className="td-profile-identity">
            <div className="td-profile-avatar">
              {photo && !photoFailed
                ? <img src={photo} alt={tutorName}
                    onError={() => setPhotoFailed(true)} />
                : initials || 'T'}
            </div>
            <h3>{tutorName || 'Tutor'}</h3>
            <p>{application?.professional_title || 'Tutor & Mentor'}</p>
            <span className={`td-verification ${application?.status === 'approved' ? 'td-approved' : ''}`}>
              {application?.status === 'approved' && <Check size={14} />}
              {applicationStatus}
            </span>
          </div>

          <div className="td-profile-metrics">
            <div><strong>{metric(stats?.total_students)}</strong><span>Students</span></div>
            <div><strong>{metric(stats?.total_courses)}</strong><span>Courses</span></div>
            <div><strong>{metric(stats?.published_courses)}</strong><span>Published</span></div>
          </div>

          <p className="td-biography">
            {application?.biography || 'No biography provided yet.'}
          </p>

          <div className="td-profile-footer">
            <span>Student ratings not enabled</span>
            <Link to="/tutor/onboarding">View application <ArrowRight size={13} /></Link>
          </div>
        </Card>
      </div>
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <Card className="td-panel td-enter p-5 sm:p-6">
          <SectionTitle action={<Link to="/tutor/courses" className="text-xs font-medium text-primary">View all courses <ArrowRight size={13} className="inline" /></Link>}>Your courses</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {stats?.recent_courses.map(course => (
              <Link
                key={course.id}
                to={`/tutor/courses/${course.id}/edit`}
                className="td-course-card overflow-hidden rounded-xl border border-slate-100"
              >
                <ContentThumbnail
                  kind="courses"
                  id={course.id}
                  fallback={courseArtwork}
                  alt={course.title}
                  className="h-28 w-full object-cover"
                />
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{course.title}</span>
                    <StatusBadge>{course.status.replaceAll('_', ' ')}</StatusBadge>
                  </div>
                  <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                    <span>{course.student_count} students</span>
                    <span>{course.lesson_count} lessons</span>
                    <span>{formatNaira(Number(course.price))}</span>
                  </div>
                </div>
              </Link>
            ))}
            {stats && stats.recent_courses.length === 0 && (
              <p className="text-xs text-slate-500">No courses created yet.</p>
            )}
            {!stats && (
              <p className="text-xs text-slate-500">
                {statsError ? 'Courses unavailable.' : 'Loading courses...'}
              </p>
            )}
          </div>
        </Card>
        <Card className="td-panel td-enter p-5 sm:p-6">
          <SectionTitle action={<Link to="/tutor/community" className="text-xs font-medium text-primary">Open community</Link>}>Community</SectionTitle>
          <div className="rounded-xl border border-slate-100 p-3">
            <p className="text-xs font-medium">Connect with the learning community.</p>
            <p className="mt-1 text-[10px] text-slate-400">Share ideas and connect with fellow educators.</p>
            <div className="mt-3 flex gap-2"><SecondaryButton to="/tutor/community">Join discussion</SecondaryButton><PrimaryButton onClick={() => navigate('/tutor/community')}>Create post <Plus size={13} /></PrimaryButton></div>
          </div>
        </Card>
      </div>

    </div>
  )
}

export function TutorCoursesPage() {
  const [courseStats, setCourseStats] = useState<Record<string, {
    student_count: number
    completion_percentage?: number
  }>>({})

  useEffect(() => {
    const controller = new AbortController()
    dashboardApi.tutor(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setCourseStats(Object.fromEntries(
            (data.course_statistics ?? data.recent_courses).map(course =>
              [course.id, course]
            )
          ))
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  const [courses, setCourses] = useState<CourseRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [revision, setRevision] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    learningContentApi.allCourses(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setCourses(items)
        setLoadError('')
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(error instanceof Error ? error.message : 'Unable to load courses.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [revision])

  const deleteDraft = async (course: CourseRecord) => {
    if (deleting || course.status !== 'draft') return

    if (!window.confirm(`Delete "${course.title || 'Untitled course'}"? This cannot be undone.`)) return

    setDeleting(true)

    try {
      await learningContentApi.deleteCourse(course.id)
      setCourses((items) => items.filter((item) => item.id !== course.id))
      setNotice('Course draft deleted.')
    } catch (error: unknown) {
      setNotice(error instanceof Error ? error.message : 'Unable to delete course.')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = courses.filter((course) =>
    course.title.toLowerCase().includes(query.toLowerCase()) &&
    (status === 'All' || publicationLabels[course.status] === status),
  )
  return (
    <>
      <PageHeader title="My courses" description="Create and manage the courses you teach on Allnova." action={<PrimaryButton onClick={() => navigate('/tutor/courses/new')}><Plus size={16} /> Create new course</PrimaryButton>} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400">
          <Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses..." className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none" />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-500"><Filter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)} className="bg-transparent text-slate-700 outline-none"><option>All</option><option>Published</option><option>Under Review</option><option>Draft</option><option>Corrections Required</option><option>Rejected</option><option>Archived</option></select></label>
      </div>
      {loading ? <LoadingSkeleton kind="cards" label="Loading your courses..." /> : loadError ? <EmptyState title="Unable to load courses" description={loadError} action={<SecondaryButton onClick={() => { setLoading(true); setRevision((value) => value + 1) }}>Retry</SecondaryButton>} /> : filtered.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((course) => <TutorCourseCard key={course.id} course={course} studentCount={courseStats[course.id]?.student_count}
          completionPercentage={courseStats[course.id]?.completion_percentage} onNotify={setNotice} onDelete={() => void deleteDraft(course)} deleting={deleting} />)}
      </div> : <EmptyState title={courses.length ? 'No courses match your filters' : 'No courses yet'} description={courses.length ? 'Try a different search or status.' : 'Create your first course to get started.'} action={<SecondaryButton onClick={() => { setQuery(''); setStatus('All') }}>Clear filters</SecondaryButton>} />}
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

function TutorCourseCard({ course, studentCount, completionPercentage, onNotify, onDelete, deleting }: {
  course: CourseRecord
  studentCount?: number
  completionPercentage?: number
  onNotify: (message: string) => void
  onDelete: () => void
  deleting: boolean
}) {
  return (
    <Card className="overflow-hidden">
      <div className="relative">
        <ContentThumbnail kind="courses" id={course.id} version={course.version} fallback={courseArtwork} alt="" className="h-[170px] w-full object-cover" />
        <span className="absolute left-3 top-3"><StatusBadge>{publicationLabels[course.status]}</StatusBadge></span>
        <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white"><Star size={11} className="mr-1 inline fill-amber-400 text-amber-400" />—</span>
      </div>
      <div className="p-4">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{course.category}</p>
        <h2 className="mt-1 font-semibold">{course.title || 'Untitled course'}</h2>
        <div className="mt-3 flex justify-between text-[11px] text-slate-500"><span><Users size={12} className="mr-1 inline" />{studentCount ?? "—"}</span><span><BookOpen size={12} className="mr-1 inline" />{course.lesson_count} lessons</span><strong className="text-slate-800">{course.is_free ? 'Free' : formatNaira(Number(course.price))}</strong></div>
        <div className="mt-3 flex items-center justify-between text-[9px] uppercase tracking-[0.13em] text-slate-400"><span>Average completion</span><span>{
      completionPercentage == null || !studentCount
        ? '—'
        : `${Math.round(completionPercentage)}%`
    }</span></div>
        <div className="mt-1 h-1 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(0, Math.min(100, completionPercentage ?? 0))}%` }} /></div>
        <div className="mt-4 grid grid-cols-[1fr_1fr_40px] gap-2">
          <SecondaryButton to={`/tutor/courses/${course.id}/edit`}>{canEditDraft(course.status) ? 'Edit' : 'Manage course'}</SecondaryButton>
          <SecondaryButton to={`/tutor/courses/${course.id}/edit?preview=1`}>Preview</SecondaryButton>
          <button type="button" aria-label={`${course.status === "draft" ? "Delete draft" : "Review status"}: ${course.title}`} disabled={deleting} onClick={() => course.status === 'draft' ? onDelete() : onNotify(course.review_feedback || 'This course cannot be deleted in its current status.')} className="flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"><MoreHorizontal size={17} /></button>
        </div>
      </div>
    </Card>
  )
}

export function TutorLearningPathsPage() {
  const [tab, setTab] = useState('All')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  const [paths, setPaths] = useState<PathRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [revision, setRevision] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    learningContentApi.allPaths(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setPaths(items)
        setLoadError('')
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(error instanceof Error ? error.message : 'Unable to load learning paths.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [revision])

  const deleteDraft = async (path: PathRecord) => {
    if (deleting || path.status !== 'draft') return

    if (!window.confirm(`Delete "${path.name || 'Untitled path'}"? This cannot be undone.`)) return

    setDeleting(true)

    try {
      await learningContentApi.deletePath(path.id)
      setPaths((items) => items.filter((item) => item.id !== path.id))
      setNotice('Learning path draft deleted.')
    } catch (error: unknown) {
      setNotice(error instanceof Error ? error.message : 'Unable to delete learning path.')
    } finally {
      setDeleting(false)
    }
  }

  const [search, setSearch] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [menu, setMenu] = useState<string | null>(null)

  const statuses = [
    'All', 'Published', 'Under Review', 'Draft',
    'Corrections Required', 'Rejected', 'Archived',
  ]

  const countStatus = (status: string) =>
    paths.filter(path => publicationLabels[path.status] === status).length

  const visible = paths.filter(path => {
    const matchesStatus =
      tab === 'All' || publicationLabels[path.status] === tab

    const query = search.trim().toLowerCase()

    const matchesSearch = [
      path.name, path.description, path.career_outcome,
    ].some(value => String(value || '').toLowerCase().includes(query))

    return matchesStatus && matchesSearch
  })

  const stats = [
    { label: 'Total paths', count: paths.length, icon: Layers3, tone: 'bg-violet-50 text-violet-700' },
    { label: 'Published', count: countStatus('Published'), icon: Globe, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Under review', count: countStatus('Under Review'), icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Drafts', count: countStatus('Draft'), icon: FileText, tone: 'bg-blue-50 text-blue-700' },
  ]

  const createPath = () => navigate('/tutor/paths/new')

  return (
    <div className="lp-workspace mx-auto max-w-[1700px] space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.18em] text-primary">
            Teaching workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Learning paths
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Design structured learning journeys that lead to real career outcomes.
          </p>
        </div>
        <PrimaryButton onClick={createPath}>
          <Plus size={17}/> Create learning path
        </PrimaryButton>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(item => (
          <div key={item.label}
            className="lp-stat rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}>
                <item.icon size={20}/>
              </span>
              <ArrowUpRight size={15} className="text-slate-300"/>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              {loading || loadError ? '—' : item.count}
            </p>
            <p className="mt-1 text-sm text-slate-500">{item.label}</p>
          </div>
        ))}
      </div>

      <section className="lp-hero flex flex-col justify-between gap-5 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-100">
            <Sparkles size={12}/> Teach with purpose
          </span>
          <h2 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">
            Turn your expertise into a career journey.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-violet-200">
            Connect your courses into meaningful learning experiences and help students build skills step by step.
          </p>
          <button type="button" onClick={createPath}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-900 transition hover:bg-violet-100">
            Build a learning path <ArrowRight size={16}/>
          </button>
        </div>

        <div aria-hidden="true" className="hidden shrink-0 lg:block">
          <svg width="250" height="165" viewBox="0 0 250 165" fill="none">
            <path d="M35 130 H90 V85 H150 V35 H210"
              stroke="#c084fc" strokeWidth="2" strokeDasharray="6 6"/>
            <rect x="12" y="107" width="46" height="46" rx="14"
              fill="#ffffff" fillOpacity=".12" stroke="#c084fc"/>
            <rect x="67" y="62" width="46" height="46" rx="14"
              fill="#ffffff" fillOpacity=".18" stroke="#c084fc"/>
            <rect x="127" y="12" width="46" height="46" rx="14"
              fill="#ffffff" fillOpacity=".25" stroke="#e9d5ff"/>
            <circle cx="210" cy="35" r="22" fill="#e9d5ff"/>
            <path d="M25 130 L32 137 L45 123"
              stroke="white" strokeWidth="3" strokeLinecap="round"/>
            <path d="M80 85 L87 92 L100 78"
              stroke="white" strokeWidth="3" strokeLinecap="round"/>
            <path d="M140 35 L147 42 L160 28"
              stroke="white" strokeWidth="3" strokeLinecap="round"/>
            <path d="M210 22 L214 30 L223 31 L216 38 L218 47 L210 43 L202 47 L204 38 L197 31 L206 30 Z"
              fill="#7800b3"/>
          </svg>
          <p className="text-center text-xs tracking-widest text-violet-200">
            LEARN · BUILD · GROW
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              My learning paths
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {loading || loadError
                ? 'Manage your learning content'
                : `Showing ${visible.length} of ${paths.length} learning paths`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
              <Search size={16} className="text-slate-400"/>
              <input value={search}
                onChange={event => setSearch(event.target.value)}
                aria-label="Search learning paths"
                placeholder="Search learning paths..."
                className="w-40 bg-transparent text-sm outline-none sm:w-48"/>
              {search && <button type="button"
                aria-label="Clear search" onClick={() => setSearch('')}>
                <X size={15}/>
              </button>}
            </label>

            <div className="flex rounded-xl border border-slate-200 bg-white p-1">
              <button type="button"
                aria-label="Grid view" aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
                className={`rounded-lg p-2 ${view === 'grid' ? 'bg-violet-100 text-primary' : 'text-slate-400'}`}>
                <LayoutGrid size={18}/>
              </button>
              <button type="button"
                aria-label="List view" aria-pressed={view === 'list'}
                onClick={() => setView('list')}
                className={`rounded-lg p-2 ${view === 'list' ? 'bg-violet-100 text-primary' : 'text-slate-400'}`}>
                <List size={18}/>
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2">
          {statuses.map(value => (
            <button key={value} type="button"
              aria-pressed={tab === value}
              onClick={() => { setTab(value); setMenu(null) }}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${tab === value ? 'bg-primary text-white' : 'text-slate-600 hover:bg-violet-50'}`}>
              {value}
              {!loading && !loadError && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === value ? 'bg-white/20' : 'bg-slate-100'}`}>
                  {value === 'All' ? paths.length : countStatus(value)}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map(item => (
              <div key={item} className="animate-pulse rounded-2xl border bg-white p-4">
                <div className="h-36 rounded-xl bg-slate-100"/>
                <div className="mt-4 h-4 w-2/3 rounded bg-slate-100"/>
                <div className="mt-3 h-3 w-full rounded bg-slate-100"/>
                <div className="mt-3 h-3 w-1/2 rounded bg-slate-100"/>
              </div>
            ))}
            <span className="sr-only">Loading learning paths</span>
          </div>
        ) : loadError ? (
          <EmptyState title="Unable to load learning paths"
            description={loadError}
            action={<SecondaryButton onClick={() => {
              setLoading(true)
              setRevision(value => value + 1)
            }}>Retry</SecondaryButton>}/>
        ) : (
          <>
            <div className={view === 'grid'
              ? 'grid items-start gap-4 sm:grid-cols-2 2xl:grid-cols-3'
              : 'grid gap-3'}>

              {visible.map((path, index) => (
                <article key={path.id}
                  style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
                  className={`lp-card relative rounded-2xl border border-slate-200 bg-white ${view === 'list' ? 'sm:flex' : ''}`}>

                  <div className={`lp-cover relative overflow-hidden ${view === 'list' ? 'rounded-t-2xl sm:w-52 sm:shrink-0 sm:rounded-l-2xl sm:rounded-tr-none' : 'rounded-t-2xl'}`}>
                    <ContentThumbnail kind="paths"
                      id={path.id} version={path.version}
                      fallback={courseArtwork} alt=""
                      className={view === 'list'
                        ? 'h-40 w-full object-cover sm:h-full'
                        : 'h-40 w-full object-cover'}/>

                    <div className="absolute inset-x-0 top-0 flex justify-between p-3">
                      <span className="rounded-lg bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-slate-800 shadow-sm">
                        {publicationLabels[path.status]}
                      </span>
                      <span className="rounded-lg bg-slate-950/70 px-3 py-1.5 text-[11px] font-semibold text-white">
                        {path.is_free ? 'Free' : formatNaira(Number(path.price))}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="break-words text-lg font-bold text-slate-900">
                        {path.name || 'Untitled path'}
                      </h3>

                      <div className="relative shrink-0">
                        <button type="button"
                          aria-label={`Actions for ${path.name || 'Untitled path'}`}
                          aria-expanded={menu === path.id}
                          onClick={() => setMenu(menu === path.id ? null : path.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-primary">
                          <MoreHorizontal size={19}/>
                        </button>

                        {menu === path.id && (
                          <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                            <button type="button"
                              onClick={() => navigate(`/tutor/paths/new?path=${encodeURIComponent(path.id)}`)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs hover:bg-violet-50">
                              <ArrowUpRight size={15}/> Manage path
                            </button>

                            {path.review_feedback && (
                              <button type="button"
                                onClick={() => {
                                  setNotice(path.review_feedback)
                                  setMenu(null)
                                }}
                                className="w-full rounded-lg px-3 py-2.5 text-left text-xs hover:bg-slate-50">
                                Review feedback
                              </button>
                            )}

                            {path.status === 'draft' && (
                              <button type="button" disabled={deleting}
                                onClick={() => {
                                  setMenu(null)
                                  void deleteDraft(path)
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-red-600 hover:bg-red-50 disabled:opacity-50">
                                <Trash2 size={15}/> Delete draft
                              </button>
                            )}

                            <button type="button"
                              onClick={() => setMenu(null)}
                              className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-400">
                              Close
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="lp-description mt-2 text-sm leading-5 text-slate-500">
                      {path.description || 'No description added yet.'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={14} className="text-violet-500"/>
                        {path.duration || 'Duration not set'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <BookOpen size={14} className="text-violet-500"/>
                        {path.course_count} {path.course_count === 1 ? 'course' : 'courses'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <GraduationCap size={14} className="text-violet-500"/>
                        {path.difficulty || 'Level not set'}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-violet-50/70 p-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary">
                        <GraduationCap size={18}/>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-violet-500">
                          Career outcome
                        </p>
                        <p className="break-words text-sm font-semibold text-violet-950">
                          {path.career_outcome || 'Not specified'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs font-medium text-slate-500">
                        {publicationLabels[path.status]}
                      </span>
                      <Link to={`/tutor/paths/new?path=${encodeURIComponent(path.id)}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90">
                        Manage path <ArrowUpRight size={15}/>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}

              {tab === 'All' && !search.trim() && (
                <button type="button" onClick={createPath}
                  className={`lp-create-card flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/40 p-8 text-center ${view === 'grid' ? 'min-h-[300px]' : 'min-h-[140px]'}`}>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                    <Plus size={28}/>
                  </span>
                  <strong className="text-base text-violet-950">
                    Create a learning path
                  </strong>
                  <span className="max-w-[230px] text-sm leading-6 text-slate-500">
                    Build your next structured learning experience.
                  </span>
                  <span className="flex items-center gap-2 text-xs font-semibold text-primary">
                    Get started <ArrowRight size={14}/>
                  </span>
                </button>
              )}
            </div>

            {!visible.length && paths.length > 0 && (tab !== 'All' || search.trim()) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Search size={30} className="mx-auto text-violet-300"/>
                <h3 className="mt-4 font-bold">No matching learning paths</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try another search or publication status.
                </p>
                <button type="button"
                  onClick={() => { setSearch(''); setTab('All') }}
                  className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-primary">
                  Clear filters
                </button>
              </div>
            )}

            {!paths.length && (
              <div className="rounded-2xl border border-violet-100 bg-white p-6">
                <h3 className="font-bold text-slate-900">
                  Your first learning path starts here
                </h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[
                    ['01', 'Define the outcome', 'Choose the career or skill your students will work toward.'],
                    ['02', 'Connect your courses', 'Organize relevant courses into a structured journey.'],
                    ['03', 'Submit for review', 'Complete your path and submit it for publication review.'],
                  ].map(([number, title, description]) => (
                    <div key={number} className="rounded-xl bg-slate-50 p-4">
                      <span className="text-xl font-bold text-violet-400">{number}</span>
                      <p className="mt-2 text-sm font-semibold">{title}</p>
                      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </div>
  )
}

function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-primary"><CircleHelp size={22} /></div><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p>{action && <div className="mt-4 flex justify-center">{action}</div>}</div>
}

export function TutorStudentsPage() {
  const [query, setQuery] = useState('')
  const [course, setCourse] = useState('All courses')
  const [status, setStatus] = useState('All statuses')
  const [selected, setSelected] = useState<TutorStudentRecord | null>(null)
  const [notice, setNotice] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [data, setData] = useState<TutorStudentPage | null>(null)
  const [detail, setDetail] = useState<TutorStudentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [revision, setRevision] = useState(0)
  const [detailRevision, setDetailRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    const timer = window.setTimeout(() => {
      tutorStudentsApi.list({
        search: query.trim(),
        course: course === 'All courses' ? '' : course,
        status: status === 'All statuses' ? '' : status,
        page: pageNumber,
      }, controller.signal)
        .then((response) => {
          if (!controller.signal.aborted) setData(response)
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setData(null)
            setError('Unable to load students. Please try again.')
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, 250)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query, course, status, pageNumber, revision])

  useEffect(() => {
    const enrollment = new URLSearchParams(
      window.location.search
    ).get('enrollment')

    if (!enrollment) return

    const controller = new AbortController()

    tutorStudentsApi.detail(enrollment, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setSelected(response)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setNotice('Unable to open this student profile.')
        }
      })

    return () => controller.abort()
  }, [])

  const selectedId = selected?.id

  useEffect(() => {
    setDetail(null)
    setDetailError('')
    setNotice('')

    if (!selectedId) {
      setDetailLoading(false)
      return
    }

    const controller = new AbortController()
    setDetailLoading(true)

    tutorStudentsApi.detail(selectedId, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setDetail(response)
          setSelected(response)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDetailError('Unable to load student details.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false)
      })

    return () => controller.abort()
  }, [selectedId, detailRevision])

  const students = loading ? [] : data?.results ?? []
  const stats = data?.statistics
  const courses = data?.courses ?? []

  const formatCount = (value?: number) =>
    value === undefined ? '—' : value.toLocaleString('en-NG')

  const formatDate = (value: string) => {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '—' :
      date.toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
  }

  const pageSize = data?.page_size ?? 25
  const count = data?.count ?? 0
  const firstRow = students.length ? (pageNumber - 1) * pageSize + 1 : 0
  const lastRow = firstRow ? firstRow + students.length - 1 : 0

  return (
    <>
      {notice && !selected && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
      <PageHeader title="My students" description="View and manage students enrolled in your courses." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={formatCount(stats?.total_students)} note="Enrolled in your courses" icon={Users} />
        <StatCard label="Active" value={formatCount(stats?.active)} note="Recently active enrollments" icon={GraduationCap} tone="blue" />
        <StatCard label="At risk" value={formatCount(stats?.at_risk)} note="Inactive for 14 days" icon={Clock3} tone="amber" />
        <StatCard label="Completed" value={formatCount(stats?.completed)} note="Completed enrollments" icon={Check} tone="green" />
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row">
          <label className="flex min-h-10 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400"><Search size={15} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPageNumber(1) }} placeholder="Search students..." className="min-w-0 flex-1 text-sm outline-none" /></label>
          <select value={course} onChange={(event) => { setCourse(event.target.value); setPageNumber(1) }} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All courses</option>{courses.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPageNumber(1) }} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All statuses</option><option>Active</option><option>At Risk</option><option>Completed</option></select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500"><tr>{['Student', 'Course', 'Progress', 'Last active', 'Status', ''].map((heading) => <th key={heading} title={heading === "Last active" ? "Last recorded lesson completion or enrollment date" : undefined} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{students.map((student) => <tr key={student.id} className="hover:bg-violet-50/40">
              <td className="px-4 py-3"><div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-[10px] font-semibold text-primary">{student.name.split(' ').map((part) => part[0]).join('')}</span><span><strong className="block font-medium text-slate-800">{student.name}</strong><span className="text-[10px] text-slate-400">{student.email}</span></span></div></td>
              <td className="px-4 py-3 text-slate-600">{student.course}</td>
              <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-slate-200"><div className={`h-1.5 rounded-full ${student.status === 'At Risk' ? 'bg-amber-500' : student.status === 'Completed' ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${student.progress}%` }} /></div><span className="text-[10px]">{student.progress}%</span></div></td>
              <td className="px-4 py-3 text-slate-500">{formatDate(student.last_active)}</td><td className="px-4 py-3"><StatusBadge>{student.status}</StatusBadge></td>
              <td className="px-4 py-3"><button type="button" onClick={() => { setDetail(null); setDetailError(''); setDetailLoading(true); setNotice(''); setSelected(student) }} className="font-medium text-primary hover:underline">View</button></td>
            </tr>)}</tbody>
          </table>
          {loading ? (
            <LoadingSkeleton kind="table" label="Loading students" />
          ) : error ? (
            <div className="p-8">
              <EmptyState title="Unable to load students" description={error} />
              <div className="mt-3 flex justify-center"><SecondaryButton onClick={() => setRevision((value) => value + 1)}>Try again</SecondaryButton></div>
            </div>
          ) : !students.length && (
            <div className="p-8"><EmptyState title="No students found" description={stats?.total_students ? "Try changing your search or filters." : "Students will appear here when they enroll in your courses."} /></div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-[10px] text-slate-500"><span>{loading ? '—' : error ? 'Students unavailable' : `Showing ${firstRow}–${lastRow} of ${count} enrollments`}</span><div className="flex gap-2"><button type="button" className="rounded border px-2 py-1" disabled={loading || !!error || pageNumber <= 1} onClick={() => setPageNumber((value) => Math.max(1, value - 1))}>Previous</button><button type="button" className="rounded border px-2 py-1" disabled={loading || !!error || pageNumber * pageSize >= count} onClick={() => setPageNumber((value) => value + 1)}>Next</button></div></div>
      </Card>
      {selected && <div className="fixed inset-0 z-[60] flex justify-end bg-slate-950/30" role="presentation" onClick={() => setSelected(null)}><aside role="dialog" aria-modal="true" aria-label={`${selected.name} student details`} onClick={(event) => event.stopPropagation()} className="h-full w-full max-w-[410px] overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-primary">{selected.name.split(' ').map((part) => part[0]).join('')}</span><div><h2 className="font-semibold">{selected.name}</h2><p className="text-xs text-slate-400">{selected.email}</p></div></div><button type="button" aria-label="Close student details" onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={17} /></button></div>
        <div className="mt-5 rounded-xl border border-slate-100 p-4"><p className="text-[10px] uppercase tracking-wide text-slate-400">Enrolled course</p><p className="mt-1 font-medium">{selected.course}</p><div className="mt-3 flex justify-between text-xs"><span>Overall progress</span><strong>{selected.progress}%</strong></div><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${selected.progress}%` }} /></div><p className="mt-3"><StatusBadge>{selected.status}</StatusBadge></p></div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Learning activity</h3><div className="mt-3 space-y-3 text-xs">{detailLoading ? (
          <LoadingSkeleton kind="compact" label="Loading learning activity..." />
        ) : detailError ? (
          <div className="rounded-lg bg-slate-50 p-3">{detailError}<button type="button" className="ml-2 font-medium text-primary" onClick={() => setDetailRevision((value) => value + 1)}>Retry</button></div>
        ) : detail?.activity.length ? (
          detail.activity.map((item) => <p key={item.id} className="rounded-lg bg-slate-50 p-3">Completed {item.title}<span className="block text-[10px] text-slate-400">{formatDate(item.date)}</span></p>)
        ) : (
          <p className="rounded-lg bg-slate-50 p-3">No recorded lesson activity yet.</p>
        )}</div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Course breakdown</h3><div className="mt-3 grid grid-cols-2 gap-2">{[
          ['Modules', detail ? `${detail.completed_modules}/${detail.total_modules}` : '—'],
          ['Lessons', `${selected.completed_lessons}/${selected.total_lessons}`],
          ['Assignments', '—'],
          ['Quizzes', '—'],
        ].map(([label, count]) => <div key={label} className="rounded-lg bg-slate-50 p-3"><p className="text-[9px] text-slate-400">{label}</p><p className="mt-1 font-semibold">{count}</p></div>)}</div>
        <button type="button" onClick={() => { if (selected) window.location.assign(`/tutor/messages?enrollment=${selected.id}`) }} className="mt-5 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-white"><MessageCircle size={15} /> Message student</button>
        {notice && <DemoNotice>{notice}</DemoNotice>}
      </aside></div>}
    </>
  )
}

function assessmentError(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Unable to complete this request. Please try again.'
}

function assessmentDate(value: string) {
  return new Date(value).toLocaleString()
}

function assessmentStatus(status: AttemptStatus) {
  return status === 'pending_review'
    ? 'Pending Review'
    : 'Graded'
}


function AssessmentError({ message, retry }: {
  message: string
  retry: () => void
}) {
  return <Card className="space-y-3 p-4">
    <p role="alert" className="text-xs text-rose-700">{message}</p>
    <SecondaryButton onClick={retry}>Try again</SecondaryButton>
  </Card>
}

function AssessmentSubmissionTable({ items }: {
  items: TutorAttemptSummary[]
}) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[760px] text-left text-xs">
      <thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500">
        <tr>{['Student', 'Assignment', 'Course', 'Submitted', 'Status', ''].map((heading) =>
          <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
        )}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {items.map((item) => <tr key={item.id} className="hover:bg-violet-50/40">
          <td className="px-4 py-3 font-medium">{item.student_name}</td>
          <td className="px-4 py-3">Course assessment</td>
          <td className="px-4 py-3">{item.course_title}</td>
          <td className="px-4 py-3 text-slate-500">{assessmentDate(item.submitted_at)}</td>
          <td className="px-4 py-3"><StatusBadge>{assessmentStatus(item.status)}</StatusBadge></td>
          <td className="px-4 py-3">
            <Link to={`/tutor/submissions/${item.id}`} className="font-medium text-primary hover:underline">
              {item.status === 'graded' ? 'View result' : 'Review'}
            </Link>
          </td>
        </tr>)}
      </tbody>
    </table>
  </div>
}

function AssessmentPagination({ page, count, size, change }: {
  page: number
  count: number
  size: number
  change: (page: number) => void
}) {
  const pages = Math.max(1, Math.ceil(count / Math.max(1, size)))
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
    <p className="text-xs text-slate-500">Page {page} of {pages} · {count} submissions</p>
    <div className="flex gap-2">
      {page > 1 && <SecondaryButton onClick={() => change(page - 1)}>Previous</SecondaryButton>}
      {page < pages && <SecondaryButton onClick={() => change(page + 1)}>Next</SecondaryButton>}
    </div>
  </div>
}

export function TutorAssessmentsPage() {
  const [tab, setTab] = useState<'Quiz' | 'Assignment'>('Quiz')
  const [courses, setCourses] = useState<CourseRecord[]>([])
  const [courseId, setCourseId] = useState('')
  const [questions, setQuestions] = useState<SavedQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [questionLoading, setQuestionLoading] = useState(false)
  const [error, setError] = useState('')
  const [questionError, setQuestionError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    learningContentApi.allCourses(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setCourses(items)
        setCourseId((current) =>
          items.some((item) => item.id === current)
            ? current
            : items[0]?.id ?? ''
        )
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(assessmentError(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [retry])

  useEffect(() => {
    const controller = new AbortController()
    setQuestions([])
    setQuestionError('')
    if (!courseId) {
      setQuestionLoading(false)
      return () => controller.abort()
    }
    setQuestionLoading(true)
    learningContentApi.getAssessments(courseId, controller.signal)
      .then((record) => {
        if (!controller.signal.aborted) setQuestions(record.assessments)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setQuestionError(assessmentError(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setQuestionLoading(false)
      })
    return () => controller.abort()
  }, [courseId, retry])

  const course = courses.find((item) => item.id === courseId)
  const editable = course ? canEditDraft(course.status) : false
  const items = questions.filter((item) =>
    tab === 'Assignment'
      ? item.kind === 'assignment'
      : item.kind !== 'assignment'
  )

  const quizCount = questions.filter(
    (item) => item.kind !== 'assignment'
  ).length

  const assignmentCount = questions.filter(
    (item) => item.kind === 'assignment'
  ).length

  const totalPoints = items.reduce(
    (sum, item) => sum + item.points, 0
  )

  const questionsReady = !questionLoading && !questionError

  return <div className="ta-workspace">
    <PageHeader
      title="Assessments"
      description="Manage course quizzes, assignments and student submissions."
      action={
        <SecondaryButton to="/tutor/submissions">
          <FileText size={15} /> Submissions
        </SecondaryButton>
      }
    />

    {loading ? (
      <LoadingSkeleton kind="cards" label="Loading courses" />
    ) : error ? (
      <AssessmentError
        message={error}
        retry={() => setRetry((value) => value + 1)}
      />
    ) : courses.length === 0 ? (
      <EmptyState
        title="No courses yet"
        description="Create a course before adding assessments."
        action={
          <SecondaryButton to="/tutor/courses/new">
            Create course
          </SecondaryButton>
        }
      />
    ) : <>
      <section className="ta-course">
        <div className="ta-course-icon">
          <BookOpen size={21} strokeWidth={1.7} />
        </div>

        <label className="ta-course-select">
          <span>Selected course</span>
          <select
            value={courseId}
            onChange={(event) => {
              setQuestions([])
              setQuestionLoading(true)
              setCourseId(event.target.value)
            }}
          >
            {courses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title || 'Untitled course'}
              </option>
            ))}
          </select>
        </label>

        {course && <div className="ta-course-actions">
          <StatusBadge>
            {publicationLabels[course.status]}
          </StatusBadge>

          <Link
            className="ta-link-button"
            to={`/tutor/courses/${course.id}/edit`}
          >
            {editable ? 'Course builder' : 'View course'}
            <ArrowUpRight size={14} />
          </Link>
        </div>}
      </section>

      <div className="ta-tabs">
        <div className="ta-tab-group" role="group" aria-label="Assessment type">
          {(['Quiz', 'Assignment'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              className={`ta-tab ${tab === value ? 'ta-active' : ''}`}
              onClick={() => setTab(value)}
            >
              {value === 'Quiz'
                ? <CircleHelp size={15} />
                : <FileText size={15} />}
              {value}s
              <span className="ta-count">
                {questionsReady
                  ? value === 'Quiz'
                    ? quizCount
                    : assignmentCount
                  : '—'}
              </span>
            </button>
          ))}
        </div>

        {course && editable && (
          <Link
            className="ta-primary-button"
            to={`/tutor/courses/${course.id}/edit`}
          >
            <Plus size={15} />
            Add {tab.toLowerCase()}
          </Link>
        )}
      </div>

      <div className="ta-summary">
        <div className="ta-stat">
          <span className="ta-stat-icon">
            <CircleHelp size={17} />
          </span>
          <div>
            <p>{tab === 'Quiz' ? 'Quiz questions' : 'Assignments'}</p>
            <strong>{questionsReady ? items.length : '—'}</strong>
          </div>
        </div>

        <div className="ta-stat">
          <span className="ta-stat-icon">
            <Star size={17} />
          </span>
          <div>
            <p>Total available points</p>
            <strong>{questionsReady ? totalPoints : '—'}</strong>
          </div>
        </div>

        <div className="ta-stat">
          <span className="ta-stat-icon">
            <GraduationCap size={18} />
          </span>
          <div>
            <p>Course passing score</p>
            <strong>
              {course?.passing_score == null
                ? '—'
                : `${course.passing_score}%`}
            </strong>
          </div>
        </div>
      </div>

      <div className="ta-section-heading">
        <div>
          <h2>{tab === 'Quiz' ? 'Quiz questions' : 'Assignment tasks'}</h2>
          <p>
            {tab === 'Quiz'
              ? 'Review questions and correct answers.'
              : 'Review tasks that require manual grading.'}
          </p>
        </div>
        {questionsReady && (
          <span>{items.length} {items.length === 1 ? 'item' : 'items'}</span>
        )}
      </div>

      <div className="ta-question-list">
        {questionLoading ? (
          <LoadingSkeleton
            kind="detail"
            count={2}
            label="Loading assessment questions"
          />
        ) : questionError ? (
          <AssessmentError
            message={questionError}
            retry={() => setRetry((value) => value + 1)}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${tab.toLowerCase()} questions`}
            description={
              editable
                ? 'Add questions using the Course Builder.'
                : 'No questions of this type have been published.'
            }
          />
        ) : items.map((item, index) => {
          const options = item.kind === 'true_false'
            ? ['True', 'False']
            : item.options

          return <article key={item.id} className="ta-question">
            <div className="ta-question-header">
              <span className="ta-question-number">
                {String(index + 1).padStart(2, '0')}
              </span>

              <span className="ta-question-type">
                {item.kind === 'multiple_choice'
                  ? 'Multiple choice'
                  : item.kind === 'true_false'
                    ? 'True / False'
                    : 'Assignment'}
              </span>

              <span className="ta-points">
                {item.points} {item.points === 1 ? 'point' : 'points'}
              </span>
            </div>

            <div className="ta-question-body">
              <h3>{item.prompt}</h3>

              {item.kind !== 'assignment' && (
                <div className="ta-options">
                  {options.map((option, optionIndex) => {
                    const correct = item.kind === 'true_false'
                      ? item.correct_answer === (optionIndex === 0)
                      : item.correct_answer === optionIndex

                    return <div
                      key={optionIndex}
                      className={`ta-option ${correct ? 'ta-correct' : ''}`}
                    >
                      <span className="ta-option-letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>

                      <span className="ta-option-text">{option}</span>

                      {correct && (
                        <span className="ta-correct-label">
                          <Check size={14} />
                          Correct
                        </span>
                      )}
                    </div>
                  })}
                </div>
              )}

              {item.kind === 'assignment' && (
                <div className="ta-manual">
                  <FileText size={15} />
                  Requires manual grading
                </div>
              )}
            </div>
          </article>
        })}
      </div>

      {tab === 'Assignment' && (
        <section className="ta-submissions">
          <span className="ta-course-icon">
            <FileText size={21} />
          </span>
          <div>
            <h3>Assignment submissions</h3>
            <p>Review student responses and publish grades.</p>
          </div>
          <Link className="ta-link-button" to="/tutor/submissions">
            View submissions <ArrowRight size={14} />
          </Link>
        </section>
      )}

      <div className="ta-footer">
        <Link to="/tutor/courses">
          <BookOpen size={14} /> Back to my courses
        </Link>
      </div>
    </>}
  </div>
}


export function TutorSubmissionsPage() {
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [record, setRecord] = useState<AssessmentPage<TutorAttemptSummary> | null>(null)
  const [counts, setCounts] = useState<{ total: number; pending: number; graded: number } | null>(null)
  const [error, setError] = useState('')
  const [statsError, setStatsError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setCounts(null)
    setStatsError('')
    Promise.all([
      tutorAssessmentApi.list(1, undefined, controller.signal),
      tutorAssessmentApi.list(1, 'pending_review', controller.signal),
      tutorAssessmentApi.list(1, 'graded', controller.signal),
    ]).then(([total, pending, graded]) => {
      if (!controller.signal.aborted) {
        setCounts({ total: total.count, pending: pending.count, graded: graded.count })
      }
    }).catch((error) => {
      if (!controller.signal.aborted) setStatsError(assessmentError(error))
    })
    return () => controller.abort()
  }, [retry])

  useEffect(() => {
    const controller = new AbortController()
    setRecord(null)
    setError('')
    const status = tab === 'Pending Review' ? 'pending_review'
      : tab === 'Graded' ? 'graded' : undefined
    tutorAssessmentApi.list(page, status, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRecord(data)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(assessmentError(error))
      })
    return () => controller.abort()
  }, [page, tab, retry])

  const items = (record?.results ?? []).filter((item) =>
    `${item.student_name} ${item.course_title}`.toLowerCase().includes(query.trim().toLowerCase())
  )

  return <>
    <PageHeader title="Submissions" description="Review and grade student assignment submissions." />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total submissions" value={counts ? String(counts.total) : '—'} note="Across all courses" icon={BookOpen} />
      <StatCard label="Pending review" value={counts ? String(counts.pending) : '—'} note="Needs your attention" icon={Clock3} tone="blue" />
      <StatCard label="Resubmitted" value="—" note="Revision workflow unavailable" icon={ArrowUpRight} tone="amber" />
      <StatCard label="Graded" value={counts ? String(counts.graded) : '—'} note="Results shared" icon={Check} tone="green" />
    </div>
    {statsError && <AssessmentError message={statsError} retry={() => setRetry((value) => value + 1)} />}

    <Card className="mt-5 overflow-hidden">
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1">
          {['All', 'Pending Review', 'Graded'].map((value) =>
            <button key={value} type="button"
              onClick={() => {
                if (tab !== value) {
                  setRecord(null)
                  setPage(1)
                  setTab(value)
                }
              }}
              className={`rounded-md px-3 py-2 text-xs ${tab === value ? 'bg-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
              {value}
            </button>
          )}
        </div>
        <label className="flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400">
          <Search size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search current page" className="text-xs outline-none" />
        </label>
      </div>

      {error ? <AssessmentError message={error} retry={() => setRetry((value) => value + 1)} />
        : !record ? <LoadingSkeleton kind="table" label="Loading submissions..." />
        : <>
          <AssessmentSubmissionTable items={items} />
          {items.length === 0 && <div className="p-8">
            <EmptyState title="No matching submissions" description="No submissions match this page and filter." />
          </div>}
          <AssessmentPagination page={page} count={record.count} size={record.page_size}
            change={(value) => {
              setRecord(null)
              setPage(value)
            }} />
        </>}
    </Card>

    <PathSubmissionsPanel />
  </>
}

export function TutorSubmissionDetailPage() {
  const { submissionId } = useParams()
  return <TutorSubmissionReview key={submissionId} submissionId={submissionId ?? ''} />
}

function TutorSubmissionReview({ submissionId }: { submissionId: string }) {
  const [submission, setSubmission] = useState<TutorAttemptDetail | null>(null)
  const [grades, setGrades] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [retry, setRetry] = useState(0)
  const writeLock = useRef(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    tutorAssessmentApi.detail(submissionId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setSubmission(data)
        setFeedback(data.feedback)
        setGrades(Object.fromEntries(
          data.questions.filter((item) => item.kind === 'assignment').map((item) => [
            item.id,
            data.assignment_grades[item.id] === undefined
              ? ''
              : String(data.assignment_grades[item.id]),
          ])
        ))
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(assessmentError(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => {
      controller.abort()
      request.current?.abort()
    }
  }, [submissionId, retry])

  const assignments = submission?.questions.filter((item) => item.kind === 'assignment') ?? []
  const graded = submission?.status === 'graded'
  const validGrades = assignments.every((item) => {
    const value = grades[item.id]
    return value !== undefined && /^\d+$/.test(value)
      && Number.isSafeInteger(Number(value))
      && Number(value) >= 0
      && Number(value) <= item.points
  })

  async function publishResult() {
    if (!submission || graded || !validGrades || writeLock.current) return
    if (!window.confirm('Publish this final result? Published grades cannot be edited.')) return

    writeLock.current = true
    setSaving(true)
    setNotice('')
    setError('')
    const controller = new AbortController()
    request.current = controller

    try {
      const result = await tutorAssessmentApi.grade(
        submission.id,
        Object.fromEntries(assignments.map((item) => [item.id, Number(grades[item.id])])),
        feedback,
        controller.signal,
      )
      if (!controller.signal.aborted) {
        setSubmission(result)
        setFeedback(result.feedback)
        setNotice('Result published successfully.')
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(assessmentError(error))
    } finally {
      writeLock.current = false
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  if (loading) return <LoadingSkeleton kind="detail" label="Loading Student submission..." />
  if (!submission) return <>
    <SecondaryButton to="/tutor/submissions">Back to submissions</SecondaryButton>
    <AssessmentError message={error || 'Submission unavailable.'} retry={() => setRetry((value) => value + 1)} />
  </>

  return <>
    <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
      <Link to="/tutor/assessments" className="hover:text-primary">Assessments</Link>
      <ChevronRight size={13} />
      <Link to="/tutor/submissions" className="hover:text-primary">Submissions</Link>
      <ChevronRight size={13} />
      <span className="text-slate-800">{submission.student_name}</span>
    </div>

    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-lg font-semibold">{submission.course_title} assessment</h1>
      <StatusBadge>{assessmentStatus(submission.status)}</StatusBadge>
    </div>

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.75fr)]">
      <div className="space-y-4">
        <Card className="p-4">
          <SectionTitle>Submitted files</SectionTitle>
          <p className="text-xs text-slate-500">File submissions are not supported yet.</p>
        </Card>
        <Card className="p-4">
          <SectionTitle>Project link</SectionTitle>
          <p className="text-xs text-slate-500">No separate project link was submitted.</p>
        </Card>
        <Card className="p-4">
          <SectionTitle>Student response</SectionTitle>
          <div className="space-y-4">
            {submission.questions.map((item, index) => {
              const answer = submission.answers[item.id]
              const display = item.kind === 'multiple_choice' && typeof answer === 'number'
                ? item.options[answer] ?? 'Unavailable'
                : typeof answer === 'boolean'
                  ? answer ? 'True' : 'False'
                  : String(answer ?? 'No response')
              return <div key={item.id} className="rounded-lg border border-slate-100 p-3">
                <p className="whitespace-pre-wrap break-words text-xs font-medium">{index + 1}. {item.prompt}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">{display}</p>
                <p className="mt-2 text-[10px] text-slate-400">{item.points} points available</p>
              </div>
            })}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-4">
            <SectionTitle>Assessment rubric</SectionTitle>
            <div className="grid grid-cols-[1fr_70px] text-[10px] uppercase tracking-wide text-slate-400">
              <span>Criteria</span><span className="text-right">Score</span>
            </div>
          </div>
          <div className="flex justify-between border-b border-slate-100 px-4 py-3 text-xs">
            <span>Automatically graded questions</span>
            <strong>{submission.objective_points} / {submission.total_points - assignments.reduce((sum, item) => sum + item.points, 0)}</strong>
          </div>
          {assignments.map((item, index) => <label key={item.id}
            className="grid grid-cols-[1fr_70px] items-center gap-3 border-b border-slate-100 px-4 py-3 text-xs last:border-0">
            <span className="break-words">{item.prompt}<span className="mt-1 block text-slate-400">Maximum: {item.points}</span></span>
            <input type="number" min="0" max={item.points} step="1"
              value={grades[item.id] ?? ''}
              disabled={graded || saving}
              onChange={(event) => setGrades((current) => ({ ...current, [item.id]: event.target.value }))}
              aria-label={`Assignment ${index + 1} score`}
              className="w-full rounded border border-slate-200 px-2 py-1 text-right text-xs" />
          </label>)}
        </Card>

        <Card className="p-4">
          <SectionTitle>Feedback for student</SectionTitle>
          <textarea value={feedback}
            disabled={graded || saving}
            maxLength={10000}
            onChange={(event) => setFeedback(event.target.value)}
            rows={6}
            placeholder="Enter feedback for the Student"
            className="w-full rounded-lg border border-slate-200 p-3 text-xs leading-5 outline-none focus:border-primary" />

          {error && <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>}

          {!graded && <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" disabled title="Revision requests are not supported yet"
              className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 px-4 text-sm text-slate-400">
              Request revision
            </button>
            <PrimaryButton disabled={saving || !validGrades || assignments.length === 0} onClick={publishResult}>
              {saving ? 'Publishing...' : 'Approve & publish result'}
            </PrimaryButton>
          </div>}
          {graded && <p className="mt-3 text-xs font-medium text-emerald-700">Final result published. Grades are read-only.</p>}
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <SectionTitle>Assignment brief</SectionTitle>
          {assignments.length ? assignments.map((item) =>
            <p key={item.id} className="mb-3 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">{item.prompt}</p>
          ) : <p className="text-xs text-slate-500">Automatically graded assessment.</p>}
        </Card>
        <Card className="p-4">
          <SectionTitle>Requirements</SectionTitle>
          <div className="space-y-2 text-xs text-slate-600">
            <p>Passing score: {submission.passing_score}%</p>
            <p>Total available points: {submission.total_points}</p>
            <p>Manual grading: {assignments.length} questions</p>
          </div>
        </Card>
        <Card className="p-4">
          <SectionTitle>Student</SectionTitle>
          <p className="text-sm font-semibold">{submission.student_name}</p>
          <p className="mt-1 text-xs text-slate-500">{submission.course_title}</p>
          <p className="mt-3 text-[10px] text-slate-400">Submitted {assessmentDate(submission.submitted_at)}</p>
        </Card>
        <Card className="p-4">
          <SectionTitle>Result</SectionTitle>
          {graded ? <div className="space-y-2">
            <strong className="text-2xl text-primary">{submission.score_percentage}%</strong>
            <p className="text-xs font-medium">{submission.passed ? 'Passed' : 'Not passed'}</p>
            <p className="text-xs text-slate-500">{submission.objective_points + submission.manual_points} / {submission.total_points} points</p>
          </div> : <p className="text-xs text-slate-500">Awaiting Tutor grading.</p>}
        </Card>
        <Card className="p-4">
          <SectionTitle>Student message</SectionTitle>
          <p className="text-xs text-slate-500">Submission-specific messaging is not connected yet.</p>
        </Card>
      </div>
    </div>
    {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
  </>
}

export function TutorReviewsPage() {
  const [filter, setFilter] = useState('All reviews')
  const [replying, setReplying] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [notice, setNotice] = useState('')
  const reviews = [
    { initials: 'SJ', name: 'Sarah Johnson', course: 'UI/UX Design Fundamentals', date: 'Jun 11, 2026', rating: 5, replied: false, body: 'This course has been really helpful. The lessons are easy to understand and the assignments helped me practice what I learned. Alex is an excellent instructor!' },
    { initials: 'MK', name: 'Michael Kim', course: 'Advanced Prototyping Techniques', date: 'Jul 15, 2026', rating: 4.8, replied: true, body: 'I gained a lot of insights from this course. The content was relevant and the projects pushed my skills to the next level. Highly recommended!' },
    { initials: 'LT', name: 'Laura Thompson', course: 'Design Thinking Workshop', date: 'Aug 22, 2026', rating: 4.9, replied: true, body: 'An engaging experience that opened my eyes to new approaches in design. The interactive sessions were particularly beneficial!' },
  ].filter((review) => filter === 'All reviews' || (filter === 'Unreplied' && !review.replied) || (filter === 'Replied' && review.replied) || (filter === '5 stars' && review.rating === 5) || (filter === 'Low ratings' && review.rating < 4))
  return (
    <>
      <PageHeader title="Reviews" description="Read student feedback and respond to reviews." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Overall rating" value="4.6" note="248 total ratings" icon={Star} /><StatCard label="Total reviews" value="248" note="Across your courses" icon={MessageCircle} tone="blue" /><StatCard label="Positive reviews" value="92%" note="4 and 5 star ratings" icon={ArrowUpRight} tone="green" /><StatCard label="Unreplied" value="6" note="Responses help students" icon={MessageCircle} tone="amber" /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]">
        <div>
          <div className="mb-3 flex flex-wrap gap-1">{['All reviews', 'Unreplied', 'Replied', '5 stars', 'Low ratings'].map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-md px-3 py-2 text-[10px] ${filter === value ? 'bg-primary text-white' : 'border border-slate-200 bg-white text-slate-500'}`}>{value}</button>)}</div>
          <div className="space-y-3">{reviews.map((review) => <Card key={review.name} className="p-4"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-100 text-[10px] font-semibold text-cyan-700">{review.initials}</span><div><p className="text-xs font-semibold">{review.name}<span className="ml-2 font-normal text-slate-400">· {review.course}</span></p><p className="mt-1 text-xs text-amber-500">{'★'.repeat(Math.round(review.rating))} <span className="font-semibold text-emerald-600">{review.rating.toFixed(1)}</span></p></div></div><span className="whitespace-nowrap text-[10px] text-slate-400">{review.date}</span></div><p className="mt-3 text-xs leading-5 text-slate-600">“{review.body}”</p>{replying === review.name ? <div className="mt-3"><textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={3} placeholder="Write a thoughtful response..." className="w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-primary" /><div className="mt-2 flex justify-end gap-2"><SecondaryButton onClick={() => setReplying(null)}>Cancel</SecondaryButton><PrimaryButton onClick={() => { setReplying(null); setReply(''); setNotice('Reply not posted. Connect the reviews service to publish a response.') }}>Post reply</PrimaryButton></div></div> : <button type="button" onClick={() => setReplying(review.name)} className="mt-3 text-xs font-medium text-primary">↪ Reply</button>}</Card>)}</div>
        </div>
        <Card className="h-fit p-4 sm:p-5"><SectionTitle>Rating breakdown</SectionTitle><div className="space-y-3">{[5, 4, 3, 2, 1].map((stars, index) => <div key={stars} className="flex items-center gap-2 text-xs"><span className="w-6">{stars} ★</span><div className="h-1.5 flex-1 rounded-full bg-slate-100"><div className={`h-full rounded-full ${stars >= 4 ? 'bg-amber-400' : 'bg-rose-400'}`} style={{ width: `${[78, 35, 14, 5, 2][index]}%` }} /></div><span className="w-8 text-right text-[10px] text-slate-400">{[180, 45, 15, 5, 3][index]}</span></div>)}</div><div className="mt-5 border-t border-slate-100 pt-4"><p className="text-3xl font-semibold">4.6 <span className="text-base text-amber-400">★★★★★</span></p><p className="text-[10px] text-slate-400">248 total ratings</p></div></Card>
      </div>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

function useFinancialData<T>(
  load: (signal: AbortSignal) => Promise<T>,
  page: number,
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')
    setData(null)

    load(controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setData(result)
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error
            ? failure.message
            : 'Unable to load financial records.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [page, revision])

  return {
    data,
    loading,
    error,
    retry: () => setRevision(value => value + 1),
  }
}

function FinancialPagination({
  page,
  previous,
  next,
  onChange,
}: {
  page: number
  previous: boolean
  next: boolean
  onChange: (page: number) => void
}) {
  return (
    <div className="flex items-center justify-between border-t border-slate-100 p-4 text-xs">
      <button
        type="button"
        disabled={!previous}
        onClick={() => onChange(page - 1)}
        className="rounded-lg border px-3 py-2 disabled:opacity-40"
      >
        Previous
      </button>
      <span>Page {page}</span>
      <button
        type="button"
        disabled={!next}
        onClick={() => onChange(page + 1)}
        className="rounded-lg border px-3 py-2 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  )
}

export function TutorEarningsPage() {
  const { session } = useAuthSession()
  return <ConnectedTutorEarnings key={session?.profile.id ?? 'anonymous'} />
}

function ConnectedTutorEarnings() {
  const [page, setPage] = useState(1)

  const summary = useFinancialData(
    signal => tutorFinancesApi.earnings(signal), 1,
  )

  const transactions = useFinancialData(
    signal => tutorFinancesApi.transactions(page, signal), page,
  )

  const earnings = summary.data
  const money = (amount?: number) =>
    amount === undefined ? '—' : formatMinor(amount)

  return (
    <>
      <PageHeader
        title="Earnings"
        description="Track verified course earnings and transactions."
        action={<SecondaryButton to="/tutor/withdrawals">View withdrawals <ArrowRight size={14} /></SecondaryButton>}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available balance"
          value={money(earnings?.withdrawable_minor)}
          note="Live withdrawals disabled"
          icon={Wallet}
        />
        <StatCard
          label="Test balance"
          value={money(earnings?.test_balance_minor)}
          note="Not withdrawable"
          icon={Clock3}
          tone="blue"
        />
        <StatCard
          label="Total earnings"
          value={money(earnings?.total_earnings_minor)}
          note="Verified test payments"
          icon={ArrowUpRight}
          tone="green"
        />
        <StatCard
          label="Course sales"
          value={earnings ? String(earnings.purchase_count) : '—'}
          note="Verified test purchases"
          icon={BookOpen}
          tone="amber"
        />
      </div>

      {summary.loading && <LoadingSkeleton kind="stats" label="Loading earnings..." />}

      {summary.error && (
        <DemoNotice>
          {summary.error}
          <button type="button" onClick={summary.retry} className="ml-3 font-semibold">Retry</button>
        </DemoNotice>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <Card className="p-4 sm:p-5">
          <SectionTitle>Earnings overview</SectionTitle>
          <div className="flex min-h-[210px] items-center justify-center">
            <div className="w-full space-y-4">
              {[
                ['Gross course sales', earnings?.gross_sales_minor],
                ['Tutor earnings', earnings?.total_earnings_minor],
                ['Allnova commission', earnings?.commission_minor],
              ].map(([label, amount]) => (
                <div key={String(label)} className="rounded-xl border border-slate-100 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-lg font-semibold">{money(typeof amount === 'number' ? amount : undefined)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-[#fff9ee] p-4">
            <p className="text-[10px] uppercase tracking-wide text-slate-400">This month's earnings · UTC</p>
            <p className="text-xl font-semibold">{money(earnings?.monthly_earnings_minor)}</p>
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <SectionTitle>How earnings are calculated</SectionTitle>
          <p className="text-xs leading-5 text-slate-500">Example allocation of a verified ₦100,000 course payment.</p>
          <div className="my-4 space-y-3 border-y border-slate-100 py-4 text-xs">
            <div className="flex justify-between"><span>Student payment</span><strong>₦100,000</strong></div>
            <div className="flex justify-between text-rose-600"><span>Allnova platform share (15%)</span><strong>−₦15,000</strong></div>
            <div className="flex justify-between rounded-lg border border-violet-100 bg-violet-50 p-3"><span>Your earnings (85%)</span><strong className="text-primary">₦85,000</strong></div>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-primary" style={{ width: '85%' }} />
          </div>
          <p className="mt-2 text-[10px] text-slate-400">You · 85% <span className="float-right">Allnova · 15%</span></p>
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-[10px] leading-4 text-slate-500">
            Allnova covers collection fees. Test earnings cannot be withdrawn.
          </p>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <SectionTitle>Recent transactions</SectionTitle>
          <button type="button" onClick={() => window.print()} className="text-xs font-medium text-primary">
            <Download size={13} className="mr-1 inline" />Print
          </button>
        </div>

        {transactions.loading && <LoadingSkeleton kind="table" label="Loading transactions..." />}

        {transactions.error && (
          <DemoNotice>
            {transactions.error}
            <button type="button" onClick={transactions.retry} className="ml-3 font-semibold">Retry</button>
          </DemoNotice>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                {['Date', 'Course', 'Student payment', 'Your share', 'Status'].map(heading => (
                  <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.data?.results.map(record => (
                <tr key={record.id}>
                  <td className="px-4 py-3">{new Date(record.verified_at).toLocaleDateString('en-NG')}</td>
                  <td className="px-4 py-3">{record.course_title}<p className="mt-1 capitalize text-slate-400">{record.stage}</p></td>
                  <td className="px-4 py-3">{money(record.gross_minor)}</td>
                  <td className="px-4 py-3 font-semibold">{money(record.earnings_minor)}</td>
                  <td className="px-4 py-3"><StatusBadge>Verified test</StatusBadge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {transactions.data?.results.length === 0 && (
          <p className="p-8 text-center text-xs text-slate-500">No verified test transactions yet.</p>
        )}

        {transactions.data && (
          <FinancialPagination
            page={page}
            previous={Boolean(transactions.data.previous)}
            next={Boolean(transactions.data.next)}
            onChange={setPage}
          />
        )}
      </Card>

      <DemoNotice>Test-mode financial reporting. No real payouts or bank transfers.</DemoNotice>
    </>
  )
}

export function TutorWithdrawalsPage() {
  const { session } = useAuthSession()
  return <ConnectedTutorWithdrawals key={session?.profile.id ?? 'anonymous'} />
}

function ConnectedTutorWithdrawals() {
  const [amount, setAmount] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState(1)
  const [quote, setQuote] = useState<WithdrawalQuote | null>(null)
  const active = useRef<AbortController | null>(null)

  const summary = useFinancialData(
    signal => tutorFinancesApi.withdrawalSummary(signal), 1,
  )

  const history = useFinancialData(
    signal => tutorFinancesApi.withdrawals(page, signal), page,
  )

  useEffect(() => () => active.current?.abort(), [])

  async function calculateQuote() {
    if (active.current || !summary.data) return

    if (!/^\d{1,12}(\.\d{1,2})?$/.test(amount)) {
      setNotice('Enter a valid amount with up to two decimal places.')
      return
    }

    const [whole, fraction = ''] = amount.split('.')
    const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))

    if (!Number.isSafeInteger(minor) || minor < summary.data.minimum_withdrawal_minor) {
      setNotice('Enter at least the minimum withdrawal amount.')
      return
    }

    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setNotice('')
    setQuote(null)

    try {
      const result = await tutorFinancesApi.quote(minor, controller.signal)
      if (!controller.signal.aborted) {
        setQuote(result)
        setNotice('Quote only. No withdrawal request or transfer has been created.')
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setNotice(failure instanceof Error ? failure.message : 'Unable to calculate quote.')
      }
    } finally {
      active.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const available = summary.data
    ? formatMinor(summary.data.withdrawable_minor)
    : '—'

  return (
    <>
      <PageHeader
        title="Withdrawals"
        description="Review payout activity and withdrawal estimates."
      />

      {summary.error && (
        <DemoNotice>
          {summary.error}
          <button type="button" onClick={summary.retry} className="ml-3 font-semibold">Retry</button>
        </DemoNotice>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)]">
        <Card className="p-5 sm:p-6">
          <SectionTitle>Request a withdrawal</SectionTitle>
          <p className="text-xs text-slate-500">Available balance</p>
          <p className="mt-1 text-3xl font-semibold">{available}</p>

          <form className="mt-5 space-y-4" onSubmit={event => {
            event.preventDefault()
            void calculateQuote()
          }}>
            <label className="block text-xs font-medium">
              Amount to withdraw
              <input
                type="text"
                inputMode="decimal"
                required
                disabled={busy || !summary.data}
                value={amount}
                onChange={event => {
                  setAmount(event.target.value)
                  setQuote(null)
                  setNotice('')
                }}
                placeholder="Enter amount"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </label>

            <label className="block text-xs font-medium">
              Payout method
              <select disabled className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
                <option>Bank transfer — unavailable</option>
              </select>
            </label>

            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <p>Minimum: {summary.data ? formatMinor(summary.data.minimum_withdrawal_minor) : '—'}</p>
              <p className="mt-2">Withdrawal fee: {summary.data ? `${summary.data.withdrawal_fee_bps / 100}%` : '—'}</p>
              <p className="mt-2">Estimated payout: <strong>{quote ? formatMinor(quote.net_minor) : '—'}</strong></p>
            </div>

            <PrimaryButton type="submit" disabled={busy || !summary.data}>
              {busy ? 'Calculating...' : 'Calculate withdrawal quote'}
            </PrimaryButton>

            <PrimaryButton disabled>Request withdrawal <ArrowRight size={15} /></PrimaryButton>
          </form>

          {notice && <DemoNotice>{notice}</DemoNotice>}
        </Card>

        <div className="space-y-4">
          <Card className="bg-[#100519] p-5 text-white">
            <p className="text-xs text-white/60">Ready to withdraw?</p>
            <p className="mt-1 text-3xl font-semibold">{available}</p>
            <p className="mt-1 text-[10px] text-white/50">Live withdrawals are disabled.</p>
            <button type="button" disabled className="mt-4 w-full rounded-lg bg-white py-2.5 text-xs font-semibold text-[#100519] opacity-50">
              Withdrawals unavailable
            </button>
          </Card>

          <Card className="p-5">
            <SectionTitle>Recent withdrawal requests</SectionTitle>

            {history.loading && <LoadingSkeleton kind="table" label="Loading history..." />}

            {history.error && (
              <DemoNotice>
                {history.error}
                <button type="button" onClick={history.retry} className="ml-3 font-semibold">Retry</button>
              </DemoNotice>
            )}

            {history.data?.results.length === 0 && (
              <p className="py-4 text-xs text-slate-500">No withdrawal records yet.</p>
            )}

            <div className="space-y-3 text-xs">
              {history.data?.results.map(record => (
                <div key={record.id} className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span>{formatMinor(record.amount_minor)} · {new Date(record.created_at).toLocaleDateString('en-NG')}</span>
                  <StatusBadge>{record.status}</StatusBadge>
                </div>
              ))}
            </div>

            {history.data && (
              <FinancialPagination
                page={page}
                previous={Boolean(history.data.previous)}
                next={Boolean(history.data.next)}
                onChange={setPage}
              />
            )}
          </Card>
        </div>
      </div>

      <DemoNotice>Quotes are for testing only. No bank details are collected and no funds can be transferred.</DemoNotice>
    </>
  )
}

export function TutorMessagesPage() {
  const navigate = useNavigate()
  return <LearningMessaging
    role="tutor"
    onViewProfile={(id) => navigate(`/tutor/students?enrollment=${id}`)}
  />
}

const profileSubjects = [
  ['ui-ux-design', 'UI/UX Design'],
  ['graphic-design', 'Graphic Design'],
  ['web-development', 'Web Development'],
  ['mobile-development', 'Mobile Development'],
  ['data-analysis', 'Data Analysis'],
  ['content-strategy', 'Content Strategy'],
  ['digital-marketing', 'Digital Marketing'],
  ['project-management', 'Project Management'],
] as const

const profileExperience: TutorExperienceRange[] = [
  'Less than 1 year',
  '1–3 years',
  '3–5 years',
  '5–10 years',
  '10+ years',
]

export function TutorProfilePage() {
  const { application, tutorName, initials } = useTutorIdentity()
  const photo = useTutorPhoto()

  const [form, setForm] = useState<TutorApplicationRecord | null>(null)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingAreas, setEditingAreas] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)

  useEffect(() => {
    if (application) setForm(application)
  }, [application])

  const editable = Boolean(
    form && isEditableTutorApplication(form.status)
  )

  function update<K extends keyof TutorApplicationRecord>(
    key: K,
    value: TutorApplicationRecord[K],
  ) {
    setForm(current => current
      ? { ...current, [key]: value }
      : current
    )
  }

  async function save() {
    if (!form || !editable || saving) return

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.professional_title.trim() ||
      !form.location.trim() ||
      !form.years_of_experience ||
      !form.subject_ids.length
    ) {
      setNotice('Complete all required profile information and select at least one teaching area.')
      return
    }

    setSaving(true)
    setNotice('')

    let detailsSaved = false

    try {
      const updated = await tutorOnboardingApi.save({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        professional_title: form.professional_title.trim(),
        biography: form.biography.trim(),
        location: form.location.trim(),
        years_of_experience: form.years_of_experience,
        subject_ids: form.subject_ids,
      })

      detailsSaved = true
      setForm(updated)

      if (photoFile) {
        await tutorOnboardingApi.upload(
          'profile_photo',
          photoFile,
        )

        setPhotoFile(null)
      }

      setNotice('Profile changes saved successfully.')
      setEditingAreas(false)
    } catch (error: unknown) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to save profile.'

      setNotice(
        detailsSaved
          ? 'Profile details saved. Photo upload failed: ' + message
          : message
      )
    } finally {
      if (detailsSaved) {
        window.dispatchEvent(
          new Event('allnova:tutor-profile-updated')
        )
      }

      setSaving(false)
    }
  }

  const inputClass = 'mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm'

  return (
    <>
      <PageHeader
        title="Tutor profile"
        description="Manage the public profile students see before they enroll."
        action={
          <PrimaryButton
            onClick={() => void save()}
            disabled={!editable || saving}
          >
            {saving ? 'Saving...' : 'Save changes'}
          </PrimaryButton>
        }
      />

      {!form ? (
        <LoadingSkeleton kind="profile" label="Loading tutor profile" />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]">
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-xl font-semibold text-primary">
                {photo
                  ? <img src={photo} alt="" className="h-full w-full object-cover" />
                  : initials}
              </span>

              <div>
                <h2 className="font-semibold">{tutorName}</h2>
                <p className="text-xs text-slate-500">
                  Tutor &amp; Mentor · {form.location}
                </p>

                <label className="mt-1 inline-block cursor-pointer text-[10px] text-primary">
                  Change profile photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="sr-only"
                    disabled={!editable || saving}
                    onChange={event => {
                      const file = event.target.files?.[0]
                      if (!file) return

                      if (
                        !['image/jpeg', 'image/png'].includes(file.type) ||
                        file.size > 5 * 1024 * 1024
                      ) {
                        setNotice('Choose a JPEG or PNG image no larger than 5 MB.')
                        return
                      }

                      setPhotoFile(file)
                      setNotice('Photo selected. Save changes to upload it.')
                    }}
                  />
                </label>

                {photoFile && (
                  <p className="text-[10px] text-slate-500">
                    {photoFile.name}
                  </p>
                )}
              </div>
            </div>

            <fieldset disabled={!editable || saving} className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium">
                First name
                <input value={form.first_name}
                  onChange={event => update('first_name', event.target.value)}
                  className={inputClass} />
              </label>

              <label className="text-xs font-medium">
                Last name
                <input value={form.last_name}
                  onChange={event => update('last_name', event.target.value)}
                  className={inputClass} />
              </label>

              <label className="text-xs font-medium sm:col-span-2">
                Professional title
                <input value={form.professional_title}
                  onChange={event => update('professional_title', event.target.value)}
                  className={inputClass} />
              </label>

              <label className="text-xs font-medium sm:col-span-2">
                About you
                <textarea value={form.biography}
                  onChange={event => update('biography', event.target.value)}
                  rows={4} className={inputClass} />
              </label>

              <label className="text-xs font-medium">
                Location
                <input value={form.location}
                  onChange={event => update('location', event.target.value)}
                  className={inputClass} />
              </label>

              <label className="text-xs font-medium">
                Years of experience
                <select value={form.years_of_experience}
                  onChange={event => update('years_of_experience', event.target.value as TutorExperienceRange)}
                  className={`${inputClass} bg-white`}>
                  <option value="">Select experience</option>
                  {profileExperience.map(value =>
                    <option key={value}>{value}</option>
                  )}
                </select>
              </label>
            </fieldset>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <SectionTitle>Profile rating</SectionTitle>
              <p className="text-3xl font-semibold">—</p>
              <p className="mt-1 text-xs text-slate-500">
                Ratings will appear when student reviews are available.
              </p>
            </Card>

            <Card className="p-5">
              <SectionTitle>Teaching areas</SectionTitle>

              <div className="flex flex-wrap gap-2">
                {profileSubjects.filter(([id]) =>
                  form.subject_ids.includes(id)
                ).map(([id, label]) => (
                  <span key={id} className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-[10px] text-primary">
                    {label}
                  </span>
                ))}
              </div>

              <button type="button"
                disabled={!editable || saving}
                onClick={() => setEditingAreas(value => !value)}
                className="mt-3 text-xs text-primary disabled:opacity-50">
                {editingAreas ? 'Done editing' : 'Edit teaching areas'}
              </button>

              {editingAreas && (
                <fieldset disabled={!editable || saving} className="mt-3 space-y-2">
                  {profileSubjects.map(([id, label]) => (
                    <label key={id} className="flex items-center gap-2 text-xs">
                      <input type="checkbox"
                        checked={form.subject_ids.includes(id)}
                        className="accent-primary"
                        onChange={() => update(
                          'subject_ids',
                          form.subject_ids.includes(id)
                            ? form.subject_ids.filter(value => value !== id)
                            : [...form.subject_ids, id]
                        )} />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}
            </Card>

            {!editable && (
              <DemoNotice>
                Profile editing is restricted while your application is under review or locked.
              </DemoNotice>
            )}
          </div>
        </div>
      )}

      {notice && (
        <DemoNotice onClose={() => setNotice('')}>
          {notice}
        </DemoNotice>
      )}
    </>
  )
}


function TutorVerificationSettings() {
  const [record, setRecord] = useState<VerificationRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')
    setRecord(null)

    verificationApi.get(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRecord(data)
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load verification.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [retry])

  const approved = record?.status === 'approved'
    && record.identity_verified
    && record.onboarding_completed
    && (
      record.verification_method === 'identity'
      || (
        record.verification_method === 'professional'
        && record.professional_verified
      )
    )

  return (
    <div className="mt-5 rounded-xl border border-slate-100 p-4">
      <h3 className="text-sm font-semibold">Tutor verification</h3>
      <p className="mt-2 text-xs text-slate-500">
        Verification and approval are required before publishing courses.
      </p>

      {loading && <LoadingSkeleton kind="compact" label="Loading verification status..." />}

      {error && (
        <div className="mt-3">
          <p role="alert" className="text-xs text-red-600">{error}</p>
          <button type="button" className="mt-2 text-xs text-primary"
            onClick={() => setRetry((value) => value + 1)}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && record && (
        <>
          <p className="mt-3 text-sm font-medium">
            {approved ? 'Verified tutor'
              : record.status === 'submitted' ? 'Awaiting admin review'
              : record.status === 'corrections_required' ? 'Corrections required'
              : record.status === 'rejected' ? 'Application rejected'
              : record.status === 'approved' ? 'Verification incomplete'
              : 'Verification not completed'}
          </p>

          {record.review_feedback && (
            <p className="mt-2 text-xs text-slate-600">
              {record.review_feedback}
            </p>
          )}

          {(record.status === 'draft' ||
            record.status === 'corrections_required') && (
            <Link
              to="/tutor/onboarding"
              className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white"
            >
              Complete tutor verification
            </Link>
          )}
        </>
      )}
    </div>
  )
}

export function TutorSettingsPage() {
  const [active, setActive] = useState('Account')
  const [notice, setNotice] = useState('')
  const sections = ['Account', 'Notifications', 'Security', 'Payouts', 'Preferences']
  return (
    <>
      <PageHeader title="Settings" description="Manage your account, notifications and tutor preferences." />
      <div className="grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)]"><nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto lg:block lg:space-y-1">{sections.map((section) => <button key={section} type="button" onClick={() => setActive(section)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs lg:w-full ${section === active ? 'bg-violet-50 font-medium text-primary' : 'text-slate-600 hover:bg-slate-50'}`}>{section}</button>)}</nav><Card className="p-5 sm:p-6"><h2 className="font-semibold">{active}</h2><p className="mt-1 text-xs text-slate-500">Update preferences for your Allnova tutor workspace.</p><div className="mt-5 space-y-4">{(active === 'Notifications' ? [['Email notifications', 'Course updates and announcements'], ['Student messages', 'When a student sends you a message'], ['New reviews', 'When a student leaves course feedback']] : active === 'Security' ? [['Two-factor authentication', 'Add an extra layer of account security'], ['Login alerts', 'Get notified about new sign-ins']] : active === 'Payouts' ? [['Payout information', 'Manage your payment destination'], ['Payout schedule', 'Review payout timing and fees']] : active === 'Preferences' ? [['Language', 'English'], ['Time zone', 'Africa/Lagos']] : []).map(([label, description]) => <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><span><strong className="block text-xs">{label}</strong><span className="mt-1 block text-[10px] text-slate-500">{description}</span></span>{active === 'Notifications' || active === 'Security' ? <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" /> : active === 'Preferences' ? <select aria-label={label} defaultValue={description} className="rounded border border-slate-200 bg-white px-2 py-1 text-xs">{(label === 'Language' ? ['English', 'French', 'Spanish'] : ['Africa/Lagos', 'Europe/London', 'America/New_York']).map((option) => <option key={option}>{option}</option>)}</select> : active === 'Payouts' ? <Link to="/tutor/withdrawals" className="text-xs font-medium text-primary">Manage</Link> : <span className="text-[10px] text-slate-400">Demo</span>}</div>)}</div>{active === 'Account' && <TutorVerificationSettings />}<div className="mt-5 flex justify-end"><PrimaryButton onClick={() => setNotice('Settings are preview-only and have not been saved.')}>Save preferences</PrimaryButton></div>{notice && <DemoNotice>{notice}</DemoNotice>}</Card></div>
    </>
  )
}

export function TutorNotFoundPage() {
  return <EmptyState title="Tutor screen not found" description="The requested tutor route does not exist." action={<SecondaryButton to="/tutor/dashboard">Return to dashboard</SecondaryButton>} />
}

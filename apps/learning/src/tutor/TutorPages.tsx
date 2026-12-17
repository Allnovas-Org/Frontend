import { useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  ExternalLink,
  Filter,
  GraduationCap,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Star,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatNaira, tutorCourses, tutorStudents, tutorSubmissions, type TutorCourse, type TutorStudent } from './data'
import courseArtwork from '../assets/learningcourse.png'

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

export function TutorOnboardingPage() {
  const navigate = useNavigate()
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    navigate('/tutor/dashboard')
  }

  return (
    <div className="mx-auto max-w-3xl py-10">
      <PageHeader eyebrow="Tutor onboarding · Step 1 of 1" title="Let’s set up your tutor profile" description="Share a few details so students know who they’ll be learning from." />
      <Card className="p-5 sm:p-7">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block text-xs font-medium text-slate-700">Professional title
            <input required placeholder="e.g. Product designer and educator" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" />
          </label>
          <label className="block text-xs font-medium text-slate-700">Areas you teach
            <select required defaultValue="" className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary">
              <option value="" disabled>Select a subject area</option>
              <option>Design</option><option>Development</option><option>Data</option><option>Business</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-700">Short introduction
            <textarea required rows={4} maxLength={300} placeholder="Tell students about your experience and teaching style..." className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" />
          </label>
          <DemoNotice>Demo setup: profile details are not saved to an account service.</DemoNotice>
          <PrimaryButton type="submit">Continue to dashboard <ArrowRight size={16} /></PrimaryButton>
          {submitted && <p className="text-xs text-slate-500">Opening the local Tutor preview…</p>}
        </form>
      </Card>
    </div>
  )
}

export function TutorDashboardPage() {
  const [chartRange, setChartRange] = useState('30D')
  const navigate = useNavigate()
  const points = chartRange === '7D' ? '0,93 65,74 130,84 195,40 260,58 325,24 390,33' : chartRange === '3M' ? '0,110 65,91 130,104 195,58 260,74 325,40 390,49 455,25 520,36 585,10' : '0,110 65,86 130,99 195,60 260,70 325,42 390,52 455,27 520,39 585,14'
  return (
    <>
      <PageHeader
        title="Welcome back, Tutor!"
        description="Manage your courses, mentor students, and track your teaching impact."
        action={<><SecondaryButton to="/tutor/profile">Complete profile</SecondaryButton><PrimaryButton onClick={() => navigate('/tutor/courses/new')}><Plus size={16} /> Add course</PrimaryButton></>}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Eligible students" value="1,284" note="Currently enrolled" icon={Users} />
        <StatCard label="Certificates issued" value="326" note="All time" icon={GraduationCap} tone="blue" />
        <StatCard label="Pending approval" value="12" note="Awaiting review" icon={Clock3} tone="amber" />
        <StatCard label="Issued this month" value="48" note="+18% vs last month" icon={BookOpen} tone="green" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.9fr)]">
        <Card className="p-4 sm:p-5">
          <SectionTitle action={<div className="flex rounded-lg bg-slate-50 p-1">{['7D', '30D', '3M', '1Y'].map((range) => <button key={range} type="button" onClick={() => setChartRange(range)} className={`rounded-md px-2.5 py-1 text-[10px] ${chartRange === range ? 'bg-primary text-white' : 'text-slate-500 hover:bg-white'}`}>{range}</button>)}</div>}>Course performance</SectionTitle>
          <div className="mb-3 flex gap-4 text-xs text-slate-500">
            <span className="border-b-2 border-primary pb-2 font-medium text-slate-800">Students</span>
            <button type="button" onClick={() => navigate('/tutor/earnings')} className="pb-2 hover:text-primary">Revenue</button>
            <button type="button" onClick={() => navigate('/tutor/courses')} className="pb-2 hover:text-primary">Completion</button>
          </div>
          <div className="h-[210px] w-full overflow-hidden">
            <svg viewBox="0 0 600 145" role="img" aria-label={`Student activity trend for ${chartRange}`} className="h-full w-full">
              <defs><linearGradient id="tutor-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7410b6" stopOpacity=".17" /><stop offset="100%" stopColor="#7410b6" stopOpacity="0" /></linearGradient></defs>
              {[25, 55, 85, 115].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#eeeaf2" strokeDasharray="3 5" />)}
              <polygon points={`0,145 ${points} 600,145`} fill="url(#tutor-chart-fill)" />
              <polyline points={points} fill="none" stroke="#7410b6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
        </Card>
        <Card className="p-4 sm:p-5">
          <SectionTitle action={<Link to="/tutor/profile" className="text-xs font-medium text-primary">Edit</Link>}>Tutor profile card</SectionTitle>
          <div className="flex flex-col items-center border-b border-slate-100 pb-4 text-center">
            <span className="flex h-[70px] w-[70px] items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-xl font-semibold text-primary">AM</span>
            <h3 className="mt-3 font-semibold">Amara Osei-Mensah</h3>
            <p className="text-xs text-primary">Tutor &amp; Mentor</p>
            <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><Star size={13} className="fill-amber-400 text-amber-400" /> 4.9 rating · 3,200 students</p>
          </div>
          <div className="mt-3 space-y-3 text-xs text-slate-600">
            <p>Product designer focused on practical, project-based learning.</p>
            <p><span className="font-semibold text-slate-800">12 courses</span> · Design and development</p>
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-4 text-amber-800">Profile review status: <strong>Under Allnova review</strong></div>
          </div>
        </Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <Card className="p-4 sm:p-5">
          <SectionTitle action={<Link to="/tutor/courses" className="text-xs font-medium text-primary">View all courses <ArrowRight size={13} className="inline" /></Link>}>Course performance</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {tutorCourses.slice(0, 2).map((course) => <CourseMiniCard key={course.id} course={course} />)}
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <SectionTitle action={<Link to="/tutor/community" className="text-xs font-medium text-primary">Open community</Link>}>Community</SectionTitle>
          <div className="rounded-xl border border-slate-100 p-3">
            <p className="text-xs font-medium">“What tools are you using for your design workflow in 2025?”</p>
            <p className="mt-1 text-[10px] text-slate-400">Trending discussion · 28 replies · Active now</p>
            <div className="mt-3 flex gap-2"><SecondaryButton to="/tutor/community">Join discussion</SecondaryButton><PrimaryButton onClick={() => navigate('/tutor/community')}>Create post <Plus size={13} /></PrimaryButton></div>
          </div>
        </Card>
      </div>
      <DemoNotice>Dashboard metrics and profile information are illustrative preview data; no live tutor account is connected.</DemoNotice>
    </>
  )
}

function CourseMiniCard({ course }: { course: TutorCourse }) {
  return (
    <Link to={`/tutor/courses/${course.id}/edit`} className="overflow-hidden rounded-xl border border-slate-100 transition hover:border-violet-200 hover:shadow-sm">
      <img src={courseArtwork} alt="" className="h-28 w-full object-cover" />
      <div className="p-3">
        <div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold">{course.title}</span><StatusBadge>{course.status}</StatusBadge></div>
        <div className="mt-2 flex justify-between text-[10px] text-slate-500"><span>{course.students} students</span><span>{course.lessons} lessons</span><span>{formatNaira(course.price)}</span></div>
        <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${course.completion}%` }} /></div>
      </div>
    </Link>
  )
}

export function TutorCoursesPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  const filtered = tutorCourses.filter((course) =>
    course.title.toLowerCase().includes(query.toLowerCase()) &&
    (status === 'All' || course.status === status),
  )
  return (
    <>
      <PageHeader title="My courses" description="Create and manage the courses you teach on Allnova." action={<PrimaryButton onClick={() => navigate('/tutor/courses/new')}><Plus size={16} /> Create new course</PrimaryButton>} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400">
          <Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses..." className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none" />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-500"><Filter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)} className="bg-transparent text-slate-700 outline-none"><option>All</option><option>Published</option><option>Under Review</option><option>Draft</option></select></label>
      </div>
      {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((course) => <TutorCourseCard key={course.id} course={course} onNotify={setNotice} />)}
      </div> : <EmptyState title="No courses match your filters" description="Try a different search or status." action={<SecondaryButton onClick={() => { setQuery(''); setStatus('All') }}>Clear filters</SecondaryButton>} />}
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

function TutorCourseCard({ course, onNotify }: { course: TutorCourse; onNotify: (message: string) => void }) {
  return (
    <Card className="overflow-hidden">
      <div className="relative">
        <img src={courseArtwork} alt="" className="h-[170px] w-full object-cover" />
        <span className="absolute left-3 top-3"><StatusBadge>{course.status}</StatusBadge></span>
        <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white"><Star size={11} className="mr-1 inline fill-amber-400 text-amber-400" />{course.rating}</span>
      </div>
      <div className="p-4">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{course.category}</p>
        <h2 className="mt-1 font-semibold">{course.title}</h2>
        <div className="mt-3 flex justify-between text-[11px] text-slate-500"><span><Users size={12} className="mr-1 inline" />{course.students}</span><span><BookOpen size={12} className="mr-1 inline" />{course.lessons} lessons</span><strong className="text-slate-800">{formatNaira(course.price)}</strong></div>
        <div className="mt-3 flex items-center justify-between text-[9px] uppercase tracking-[0.13em] text-slate-400"><span>Average completion</span><span>{course.completion}%</span></div>
        <div className="mt-1 h-1 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${course.completion}%` }} /></div>
        <div className="mt-4 grid grid-cols-[1fr_1fr_40px] gap-2">
          <SecondaryButton to={`/tutor/courses/${course.id}/edit`}>Edit</SecondaryButton>
          <SecondaryButton onClick={() => onNotify('Course editing is available in the local preview. Publishing requires the course API.')}>Preview</SecondaryButton>
          <button type="button" aria-label={`More actions for ${course.title}`} onClick={() => onNotify('Course actions need a connected course service.')} className="flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"><MoreHorizontal size={17} /></button>
        </div>
      </div>
    </Card>
  )
}

export function TutorLearningPathsPage() {
  const [tab, setTab] = useState('All')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  const paths = [
    { title: 'UI/UX Design Path', category: 'Design', duration: '3–6 months', courses: 7, projects: 5, status: 'Published' },
    { title: 'Product Design Career Path', category: 'Design', duration: '12 weeks', courses: 8, projects: 4, status: 'Under Review' },
    { title: 'Frontend Development Path', category: 'Development', duration: '6 months', courses: 9, projects: 6, status: 'Draft' },
    { title: 'User Research Foundations', category: 'Research', duration: '8 weeks', courses: 5, projects: 3, status: 'Published' },
  ]
  const visible = paths.filter((path) => tab === 'All' || path.status === tab)
  return (
    <>
      <PageHeader title="Learning paths" description="Build structured journeys that guide students toward a career outcome." action={<PrimaryButton onClick={() => navigate('/tutor/paths/new')}><Plus size={16} /> Create learning path</PrimaryButton>} />
      <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-white p-1">{['All', 'Published', 'Under Review', 'Draft'].map((value) => <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-md px-3 py-2 text-xs ${tab === value ? 'bg-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{value}</button>)}</div>
      <div className="grid gap-4 xl:grid-cols-2">
        {visible.map((path, index) => <Card key={path.title} className="overflow-hidden">
          <img src={courseArtwork} alt="" className="h-[170px] w-full object-cover" />
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3"><StatusBadge>{path.status}</StatusBadge><button aria-label={`Actions for ${path.title}`} type="button" onClick={() => setNotice('Path actions are preview-only; connect the learning-path service to change status or remove a path.')} className="text-slate-400 hover:text-primary"><MoreHorizontal size={18} /></button></div>
            <h2 className="mt-3 font-semibold">{path.title}</h2><p className="mt-1 text-xs leading-5 text-slate-500">Master practical {path.category.toLowerCase()} skills through guided courses and real projects.</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] text-slate-500"><span><Clock3 size={12} className="mr-1 inline" />{path.duration}</span><span><BookOpen size={12} className="mr-1 inline" />{path.courses} courses</span><span><GraduationCap size={12} className="mr-1 inline" />{path.projects} projects</span></div>
            <div className="mt-4 rounded-lg border border-slate-100 p-3 text-[11px]"><p className="font-semibold">Skills students will build</p><p className="mt-2 flex flex-wrap gap-1.5">{['Figma', 'UX Research', 'UI Design', 'Prototyping'].map((skill) => <span key={skill} className="rounded-full border border-slate-200 px-2 py-1 text-slate-600">{skill}</span>)}</p></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500"><Star size={13} className="mr-1 inline fill-amber-400 text-amber-400" />4.9 rating · {index === 0 ? '8,500+' : '1,200+'} learners</p><SecondaryButton to={`/tutor/paths/new?path=${encodeURIComponent(path.title)}`}>Manage path</SecondaryButton></div>
          </div>
        </Card>)}
      </div>
      <DemoNotice>Learning path cards use illustrative content; changes and enrollment counts are not saved to a service.</DemoNotice>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-primary"><CircleHelp size={22} /></div><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p>{action && <div className="mt-4 flex justify-center">{action}</div>}</div>
}

export function TutorStudentsPage() {
  const [query, setQuery] = useState('')
  const [course, setCourse] = useState('All courses')
  const [status, setStatus] = useState('All statuses')
  const [selected, setSelected] = useState<TutorStudent | null>(null)
  const [notice, setNotice] = useState('')
  const students = tutorStudents.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.toLowerCase()) &&
    (course === 'All courses' || student.course === course) &&
    (status === 'All statuses' || student.status === status),
  )
  return (
    <>
      <PageHeader title="My students" description="View and manage students enrolled in your courses." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value="1,284" note="Enrolled in your courses" icon={Users} />
        <StatCard label="Active" value="1,120" note="Currently learning" icon={GraduationCap} tone="blue" />
        <StatCard label="At risk" value="86" note="Needs attention" icon={Clock3} tone="amber" />
        <StatCard label="Completed" value="78" note="Finished their course" icon={Check} tone="green" />
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row">
          <label className="flex min-h-10 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students..." className="min-w-0 flex-1 text-sm outline-none" /></label>
          <select value={course} onChange={(event) => setCourse(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All courses</option>{[...new Set(tutorStudents.map((student) => student.course))].map((item) => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All statuses</option><option>Active</option><option>At Risk</option><option>Completed</option></select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500"><tr>{['Student', 'Course', 'Progress', 'Last active', 'Status', ''].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{students.map((student) => <tr key={student.id} className="hover:bg-violet-50/40">
              <td className="px-4 py-3"><div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-[10px] font-semibold text-primary">{student.name.split(' ').map((part) => part[0]).join('')}</span><span><strong className="block font-medium text-slate-800">{student.name}</strong><span className="text-[10px] text-slate-400">{student.email}</span></span></div></td>
              <td className="px-4 py-3 text-slate-600">{student.course}</td>
              <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-slate-200"><div className={`h-1.5 rounded-full ${student.status === 'At Risk' ? 'bg-amber-500' : student.status === 'Completed' ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${student.progress}%` }} /></div><span className="text-[10px]">{student.progress}%</span></div></td>
              <td className="px-4 py-3 text-slate-500">{student.lastActive}</td><td className="px-4 py-3"><StatusBadge>{student.status}</StatusBadge></td>
              <td className="px-4 py-3"><button type="button" onClick={() => setSelected(student)} className="font-medium text-primary hover:underline">View</button></td>
            </tr>)}</tbody>
          </table>
          {!students.length && <div className="p-8"><EmptyState title="No students found" description="Try changing your search or filters." /></div>}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-[10px] text-slate-500"><span>Showing {students.length} demo students</span><div className="flex gap-2"><button type="button" className="rounded border px-2 py-1" disabled>Previous</button><button type="button" className="rounded border px-2 py-1" disabled>Next</button></div></div>
      </Card>
      {selected && <div className="fixed inset-0 z-[60] flex justify-end bg-slate-950/30" role="presentation" onClick={() => setSelected(null)}><aside role="dialog" aria-modal="true" aria-label={`${selected.name} student details`} onClick={(event) => event.stopPropagation()} className="h-full w-full max-w-[410px] overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-primary">{selected.name.split(' ').map((part) => part[0]).join('')}</span><div><h2 className="font-semibold">{selected.name}</h2><p className="text-xs text-slate-400">{selected.email}</p></div></div><button type="button" aria-label="Close student details" onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={17} /></button></div>
        <div className="mt-5 rounded-xl border border-slate-100 p-4"><p className="text-[10px] uppercase tracking-wide text-slate-400">Enrolled course</p><p className="mt-1 font-medium">{selected.course}</p><div className="mt-3 flex justify-between text-xs"><span>Overall progress</span><strong>{selected.progress}%</strong></div><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${selected.progress}%` }} /></div><p className="mt-3"><StatusBadge>{selected.status}</StatusBadge></p></div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Learning activity</h3><div className="mt-3 space-y-3 text-xs"><p className="rounded-lg bg-slate-50 p-3">Completed Wireframing Module <span className="block text-[10px] text-slate-400">Today, 10:32 AM</span></p><p className="rounded-lg bg-slate-50 p-3">Submitted UX Research Assignment <span className="block text-[10px] text-slate-400">Yesterday</span></p></div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Course breakdown</h3><div className="mt-3 grid grid-cols-2 gap-2">{[['Modules', '3/8'], ['Lessons', '14/32'], ['Assignments', '1/4'], ['Quizzes', '2/5']].map(([label, count]) => <div key={label} className="rounded-lg bg-slate-50 p-3"><p className="text-[9px] text-slate-400">{label}</p><p className="mt-1 font-semibold">{count}</p></div>)}</div>
        <button type="button" onClick={() => setNotice('Student messaging is a frontend preview; sending requires the messaging service.')} className="mt-5 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-white"><MessageCircle size={15} /> Message student</button>
        {notice && <DemoNotice>{notice}</DemoNotice>}
      </aside></div>}
    </>
  )
}

export function TutorAssessmentsPage() {
  const [tab, setTab] = useState<'Quiz' | 'Assignment'>('Quiz')
  const [notice, setNotice] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [questions, setQuestions] = useState([
    { id: 1, type: 'Multiple Choice', question: 'Which principle helps make a design easy to understand?', answer: 'User Experience', options: ['User Experience', 'User Extension', 'Unified Experience', 'User Exchange'] },
    { id: 2, type: 'True/False', question: 'Design systems improve consistency across products.', answer: 'True', options: ['True', 'False'] },
    { id: 3, type: 'Short Answer', question: 'What is the first step of a user-centered design process?', answer: '', options: [] as string[] },
  ])
  const submissions = tutorSubmissions.filter((submission) => tab === 'Assignment' || submission.assignment.toLowerCase().includes('quiz'))
  const addQuestion = (type: string) => {
    const options = type === 'Multiple Choice' ? ['Option 1', 'Option 2'] : type === 'True / False' ? ['True', 'False'] : []
    setQuestions((items) => [...items, {
      id: Date.now(),
      type: type.replace(' / ', '/'),
      question: `New ${type.toLowerCase()} question`,
      answer: options[0] ?? '',
      options,
    }])
    setNotice(`${type} question added to the draft preview.`)
  }
  return (
    <>
      <PageHeader title="Assessments" description="Create quizzes and assignments to check student understanding." action={<PrimaryButton onClick={() => setShowForm(true)}><Plus size={16} /> Create {tab.toLowerCase()}</PrimaryButton>} />
      <div className="mb-4 flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 sm:w-fit">{(['Quiz', 'Assignment'] as const).map((value) => <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-md px-4 py-2 text-xs ${tab === value ? 'border border-violet-200 bg-violet-50 text-primary' : 'text-slate-500 hover:bg-slate-50'}`}>{value}s</button>)}</div>
      {tab === 'Quiz' ? <div className="space-y-4">
        <Card className="flex items-center justify-between gap-4 bg-gradient-to-r from-white to-violet-50 p-4"><div><p className="text-xs font-medium">Passing score</p><p className="mt-1 text-[10px] text-slate-500">Students need this score or higher to pass the quiz</p></div><strong className="text-2xl text-primary">70<span className="text-sm">%</span></strong></Card>
        {questions.map((item, index) => <Card key={item.id} className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-[#fbf9fc] px-4 py-3"><span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-[10px]">{index + 1}</span><span className="text-xs font-semibold text-primary">{item.type}</span></span><button aria-label={`Remove question ${index + 1}`} type="button" onClick={() => setQuestions((items) => items.filter((question) => question.id !== item.id))} className="text-slate-400 hover:text-rose-600"><X size={15} /></button></div>
          <div className="space-y-3 p-4"><input value={item.question} onChange={(event) => setQuestions((items) => items.map((question) => question.id === item.id ? { ...question, question: event.target.value } : question))} aria-label="Question" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-primary" />{item.options.map((option) => <div key={option} className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs ${option === item.answer ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200'}`}><span><input type="radio" name={`question-${item.id}`} checked={option === item.answer} onChange={() => setQuestions((items) => items.map((question) => question.id === item.id ? { ...question, answer: option } : question))} className="mr-2 accent-primary" />{option}</span>{option === item.answer && <span className="text-[10px] text-emerald-700">Correct</span>}</div>)}</div>
        </Card>)}
        <div className="flex flex-wrap gap-2">{['Multiple Choice', 'True / False', 'Short Answer'].map((value) => <SecondaryButton key={value} onClick={() => addQuestion(value)}><Plus size={13} />{value}</SecondaryButton>)}</div>
      </div> : <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4"><p className="text-sm font-semibold">Assignment submissions</p><p className="mt-1 text-xs text-slate-500">Review and grade student work across your courses.</p></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500"><tr>{['Student', 'Assignment', 'Course', 'Submitted', 'Status', ''].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{submissions.map((submission) => <tr key={submission.id}><td className="px-4 py-3 font-medium">{submission.student}</td><td className="px-4 py-3">{submission.assignment}</td><td className="px-4 py-3">{submission.course}</td><td className="px-4 py-3 text-slate-500">{submission.submitted}</td><td className="px-4 py-3"><StatusBadge>{submission.status}</StatusBadge></td><td className="px-4 py-3"><Link to={`/tutor/submissions/${submission.id}`} className="font-medium text-primary">Review</Link></td></tr>)}</tbody></table></div>
      </Card>}
      {showForm && <Modal title={`Create ${tab.toLowerCase()}`} onClose={() => setShowForm(false)}><form className="space-y-4" onSubmit={(event) => { event.preventDefault(); setShowForm(false); setNotice('Assessment draft is not saved. Connect the assessment API to create it.') }}><label className="block text-xs font-medium">Title<input required placeholder={`e.g. ${tab === 'Quiz' ? 'Design principles check-in' : 'UX research case study'}`} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="block text-xs font-medium">Course<select className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"><option>UI/UX Fundamentals</option><option>Figma Mastery</option></select></label><p className="text-xs text-slate-500">This form is a draft preview. Saving and publishing require a connected assessment service.</p><div className="flex justify-end gap-2"><SecondaryButton onClick={() => setShowForm(false)}>Cancel</SecondaryButton><PrimaryButton type="submit">Continue</PrimaryButton></div></form></Modal>}
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onClick={onClose}><section role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6" onClick={(event) => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><h2 className="font-semibold">{title}</h2><button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={16} /></button></div>{children}</section></div>
}

export function TutorSubmissionsPage() {
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const items = tutorSubmissions.filter((submission) =>
    (tab === 'All' || submission.status === tab) &&
    `${submission.student} ${submission.assignment}`.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <PageHeader title="Submissions" description="Review and grade student assignment submissions." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total submissions" value="12" note="Across all courses" icon={BookOpen} /><StatCard label="Pending review" value="2" note="Needs your attention" icon={Clock3} tone="blue" /><StatCard label="Resubmitted" value="1" note="Updated student work" icon={ArrowUpRight} tone="amber" /><StatCard label="Approved" value="7" note="Results shared" icon={Check} tone="green" /></div>
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1">{['All', 'Pending Review', 'Revision Requested', 'Approved'].map((value) => <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-md px-3 py-2 text-xs ${tab === value ? 'bg-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{value}</button>)}</div>
          <label className="flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search submissions" className="text-xs outline-none" /></label>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500"><tr>{['Student', 'Assignment', 'Course', 'Submitted', 'Status', ''].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{items.map((submission) => <tr key={submission.id} className="hover:bg-violet-50/40"><td className="px-4 py-3 font-medium">{submission.student}</td><td className="px-4 py-3">{submission.assignment}</td><td className="px-4 py-3">{submission.course}</td><td className="px-4 py-3 text-slate-500">{submission.submitted}</td><td className="px-4 py-3"><StatusBadge>{submission.status}</StatusBadge></td><td className="px-4 py-3"><Link to={`/tutor/submissions/${submission.id}`} className="font-medium text-primary hover:underline">Review</Link></td></tr>)}</tbody></table></div>
        {items.length === 0 && <div className="p-8"><EmptyState title="No matching submissions" description="Choose another status or search term." /></div>}
      </Card>
      <DemoNotice>Submission rows and review status are mock content. Use the review page to preview grading controls; updates are not submitted.</DemoNotice>
    </>
  )
}

export function TutorSubmissionDetailPage() {
  const { submissionId } = useParams()
  const submission = tutorSubmissions.find((item) => item.id === submissionId) ?? tutorSubmissions[0]
  const [notice, setNotice] = useState('')
  const [feedback, setFeedback] = useState('Great work on this case study. Your research insights are clear and well supported.')
  return (
    <>
      <div className="mb-5 flex items-center gap-2 text-xs text-slate-500"><Link to="/tutor/submissions" className="hover:text-primary">Assessments</Link><ChevronRight size={13} /><Link to="/tutor/submissions" className="hover:text-primary">Submissions</Link><ChevronRight size={13} /><span className="text-slate-800">{submission.student}</span></div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-lg font-semibold">{submission.assignment}</h1><StatusBadge>{submission.status}</StatusBadge></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.75fr)]">
        <div className="space-y-4">
          <Card className="p-4"><SectionTitle>Submitted files</SectionTitle><div className="space-y-2">{['UX Research Case Study.pdf', 'User Persona.png'].map((filename) => <div key={filename} className="flex items-center justify-between rounded-lg border border-slate-100 p-3"><span className="flex items-center gap-2 text-xs"><BookOpen size={15} className="text-primary" />{filename}</span><div className="flex gap-2"><button type="button" onClick={() => setNotice('File preview is unavailable until student uploads are connected.')} className="text-[10px] text-primary">Preview</button><button type="button" onClick={() => setNotice('Download requires an uploaded file from the backend.')} className="text-[10px] text-slate-500">Download</button></div></div>)}</div></Card>
          <Card className="p-4"><SectionTitle>Project link</SectionTitle><button type="button" onClick={() => setNotice('Project preview is not connected to an external project service.')} className="flex w-full items-center justify-between rounded-lg border border-slate-100 p-3 text-xs"><span><ExternalLink size={14} className="mr-2 inline text-primary" />Figma Prototype</span><span className="text-primary">Open project <ArrowRight size={12} className="inline" /></span></button></Card>
          <Card className="p-4"><SectionTitle>Student response</SectionTitle><p className="text-xs leading-6 text-slate-600">For this assignment, I researched the experience of students trying to find affordable online courses. Through five user interviews, I discovered that the biggest pain point was the cost itself, but the difficulty of evaluating course quality before purchasing also caused hesitation.</p><p className="mt-3 text-xs leading-6 text-slate-600">The recommendations focus on surfacing trust signals earlier in the browsing experience.</p></Card>
          <Card className="overflow-hidden"><div className="border-b border-slate-100 p-4"><SectionTitle>Assessment rubric</SectionTitle><div className="grid grid-cols-[1fr_70px] text-[10px] uppercase tracking-wide text-slate-400"><span>Criteria</span><span className="text-right">Score</span></div></div>{['Research process', 'Analysis & insights', 'Problem identification', 'Recommendations', 'Presentation'].map((criterion) => <label key={criterion} className="grid grid-cols-[1fr_70px] items-center border-b border-slate-100 px-4 py-3 text-xs last:border-0"><span>{criterion}</span><input type="number" min="0" max="25" defaultValue={submission.score ? Math.round(submission.score / 5) : 0} aria-label={`${criterion} score`} className="w-full rounded border border-slate-200 px-2 py-1 text-right text-xs" /></label>)}</Card>
          <Card className="p-4"><SectionTitle>Feedback for student</SectionTitle><div className="mb-2 flex gap-2 text-xs text-slate-500"><button type="button" className="font-bold">B</button><button type="button" className="italic">I</button><button type="button">• list</button></div><textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} rows={6} className="w-full rounded-lg border border-slate-200 p-3 text-xs leading-5 outline-none focus:border-primary" /><div className="mt-3 flex flex-wrap justify-end gap-2"><SecondaryButton onClick={() => setNotice('Revision request not sent; connect the assessment review endpoint to continue.')}>Request revision</SecondaryButton><PrimaryButton onClick={() => setNotice('Result is not approved or published. Connect the grading service to submit this review.')}>Approve &amp; publish result</PrimaryButton></div></Card>
        </div>
        <div className="space-y-4">
          <Card className="p-4"><SectionTitle>Assignment brief</SectionTitle><p className="text-xs leading-5 text-slate-600">Research a real user problem, identify pain points, and create a user persona based on your findings. Document your research process and provide actionable recommendations.</p></Card>
          <Card className="p-4"><SectionTitle>Requirements</SectionTitle><ul className="space-y-2 text-xs text-slate-600">{['Identify a user problem', 'Conduct at least 3 user interviews', 'Identify key pain points', 'Create a user persona', 'Submit findings with visuals'].map((item) => <li key={item}><Check size={13} className="mr-2 inline text-emerald-500" />{item}</li>)}</ul></Card>
          <Card className="p-4"><SectionTitle>Student</SectionTitle><p className="text-sm font-semibold">{submission.student}</p><p className="mt-1 text-xs text-slate-500">{submission.course}</p><p className="mt-3 text-[10px] text-slate-400">Submitted {submission.submitted}</p></Card>
          <Card className="p-4"><SectionTitle>Student message</SectionTitle><p className="rounded-lg bg-slate-50 p-3 text-xs italic leading-5 text-slate-600">“I’m having a bit of trouble understanding how to structure the recommendation section. I’d love any feedback.”</p><Link to="/tutor/messages" className="mt-3 inline-block text-xs font-medium text-primary">Open conversation <ArrowRight size={12} className="inline" /></Link></Card>
        </div>
      </div>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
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

export function TutorEarningsPage() {
  const [range, setRange] = useState('Monthly')
  return (
    <>
      <PageHeader title="Earnings" description="Track earnings from courses and learning paths." action={<SecondaryButton to="/tutor/withdrawals">View withdrawals <ArrowRight size={14} /></SecondaryButton>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Available balance" value="₦420,000" note="Available to withdraw" icon={Wallet} /><StatCard label="Pending earnings" value="₦85,000" note="Processing" icon={Clock3} tone="blue" /><StatCard label="Total earnings" value="₦1.85M" note="All time" icon={ArrowUpRight} tone="green" /><StatCard label="Course sales" value="128" note="Total purchases" icon={BookOpen} tone="amber" /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <Card className="p-4 sm:p-5"><SectionTitle action={<div className="flex rounded-lg bg-slate-50 p-1">{['Monthly', 'Weekly', 'Yearly'].map((item) => <button key={item} type="button" onClick={() => setRange(item)} className={`rounded px-2.5 py-1 text-[10px] ${range === item ? 'bg-primary text-white' : 'text-slate-500'}`}>{item}</button>)}</div>}>Earnings overview</SectionTitle><div className="mt-4 h-[210px]"><svg viewBox="0 0 600 145" className="h-full w-full" role="img" aria-label={`${range} earnings overview`}><defs><linearGradient id="earning-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7b2ac1" stopOpacity=".2" /><stop offset="1" stopColor="#7b2ac1" stopOpacity="0" /></linearGradient></defs>{[25,55,85,115].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#eeeaf2" strokeDasharray="3 5" />)}<polygon points="0,138 0,116 85,94 170,105 255,61 340,78 425,47 510,56 600,16 600,138" fill="url(#earning-area)" /><polyline points="0,116 85,94 170,105 255,61 340,78 425,47 510,56 600,16" fill="none" stroke="#7410b6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div className="mt-3 flex items-center justify-between rounded-xl bg-[#fff9ee] p-4"><div><p className="text-[10px] uppercase tracking-wide text-slate-400">September earnings</p><p className="text-xl font-semibold">{formatNaira(420000)}</p></div><span className="rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-medium text-emerald-700"><ArrowUpRight size={12} className="mr-1 inline" />18.5% vs Aug</span></div></Card>
        <Card className="p-4 sm:p-5"><SectionTitle>How earnings are calculated</SectionTitle><p className="text-xs leading-5 text-slate-500">Your tutor share is calculated after each completed course purchase.</p><div className="my-4 space-y-3 border-y border-slate-100 py-4 text-xs"><div className="flex justify-between"><span>Student payment</span><strong>₦100,000</strong></div><div className="flex justify-between text-rose-600"><span>Allnova platform share (20%)</span><strong>−₦20,000</strong></div><div className="flex justify-between rounded-lg border border-violet-100 bg-violet-50 p-3"><span>Your earnings (80%)</span><strong className="text-primary">₦80,000</strong></div></div><div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-4/5 rounded-full bg-primary" /></div><p className="mt-2 text-[10px] text-slate-400">You · 80% <span className="float-right">Allnova · 20%</span></p><div className="mt-4 rounded-lg bg-slate-50 p-3 text-[10px] leading-4 text-slate-500">Payout timing, fees and revenue shares must be confirmed by the connected payments service.</div></Card>
      </div>
      <Card className="mt-5 overflow-hidden"><div className="flex items-center justify-between p-4"><SectionTitle>Recent transactions</SectionTitle><button type="button" onClick={() => window.print()} className="text-xs font-medium text-primary"><Download size={13} className="mr-1 inline" />Export</button></div><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-xs"><thead className="bg-[#fbf9fc] text-[10px] uppercase tracking-wide text-slate-500"><tr>{['Date', 'Course / path', 'Student payment', 'Your share', 'Status'].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{[['Sep 22', 'UI/UX Fundamentals', '₦50,000', '₦40,000', 'Available'], ['Sep 21', 'Figma Mastery', '₦75,000', '₦60,000', 'Available'], ['Sep 20', 'Product Design Path', '₦125,000', '₦100,000', 'Pending']].map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={cell} className={`px-4 py-3 ${index === 3 ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{index === 4 ? <StatusBadge>{cell}</StatusBadge> : cell}</td>)}</tr>)}</tbody></table></div></Card>
      <DemoNotice>Earnings and transaction values are illustrative. No payments, payouts, or bank transfers are connected.</DemoNotice>
    </>
  )
}

export function TutorWithdrawalsPage() {
  const [amount, setAmount] = useState('')
  const [notice, setNotice] = useState('')
  const [method, setMethod] = useState('Bank transfer')
  return (
    <>
      <PageHeader title="Withdrawals" description="Review payout activity and set up a withdrawal request." />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)]">
        <Card className="p-5 sm:p-6"><SectionTitle>Request a withdrawal</SectionTitle><p className="text-xs text-slate-500">Available balance</p><p className="mt-1 text-3xl font-semibold">{formatNaira(420000)}</p><form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); setNotice('Withdrawal request has not been submitted. Connect the payout service before processing funds.') }}><label className="block text-xs font-medium">Amount to withdraw<input type="number" min="1000" max="420000" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter amount" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" /></label><label className="block text-xs font-medium">Payout method<select value={method} onChange={(event) => setMethod(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"><option>Bank transfer</option><option>Mobile money</option></select></label><div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Estimated payout after review: <strong>{amount ? formatNaira(Number(amount)) : '—'}</strong></div><PrimaryButton type="submit">Request withdrawal <ArrowRight size={15} /></PrimaryButton></form>{notice && <DemoNotice>{notice}</DemoNotice>}</Card>
        <div className="space-y-4"><Card className="bg-[#100519] p-5 text-white"><p className="text-xs text-white/60">Ready to withdraw?</p><p className="mt-1 text-3xl font-semibold">{formatNaira(420000)}</p><p className="mt-1 text-[10px] text-white/50">Available balance · 2% withdrawal fee applies in this preview</p><button type="button" onClick={() => document.querySelector<HTMLInputElement>('input[type=number]')?.focus()} className="mt-4 w-full rounded-lg bg-white py-2.5 text-xs font-semibold text-[#100519]">Enter withdrawal amount</button></Card><Card className="p-5"><SectionTitle>Recent withdrawal requests</SectionTitle><div className="space-y-3 text-xs"><div className="flex items-center justify-between border-b border-slate-100 pb-3"><span>₦150,000 · Sep 10</span><StatusBadge>Approved</StatusBadge></div><div className="flex items-center justify-between"><span>₦75,000 · Aug 28</span><StatusBadge>Pending</StatusBadge></div></div></Card></div>
      </div>
      <DemoNotice>Bank details and payout processing are not connected in this frontend preview. Do not enter real payment details.</DemoNotice>
    </>
  )
}

export function TutorMessagesPage() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('Sarah Johnson')
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('All')
  const conversations = [
    { name: 'Sarah Johnson', course: 'UI/UX Fundamentals', preview: 'I’m having trouble understanding user flows.', time: '10:32 AM', unread: true },
    { name: 'James Bond', course: 'Influencer Manager', preview: 'Thank you for the feedback!', time: 'Yesterday', unread: false },
    { name: 'Laura Thompson', course: 'Design Thinking Workshop', preview: 'Could we schedule a mentorship session?', time: 'Mon', unread: true },
  ].filter((conversation) =>
    conversation.name.toLowerCase().includes(query.toLowerCase()) &&
    (tab !== 'Unread' || conversation.unread),
  )
  return (
    <>
      <PageHeader title="Messages" description="Communicate with students and keep learning conversations moving." />
      <Card className="grid min-h-[580px] overflow-hidden md:grid-cols-[300px_minmax(0,1fr)]">
        <div className="border-b border-slate-100 md:border-b-0 md:border-r"><div className="p-4"><label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" className="min-w-0 flex-1 text-xs outline-none" /></label><div className="mt-3 flex gap-1">{['All', 'Unread'].map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-md px-3 py-1.5 text-[10px] ${tab === item ? 'bg-primary text-white' : 'text-slate-500'}`}>{item}</button>)}</div></div><div className="max-h-[390px] overflow-y-auto md:max-h-[500px]">{conversations.map((conversation) => <button key={conversation.name} type="button" onClick={() => setSelected(conversation.name)} className={`w-full border-t border-slate-100 px-4 py-3 text-left hover:bg-violet-50/50 ${selected === conversation.name ? 'bg-violet-50' : ''}`}><span className="flex items-center justify-between"><strong className="text-xs">{conversation.name}</strong><span className="text-[9px] text-slate-400">{conversation.time}</span></span><span className="mt-1 block text-[10px] text-slate-400">{conversation.course}</span><span className="mt-1 block truncate text-[11px] text-slate-600">{conversation.preview}</span></button>)}</div></div>
        <div className="flex min-h-[430px] flex-col"><div className="flex items-center gap-3 border-b border-slate-100 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-100 text-xs font-semibold text-cyan-700">{selected.split(' ').map((name) => name[0]).join('')}</span><div><p className="text-xs font-semibold">{selected}</p><p className="text-[10px] text-slate-400">UI/UX Fundamentals</p></div><button type="button" onClick={() => setNotice('Student profile details are available in the students area.')} className="ml-auto text-[10px] text-primary">View profile</button></div><div className="flex-1 space-y-3 overflow-y-auto bg-[#fcfbfd] p-4"><p className="mx-auto w-fit rounded-full bg-white px-3 py-1 text-[9px] text-slate-400">Today</p><div className="max-w-[80%] rounded-xl rounded-tl-sm bg-white p-3 text-xs leading-5 shadow-sm">Hi! I’m having trouble understanding how to structure the user flows. Could you help me?<span className="mt-1 block text-right text-[9px] text-slate-400">10:28 AM</span></div><div className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm bg-violet-100 p-3 text-xs leading-5 text-violet-950">Of course! Start by mapping the main user goal, then show each decision along the way.<span className="mt-1 block text-right text-[9px] text-violet-500">10:30 AM</span></div></div><form className="flex gap-2 border-t border-slate-100 p-3" onSubmit={(event) => { event.preventDefault(); if (text.trim()) { setNotice('Message not sent. Connect the real-time messaging service to deliver it.'); setText('') } }}><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message..." className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-primary" /><PrimaryButton type="submit"><Send size={14} />Send</PrimaryButton></form></div>
      </Card>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

export function TutorCommunityPage() {
  const [tab, setTab] = useState('Trending')
  const [notice, setNotice] = useState('')
  const posts = [
    { author: 'Amara Osei-Mensah', time: '2h ago', title: 'What tools are you using for your design workflow in 2025?', detail: 'I’m exploring ways to keep student projects collaborative. Share your favourite tools and why they work for your classes.', replies: 28, tag: 'Discussion' },
    { author: 'Michael Kim', time: 'Yesterday', title: 'A new way to teach design systems', detail: 'I made a small interactive exercise that helps students understand tokens through hands-on practice.', replies: 16, tag: 'Teaching tip' },
    { author: 'Laura Thompson', time: '2 days ago', title: 'How do you structure project feedback?', detail: 'Would love to hear how other tutors balance detailed feedback with helping learners find their own solutions.', replies: 9, tag: 'Question' },
  ].filter((post) => tab === 'Trending' || (tab === 'Questions' ? post.tag === 'Question' : post.tag !== 'Question'))
  return (
    <>
      <PageHeader title="Tutor community" description="Share ideas, learn from other educators, and support the Allnova teaching community." action={<PrimaryButton onClick={() => setNotice('Post composer is a preview only; community publishing requires a connected service.')}><Plus size={15} /> Create post</PrimaryButton>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]"><div><div className="mb-4 flex gap-1">{['Trending', 'Questions', 'Teaching tips'].map((value) => <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-lg px-3 py-2 text-xs ${tab === value ? 'bg-primary text-white' : 'border border-slate-200 bg-white text-slate-500'}`}>{value}</button>)}</div><div className="space-y-3">{posts.map((post) => <Card key={post.title} className="p-4 sm:p-5"><div className="flex items-center gap-2 text-xs"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 font-semibold text-primary">{post.author.split(' ').map((n) => n[0]).join('')}</span><span><strong className="block">{post.author}</strong><span className="text-[10px] text-slate-400">{post.time} · {post.tag}</span></span><button type="button" aria-label="Post options" onClick={() => setNotice('Community post options are not connected to a service.')} className="ml-auto text-slate-400"><MoreHorizontal size={17} /></button></div><h2 className="mt-4 text-sm font-semibold">{post.title}</h2><p className="mt-2 text-xs leading-5 text-slate-600">{post.detail}</p><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-[10px] text-slate-400">{post.replies} replies · Active now</span><button type="button" onClick={() => setNotice('Replies are not connected; you can view this preview but cannot post to the live community.')} className="text-xs font-medium text-primary">Join discussion <ArrowRight size={12} className="inline" /></button></div></Card>)}</div></div><div className="space-y-4"><Card className="p-4"><SectionTitle>Community guidelines</SectionTitle><ul className="space-y-2 text-xs leading-5 text-slate-500"><li>• Be respectful and supportive.</li><li>• Share practical teaching insights.</li><li>• Keep student information private.</li></ul></Card><Card className="p-4"><SectionTitle>Popular topics</SectionTitle><div className="flex flex-wrap gap-2">{['#design-education', '#teaching-tips', '#course-creation', '#mentorship'].map((tag) => <button key={tag} type="button" onClick={() => setNotice(`Topic ${tag} is filtered in this local preview.`)} className="rounded-full bg-violet-50 px-3 py-1.5 text-[10px] text-primary">{tag}</button>)}</div></Card></div></div>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

export function TutorProfilePage() {
  const [notice, setNotice] = useState('')
  return (
    <>
      <PageHeader title="Tutor profile" description="Manage the public profile students see before they enroll." action={<PrimaryButton onClick={() => setNotice('Profile updates are not saved; connect the profile service to publish changes.')}>Save changes</PrimaryButton>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.7fr)]"><Card className="p-5 sm:p-6"><div className="mb-5 flex items-center gap-4"><span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-xl font-semibold text-primary">AM</span><div><h2 className="font-semibold">Amara Osei-Mensah</h2><p className="text-xs text-slate-500">Tutor &amp; Mentor · Lagos, Nigeria</p><button type="button" onClick={() => setNotice('Avatar upload is not connected.')} className="mt-1 text-[10px] text-primary">Change profile photo</button></div></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium">Display name<input defaultValue="Amara Osei-Mensah" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="text-xs font-medium">Professional title<input defaultValue="Product Designer & Educator" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="text-xs font-medium sm:col-span-2">About you<textarea defaultValue="I help people build practical design skills through hands-on projects and thoughtful mentorship." rows={4} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="text-xs font-medium">Location<input defaultValue="Lagos, Nigeria" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="text-xs font-medium">Years of experience<select defaultValue="5 years" className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"><option>1–2 years</option><option>3–5 years</option><option>5 years</option><option>10+ years</option></select></label></div></Card><div className="space-y-4"><Card className="p-5"><SectionTitle>Profile rating</SectionTitle><p className="text-3xl font-semibold">4.9 <span className="text-base text-amber-400">★★★★★</span></p><p className="mt-1 text-xs text-slate-500">From 248 student reviews</p></Card><Card className="p-5"><SectionTitle>Teaching areas</SectionTitle><div className="flex flex-wrap gap-2">{['UI/UX Design', 'Figma', 'Research', 'Prototyping'].map((skill) => <span key={skill} className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-[10px] text-primary">{skill}</span>)}</div><button type="button" onClick={() => setNotice('Teaching area changes are not persisted in this preview.')} className="mt-3 text-xs text-primary">Edit teaching areas</button></Card><DemoNotice>Profile details are mock content and are not publicly published.</DemoNotice></div></div>
      {notice && <DemoNotice onClose={() => setNotice('')}>{notice}</DemoNotice>}
    </>
  )
}

export function TutorSettingsPage() {
  const [active, setActive] = useState('Account')
  const [notice, setNotice] = useState('')
  const sections = ['Account', 'Notifications', 'Security', 'Payouts', 'Preferences']
  return (
    <>
      <PageHeader title="Settings" description="Manage your account, notifications and tutor preferences." />
      <div className="grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)]"><nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto lg:block lg:space-y-1">{sections.map((section) => <button key={section} type="button" onClick={() => setActive(section)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs lg:w-full ${section === active ? 'bg-violet-50 font-medium text-primary' : 'text-slate-600 hover:bg-slate-50'}`}>{section}</button>)}</nav><Card className="p-5 sm:p-6"><h2 className="font-semibold">{active}</h2><p className="mt-1 text-xs text-slate-500">Update preferences for your Allnova tutor workspace.</p><div className="mt-5 space-y-4">{(active === 'Notifications' ? [['Email notifications', 'Course updates and announcements'], ['Student messages', 'When a student sends you a message'], ['New reviews', 'When a student leaves course feedback']] : active === 'Security' ? [['Two-factor authentication', 'Add an extra layer of account security'], ['Login alerts', 'Get notified about new sign-ins']] : active === 'Payouts' ? [['Payout information', 'Manage your payment destination'], ['Payout schedule', 'Review payout timing and fees']] : active === 'Preferences' ? [['Language', 'English'], ['Time zone', 'Africa/Lagos']] : [['Email address', 'amara@example.com'], ['Account status', 'Tutor account setup in progress']]).map(([label, description]) => <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><span><strong className="block text-xs">{label}</strong><span className="mt-1 block text-[10px] text-slate-500">{description}</span></span>{active === 'Notifications' || active === 'Security' ? <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" /> : active === 'Preferences' ? <select aria-label={label} defaultValue={description} className="rounded border border-slate-200 bg-white px-2 py-1 text-xs">{(label === 'Language' ? ['English', 'French', 'Spanish'] : ['Africa/Lagos', 'Europe/London', 'America/New_York']).map((option) => <option key={option}>{option}</option>)}</select> : active === 'Payouts' ? <Link to="/tutor/withdrawals" className="text-xs font-medium text-primary">Manage</Link> : <span className="text-[10px] text-slate-400">Demo</span>}</div>)}</div><div className="mt-5 flex justify-end"><PrimaryButton onClick={() => setNotice('Settings are preview-only and have not been saved.')}>Save preferences</PrimaryButton></div>{notice && <DemoNotice>{notice}</DemoNotice>}</Card></div>
    </>
  )
}

export function TutorNotFoundPage() {
  return <EmptyState title="Tutor screen not found" description="The requested tutor route does not exist." action={<SecondaryButton to="/tutor/dashboard">Return to dashboard</SecondaryButton>} />
}

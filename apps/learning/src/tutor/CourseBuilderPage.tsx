import { useMemo, useState, type ChangeEvent } from 'react'
import type { ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Link as LinkIcon,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react'
import { formatNaira, tutorCourses } from './data'
import courseArtwork from '../assets/learningcourse.png'

const steps = ['Course info', 'Curriculum', 'Content', 'Assessments', 'Pricing', 'Preview', 'Submit']

interface Lesson {
  id: string
  title: string
  kind: 'Video' | 'Text' | 'PDF' | 'Quiz' | 'Task'
  minutes: number
  fileName: string
}

interface Module {
  id: string
  title: string
  lessons: Lesson[]
}

const createLesson = (number: number): Lesson => ({
  id: `lesson-${Date.now()}-${number}`,
  title: `New Lesson ${number}`,
  kind: 'Video',
  minutes: 5,
  fileName: '',
})

const createModule = (number: number): Module => ({
  id: `module-${Date.now()}-${number}`,
  title: `Module ${number}: New Module`,
  lessons: [],
})

export function CourseBuilderPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const course = tutorCourses.find((item) => item.id === courseId)
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState(course?.title ?? '')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(course?.category ?? 'Design')
  const [difficulty, setDifficulty] = useState('Beginner')
  const [language, setLanguage] = useState('English')
  const [duration, setDuration] = useState(12)
  const [objectives, setObjectives] = useState([''])
  const [prerequisites, setPrerequisites] = useState([''])
  const [thumbnail, setThumbnail] = useState('')
  const [modules, setModules] = useState<Module[]>(() => course ? [{
    id: 'module-intro',
    title: 'Module 1: Introduction',
    lessons: [
      { id: 'lesson-welcome', title: 'Welcome & Course Overview', kind: 'Video', minutes: 5, fileName: '' },
      { id: 'lesson-setup', title: 'Setting Up Your Environment', kind: 'Text', minutes: 10, fileName: '' },
    ],
  }] : [])
  const [selectedLesson, setSelectedLesson] = useState<string | null>(course ? 'lesson-welcome' : null)
  const [contentType, setContentType] = useState<'Video' | 'Text' | 'PDF' | 'Quiz' | 'Task'>('Video')
  const [resourceFiles, setResourceFiles] = useState<string[]>([])
  const [externalLinks, setExternalLinks] = useState([{ label: '', url: '' }])
  const [free, setFree] = useState(false)
  const [price, setPrice] = useState(course?.price ?? 150000)
  const [installments, setInstallments] = useState(true)
  const [notice, setNotice] = useState('')
  const [publishDialogOpen, setPublishDialogOpen] = useState(false)

  const lessons = useMemo(() => modules.flatMap((module) => module.lessons), [modules])
  const updateLesson = (lessonId: string, updates: Partial<Lesson>) => {
    setModules((current) => current.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => lesson.id === lessonId ? { ...lesson, ...updates } : lesson),
    })))
  }
  const updateModule = (moduleId: string, updates: Partial<Module>) => {
    setModules((current) => current.map((module) => module.id === moduleId ? { ...module, ...updates } : module))
  }
  const addModule = () => setModules((current) => [...current, createModule(current.length + 1)])
  const addLesson = (moduleId: string) => {
    setModules((current) => current.map((module) => module.id === moduleId ? {
      ...module,
      lessons: [...module.lessons, createLesson(module.lessons.length + 1)],
    } : module))
  }
  const updateListField = (field: 'objectives' | 'prerequisites', index: number, value: string) => {
    const setter = field === 'objectives' ? setObjectives : setPrerequisites
    setter((items) => items.map((item, itemIndex) => itemIndex === index ? value : item))
  }
  const addListField = (field: 'objectives' | 'prerequisites') => {
    const setter = field === 'objectives' ? setObjectives : setPrerequisites
    setter((items) => [...items, ''])
  }
  const removeListField = (field: 'objectives' | 'prerequisites', index: number) => {
    const setter = field === 'objectives' ? setObjectives : setPrerequisites
    setter((items) => items.filter((_, itemIndex) => itemIndex !== index))
  }
  const handleThumbnail = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setNotice('Choose a PNG, JPG, or WebP image for the course thumbnail.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice('The course thumbnail must be 5 MB or smaller.')
      return
    }
    setNotice('')
    setThumbnail(file.name)
  }
  const handleResourceFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    const validFiles = files.filter((file) => file.size <= 5 * 1024 * 1024)
    if (validFiles.length !== files.length) {
      setNotice('Each resource must be 5 MB or smaller.')
    }
    if (validFiles.length) setResourceFiles((current) => [...current, ...validFiles.map((file) => file.name)])
  }
  const handleLessonFile = (event: ChangeEvent<HTMLInputElement>, lessonId: string) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('video/')) {
      setNotice('Choose an MP4 or WebM video for this lesson.')
      return
    }
    setNotice('')
    updateLesson(lessonId, { fileName: file.name })
  }

  const canContinue = () => {
    if (step === 0 && (!title.trim() || !shortDescription.trim())) {
      setNotice('Add a course title and short description before continuing.')
      return false
    }
    if (step === 1 && (modules.length === 0 || modules.some((module) => module.lessons.length === 0))) {
      setNotice('Add at least one module and one lesson to every module.')
      return false
    }
    setNotice('')
    return true
  }
  const nextStep = () => {
    if (canContinue()) setStep((current) => Math.min(current + 1, steps.length - 1))
  }
  const selectContent = (type: Lesson['kind']) => {
    setContentType(type)
    if (selectedLesson) updateLesson(selectedLesson, { kind: type })
  }

  return (
    <div className="mx-auto max-w-[1120px]">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => navigate('/tutor/courses')} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary"><ArrowLeft size={14} /> Back to courses</button>
        <span className="text-[10px] text-slate-400">{courseId ? `Editing: ${course?.title ?? 'course'}` : 'New course · Draft preview'}</span>
      </div>
      <nav aria-label="Course creation progress" className="mb-7 overflow-x-auto pb-2">
        <ol className="flex min-w-[690px] items-center justify-between">
          {steps.map((label, index) => <li key={label} className="flex flex-1 items-center last:flex-none">
            <button type="button" onClick={() => index < step && setStep(index)} aria-current={index === step ? 'step' : undefined} className="group flex flex-col items-center gap-1.5">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] ${index < step ? 'bg-primary text-white' : index === step ? 'border-2 border-primary bg-white font-semibold text-primary' : 'bg-slate-100 text-slate-400'}`}>{index < step ? <Check size={14} /> : index + 1}</span>
              <span className={`whitespace-nowrap text-[10px] ${index <= step ? 'font-medium text-primary' : 'text-slate-400'}`}>{label}</span>
            </button>
            {index < steps.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${index < step ? 'bg-primary' : 'bg-slate-200'}`} />}
          </li>)}
        </ol>
      </nav>

      <div className="mb-5">
        <h1 className="text-xl font-semibold">{steps[step]}</h1>
        <p className="mt-1 text-xs text-slate-500">{[
          'Fill in the basic details about your course.',
          'Organize your content into modules and lessons.',
          'Choose lesson types and add learning resources.',
          'Add optional quizzes and assignments.',
          'Set your course price and payment options.',
          'Review how students will see this course.',
          'Submit your course for review.',
        ][step]}</p>
      </div>

      {step === 0 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/40 text-center transition hover:border-primary hover:bg-violet-50/40">
          {thumbnail ? <span className="flex items-center gap-2 text-xs text-slate-600"><Check size={15} className="text-emerald-500" />{thumbnail}</span> : <><Upload size={19} className="text-slate-500" /><span className="mt-2 text-xs font-medium">Upload course thumbnail</span><span className="mt-1 text-[10px] text-slate-400">PNG or JPG · up to 5 MB · 16:9 recommended</span></>}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleThumbnail} />
        </label>
        {thumbnail && <p className="text-[10px] text-amber-700">Selected locally; upload is not connected.</p>}
        <label className="block text-xs font-medium">Course title
          <span className="mt-1 block text-[10px] font-normal text-slate-400">A clear, specific title performs better in search.</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} required placeholder="e.g. Complete UI/UX Design Masterclass" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <label className="block text-xs font-medium">Short description <span className="text-rose-500">*</span>
          <input value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} maxLength={180} required placeholder="What will students learn?" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <label className="block text-xs font-medium">Detailed description
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={2000} placeholder="Describe the course and who it is for..." className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField label="Category" value={category} onChange={setCategory} options={['Design', 'Development', 'Business', 'Marketing', 'Photography']} />
          <SelectField label="Difficulty level" value={difficulty} onChange={setDifficulty} options={['Beginner', 'Intermediate', 'Advanced']} />
          <SelectField label="Language" value={language} onChange={setLanguage} options={['English', 'French', 'Spanish']} />
        </div>
        <label className="block text-xs font-medium">Estimated duration
          <span className="mt-2 flex items-center gap-2"><input type="number" min="0" value={duration} onChange={(event) => setDuration(Number(event.target.value))} className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /><span className="text-xs font-normal text-slate-500">hours</span></span>
        </label>
        <DynamicTextList label="Learning objectives" helper="What will students be able to do after completing this course?" items={objectives} onChange={(index, value) => updateListField('objectives', index, value)} onAdd={() => addListField('objectives')} onRemove={(index) => removeListField('objectives', index)} addLabel="Add objective" />
        <DynamicTextList label="Prerequisites" helper="What should students know before taking this course?" items={prerequisites} onChange={(index, value) => updateListField('prerequisites', index, value)} onAdd={() => addListField('prerequisites')} onRemove={(index) => removeListField('prerequisites', index)} addLabel="Add prerequisite" />
      </section>}

      {step === 1 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3"><p className="text-xs text-slate-500">Build your course structure. Reordering is not available in this preview.</p><span className="whitespace-nowrap rounded bg-slate-50 px-2 py-1 text-[10px] text-slate-500">{modules.length} modules · {lessons.length} lessons</span></div>
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => <div key={module.id} className="overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center gap-3 bg-[#fbf9fc] px-3 py-2.5">
              <span className="text-[10px] text-slate-400">M{moduleIndex + 1}</span>
              <input value={module.title} onChange={(event) => updateModule(module.id, { title: event.target.value })} aria-label={`Module ${moduleIndex + 1} title`} className="min-w-0 flex-1 bg-transparent text-xs font-semibold outline-none focus:text-primary" />
              <span className="whitespace-nowrap text-[10px] text-slate-400">{module.lessons.length} lessons</span>
              <button type="button" aria-label={`Remove ${module.title}`} onClick={() => setModules((current) => current.filter((item) => item.id !== module.id))} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
            </div>
            {module.lessons.map((lesson, lessonIndex) => <div key={lesson.id} className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-3 py-2">
              <span className="text-[10px] text-slate-400">L{lessonIndex + 1}</span>
              <input value={lesson.title} onChange={(event) => updateLesson(lesson.id, { title: event.target.value })} aria-label="Lesson title" className="min-w-[130px] flex-1 text-xs outline-none focus:text-primary" />
              <select value={lesson.kind} onChange={(event) => updateLesson(lesson.id, { kind: event.target.value as Lesson['kind'] })} aria-label="Lesson type" className="rounded border border-slate-200 bg-white px-2 py-1 text-[10px]">{['Video', 'Text', 'PDF', 'Quiz', 'Task'].map((type) => <option key={type}>{type}</option>)}</select>
              <label className="flex items-center gap-1 text-[10px] text-slate-400"><input type="number" min="1" value={lesson.minutes} onChange={(event) => updateLesson(lesson.id, { minutes: Number(event.target.value) })} className="w-12 rounded border border-slate-200 px-1 py-1 text-center" /> min</label>
              <button type="button" aria-label={`Remove ${lesson.title}`} onClick={() => setModules((current) => current.map((item) => item.id === module.id ? { ...item, lessons: item.lessons.filter((entry) => entry.id !== lesson.id) } : item))} className="text-slate-400 hover:text-rose-600"><X size={14} /></button>
            </div>)}
            <button type="button" onClick={() => addLesson(module.id)} className="flex w-full items-center gap-1 border-t border-slate-100 px-3 py-2.5 text-left text-[10px] font-medium text-primary hover:bg-violet-50/40"><Plus size={12} /> Add lesson</button>
          </div>)}
          <button type="button" onClick={addModule} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-300 text-xs font-medium text-primary hover:bg-violet-50"><Plus size={14} /> Add module</button>
        </div>
      </section>}

      {step === 2 && <div className="grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Course content</p>
          {modules.length ? modules.map((module, index) => <div key={module.id} className="mb-2"><p className="px-2 py-2 text-[11px] font-medium">{module.title}</p>{module.lessons.map((lesson) => <button key={lesson.id} type="button" onClick={() => { setSelectedLesson(lesson.id); setContentType(lesson.kind) }} className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[10px] ${selectedLesson === lesson.id ? 'bg-violet-50 text-primary' : 'text-slate-600 hover:bg-slate-50'}`}><span className="text-slate-400">{index + 1}.</span><span className="truncate">{lesson.title}</span></button>)}</div>) : <p className="px-2 py-3 text-xs text-slate-400">Add lessons in the Curriculum step.</p>}
        </aside>
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold">Lesson content</p><p className="mt-1 text-[10px] text-slate-400">Select a lesson on the left, then choose its content type.</p></div><select value={contentType} onChange={(event) => selectContent(event.target.value as Lesson['kind'])} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">{['Video', 'Text', 'PDF', 'Quiz', 'Task'].map((type) => <option key={type}>{type}</option>)}</select></div>
          {contentType === 'Video' ? <FileUploadPanel icon={<Video size={18} />} title="Drop your video file here" description="or click to browse · MP4 recommended" accept="video/mp4,video/webm" fileName={modules.flatMap((item) => item.lessons).find((lesson) => lesson.id === selectedLesson)?.fileName ?? ''} onChange={(event) => selectedLesson ? handleLessonFile(event, selectedLesson) : setNotice('Choose a lesson before selecting its media.')} /> : contentType === 'PDF' ? <FileUploadPanel icon={<FileText size={18} />} title="Upload lesson resources" description="PDF, PPTX, Figma, ZIP or images" accept=".pdf,.ppt,.pptx,.zip,image/*" fileName="" onChange={handleResourceFiles} /> : <label className="block text-xs font-medium">{contentType === 'Text' ? 'Lesson body' : `${contentType} instructions`}<textarea rows={7} placeholder={contentType === 'Text' ? 'Write your lesson content...' : 'Add instructions for this lesson...'} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-primary" /></label>}
          {(contentType === 'PDF' || contentType === 'Video') && <p className="text-[10px] text-amber-700">Files stay in this browser preview and are not uploaded to Allnova.</p>}
          <div><p className="mb-2 text-xs font-semibold">Lesson resources</p>{resourceFiles.map((name, index) => <div key={`${name}-${index}`} className="mb-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs"><span>{name}</span><button type="button" aria-label={`Remove ${name}`} onClick={() => setResourceFiles((current) => current.filter((_, itemIndex) => index !== itemIndex))}><X size={13} /></button></div>)}<label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-[10px] text-slate-500 hover:border-primary hover:text-primary"><Plus size={14} /> Upload PDF, PPTX, Figma, ZIP, or images<input type="file" multiple accept=".pdf,.ppt,.pptx,.fig,.zip,image/*" className="sr-only" onChange={handleResourceFiles} /></label></div>
          <div><p className="mb-2 text-xs font-semibold"><LinkIcon size={13} className="mr-1 inline text-primary" />External links</p>{externalLinks.map((item, index) => <div key={index} className="mb-2 grid gap-2 sm:grid-cols-[minmax(100px,0.5fr)_minmax(0,1fr)_30px]"><input value={item.label} onChange={(event) => setExternalLinks((current) => current.map((link, i) => i === index ? { ...link, label: event.target.value } : link))} placeholder="Label" className="rounded-lg border border-slate-200 px-3 py-2 text-xs" /><input value={item.url} onChange={(event) => setExternalLinks((current) => current.map((link, i) => i === index ? { ...link, url: event.target.value } : link))} placeholder="https://example.com" className="rounded-lg border border-slate-200 px-3 py-2 text-xs" /><button type="button" aria-label="Remove external link" onClick={() => setExternalLinks((current) => current.filter((_, i) => i !== index))} className="text-slate-400 hover:text-rose-600"><X size={14} /></button></div>)}<button type="button" onClick={() => setExternalLinks((current) => [...current, { label: '', url: '' }])} className="text-[10px] font-medium text-primary"><Plus size={12} className="mr-1 inline" /> Add external link</button></div>
          <div><p className="mb-2 text-xs font-semibold">Lesson settings</p><ToggleRow title="Free preview" description="Allow non-enrolled students to watch this lesson" /><ToggleRow title="Enable comments" description="Let students leave comments on this lesson" /></div>
        </section>
      </div>}

      {step === 3 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="rounded-lg border border-violet-100 bg-violet-50 p-4"><p className="text-xs font-semibold text-primary">Quizzes and assignments are optional</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Add a question set or practical project. This preview does not save or grade assessments.</p></div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setNotice('A quiz draft can be configured from the Assessments section.')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> Multiple choice</button><button type="button" onClick={() => setNotice('A true/false question draft has not been persisted.')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> True / false</button><button type="button" onClick={() => setNotice('Assignment draft has not been persisted.')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> Assignment</button></div>
        <label className="block text-xs font-medium">Passing score <span className="mt-2 flex items-center gap-2"><input type="number" min="0" max="100" defaultValue="70" className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /><span className="text-xs text-slate-500">%</span></span></label>
        <label className="block text-xs font-medium">Assignment instructions<textarea rows={4} placeholder="Describe the practical task and expected submission..." className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label>
      </section>}

      {step === 4 && <section className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"><div><p className="text-xs font-semibold">Make this course free</p><p className="mt-1 text-[10px] text-slate-500">Free courses may help build your audience and get your first reviews.</p></div><input type="checkbox" checked={free} onChange={(event) => setFree(event.target.checked)} aria-label="Make this course free" className="h-5 w-5 accent-primary" /></div>
        {!free && <CardBox><p className="text-xs font-semibold">Course price</p><div className="mt-3 flex flex-wrap items-center gap-3"><span className="flex items-center rounded-lg border border-slate-200 px-3"><span className="border-r border-slate-200 py-2 pr-3 text-xs text-slate-500">₦</span><input type="number" min="0" required value={price} onChange={(event) => setPrice(Number(event.target.value))} className="w-32 border-0 px-3 py-2 text-sm font-semibold outline-none" /></span><span className="text-[10px] text-slate-400">Nigerian Naira (NGN)</span></div><div className="mt-3 flex flex-wrap gap-2">{[10000, 25000, 50000, 75000, 100000, 200000, 150000].map((amount) => <button key={amount} type="button" onClick={() => setPrice(amount)} className={`rounded-md border px-2.5 py-1.5 text-[10px] ${price === amount ? 'border-primary bg-primary text-white' : 'border-slate-200 hover:border-primary'}`}>{formatNaira(amount)}</button>)}</div></CardBox>}
        {!free && <div className="rounded-xl border border-slate-200 bg-white p-4"><label className="flex items-center justify-between gap-3"><span><span className="block text-xs font-semibold">Allow installment payment</span><span className="mt-1 block text-[10px] text-slate-500">Students can pay a portion upfront.</span></span><input type="checkbox" checked={installments} onChange={(event) => setInstallments(event.target.checked)} className="h-5 w-5 accent-primary" /></label>{installments && <div className="mt-4"><label className="text-xs text-slate-500">Initial payment percentage <strong className="float-right text-primary">50%</strong><input type="range" min="10" max="90" defaultValue="50" className="mt-2 w-full accent-primary" /></label><div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>First payment {formatNaira(price / 2)}</span><span>Balance {formatNaira(price / 2)}</span></div></div>}</div>}
        {free ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center"><Check size={20} className="mx-auto text-emerald-600" /><p className="mt-2 text-sm font-semibold text-emerald-800">This course will be free for students</p><p className="mt-1 text-xs text-emerald-700">Course price is disabled while free access is selected.</p></div> : <div className="rounded-xl bg-[#100519] p-4 text-white"><p className="text-xs font-semibold">Revenue sharing breakdown</p><div className="mt-3 grid gap-2 sm:grid-cols-3">{[['Course price', formatNaira(price)], ['Your earnings · 80%', formatNaira(price * 0.8)], ['Allnova fee · 20%', formatNaira(price * 0.2)]].map(([label, amount]) => <div key={label} className="rounded-lg bg-white/10 p-3"><p className="text-[10px] text-white/60">{label}</p><p className="mt-1 font-semibold">{amount}</p></div>)}</div><p className="mt-3 text-[10px] text-white/60">Illustrative only; final fees and payout timing depend on backend configuration.</p></div>}
      </section>}

      {step === 5 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="overflow-hidden rounded-xl bg-[#100519]"><img src={courseArtwork} alt="" className="h-48 w-full object-cover opacity-80 sm:h-64" /><div className="p-5 text-white"><div className="flex gap-2"><span className="rounded-full bg-primary px-2.5 py-1 text-[10px]">{category}</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px]">{difficulty}</span></div><h2 className="mt-3 text-xl font-semibold">{title || 'Your course title'}</h2><p className="mt-2 max-w-2xl text-xs leading-5 text-white/70">{shortDescription || 'Your course description will appear here.'}</p><p className="mt-3 text-xs text-white/60">By Amara Osei-Mensah · {modules.length} modules · {lessons.length} lessons · {duration} hours</p></div></div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]"><div><h3 className="text-sm font-semibold">What you’ll learn</h3><div className="mt-2 grid gap-2 sm:grid-cols-2">{objectives.filter(Boolean).length ? objectives.filter(Boolean).map((objective) => <p key={objective} className="text-xs text-slate-600"><Check size={13} className="mr-2 inline text-primary" />{objective}</p>) : <p className="text-xs text-slate-400">Add objectives to show them here.</p>}</div><h3 className="mt-5 text-sm font-semibold">Course curriculum</h3><div className="mt-2 space-y-2">{modules.map((module, index) => <div key={module.id} className="rounded-lg border border-slate-200 p-3"><p className="text-xs font-medium">{index + 1}. {module.title}</p><p className="mt-1 text-[10px] text-slate-400">{module.lessons.length} lessons · {module.lessons.reduce((sum, item) => sum + item.minutes, 0)} min</p></div>)}</div></div><CardBox><p className="text-[10px] text-slate-400">Course price</p><p className="mt-1 text-xl font-semibold">{free ? 'Free' : formatNaira(price)}</p><p className="mt-3 text-[10px] text-slate-500">{language} · {difficulty}</p><p className="mt-2 text-[10px] text-slate-500">{course?.students ?? 0} students · {course?.rating ?? '—'} rating</p></CardBox></div>
      </section>}

      {step === 6 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><div className="mx-auto max-w-2xl"><div className="mb-4 flex items-center gap-2"><Check size={17} className="text-emerald-500" /><h2 className="text-sm font-semibold">Course checklist</h2></div><div className="divide-y divide-slate-100 rounded-xl border border-slate-200">{[['Course information', Boolean(title.trim() && shortDescription.trim())], ['Curriculum added', modules.length > 0 && lessons.length > 0], ['Pricing selected', free || price > 0], ['Preview reviewed', true]].map(([label, complete]) => <div key={String(label)} className="flex items-center gap-3 p-3 text-xs"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${complete ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>{complete ? <Check size={12} /> : <X size={12} />}</span>{label}<span className={`ml-auto text-[10px] ${complete ? 'text-emerald-600' : 'text-amber-700'}`}>{complete ? 'Ready' : 'Needs attention'}</span></div>)}</div><div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4"><p className="text-xs font-semibold text-primary">Ready to submit for review?</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Submitting is not connected in this preview. A live course workflow needs server validation, media upload and reviewer status endpoints.</p></div></div></section>}

      {notice && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{notice}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => { setNotice(''); setStep((current) => Math.max(0, current - 1)) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs text-slate-600 disabled:opacity-40"><ArrowLeft size={14} /> Previous</button>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={() => setNotice('Draft is preview-only and has not been saved. Connect course persistence to save changes.')} className="min-h-10 rounded-lg border border-slate-200 px-4 text-xs text-slate-700 hover:bg-slate-50">Save draft</button>
          {step < 5 ? <button type="button" onClick={nextStep} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Continue <ArrowRight size={14} /></button> : step === 5 ? <button type="button" onClick={() => { setNotice(''); setStep(6) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Submit for review <ArrowRight size={14} /></button> : <button type="button" onClick={() => setPublishDialogOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Confirm submission <ArrowRight size={14} /></button>}
        </div>
      </div>
      {publishDialogOpen && <div role="presentation" onClick={() => setPublishDialogOpen(false)} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"><div role="dialog" aria-modal="true" aria-labelledby="course-submit-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-center justify-between"><h2 id="course-submit-title" className="font-semibold">Course submission preview</h2><button type="button" aria-label="Close dialog" onClick={() => setPublishDialogOpen(false)}><X size={16} /></button></div><p className="mt-3 text-sm leading-6 text-slate-600">Your course has not been published or submitted. The review and publishing service is not connected to this frontend.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setPublishDialogOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs">Keep editing</button><button type="button" onClick={() => { setPublishDialogOpen(false); setNotice('Submission is unavailable until a backend course review endpoint is configured.') }} className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white">Got it</button></div></div></div>}
    </div>
  )
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="block text-xs font-medium">{label}<span className="relative mt-2 block"><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-primary">{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /></span></label>
}

function DynamicTextList({ label, helper, items, onChange, onAdd, onRemove, addLabel }: { label: string; helper: string; items: string[]; onChange: (index: number, value: string) => void; onAdd: () => void; onRemove: (index: number) => void; addLabel: string }) {
  return <div><p className="text-xs font-medium">{label}</p><p className="mt-1 text-[10px] text-slate-400">{helper}</p><div className="mt-2 space-y-2">{items.map((item, index) => <div key={index} className="flex gap-2"><input value={item} onChange={(event) => onChange(index, event.target.value)} placeholder={`${label.slice(0, -1)} ${index + 1}`} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-primary" /><button type="button" aria-label={`Remove ${label} ${index + 1}`} onClick={() => onRemove(index)} className="text-slate-400 hover:text-rose-600"><X size={15} /></button></div>)}</div><button type="button" onClick={onAdd} className="mt-2 text-[10px] font-medium text-primary"><Plus size={12} className="mr-1 inline" />{addLabel}</button></div>
}

function FileUploadPanel({ icon, title, description, accept, fileName, onChange }: { icon: ReactNode; title: string; description: string; accept: string; fileName: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-5 text-center transition hover:border-primary hover:bg-violet-50/40">{fileName ? <><Check size={20} className="text-emerald-600" /><span className="mt-2 max-w-full truncate text-xs font-medium">{fileName}</span></> : <>{icon}<span className="mt-2 text-xs font-medium">{title}</span></>}<span className="mt-1 text-[10px] text-slate-400">{description}</span><input type="file" accept={accept} className="sr-only" onChange={onChange} /></label>
}

function ToggleRow({ title, description }: { title: string; description: string }) {
  const [enabled, setEnabled] = useState(true)
  return <button type="button" onClick={() => setEnabled((value) => !value)} aria-pressed={enabled} className="flex w-full items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-left"><span><span className="block text-xs font-medium">{title}</span><span className="mt-0.5 block text-[10px] text-slate-400">{description}</span></span><span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${enabled ? 'bg-primary' : 'bg-slate-300'}`}><span className={`h-4 w-4 rounded-full bg-white transition ${enabled ? 'translate-x-4' : ''}`} /></span></button>
}

function CardBox({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4">{children}</div>
}

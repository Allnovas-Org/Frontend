import { AllnovaSignatureArrow as ArrowRight } from "../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import { LoadingSkeleton } from '../shared/components/LoadingSkeleton'
import BuilderThumbnail from './components/BuilderThumbnail'
import ContentThumbnail from './components/ContentThumbnail'
import { useTutorVerification } from './components/useTutorVerification'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, ChevronDown, Plus, X } from "lucide-react";
import courseArtwork from '../assets/learningcourse.png'

import {
  learningContentApi,
  canEditDraft,
  publicationLabels,
  type CourseRecord,
  type PublicationStatus,
} from '../shared/api/learningContent'
import {
  restorePathDraft,
  savePathDraft,
  type PathDraftCheckpoint,
} from './services/pathDraft'

const steps = ['Details', 'Courses', 'Journey', 'Progression', 'Milestones', 'Completion', 'Pricing', 'Preview', 'Submit']

interface PathStage {
  id: string
  serverId?: string
  requireAll?: boolean
  allowOptional?: boolean
  skills?: string
  milestoneRequirements?: string[]
  title: string
  goal: string
  courses: string[]
}

export function LearningPathBuilderPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const pathToEdit = searchParams.get('path')
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const checkpoint = useRef<PathDraftCheckpoint | null>(null)
  const savingLock = useRef(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [status, setStatus] = useState<PublicationStatus>('draft')
  const [courseOptions, setCourseOptions] = useState<CourseRecord[]>([])
  const [requirements, setRequirements] = useState([true, false, false, false])
  const [description, setDescription] = useState('')
  const [outcome, setOutcome] = useState('')
  const [difficulty, setDifficulty] = useState('Beginner → Advanced')
  const [duration, setDuration] = useState('3–6 months')
  const [language, setLanguage] = useState('English')
  const tutorVerified = useTutorVerification()
  const [thumbnail, setThumbnail] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [selectedCourses, setSelectedCourses] = useState<string[]>([])
  const [stages, setStages] = useState<PathStage[]>([])
  const [minimumScore, setMinimumScore] = useState(70)
  const [certificateTitle, setCertificateTitle] = useState('')
  const [isFree, setIsFree] = useState(false)
  const [pathPrice, setPathPrice] = useState(150000)
  const [notice, setNotice] = useState('')
  const [dialog, setDialog] = useState<'stage' | 'submit' | null>(null)
  const [stageTitle, setStageTitle] = useState('')
  const [stageGoal, setStageGoal] = useState('')
  const [editingStageId, setEditingStageId] = useState<string | null>(null)


  const courseName = (id: string) =>
    courseOptions.find((course) => course.id === id)?.title ?? 'Unavailable course'

  useEffect(() => {
    if (pathToEdit && checkpoint.current?.id === pathToEdit) return

    const controller = new AbortController()

    async function restore() {
      try {
        const courses = await learningContentApi.allCourses(controller.signal)

        if (controller.signal.aborted) return

        setCourseOptions(courses)

        if (pathToEdit) {
          const { path, journey, media } = await restorePathDraft(
            pathToEdit,
            controller.signal,
          )

          if (controller.signal.aborted) return

          checkpoint.current = {
            id: path.id,
            version: path.version,
          }

          setStatus(path.status)
          setName(path.name)
          setDescription(path.description)
          setOutcome(path.career_outcome)
          setDifficulty(path.difficulty)
          setDuration(path.duration)
          setLanguage(path.language)
          setMinimumScore(path.minimum_score)
          setCertificateTitle(path.certificate_title)
          setIsFree(path.is_free)
          setPathPrice(Number(path.price))

          setRequirements([
            path.require_courses,
            path.require_assessments,
            path.require_final_project,
            path.require_minimum_score,
          ])

          setSelectedCourses(journey.course_ids)

          setStages(journey.stages.map((stage) => ({
            id: stage.id,
            serverId: stage.id,
            title: stage.title,
            goal: stage.goal,
            courses: stage.course_ids,
            requireAll: stage.require_all_courses,
            allowOptional: stage.allow_optional_content,
            skills: stage.skills.join(', '),
            milestoneRequirements: stage.milestone_requirements ?? [],
          })))

          setThumbnail(
            media.find((item) => item.kind === 'thumbnail')?.original_name ?? '',
          )
        }

        setLoading(false)
      } catch (error: unknown) {
        if (controller.signal.aborted) return
        setLoadFailed(true)
        setLoading(false)
        setNotice(error instanceof Error ? error.message : 'Unable to load learning path.')
      }
    }

    void restore()

    return () => controller.abort()
  }, [pathToEdit])

  const handleSaveDraft = async (submit = false) => {
    if (savingLock.current || loading || loadFailed || !canEditDraft(status)) return

    for (const stage of stages) {
      const values = (stage.milestoneRequirements ?? []).map(value => value.trim())

      if (values.some(value => !value)) {
        setNotice('Complete or remove empty milestone requirements before saving.')
        return
      }

      if (new Set(values.map(value => value.toLowerCase())).size !== values.length) {
        setNotice('Remove duplicate milestone requirements before saving.')
        return
      }
    }

    savingLock.current = true
    setSaving(true)
    setNotice('Saving learning path...')

    try {
      const result = await savePathDraft(
        {
          name,
          description,
          career_outcome: outcome,
          difficulty,
          duration,
          language,
          require_courses: requirements[0],
          require_assessments: requirements[1],
          require_final_project: requirements[2],
          require_minimum_score: requirements[3],
          minimum_score: minimumScore,
          certificate_title: certificateTitle,
          is_free: isFree,
          price: pathPrice,
        },
        selectedCourses,
        stages.map((stage) => ({
          ...(stage.serverId ? { id: stage.serverId } : {}),
          title: stage.title,
          goal: stage.goal,
          course_ids: stage.courses.filter((id) => selectedCourses.includes(id)),
          require_all_courses: stage.requireAll ?? true,
          allow_optional_content: stage.allowOptional ?? false,
          skills: (stage.skills ?? '').split(',').map((skill) => skill.trim()).filter(Boolean),
          milestone_requirements: (stage.milestoneRequirements ?? []).map(value => value.trim()).filter(Boolean),
        })),
        checkpoint.current,
        (value) => {
          checkpoint.current = value
        },
        (journey) => {
          setStages((current) => current.map((stage, index) => ({
            ...stage,
            serverId: journey.stages[index].id,
            milestoneRequirements: journey.stages[index].milestone_requirements ?? [],
          })))
        },
      )

      if (thumbnailFile) {
        setNotice('Draft saved. Uploading thumbnail...')

        const uploaded = await learningContentApi.uploadMedia(
          'paths',
          result.path.id,
          'thumbnail',
          thumbnailFile,
          undefined,
          result.checkpoint.version,
        )

        setThumbnail(uploaded.original_name)
        setThumbnailFile(null)

        checkpoint.current = {
          id: result.path.id,
          version: uploaded.version,
        }
      }

      setStatus(result.path.status)

      if (!pathToEdit) {
        navigate(`/tutor/paths/new?path=${encodeURIComponent(result.path.id)}`, {
          replace: true,
        })
      }

      if (submit) {
        if (!checkpoint.current) {
          throw new Error('Save the draft before submitting.')
        }

        setNotice('Submitting for review...')

        const submitted = await learningContentApi.submitPath(
          checkpoint.current.id,
          checkpoint.current.version,
        )

        checkpoint.current = {
          id: submitted.id,
          version: submitted.version,
        }

        setStatus(submitted.status)
        setDialog(null)

        navigate('/tutor/paths', { replace: true })
        return
      }

      setNotice('Learning path information and journey saved successfully.')
    } catch (error: unknown) {
      setNotice(
        (error instanceof Error ? error.message : 'Unable to save learning path.')
        + ' Some changes may already have been saved.',
      )
    } finally {
      savingLock.current = false
      setSaving(false)
    }
  }

  const toggleCourse = (course: string) => {
    setSelectedCourses((items) => items.includes(course) ? items.filter((item) => item !== course) : [...items, course])
    if (selectedCourses.includes(course)) {
      setStages((items) => items.map((stage) => ({
        ...stage,
        courses: stage.courses.filter((id) => id !== course),
      })))
    }
  }
  const addStage = () => {
    if (!stageTitle.trim()) {
      setNotice('Enter a stage title to continue.')
      return
    }
    if (editingStageId !== null) {
      setStages((items) => items.map((item) => item.id === editingStageId ? { ...item, title: stageTitle, goal: stageGoal } : item))
    } else {
      setStages((items) => [...items, { id: crypto.randomUUID(), title: stageTitle, goal: stageGoal, courses: [] }])
    }
    setStageTitle('')
    setStageGoal('')
    setEditingStageId(null)
    setDialog(null)
    setNotice('')
  }
  const assignCourse = (stageId: string, course: string) => {
    setStages((items) => items.map((stage) => stage.id === stageId ? {
      ...stage,
      courses: stage.courses.includes(course) ? stage.courses.filter((item) => item !== course) : [...stage.courses, course],
    } : stage))
  }
  const next = () => {
    if (step === 0 && (!name.trim() || !outcome.trim())) {
      setNotice('Add a path name and career outcome before continuing.')
      return
    }
    if (step === 1 && selectedCourses.length === 0) {
      setNotice('Select at least one course for this learning path.')
      return
    }
    if (step === 2 && stages.length === 0) {
      setNotice('Add at least one stage to organize the journey.')
      return
    }
    setNotice('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }
  const handleStageForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    addStage()
  }

  if (loading) {
    return <LoadingSkeleton kind="detail" label="Loading learning path..." />
  }

  if (loadFailed) {
    return <div className="p-5 text-xs">
      <p role="alert">{notice}</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-3 text-primary">Retry</button>
    </div>
  }

  if (!canEditDraft(status)) {
    return <div className="p-5 text-xs">
      <p>{name} · {publicationLabels[status]}</p>
      <p className="mt-2">This learning path is not currently editable.</p>
      <button type="button" onClick={() => navigate('/tutor/paths')} className="mt-3 text-primary">Back to learning paths</button>
    </div>
  }

  return (
    <div inert={saving} aria-busy={saving} className="mx-auto max-w-[1120px]">
      <div className="mb-5 flex items-center justify-between gap-3"><button type="button" onClick={() => navigate('/tutor/paths')} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary"><ArrowLeft size={14} /> Back to learning paths</button><span className="text-[10px] text-slate-400">{publicationLabels[status]}</span></div>
      <nav aria-label="Learning path progress" className="mb-7 overflow-x-auto pb-2"><ol className="flex min-w-[790px] items-center justify-between">{steps.map((label, index) => <li key={label} className="flex flex-1 items-center last:flex-none"><button type="button" onClick={() => index < step && setStep(index)} aria-current={step === index ? 'step' : undefined} className="flex flex-col items-center gap-1.5"><span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] ${index < step ? 'bg-primary text-white' : index === step ? 'border-2 border-primary text-primary' : 'bg-slate-100 text-slate-400'}`}>{index < step ? <Check size={14} /> : index + 1}</span><span className={`text-[10px] ${index <= step ? 'font-medium text-primary' : 'text-slate-400'}`}>{label}</span></button>{index < steps.length - 1 && <span className={`mx-1 mb-5 h-px flex-1 ${index < step ? 'bg-primary' : 'bg-slate-200'}`} />}</li>)}</ol></nav>
      <div className="mb-5"><h1 className="text-xl font-semibold">{steps[step]}</h1><p className="mt-1 text-xs text-slate-500">{['Describe the career path and the outcome students will achieve.', 'Select courses from your existing course catalogue.', 'Group courses into a guided learning journey.', 'Set how learners progress between each stage.', 'Define milestones students earn as they progress.', 'Set requirements for completing the path and certificate.', 'Set path price and payment options.', 'Review the complete learning path.', 'Review readiness before submitting your path.'][step]}</p></div>

      {step === 0 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <label className="flex min-h-[130px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center hover:border-primary"><span className="text-lg text-slate-500">↑</span><span className="mt-1 text-xs">Upload path thumbnail</span><span className="mt-1 text-[10px] text-slate-400">PNG or JPG · 16:9 recommended</span><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => {
          const file = event.target.files?.[0]
          if (!file) return
          if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
            setNotice('Choose a PNG, JPG, or WebP image for the learning-path thumbnail.')
            return
          }
          if (file.size > 5 * 1024 * 1024) {
            setNotice('The learning-path thumbnail must be 5 MB or smaller.')
            return
          }
          setNotice('')
          setThumbnail(file.name)
          setThumbnailFile(file)
        }} /></label>{thumbnail && <p className="text-[10px] text-amber-700">{thumbnail} · {thumbnailFile ? 'Ready to upload when you save the draft.' : 'Saved thumbnail'}</p>}
        <PathField label="Path name" value={name} onChange={setName} placeholder="e.g. Product Design Career Path" required />
        <label className="block text-xs font-medium">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Describe the learning journey..." className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label>
        <PathField label="Career outcome" value={outcome} onChange={setOutcome} placeholder="e.g. Product Designer" required />
        <div className="grid gap-3 sm:grid-cols-3"><PathSelect label="Difficulty" value={difficulty} onChange={setDifficulty} options={['Beginner → Advanced', 'Beginner', 'Intermediate', 'Advanced']} /><PathSelect label="Duration" value={duration} onChange={setDuration} options={['3–6 months', '8 weeks', '12 weeks', '6 months']} /><PathSelect label="Language" value={language} onChange={setLanguage} options={['English', 'French', 'Spanish']} /></div>
      </section>}

      {step === 1 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-violet-50 p-4"><div><p className="text-xs font-semibold">Select existing courses</p><p className="mt-1 text-[10px] text-slate-500">{selectedCourses.length} selected · Select from your saved courses</p></div><button type="button" onClick={() => setNotice('Save this path before returning to your courses to create another course.')} className="rounded-lg border border-white bg-white px-3 py-2 text-[10px] font-medium text-primary"><Plus size={12} className="mr-1 inline" /> Create new course</button></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{courseOptions.map((record) => { const course = record.id; return <button key={course} type="button" aria-pressed={selectedCourses.includes(course)} onClick={() => toggleCourse(course)} className={`overflow-hidden rounded-xl border text-left transition ${selectedCourses.includes(course) ? 'border-primary ring-1 ring-primary' : 'border-slate-200 hover:border-violet-300'}`}><ContentThumbnail
      kind="courses"
      id={record.id}
      version={record.version}
      fallback={courseArtwork}
      className="h-28 w-full object-cover"
    /><div className="p-3"><span className={`float-right flex h-5 w-5 items-center justify-center rounded-full border ${selectedCourses.includes(course) ? 'border-primary bg-primary text-white' : 'border-slate-300'}`}>{selectedCourses.includes(course) && <Check size={12} />}</span><p className="text-xs font-semibold">{courseName(course)}</p><p className="mt-1 text-[10px] text-slate-400">{record.lesson_count} {record.lesson_count === 1 ? 'lesson' : 'lessons'} · {record.duration_hours}h</p><p className="mt-2 text-[10px] font-medium text-slate-500">{record.is_free ? 'Free' : `₦${Number(record.price).toLocaleString('en-NG')}`}</p></div></button> })}</div>
      </section>}

      {step === 2 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="space-y-3">{stages.map((stage, index) => <article key={stage.id} className="overflow-hidden rounded-xl border border-slate-200"><div className="flex items-center justify-between bg-[#100519] px-4 py-3 text-white"><span className="text-[10px] uppercase tracking-wider">Stage {String(index + 1).padStart(2, '0')} · {stage.title}</span><span className="max-w-[40%] truncate text-[9px] text-white/60">{stage.goal}</span></div><div className="divide-y divide-slate-100">{stage.courses.map((course, courseIndex) => <p key={course} className="flex items-center gap-3 px-4 py-2.5 text-xs"><span className="text-[10px] text-slate-400">{String(courseIndex + 1).padStart(2, '0')}</span>{courseName(course)}<button type="button" aria-label={`Remove ${course} from ${stage.title}`} onClick={() => assignCourse(stage.id, course)} className="ml-auto text-slate-400 hover:text-rose-600"><X size={13} /></button></p>)}</div><div className="flex gap-3 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[10px]"><button type="button" onClick={() => { setEditingStageId(stage.id); setStageTitle(stage.title); setStageGoal(stage.goal); setDialog('stage') }} className="text-primary">Edit stage</button><button type="button" onClick={() => setStages((items) => items.filter((item) => item.id !== stage.id))} className="text-rose-600">Remove stage</button></div></article>)}</div>
        <button type="button" onClick={() => { setEditingStageId(null); setStageTitle(`Stage ${String(stages.length + 1).padStart(2, '0')}`); setStageGoal(''); setDialog('stage') }} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-violet-300 text-xs font-medium text-primary hover:bg-violet-50"><Plus size={14} /> Add stage</button>
      </section>}

      {step === 3 && <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">{stages.map((stage, index) => <div key={stage.id} className="rounded-xl border border-slate-200 p-4"><h2 className="text-xs font-semibold">Stage {String(index + 1).padStart(2, '0')} · {stage.title}</h2><p className="mt-1 text-[10px] text-slate-500">{stage.goal || 'Add a goal to describe this stage.'}</p><label className="mt-4 flex items-center justify-between gap-3 text-xs"><span>Require all courses in this stage before moving forward</span><input type="checkbox" checked={stage.requireAll ?? true} onChange={(event) => setStages((items) => items.map((item) => item.id === stage.id ? { ...item, requireAll: event.target.checked } : item))} className="h-4 w-4 accent-primary" /></label><label className="mt-3 flex items-center justify-between gap-3 text-xs"><span>Allow students to skip optional content</span><input type="checkbox" checked={stage.allowOptional ?? false} onChange={(event) => setStages((items) => items.map((item) => item.id === stage.id ? { ...item, allowOptional: event.target.checked } : item))} className="h-4 w-4 accent-primary" /></label></div>)}<p className="rounded-lg bg-violet-50 p-3 text-[10px] leading-5 text-slate-600">Progression rules are saved with your draft. Student progression enforcement will be available with enrollment.</p></section>}

      {step === 4 && <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><p className="text-xs text-slate-500">Define milestone requirements for each stage. Requirements are saved with your path. Automatic achievement tracking will be enabled with student progression.</p>{stages.map((stage, index) => <div key={stage.id} className="rounded-xl border border-slate-200"><div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3"><span className="text-[10px] uppercase tracking-wide text-slate-400">Stage {String(index + 1).padStart(2, '0')}</span><strong className="text-xs">{stage.title}</strong><button type="button" onClick={() => { setStageTitle(stage.title); setStageGoal(stage.goal); setEditingStageId(stage.id); setDialog('stage') }} className="ml-auto text-[10px] text-primary">Edit</button></div><div className="p-4"><p className="text-[10px] text-slate-400">Requirements</p><div className="mt-2 flex flex-wrap gap-2">{stage.courses.map((course) => <span key={course} className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-[10px] text-primary">{courseName(course)}</span>)}</div>
{(stage.milestoneRequirements ?? []).map((requirement, requirementIndex) => (
  <div key={requirementIndex} className="mt-2 flex items-center gap-2">
    <input
      aria-label={`Milestone requirement ${requirementIndex + 1}`}
      value={requirement}
      maxLength={200}
      placeholder="e.g. Complete a portfolio project"
      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
      onChange={event => setStages(items => items.map(item =>
        item.id === stage.id
          ? {
              ...item,
              milestoneRequirements: (item.milestoneRequirements ?? []).map(
                (value, index) => index === requirementIndex ? event.target.value : value
              ),
            }
          : item
      ))}
    />
    <button
      type="button"
      aria-label={`Remove milestone requirement ${requirementIndex + 1}`}
      className="text-slate-400 hover:text-rose-600"
      onClick={() => setStages(items => items.map(item =>
        item.id === stage.id
          ? {
              ...item,
              milestoneRequirements: (item.milestoneRequirements ?? []).filter(
                (_, index) => index !== requirementIndex
              ),
            }
          : item
      ))}
    >
      <X size={14} />
    </button>
  </div>
))}
<button
  type="button"
  disabled={(stage.milestoneRequirements ?? []).length >= 20}
  onClick={() => setStages(items => items.map(item =>
    item.id === stage.id
      ? {
          ...item,
          milestoneRequirements: [...(item.milestoneRequirements ?? []), ''],
        }
      : item
  ))}
  className="mt-3 text-[10px] text-primary disabled:opacity-50"
>
  <Plus size={12} className="mr-1 inline" />
  Add milestone requirement
</button>
<label className="mt-3 block text-[10px] font-medium">Skills<input value={stage.skills ?? ''} onChange={(event) => setStages((items) => items.map((item) => item.id === stage.id ? { ...item, skills: event.target.value } : item))} placeholder="Add skills separated by commas" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" /></label></div></div>)}</section>}

      {step === 5 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><h2 className="text-sm font-semibold">Completion requirements</h2>{[['Complete required courses', true], ['Pass required assessments', false], ['Complete final project', false], [`Meet minimum score of ${minimumScore}%`, false]].map(([label], index) => <label key={String(label)} className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-3 text-xs"><input type="checkbox" checked={requirements[index]} onChange={(event) => setRequirements((items) => items.map((value, i) => i === index ? event.target.checked : value))} className="h-4 w-4 accent-primary" />{label}</label>)}<label className="block text-xs font-medium">Minimum passing score <span className="mt-2 flex items-center gap-2"><input type="number" value={minimumScore} min="0" max="100" onChange={(event) => setMinimumScore(Number(event.target.value))} className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm" /><span>%</span></span></label><div><p className="text-[10px] uppercase tracking-wider text-slate-400">Certificate preview</p><div className="mt-2 rounded-xl bg-[#202641] px-4 py-8 text-center text-white"><p className="text-[9px] uppercase tracking-[0.3em] text-white/50">Certificate of completion</p><p className="mt-3 text-lg font-medium">{certificateTitle || name || 'Your learning path'}</p><p className="mt-1 text-[10px] text-white/50">Issued by Allnova upon path completion</p></div><label className="mt-4 block text-xs font-medium">Certificate title<input value={certificateTitle} onChange={(event) => setCertificateTitle(event.target.value)} placeholder={name || 'Certificate title'} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label></div></section>}

      {step === 6 && <section className="space-y-4"><div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"><span><strong className="block text-xs">Make this learning path free</strong><span className="mt-1 block text-[10px] text-slate-500">Free paths can support discovery and learner engagement.</span></span><input type="checkbox" checked={isFree} onChange={(event) => setIsFree(event.target.checked)} className="h-5 w-5 accent-primary" /></div>{!isFree && <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold">Learning path price</p><div className="mt-3 flex items-center rounded-lg border border-slate-200 px-3"><span className="border-r border-slate-200 py-2 pr-3 text-xs">₦</span><input type="number" min="0" value={pathPrice} onChange={(event) => setPathPrice(Number(event.target.value))} className="w-40 px-3 py-2 text-sm font-semibold outline-none" /></div><div className="mt-4 flex flex-wrap gap-2">{[50000, 75000, 100000, 150000, 200000].map((amount) => <button key={amount} type="button" onClick={() => setPathPrice(amount)} className={`rounded border px-3 py-1.5 text-[10px] ${amount === pathPrice ? 'border-primary bg-primary text-white' : 'border-slate-200'}`}>₦{amount.toLocaleString('en-NG')}</button>)}</div><div className="mt-4 rounded-lg bg-[#100519] p-4 text-white"><p className="text-xs font-semibold">Revenue sharing</p><div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">{[['Path price', `₦${pathPrice.toLocaleString('en-NG')}`], ['Tutor · 80%', `₦${(pathPrice * 0.8).toLocaleString('en-NG')}`], ['Platform · 20%', `₦${(pathPrice * 0.2).toLocaleString('en-NG')}`]].map(([label, amount]) => <div key={label} className="rounded bg-white/10 p-2"><span className="block text-white/60">{label}</span><strong className="mt-1 block">{amount}</strong></div>)}</div></div></div>}</section>}

      {step === 7 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><BuilderThumbnail
      kind="paths"
      id={checkpoint.current?.id ?? ''}
      version={checkpoint.current?.version}
      file={thumbnailFile}
      fallback={courseArtwork}
      className="h-52 w-full rounded-xl object-cover"
    /><div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_220px]"><div><p className="text-[10px] font-semibold uppercase tracking-wide text-primary">{outcome || 'Career path'}</p><h2 className="mt-2 text-xl font-semibold">{name || 'Learning path name'}</h2><p className="mt-2 text-xs leading-5 text-slate-500">{description || 'Your path description will appear here.'}</p><div className="mt-4 flex flex-wrap gap-4 text-[10px] text-slate-500"><span>{duration}</span><span>{selectedCourses.length} {selectedCourses.length === 1 ? 'course' : 'courses'}</span><span>{stages.length} {stages.length === 1 ? 'stage' : 'stages'}</span><span>{difficulty}</span></div><h3 className="mt-6 text-sm font-semibold">Course curriculum</h3><div className="mt-3 space-y-3">{stages.map((stage, index) => <div key={stage.id} className="flex gap-3 rounded-lg border border-slate-100 p-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-50 text-xs font-semibold text-primary">{index + 1}</span><div><p className="text-xs font-semibold">{stage.title}</p><p className="mt-1 text-[10px] text-slate-500">{stage.goal}</p><p className="mt-2 text-[10px] text-slate-500">{stage.courses.map(courseName).join(' · ') || 'No courses assigned yet'}</p></div></div>)}</div></div><div className="rounded-xl border border-slate-100 p-4"><p className="text-[10px] text-slate-400">Path price</p><p className="mt-1 text-xl font-semibold">{isFree ? 'Free' : `₦${pathPrice.toLocaleString('en-NG')}`}</p><p className="mt-3 text-[10px] text-slate-500">{selectedCourses.length} {selectedCourses.length === 1 ? 'course' : 'courses'} · {duration}</p><p className="mt-2 text-[10px] text-slate-500">{language} · {difficulty}</p></div></div></section>}

      {step === 8 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><h2 className="text-sm font-semibold">Path readiness</h2><div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">{[['Path information complete', Boolean(name && outcome)], ['Courses selected', selectedCourses.length > 0],
    ['Selected courses published', selectedCourses.length > 0 && selectedCourses.every(id => courseOptions.some(record => record.id === id && record.status === 'published'))],
    ['Tutor verification', tutorVerified], ['Journey organized', stages.length > 0 && stages.every(stage => stage.title.trim() && stage.courses.length > 0) && selectedCourses.every(id => stages.some(stage => stage.courses.includes(id)))], ['Progression rules configured', true], ['Stage requirements configured', stages.length > 0 && stages.every(stage => stage.courses.length > 0)], ['Completion requirements configured', Number.isFinite(minimumScore) && minimumScore >= 0 && minimumScore <= 100], ['Certificate configured', Boolean(certificateTitle || name)], ['Pricing configured', isFree || pathPrice > 0]].map(([label, isReady]) => <div key={String(label)} className="flex items-center gap-3 px-3 py-3 text-xs"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${isReady ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>{isReady ? <Check size={12} /> : <X size={12} />}</span>{label}<span className={`ml-auto text-[10px] ${isReady ? 'text-emerald-600' : 'text-amber-700'}`}>{isReady ? 'Ready' : 'Incomplete'}</span></div>)}</div><p className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4 text-xs leading-5 text-primary">{tutorVerified
      ? 'Your path will be validated by the server before submission. All selected courses must be published.'
      : 'You can save your learning path as a draft. Complete Tutor verification and publish the selected courses before submitting for review.'}</p></section>}

      {notice && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">{notice}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-3"><button type="button" disabled={step === 0} onClick={() => { setNotice(''); setStep((current) => Math.max(current - 1, 0)) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs text-slate-600 disabled:opacity-40"><ArrowLeft size={14} /> Back</button><div className="ml-auto flex gap-2"><button type="button" disabled={saving || loading || loadFailed || !canEditDraft(status)} onClick={() => void handleSaveDraft()} className="min-h-10 rounded-lg border border-slate-200 px-4 text-xs">{saving ? 'Saving...' : 'Save draft'}</button>{step < 7 ? <button type="button" onClick={next} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white">Continue <ArrowRight size={14} /></button> : step === 7 ? <button type="button" onClick={() => setStep(8)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white">Submit for review <ArrowRight size={14} /></button> : <button type="button" onClick={() => setDialog('submit')} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white">Submit path <ArrowRight size={14} /></button>}</div></div>

      {dialog === 'stage' && <div role="presentation" onClick={() => setDialog(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"><form onSubmit={handleStageForm} role="dialog" aria-modal="true" aria-labelledby="stage-modal-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[9px] uppercase tracking-widest text-slate-400">Stage {String(stages.length + 1).padStart(2, '0')}</p><h2 id="stage-modal-title" className="text-sm font-semibold">{editingStageId === null ? 'Add learning stage' : 'Edit learning stage'}</h2></div><button type="button" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={16} /></button></div><label className="mt-5 block text-xs font-medium">Stage title<input required maxLength={70} value={stageTitle} onChange={(event) => setStageTitle(event.target.value)} placeholder="e.g. Foundations" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><label className="mt-4 block text-xs font-medium">Stage goal<textarea value={stageGoal} onChange={(event) => setStageGoal(event.target.value)} maxLength={120} rows={3} placeholder="What will students achieve by the end of this stage?" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDialog(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs">Cancel</button><button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white">Save stage</button></div></form></div>}
      {dialog === 'submit' && <div role="presentation" onClick={() => setDialog(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"><div role="dialog" aria-modal="true" aria-labelledby="path-submit-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="path-submit-title" className="font-semibold">Submit learning path?</h2><p className="mt-3 text-sm leading-6 text-slate-600">Your latest changes will be saved and submitted for review. All selected courses must be published, and Tutor verification is required.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDialog(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs">Keep editing</button><button type="button" disabled={saving} onClick={() => { setDialog(null); void handleSaveDraft(true) }} className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white">Submit for review</button></div></div></div>}

      {step === 2 && stages.length > 0 && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><h2 className="text-xs font-semibold">Assign selected courses to stages</h2><p className="mt-1 text-[10px] text-slate-500">Courses can appear in more than one stage.</p><div className="mt-3 space-y-3">{stages.map((stage) => <div key={stage.id} className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-medium">{stage.title}</p><div className="mt-2 flex flex-wrap gap-2">{selectedCourses.map((course) => <label key={course} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px]"><input type="checkbox" checked={stage.courses.includes(course)} onChange={() => assignCourse(stage.id, course)} className="accent-primary" />{courseName(course)}</label>)}</div></div>)}</div></div>}
    </div>
  )
}

function PathField({ label, value, onChange, placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; required?: boolean }) {
  return <label className="block text-xs font-medium">{label}{required && <span className="text-rose-500"> *</span>}<input required={required} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary" /></label>
}

function PathSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="block text-xs font-medium">{label}<span className="relative mt-2 block"><AllnovaPremiumSelect value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">{options.map((option) => <option key={option}>{option}</option>)}</AllnovaPremiumSelect><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /></span></label>
}

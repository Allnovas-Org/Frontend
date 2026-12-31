import { AllnovaSignatureArrow as ArrowRight } from "../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import { LoadingSkeleton } from '../shared/components/LoadingSkeleton'
import { CourseManagementView } from './CourseManagementView'
import BuilderThumbnail from './components/BuilderThumbnail'
import { useTutorIdentity } from './components/useTutorIdentity'
import { useTutorVerification } from './components/useTutorVerification'
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import type { ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ChevronDown, FileText, Link as LinkIcon, Plus, Trash2, Upload, Video, X } from "lucide-react";
import { formatNaira } from './data'
import {
  restoreCourseDraft,
  saveCourseDraft,
  type CourseDraftCheckpoint,
} from './services/courseDraft'
import {
  learningContentApi,
  canEditDraft,
  publicationLabels,
  type PublicationStatus,
  type SavedModule,
  type QuestionInput,
  type MediaRecord,
} from '../shared/api/learningContent'
import courseArtwork from '../assets/learningcourse.png'

const steps = ['Course info', 'Curriculum', 'Content', 'Assessments', 'Pricing', 'Preview', 'Submit']

interface Lesson {
  id: string
  title: string
  kind: 'Video' | 'Text' | 'PDF' | 'Quiz' | 'Task'
  minutes: number
  fileName: string
  serverId?: string
  body?: string
  savedLinks?: { label: string; url: string }[]
  freePreview?: boolean
  commentsEnabled?: boolean
}

interface Module {
  serverId?: string
  id: string
  title: string
  lessons: Lesson[]
}

const createLesson = (number: number): Lesson => ({
  id: `lesson-${crypto.randomUUID()}`,
  title: `New Lesson ${number}`,
  kind: 'Video',
  minutes: 5,
  fileName: '',
})

const createModule = (number: number): Module => ({
  id: `module-${crypto.randomUUID()}`,
  title: `Module ${number}: New Module`,
  lessons: [],
})

export function CourseBuilderPage() {
  const tutorVerified = useTutorVerification()
  const { tutorName } = useTutorIdentity()
  const { courseId } = useParams()
  const navigate = useNavigate()
  const checkpoint = useRef<CourseDraftCheckpoint | null>(null)
  const savingLock = useRef(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(Boolean(courseId))
  const [loadFailed, setLoadFailed] = useState(false)
  const [status, setStatus] = useState<PublicationStatus>('draft')
  const [savedId, setSavedId] = useState(courseId ?? '')
  const [passingScore, setPassingScore] = useState(70)
  const [questions, setQuestions] = useState<
    (QuestionInput & { localId: string })[]
  >([])
  const [assignmentInstructions, setAssignmentInstructions] = useState('')
  const [initialPayment, setInitialPayment] = useState(50)
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Design')
  const [difficulty, setDifficulty] = useState('Beginner')
  const [language, setLanguage] = useState('English')
  const [duration, setDuration] = useState(12)
  const [objectives, setObjectives] = useState([''])
  const [prerequisites, setPrerequisites] = useState([''])
  const [thumbnail, setThumbnail] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null)
  const [contentType, setContentType] = useState<'Video' | 'Text' | 'PDF' | 'Quiz' | 'Task'>('Video')
  const [savedMedia, setSavedMedia] = useState<MediaRecord[]>([])
  const [pendingMedia, setPendingMedia] = useState<{
    localId: string
    lessonId: string
    kind: 'video' | 'pdf' | 'resource'
    file: File
  }[]>([])
  const [free, setFree] = useState(false)
  const [price, setPrice] = useState(150000)
  const [installments, setInstallments] = useState(true)
  const [notice, setNotice] = useState('')
  const [publishDialogOpen, setPublishDialogOpen] = useState(false)


  const hydrateModules = (items: SavedModule[]) => {
    setModules(items.map((module) => ({
      id: module.id,
      serverId: module.id,
      title: module.title,
      lessons: module.lessons.map((lesson) => ({
        id: lesson.id,
        serverId: lesson.id,
        title: lesson.title,
        kind: lesson.kind,
        minutes: lesson.minutes,
        fileName: '',
        body: lesson.body,
        savedLinks: lesson.external_links,
        freePreview: lesson.free_preview,
        commentsEnabled: lesson.comments_enabled,
      })),
    })))
  }

  useEffect(() => {
    if (!courseId || checkpoint.current?.id === courseId) return

    const controller = new AbortController()

    restoreCourseDraft(courseId, controller.signal)
      .then(({ course, curriculum, assessments, media }) => {
        if (controller.signal.aborted) return

        checkpoint.current = {
          id: course.id,
          version: course.version,
        }

        setSavedId(course.id)
        setStatus(course.status)
        setTitle(course.title)
        setShortDescription(course.short_description)
        setDescription(course.description)
        setCategory(course.category)
        setDifficulty(course.difficulty)
        setLanguage(course.language)
        setDuration(course.duration_hours)
        setObjectives(course.objectives.length ? course.objectives : [''])
        setPrerequisites(course.prerequisites.length ? course.prerequisites : [''])
        setFree(course.is_free)
        setPrice(Number(course.price))
        setInstallments(course.allow_installments)
        setPassingScore(course.passing_score)
        setAssignmentInstructions(course.assignment_instructions)
        setInitialPayment(course.initial_payment_percentage)

        hydrateModules(curriculum.modules)
        setSavedMedia(media)
        setPendingMedia([])

        setQuestions(assessments.assessments.map((question) => ({
          ...question,
          localId: question.id,
        })))

        setThumbnail(
          media.find((item) => item.kind === 'thumbnail')?.original_name ?? '',
        )

        setLoading(false)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadFailed(true)
        setLoading(false)
        setNotice(error instanceof Error ? error.message : 'Unable to load course.')
      })

    return () => controller.abort()
  }, [courseId])

  const addQuestion = (kind: QuestionInput['kind']) => {
    setQuestions((items) => [
      ...items,
      {
        localId: crypto.randomUUID(),
        kind,
        prompt: '',
        options: kind === 'multiple_choice' ? ['', ''] : [],
        correct_answer: kind === 'multiple_choice' ? 0 : kind === 'true_false' ? true : null,
        points: 1,
      },
    ])
  }

  const updateQuestion = (
    localId: string,
    changes: Partial<QuestionInput>,
  ) => {
    setQuestions((items) => items.map((question) =>
      question.localId === localId
        ? { ...question, ...changes }
        : question,
    ))
  }

  const removeQuestion = (localId: string) => {
    setQuestions((items) => items.filter(
      (question) => question.localId !== localId,
    ))
  }

  const handleDeleteMedia = async (item: MediaRecord) => {
    if (
      savingLock.current
      || loading
      || loadFailed
      || !canEditDraft(status)
      || !checkpoint.current
    ) return

    if (!window.confirm(`Permanently remove "${item.original_name}" from this draft?`)) return

    savingLock.current = true
    setSaving(true)
    setNotice('Removing saved file...')

    try {
      const current = checkpoint.current

      const result = await learningContentApi.deleteMedia(
        'courses',
        current.id,
        item.id,
        current.version,
      )

      if (!result?.version) {
        throw new Error('The deletion result could not be confirmed. Reload this draft.')
      }

      checkpoint.current = {
        id: current.id,
        version: result.version,
      }

      setSavedMedia((items) => items.filter(
        (media) => media.id !== item.id,
      ))

      if (item.kind === 'thumbnail' && !thumbnailFile) {
        setThumbnail('')
      }

      setNotice('Saved file removed successfully.')
    } catch (error: unknown) {
      setNotice(
        (error instanceof Error ? error.message : 'Unable to remove file.')
        + ' Reload the draft before retrying if the result is uncertain.',
      )
    } finally {
      savingLock.current = false
      setSaving(false)
    }
  }

  const handleSaveDraft = async (submit = false) => {
    if (savingLock.current || loading || loadFailed || !canEditDraft(status)) return

    for (const module of modules) {
      for (const lesson of module.lessons) {
        for (const link of lesson.savedLinks ?? []) {
          if (!link.label.trim() && !link.url.trim()) continue

          try {
            const url = new URL(link.url.trim())

            if (
              !link.label.trim()
              || !['https:', 'http:'].includes(url.protocol)
            ) {
              throw new Error('Invalid external link')
            }
          } catch {
            setNotice(`Add a valid link label and HTTP or HTTPS URL in "${lesson.title}".`)
            return
          }
        }
      }
    }

    for (const [index, question] of questions.entries()) {
      if (!question.prompt.trim()) {
        setNotice(`Enter the question or assignment instructions for item ${index + 1}.`)
        return
      }

      if (!Number.isInteger(question.points) || question.points < 1 || question.points > 100) {
        setNotice(`Assessment item ${index + 1} must have between 1 and 100 points.`)
        return
      }

      if (question.kind === 'multiple_choice') {
        const options = question.options.map((option) => option.trim())

        if (
          options.length < 2
          || options.some((option) => !option)
          || new Set(options).size !== options.length
          || typeof question.correct_answer !== 'number'
          || !Number.isInteger(question.correct_answer)
          || question.correct_answer < 0
          || question.correct_answer >= options.length
        ) {
          setNotice(`Complete the distinct answer options and correct answer for question ${index + 1}.`)
          return
        }
      }
    }

    const currentLessons = modules.flatMap((module) => module.lessons)

    const filesToUpload = pendingMedia.filter((item) =>
      currentLessons.some((lesson) => lesson.id === item.lessonId),
    )

    for (const item of filesToUpload) {
      const lesson = currentLessons.find((value) => value.id === item.lessonId)

      if (
        (item.kind === 'video' && lesson?.kind !== 'Video')
        || (item.kind === 'pdf' && lesson?.kind !== 'PDF')
      ) {
        setNotice(`Restore the matching lesson type or remove the pending file "${item.file.name}" before saving.`)
        return
      }
    }

    savingLock.current = true
    setSaving(true)
    setNotice('Saving course draft...')

    try {
      const result = await saveCourseDraft(
        {
          fields: {
            title,
            short_description: shortDescription,
            description,
            category,
            difficulty,
            language,
            duration_hours: duration,
            objectives,
            prerequisites,
            passing_score: passingScore,
            assignment_instructions: assignmentInstructions,
            is_free: free,
            price,
            allow_installments: installments,
            initial_payment_percentage: initialPayment,
          },
          assessments: questions.map((question) => ({
            ...(question.id ? { id: question.id } : {}),
            kind: question.kind,
            prompt: question.prompt.trim(),
            options: question.options.map((option) => option.trim()),
            correct_answer: question.correct_answer,
            points: question.points,
          })),
          modules: modules.map((module) => ({
            ...(module.serverId ? { id: module.serverId } : {}),
            title: module.title,
            lessons: module.lessons.map((lesson) => ({
              ...(lesson.serverId ? { id: lesson.serverId } : {}),
              title: lesson.title,
              kind: lesson.kind,
              minutes: lesson.minutes,
              body: lesson.body ?? '',
              external_links: (lesson.savedLinks ?? [])
                .map((link) => ({
                  label: link.label.trim(),
                  url: link.url.trim(),
                }))
                .filter((link) => link.label || link.url),
              free_preview: lesson.freePreview ?? false,
              comments_enabled: lesson.commentsEnabled ?? true,
            })),
          })),
        },
        checkpoint.current,
        {
          onCheckpoint: (value) => {
            checkpoint.current = value
            setSavedId(value.id)
          },
          onAssessmentsSaved: (value) => {
            setQuestions((current) => current.map((question, index) => ({
              ...question,
              id: value.assessments[index].id,
            })))
          },
          onCurriculumSaved: (value) => {
            setModules((current) => current.map((module, index) => ({
              ...module,
              serverId: value.modules[index].id,
              lessons: module.lessons.map((lesson, lessonIndex) => ({
                ...lesson,
                serverId: value.modules[index].lessons[lessonIndex].id,
              })),
            })))
          },
        },
      )

      if (!courseId) {
        navigate(`/tutor/courses/${result.course.id}/edit`, {
          replace: true,
        })
      }

      if (thumbnailFile) {
        setNotice('Draft saved. Uploading thumbnail...')

        const uploaded = await learningContentApi.uploadMedia(
          'courses',
          result.course.id,
          'thumbnail',
          thumbnailFile,
          undefined,
          result.checkpoint.version,
        )

        setThumbnail(uploaded.original_name)
        setThumbnailFile(null)

        checkpoint.current = {
          id: result.course.id,
          version: uploaded.version,
        }
      }

      const retainedLessonIds = new Set(
        result.curriculum.modules.flatMap(
          (module) => module.lessons.map((lesson) => lesson.id),
        ),
      )

      setSavedMedia((items) => items.filter(
        (item) => item.kind === 'thumbnail'
          || (item.lesson_id !== null && retainedLessonIds.has(item.lesson_id)),
      ))

      for (const item of filesToUpload) {
        let serverLessonId: string | undefined

        for (const [moduleIndex, module] of modules.entries()) {
          const lessonIndex = module.lessons.findIndex(
            (lesson) => lesson.id === item.lessonId,
          )

          if (lessonIndex !== -1) {
            serverLessonId =
              result.curriculum.modules[moduleIndex]?.lessons[lessonIndex]?.id
            break
          }
        }

        if (!serverLessonId || !checkpoint.current) {
          throw new Error('Unable to identify the saved lesson.')
        }

        setNotice(`Uploading ${item.file.name}...`)

        const uploaded = await learningContentApi.uploadMedia(
          'courses',
          result.course.id,
          item.kind,
          item.file,
          serverLessonId,
          checkpoint.current.version,
        )

        checkpoint.current = {
          id: result.course.id,
          version: uploaded.version,
        }

        setSavedMedia((items) => [
          ...items.filter((media) =>
            item.kind === 'resource'
            || media.lesson_id !== serverLessonId
            || media.kind !== item.kind,
          ),
          uploaded,
        ])

        setPendingMedia((items) => items.filter(
          (media) => media.localId !== item.localId,
        ))
      }

      setPendingMedia((items) => items.filter((item) =>
        currentLessons.some((lesson) => lesson.id === item.lessonId),
      ))

      setStatus(result.course.status)

      if (submit) {
        if (!checkpoint.current) {
          throw new Error('Save the draft before submitting.')
        }

        setNotice('Submitting for review...')

        const submitted = await learningContentApi.submitCourse(
          checkpoint.current.id,
          checkpoint.current.version,
        )

        checkpoint.current = {
          id: submitted.id,
          version: submitted.version,
        }

        setStatus(submitted.status)
        setPublishDialogOpen(false)

        navigate('/tutor/courses', { replace: true })
        return
      }

      setNotice('Course draft, assessments and selected media saved successfully.')
    } catch (error: unknown) {
      setNotice(
        (error instanceof Error ? error.message : 'Unable to save draft.')
        + ' Some changes may already have been saved.',
      )
    } finally {
      savingLock.current = false
      setSaving(false)
    }
  }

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
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setNotice('Choose a PNG, JPG, or WebP image for the course thumbnail.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice('The course thumbnail must be 5 MB or smaller.')
      return
    }
    setNotice('')
    setThumbnail(file.name)
          setThumbnailFile(file)
  }
  const queueLessonMedia = (
    lessonId: string,
    kind: 'video' | 'pdf' | 'resource',
    file: File,
  ) => {
    const limit = kind === 'video' ? 8 : 5

    if (!file.size || file.size > limit * 1024 * 1024) {
      setNotice(`Choose a non-empty file no larger than ${limit} MB.`)
      return
    }

    if (kind === 'video' && !['video/mp4', 'video/webm'].includes(file.type)) {
      setNotice('Choose an MP4 or WebM video.')
      return
    }

    if (kind === 'pdf' && file.type !== 'application/pdf') {
      setNotice('Choose a PDF document.')
      return
    }

    if (
      kind === 'resource'
      && !/\\.(pdf|ppt|pptx|docx|zip|txt|jpg|jpeg|png)$/i.test(file.name)
    ) {
      setNotice('This resource file type is not supported.')
      return
    }

    setPendingMedia((items) => [
      ...items.filter((item) =>
        kind === 'resource'
        || item.lessonId !== lessonId
        || item.kind !== kind,
      ),
      {
        localId: crypto.randomUUID(),
        lessonId,
        kind,
        file,
      },
    ])

    setNotice('File selected. Save the draft to upload it.')
  }

  const handleResourceFiles = (event: ChangeEvent<HTMLInputElement>) => {
    if (!selectedLesson) {
      setNotice('Choose a lesson first.')
      return
    }

    for (const file of Array.from(event.target.files ?? [])) {
      queueLessonMedia(selectedLesson, 'resource', file)
    }

    event.target.value = ''
  }

  const handleLessonFile = (
    event: ChangeEvent<HTMLInputElement>,
    lessonId: string,
    kind: 'video' | 'pdf' = 'video',
  ) => {
    const file = event.target.files?.[0]

    if (file) queueLessonMedia(lessonId, kind, file)

    event.target.value = ''
  }

  const mediaFilename = (kind: 'video' | 'pdf') => {
    const lesson = modules
      .flatMap((module) => module.lessons)
      .find((item) => item.id === selectedLesson)

    if (!lesson) return ''

    return pendingMedia.find((item) =>
      item.lessonId === lesson.id && item.kind === kind,
    )?.file.name
      ?? savedMedia.find((item) =>
        item.lesson_id === lesson.serverId && item.kind === kind,
      )?.original_name
      ?? ''
  }

  const activeLesson = modules
    .flatMap((module) => module.lessons)
    .find((lesson) => lesson.id === selectedLesson)

  const externalLinks = activeLesson?.savedLinks ?? []

  const setExternalLinks = (
    update: (items: { label: string; url: string }[]) =>
      { label: string; url: string }[],
  ) => {
    if (!activeLesson) {
      setNotice('Choose a lesson first.')
      return
    }

    updateLesson(activeLesson.id, {
      savedLinks: update(activeLesson.savedLinks ?? []),
    })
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
    if (!canContinue()) return

    if (step === 1 && !activeLesson) {
      const firstLesson = modules.flatMap((module) => module.lessons)[0]

      if (firstLesson) {
        setSelectedLesson(firstLesson.id)
        setContentType(firstLesson.kind)
      }
    }

    setStep((current) => Math.min(current + 1, steps.length - 1))
  }
  const selectContent = (type: Lesson['kind']) => {
    setContentType(type)
    if (selectedLesson) updateLesson(selectedLesson, { kind: type })
  }

  if (loading) {
    return <LoadingSkeleton kind="detail" label="Loading saved course..." />
  }

  if (loadFailed) {
    return <div className="p-5 text-xs">
      <p role="alert">{notice}</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-3 text-primary">Retry</button>
    </div>
  }

  const previewRequested =
    new URLSearchParams(window.location.search).get('preview') === '1'

  if ((!canEditDraft(status) || previewRequested) && courseId) {
    return <CourseManagementView
      id={courseId}
      preview={previewRequested}
    />
  }

  return (
    <div className="mx-auto max-w-[1120px]" inert={saving} aria-busy={saving}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => navigate('/tutor/courses')} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary"><ArrowLeft size={14} /> Back to courses</button>
        {savedId && <span className="text-[10px] text-slate-500">{publicationLabels[status]}</span>}

        <span className="text-[10px] text-slate-400">{courseId ? `Editing: ${title ?? 'course'}` : 'New course · Draft'}</span>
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
        {thumbnail && <p className="text-[10px] text-amber-700">{thumbnailFile ? 'Ready to upload when you save the draft.' : 'Saved thumbnail'}</p>}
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
        <div className="mb-4 flex items-center justify-between gap-3"><p className="text-xs text-slate-500">Build your course structure. Reordering is not available in this preview.</p><span className="whitespace-nowrap rounded bg-slate-50 px-2 py-1 text-[10px] text-slate-500">{modules.length} {modules.length === 1 ? 'module' : 'modules'} · {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span></div>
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
              <AllnovaPremiumSelect value={lesson.kind} onChange={(event) => updateLesson(lesson.id, { kind: event.target.value as Lesson['kind'] })} aria-label="Lesson type" className="rounded border border-slate-200 bg-white px-2 py-1 text-[10px]">{['Video', 'Text', 'PDF', 'Quiz', 'Task'].map((type) => <option key={type}>{type}</option>)}</AllnovaPremiumSelect>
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
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold">Lesson content</p><p className="mt-1 text-[10px] text-slate-400">Select a lesson on the left, then choose its content type.</p></div><AllnovaPremiumSelect value={contentType} onChange={(event) => selectContent(event.target.value as Lesson['kind'])} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">{['Video', 'Text', 'PDF', 'Quiz', 'Task'].map((type) => <option key={type}>{type}</option>)}</AllnovaPremiumSelect></div>
          {contentType === 'Video' ? <FileUploadPanel icon={<Video size={18} />} title="Drop your video file here" description="MP4 or WebM · Maximum 8 MB" accept="video/mp4,video/webm" fileName={mediaFilename('video')} onChange={(event) => selectedLesson ? handleLessonFile(event, selectedLesson) : setNotice('Choose a lesson before selecting its media.')} /> : contentType === 'PDF' ? <FileUploadPanel icon={<FileText size={18} />} title="Upload lesson PDF" description="PDF · Maximum 5 MB" accept=".pdf,application/pdf" fileName={mediaFilename('pdf')} onChange={(event) => selectedLesson ? handleLessonFile(event, selectedLesson, 'pdf') : setNotice('Choose a lesson first.')} /> : <label className="block text-xs font-medium">{contentType === 'Text' ? 'Lesson body' : `${contentType} instructions`}<textarea value={lessons.find((lesson) => lesson.id === selectedLesson)?.body ?? ''} onChange={(event) => selectedLesson && updateLesson(selectedLesson, { body: event.target.value })} rows={7} placeholder={contentType === 'Text' ? 'Write your lesson content...' : 'Add instructions for this lesson...'} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-primary" /></label>}
          {(contentType === 'PDF' || contentType === 'Video') && <p className="text-[10px] text-amber-700">Selected files are uploaded securely when you save your draft. Video and PDF publication remains unavailable until secure student media delivery is enabled.</p>}
          <div><p className="mb-2 text-xs font-semibold">Lesson resources</p>{savedMedia.filter((item) =>
            item.kind !== 'thumbnail'
            && item.lesson_id === activeLesson?.serverId,
          ).map((item) => (
            <div key={item.id} className="mb-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs">
              <span>{item.original_name}</span>
              <button
                type="button"
                disabled={saving}
                aria-label={`Remove saved file ${item.original_name}`}
                onClick={() => void handleDeleteMedia(item)}
              ><X size={13} /></button>
            </div>
          ))}
          {pendingMedia.filter((item) =>
            item.lessonId === selectedLesson,
          ).map((item) => (
            <div key={item.localId} className="mb-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs">
              <span>{item.file.name} · Pending upload</span>
              <button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => setPendingMedia((items) => items.filter((media) => media.localId !== item.localId))}><X size={13} /></button>
            </div>
          ))}<label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-[10px] text-slate-500 hover:border-primary hover:text-primary"><Plus size={14} /> Upload PDF, PPTX, DOCX, ZIP, TXT or images<input type="file" multiple accept=".pdf,.ppt,.pptx,.docx,.zip,.txt,.jpg,.jpeg,.png" className="sr-only" onChange={handleResourceFiles} /></label></div>
          <div><p className="mb-2 text-xs font-semibold"><LinkIcon size={13} className="mr-1 inline text-primary" />External links</p>{externalLinks.map((item, index) => <div key={index} className="mb-2 grid gap-2 sm:grid-cols-[minmax(100px,0.5fr)_minmax(0,1fr)_30px]"><input value={item.label} onChange={(event) => setExternalLinks((current) => current.map((link, i) => i === index ? { ...link, label: event.target.value } : link))} placeholder="Label" className="rounded-lg border border-slate-200 px-3 py-2 text-xs" /><input value={item.url} onChange={(event) => setExternalLinks((current) => current.map((link, i) => i === index ? { ...link, url: event.target.value } : link))} placeholder="https://example.com" className="rounded-lg border border-slate-200 px-3 py-2 text-xs" /><button type="button" aria-label="Remove external link" onClick={() => setExternalLinks((current) => current.filter((_, i) => i !== index))} className="text-slate-400 hover:text-rose-600"><X size={14} /></button></div>)}<button type="button" onClick={() => setExternalLinks((current) => [...current, { label: '', url: '' }])} className="text-[10px] font-medium text-primary"><Plus size={12} className="mr-1 inline" /> Add external link</button></div>
          <div><p className="mb-2 text-xs font-semibold">Lesson settings</p><ToggleRow title="Free preview" description="Allow non-enrolled students to watch this lesson" enabled={activeLesson?.freePreview ?? false} disabled={!activeLesson} onChange={(enabled) => activeLesson && updateLesson(activeLesson.id, { freePreview: enabled })} /><ToggleRow title="Enable comments" description="Let students leave comments on this lesson" enabled={activeLesson?.commentsEnabled ?? true} disabled={!activeLesson} onChange={(enabled) => activeLesson && updateLesson(activeLesson.id, { commentsEnabled: enabled })} /></div>
        </section>
      </div>}

      {step === 3 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="rounded-lg border border-violet-100 bg-violet-50 p-4"><p className="text-xs font-semibold text-primary">Quizzes and assignments are optional</p><p className="mt-1 text-[10px] leading-5 text-slate-600">Add a question set or practical project. This preview does not save or grade assessments.</p></div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => addQuestion('multiple_choice')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> Multiple choice</button><button type="button" onClick={() => addQuestion('true_false')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> True / false</button><button type="button" onClick={() => addQuestion('assignment')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-primary"><Plus size={13} className="mr-1 inline" /> Assignment</button></div>
        <label className="block text-xs font-medium">Passing score <span className="mt-2 flex items-center gap-2"><input type="number" min="0" max="100" value={passingScore} onChange={(event) => setPassingScore(Number(event.target.value))} className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /><span className="text-xs text-slate-500">%</span></span></label>
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={question.localId} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold">
                  {index + 1}. {question.kind === 'multiple_choice'
                    ? 'Multiple choice'
                    : question.kind === 'true_false'
                      ? 'True / false'
                      : 'Assignment'}
                </p>
                <button type="button" aria-label={`Remove assessment ${index + 1}`} onClick={() => removeQuestion(question.localId)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={15} />
                </button>
              </div>

              <textarea
                aria-label={`Question ${index + 1}`}
                value={question.prompt}
                onChange={(event) => updateQuestion(question.localId, { prompt: event.target.value })}
                placeholder={question.kind === 'assignment' ? 'Enter assignment instructions...' : 'Enter your question...'}
                rows={3}
                maxLength={10000}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-primary"
              />

              {question.kind === 'multiple_choice' && (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-500">Select the correct answer.</p>
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`answer-${question.localId}`}
                        aria-label={`Correct answer ${optionIndex + 1}`}
                        checked={question.correct_answer === optionIndex}
                        onChange={() => updateQuestion(question.localId, { correct_answer: optionIndex })}
                        className="accent-primary"
                      />
                      <input
                        value={option}
                        maxLength={1000}
                        aria-label={`Answer option ${optionIndex + 1}`}
                        placeholder={`Option ${optionIndex + 1}`}
                        onChange={(event) => updateQuestion(question.localId, {
                          options: question.options.map((value, i) => i === optionIndex ? event.target.value : value),
                        })}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        disabled={question.options.length <= 2}
                        aria-label={`Remove option ${optionIndex + 1}`}
                        onClick={() => {
                          const answer = Number(question.correct_answer)
                          updateQuestion(question.localId, {
                            options: question.options.filter((_, i) => i !== optionIndex),
                            correct_answer: answer === optionIndex ? null : answer > optionIndex ? answer - 1 : question.correct_answer,
                          })
                        }}
                        className="text-slate-400 disabled:opacity-30"
                      ><X size={14} /></button>
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={question.options.length >= 10}
                    onClick={() => updateQuestion(question.localId, {
                      options: [...question.options, ''],
                    })}
                    className="text-xs text-primary disabled:opacity-40"
                  ><Plus size={13} className="mr-1 inline" /> Add option</button>
                </div>
              )}

              {question.kind === 'true_false' && (
                <label className="block text-xs font-medium">
                  Correct answer
                  <AllnovaPremiumSelect
                    value={String(question.correct_answer)}
                    onChange={(event) => updateQuestion(question.localId, {
                      correct_answer: event.target.value === 'true',
                    })}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="true">True</option>
                    <option value="false">False</option>
                  </AllnovaPremiumSelect>
                </label>
              )}

              <label className="block text-xs font-medium">
                Points
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={question.points}
                  onChange={(event) => updateQuestion(question.localId, {
                    points: Number(event.target.value),
                  })}
                  className="mt-2 block w-24 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </label>
            </div>
          ))}
        </div>

        <label className="block text-xs font-medium">Assignment instructions<textarea value={assignmentInstructions} onChange={(event) => setAssignmentInstructions(event.target.value)} rows={4} placeholder="Describe the practical task and expected submission..." className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" /></label>
      </section>}

      {step === 4 && <section className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"><div><p className="text-xs font-semibold">Make this course free</p><p className="mt-1 text-[10px] text-slate-500">Free courses may help build your audience and get your first reviews.</p></div><input type="checkbox" checked={free} onChange={(event) => setFree(event.target.checked)} aria-label="Make this course free" className="h-5 w-5 accent-primary" /></div>
        {!free && <CardBox><p className="text-xs font-semibold">Course price</p><div className="mt-3 flex flex-wrap items-center gap-3"><span className="flex items-center rounded-lg border border-slate-200 px-3"><span className="border-r border-slate-200 py-2 pr-3 text-xs text-slate-500">₦</span><input type="number" min="0" required value={price} onChange={(event) => setPrice(Number(event.target.value))} className="w-32 border-0 px-3 py-2 text-sm font-semibold outline-none" /></span><span className="text-[10px] text-slate-400">Nigerian Naira (NGN)</span></div><div className="mt-3 flex flex-wrap gap-2">{[10000, 25000, 50000, 75000, 100000, 200000, 150000].map((amount) => <button key={amount} type="button" onClick={() => setPrice(amount)} className={`rounded-md border px-2.5 py-1.5 text-[10px] ${price === amount ? 'border-primary bg-primary text-white' : 'border-slate-200 hover:border-primary'}`}>{formatNaira(amount)}</button>)}</div></CardBox>}
        {!free && <div className="rounded-xl border border-slate-200 bg-white p-4"><label className="flex items-center justify-between gap-3"><span><span className="block text-xs font-semibold">Allow installment payment</span><span className="mt-1 block text-[10px] text-slate-500">Students can pay a portion upfront.</span></span><input type="checkbox" checked={installments} onChange={(event) => setInstallments(event.target.checked)} className="h-5 w-5 accent-primary" /></label>{installments && <div className="mt-4"><label className="text-xs text-slate-500">Initial payment percentage <strong className="float-right text-primary">{initialPayment}%</strong><input type="range" min="10" max="90" value={initialPayment} onChange={(event) => setInitialPayment(Number(event.target.value))} className="mt-2 w-full accent-primary" /></label><div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>First payment {formatNaira(price * initialPayment / 100)}</span><span>Balance {formatNaira(price * (100 - initialPayment) / 100)}</span></div></div>}</div>}
        {free ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center"><Check size={20} className="mx-auto text-emerald-600" /><p className="mt-2 text-sm font-semibold text-emerald-800">This course will be free for students</p><p className="mt-1 text-xs text-emerald-700">Course price is disabled while free access is selected.</p></div> : <div className="rounded-xl bg-[#100519] p-4 text-white"><p className="text-xs font-semibold">Revenue sharing breakdown</p><div className="mt-3 grid gap-2 sm:grid-cols-3">{[['Course price', formatNaira(price)], ['Your earnings · 85%', formatNaira(price * 0.85)], ['Allnova fee · 15%', formatNaira(price * 0.15)]].map(([label, amount]) => <div key={label} className="rounded-lg bg-white/10 p-3"><p className="text-[10px] text-white/60">{label}</p><p className="mt-1 font-semibold">{amount}</p></div>)}</div><p className="mt-3 text-[10px] text-white/60">Illustrative only; final fees and payout timing depend on backend configuration.</p></div>}
      </section>}

      {step === 5 && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="overflow-hidden rounded-xl bg-[#100519]"><BuilderThumbnail
      kind="courses"
      id={checkpoint.current?.id ?? ''}
      version={checkpoint.current?.version}
      file={thumbnailFile}
      fallback={courseArtwork}
      className="h-48 w-full object-cover opacity-80 sm:h-64"
    /><div className="p-5 text-white"><div className="flex gap-2"><span className="rounded-full bg-primary px-2.5 py-1 text-[10px]">{category}</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px]">{difficulty}</span></div><h2 className="mt-3 text-xl font-semibold">{title || 'Your course title'}</h2><p className="mt-2 max-w-2xl text-xs leading-5 text-white/70">{shortDescription || 'Your course description will appear here.'}</p><p className="mt-3 text-xs text-white/60">By {tutorName} · {modules.length} {modules.length === 1 ? 'module' : 'modules'} · {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} · {duration} hours</p></div></div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]"><div><h3 className="text-sm font-semibold">What you’ll learn</h3><div className="mt-2 grid gap-2 sm:grid-cols-2">{objectives.filter(Boolean).length ? objectives.filter(Boolean).map((objective) => <p key={objective} className="text-xs text-slate-600"><Check size={13} className="mr-2 inline text-primary" />{objective}</p>) : <p className="text-xs text-slate-400">Add objectives to show them here.</p>}</div><h3 className="mt-5 text-sm font-semibold">Course curriculum</h3><div className="mt-2 space-y-2">{modules.map((module, index) => <div key={module.id} className="rounded-lg border border-slate-200 p-3"><p className="text-xs font-medium">{index + 1}. {module.title}</p><p className="mt-1 text-[10px] text-slate-400">{module.lessons.length} lessons · {module.lessons.reduce((sum, item) => sum + item.minutes, 0)} min</p></div>)}</div></div><CardBox><p className="text-[10px] text-slate-400">Course price</p><p className="mt-1 text-xl font-semibold">{free ? 'Free' : formatNaira(price)}</p><p className="mt-3 text-[10px] text-slate-500">{language} · {difficulty}</p><p className="mt-2 text-[10px] text-slate-500">{0} students · {'—'} rating</p></CardBox></div>
      </section>}

      {step === 6 && <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><div className="mx-auto max-w-2xl"><div className="mb-4 flex items-center gap-2"><Check size={17} className="text-emerald-500" /><h2 className="text-sm font-semibold">Course checklist</h2></div><div className="divide-y divide-slate-100 rounded-xl border border-slate-200">{[['Course information', Boolean(title.trim() && shortDescription.trim())], ['Curriculum added', modules.length > 0 && lessons.length > 0], ['Pricing selected', free || price > 0], ['Tutor verification', tutorVerified]].map(([label, complete]) => <div key={String(label)} className="flex items-center gap-3 p-3 text-xs"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${complete ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>{complete ? <Check size={12} /> : <X size={12} />}</span>{label}<span className={`ml-auto text-[10px] ${complete ? 'text-emerald-600' : 'text-amber-700'}`}>{complete ? 'Ready' : 'Needs attention'}</span></div>)}</div><div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4"><p className="text-xs font-semibold text-primary">Ready to submit for review?</p><p className="mt-1 text-[10px] leading-5 text-slate-600">{tutorVerified ? 'Submit your completed course for review. Publication requires approval.' : 'You can save your course as a draft. Complete Tutor verification before submitting for review.'}</p></div></div></section>}

      {notice && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{notice}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => { setNotice(''); setStep((current) => Math.max(0, current - 1)) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs text-slate-600 disabled:opacity-40"><ArrowLeft size={14} /> Previous</button>
        <div className="ml-auto flex gap-2">
          <button type="button" disabled={saving || loading || loadFailed || !canEditDraft(status)} onClick={() => void handleSaveDraft()} className="min-h-10 rounded-lg border border-slate-200 px-4 text-xs text-slate-700 hover:bg-slate-50">{saving ? 'Saving...' : 'Save draft'}</button>
          {step < 5 ? <button type="button" onClick={nextStep} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Continue <ArrowRight size={14} /></button> : step === 5 ? <button type="button" onClick={() => { setNotice(''); setStep(6) }} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Submit for review <ArrowRight size={14} /></button> : <button type="button" onClick={() => setPublishDialogOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-white hover:bg-[#570a91]">Confirm submission <ArrowRight size={14} /></button>}
        </div>
      </div>
      {publishDialogOpen && <div role="presentation" onClick={() => setPublishDialogOpen(false)} className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"><div role="dialog" aria-modal="true" aria-labelledby="course-submit-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-center justify-between"><h2 id="course-submit-title" className="font-semibold">Submit course for review?</h2><button type="button" aria-label="Close dialog" onClick={() => setPublishDialogOpen(false)}><X size={16} /></button></div><p className="mt-3 text-sm leading-6 text-slate-600">Your latest changes will be saved and submitted for review. Tutor verification and all publication requirements must be satisfied.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setPublishDialogOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs">Keep editing</button><button type="button" disabled={saving} onClick={() => { setPublishDialogOpen(false); void handleSaveDraft(true) }} className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white">Submit for review</button></div></div></div>}
    </div>
  )
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="block text-xs font-medium">{label}<span className="relative mt-2 block"><AllnovaPremiumSelect value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-primary">{options.map((option) => <option key={option}>{option}</option>)}</AllnovaPremiumSelect><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /></span></label>
}

function DynamicTextList({ label, helper, items, onChange, onAdd, onRemove, addLabel }: { label: string; helper: string; items: string[]; onChange: (index: number, value: string) => void; onAdd: () => void; onRemove: (index: number) => void; addLabel: string }) {
  return <div><p className="text-xs font-medium">{label}</p><p className="mt-1 text-[10px] text-slate-400">{helper}</p><div className="mt-2 space-y-2">{items.map((item, index) => <div key={index} className="flex gap-2"><input value={item} onChange={(event) => onChange(index, event.target.value)} placeholder={`${label.slice(0, -1)} ${index + 1}`} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-primary" /><button type="button" aria-label={`Remove ${label} ${index + 1}`} onClick={() => onRemove(index)} className="text-slate-400 hover:text-rose-600"><X size={15} /></button></div>)}</div><button type="button" onClick={onAdd} className="mt-2 text-[10px] font-medium text-primary"><Plus size={12} className="mr-1 inline" />{addLabel}</button></div>
}

function FileUploadPanel({ icon, title, description, accept, fileName, onChange }: { icon: ReactNode; title: string; description: string; accept: string; fileName: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-5 text-center transition hover:border-primary hover:bg-violet-50/40">{fileName ? <><Check size={20} className="text-emerald-600" /><span className="mt-2 max-w-full truncate text-xs font-medium">{fileName}</span></> : <>{icon}<span className="mt-2 text-xs font-medium">{title}</span></>}<span className="mt-1 text-[10px] text-slate-400">{description}</span><input type="file" accept={accept} className="sr-only" onChange={onChange} /></label>
}

function ToggleRow({ title, description, enabled, disabled, onChange }: {
  title: string
  description: string
  enabled: boolean
  disabled?: boolean
  onChange: (enabled: boolean) => void
}) {
  return <button type="button" disabled={disabled} onClick={() => onChange(!enabled)} aria-pressed={enabled} className="flex w-full items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-left"><span><span className="block text-xs font-medium">{title}</span><span className="mt-0.5 block text-[10px] text-slate-400">{description}</span></span><span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${enabled ? 'bg-primary' : 'bg-slate-300'}`}><span className={`h-4 w-4 rounded-full bg-white transition ${enabled ? 'translate-x-4' : ''}`} /></span></button>
}

function CardBox({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4">{children}</div>
}

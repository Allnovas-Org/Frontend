import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Brain, BriefcaseBusiness, CheckCircle2, Clock3, Code2, Lightbulb, Palette, RefreshCw, Target, X, type LucideIcon } from "lucide-react";
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/allnova-logo.png'
import {
  hasCompleteStudentAssessmentAnswers,
  initialStudentAssessmentAnswers,
  recommendStudentLearningPath,
  studentAssessmentQuestions,
  type CompletedStudentAssessmentAnswers,
  type StudentAssessmentAnswers,
  type StudentAssessmentQuestion,
  type StudentLearningPath,
  type StudentLearningPathId,
} from '../../onboarding/assessment'

import {
  assessmentApi,
  savedRecommendation,
} from '../../shared/api/assessment'

type Screen = 'intro' | 'assessment' | 'loading' | 'result'
type IconName = 'palette' | 'brain' | 'code' | 'briefcase' | 'lightbulb'

const optionIcons: Record<IconName, LucideIcon> = {
  palette: Palette,
  brain: Brain,
  code: Code2,
  briefcase: BriefcaseBusiness,
  lightbulb: Lightbulb,
}

const questionIcons = {
  lightbulb: Lightbulb,
  target: Target,
  book: BookOpen,
  clock: Clock3,
} satisfies Record<StudentAssessmentQuestion['icon'], LucideIcon>

const pathColors: Record<StudentLearningPathId, string> = {
  'ui-ux-design': 'from-[#f12b91] to-[#a638ef]',
  'frontend-development': 'from-[#2583ff] to-[#00a9da]',
  'ai-automation': 'from-[#00c76a] to-[#00b96b]',
  'product-management': 'from-[#ff5c00] to-[#ff303f]',
}

const pathIcons: Record<StudentLearningPath['icon'], LucideIcon> = {
  palette: Palette,
  code: Code2,
  brain: Brain,
  book: BookOpen,
}

export function StudentOnboardingPage() {
  const navigate = useNavigate()
  const [screen, setScreen] = useState<Screen>('intro')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<StudentAssessmentAnswers>(
    initialStudentAssessmentAnswers,
  )
  const [validationMessage, setValidationMessage] = useState('')
  const [exitDialogOpen, setExitDialogOpen] = useState(false)
  const [pathDialogOpen, setPathDialogOpen] = useState(false)
  const [recommendation, setRecommendation] = useState<
    ReturnType<typeof recommendStudentLearningPath> | null
  >(null)

  const [initializing, setInitializing] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [requestError, setRequestError] = useState('')
  const requestLock = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    assessmentApi.get(controller.signal)
      .then((record) => {
        if (controller.signal.aborted) return

        if (record.status === 'completed') {
          setAnswers(record.answers)
          setRecommendation(savedRecommendation(record))
          setScreen('result')
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to load your assessment.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setInitializing(false)
      })

    return () => controller.abort()
  }, [loadAttempt])

  async function submitAssessment() {
    if (requestLock.current) return

    if (!hasCompleteStudentAssessmentAnswers(answers)) {
      setValidationMessage('Please answer all questions.')
      return
    }

    requestLock.current = true
    setBusy(true)
    setRequestError('')
    setScreen('loading')

    try {
      const record = await assessmentApi.submit(answers)

      if (record.status !== 'completed') {
        throw new Error('Assessment completion was not confirmed.')
      }

      setAnswers(record.answers)
      setRecommendation(savedRecommendation(record))
      setScreen('result')
    } catch (error: unknown) {
      setValidationMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save your assessment. Please try again.',
      )
      setScreen('assessment')
    } finally {
      requestLock.current = false
      setBusy(false)
    }
  }

  async function skipAssessment() {
    if (requestLock.current) return

    requestLock.current = true
    setBusy(true)
    setRequestError('')
    setValidationMessage('')

    try {
      const record = await assessmentApi.skip()

      if (record.status === 'not_started') {
        throw new Error('Skip status was not confirmed.')
      }

      navigate('/dashboard', { replace: true })
    } catch (error: unknown) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to save your decision. Please try again.'

      setRequestError(message)
      setValidationMessage(message)
      setExitDialogOpen(false)
    } finally {
      requestLock.current = false
      setBusy(false)
    }
  }

  function startAssessment() {
    setQuestionIndex(0)
    setValidationMessage('')
    setScreen('assessment')
  }

  function retakeAssessment() {
    setAnswers({ ...initialStudentAssessmentAnswers })
    setRecommendation(null)
    setQuestionIndex(0)
    setValidationMessage('')
    setPathDialogOpen(false)
    setScreen('assessment')
  }

  function selectAnswer<K extends keyof StudentAssessmentAnswers>(
    field: K,
    value: NonNullable<StudentAssessmentAnswers[K]>,
  ) {
    setAnswers((current) => ({
      ...current,
      [field]: current[field] === value ? null : value,
    }))
    setValidationMessage('')
  }

  function continueAssessment() {
    const question = studentAssessmentQuestions[questionIndex]

    if (!answers[question.field]) {
      setValidationMessage('Choose an answer to continue.')
      return
    }

    setValidationMessage('')
    if (questionIndex === studentAssessmentQuestions.length - 1) {
      void submitAssessment()
      return
    }

    setQuestionIndex((current) => current + 1)
  }

  function goBack() {
    setValidationMessage('')
    if (questionIndex === 0) {
      setScreen('intro')
      return
    }

    setQuestionIndex((current) => current - 1)
  }

  if (initializing || loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4 text-center">
        <section>
          <p role={loadError ? 'alert' : 'status'} className="text-sm text-slate-600">
            {loadError || 'Loading your assessment...'}
          </p>
          {loadError && (
            <button
              type="button"
              className="mt-4 text-sm font-medium text-primary"
              onClick={() => {
                setLoadError('')
                setInitializing(true)
                setLoadAttempt((value) => value + 1)
              }}
            >
              Try again
            </button>
          )}
        </section>
      </main>
    )
  }

  if (screen === 'intro') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8">
        <section className="w-full max-w-[672px] rounded-[18px] border border-[#e4e4e4] bg-white px-6 py-8 text-center sm:px-10 sm:py-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9e9eb] text-[#171223]">
            <Brain size={32} strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-bold leading-tight text-[#111111] sm:text-[26px]">
            Discover Your Ideal Learning Path
          </h1>
          <p className="mx-auto mt-6 max-w-[550px] text-base leading-7 text-[#77788b] sm:text-lg">
            Answer a few quick questions about your interests, goals, and
            experience level. We&apos;ll recommend a learning path that fits you
            best.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-[#77788b]">
            <span className="inline-flex items-center gap-2">
              <Clock3 size={16} aria-hidden="true" />
              Takes less than 2 minutes
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} aria-hidden="true" />
              No right or wrong answers
            </span>
          </div>

          <section
            aria-labelledby="assessment-benefits-title"
            className="mt-8 rounded-2xl border border-[#f0ddff] px-5 py-5 text-left sm:px-6"
          >
            <h2
              id="assessment-benefits-title"
              className="text-center text-sm font-medium text-[#171717]"
            >
              What you&apos;ll get:
            </h2>
            <ul className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                'Personalized learning path',
                'Career outcome guidance',
                'Skill recommendations',
                'Time commitment estimate',
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2
                    size={16}
                    className="shrink-0 text-[#00b95f]"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </section>

          <button
            type="button"
            onClick={startAssessment}
            disabled={busy}
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#6a0dad] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#570991] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
          >
            Start Assessment
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => void skipAssessment()}
            disabled={busy}
            className="mt-4 rounded-lg px-4 py-2 text-sm font-medium text-[#171717] hover:text-[#6a0dad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
          >
            {busy ? 'Saving...' : 'Skip for now'}
          </button>
          {requestError && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {requestError}
            </p>
          )}
        </section>
      </main>
    )
  }

  if (screen === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8 text-center">
        <section aria-live="polite" aria-busy="true">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d1ced8] text-[#1a0b27]">
            <Brain size={34} aria-hidden="true" />
          </span>
          <span className="mx-auto mt-5 block h-8 w-8 animate-spin rounded-full border-[3px] border-[#151020] border-r-transparent motion-reduce:animate-none" />
          <h1 className="mt-7 text-xl font-bold text-[#231132]">
            Finding your ideal learning path...
          </h1>
          <p className="mt-5 text-base text-[#9292a2]">
            Personalizing recommendations...
          </p>
          <span className="mt-5 block text-2xl leading-none tracking-[0.3em] text-[#11111d]">
            •••
          </span>
        </section>
      </main>
    )
  }

  if (
    screen === 'result' &&
    recommendation &&
    hasCompleteStudentAssessmentAnswers(answers)
  ) {
    return (
      <main className="min-h-screen bg-white px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-[636px]">
          <header className="mb-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#e4f8ed] text-[#00b95f]">
              <CheckCircle2 size={25} aria-hidden="true" />
            </span>
            <h1 className="mt-2 text-lg font-bold text-[#111111]">
              Your Recommended Learning Path
            </h1>
            <p className="mt-2 text-sm text-[#858599]">
              Based on your responses, we&apos;ve identified a recommended path for you
            </p>
          </header>

          <RecommendationCard
            recommendation={recommendation}
            onStart={() => navigate('/dashboard')}
            onView={() => setPathDialogOpen(true)}
            onRetake={retakeAssessment}
          />

          <section className="mt-4 rounded-xl border border-[#e5e5e5] px-4 py-4">
            <h2 className="text-xs font-medium text-[#171717]">
              Possible Career Outcomes
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {recommendation.path.careerOutcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex min-h-10 items-center justify-center rounded-xl border border-[#e7e0ef] bg-[#fbf8ff] px-2 py-2 text-center text-[10px] font-medium text-[#21142c]"
                >
                  {outcome}
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs">
            <span className="text-[#89899a]">Not what you expected?</span>
            <Link
              to="/courses"
              className="rounded px-1 py-1 font-medium text-[#171121] hover:text-[#6a0dad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
            >
              Explore all paths manually
            </Link>
          </div>
        </div>

        {pathDialogOpen && (
          <PathDetailsDialog
            answers={answers}
            recommendation={recommendation}
            onClose={() => setPathDialogOpen(false)}
            onContinue={() => navigate('/dashboard')}
          />
        )}
      </main>
    )
  }

  const currentQuestion = studentAssessmentQuestions[questionIndex]

  return (
    <main className="min-h-screen bg-white px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-[656px]">
        <header className="flex items-center justify-between border-b border-[#eeeeef] pb-3">
          <img src={logo} alt="Allnova" className="h-[18px] w-auto" />
          <div className="flex items-center gap-2 text-xs font-medium text-[#282431]">
            <span>Skill assessment</span>
            <button
              type="button"
              onClick={() => setExitDialogOpen(true)}
              aria-label="Exit assessment"
              className="rounded-md p-1 text-[#77717c] hover:bg-[#f5f2f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="mt-3 flex items-center justify-between text-xs text-[#77717c]">
          <span>
            Question {questionIndex + 1} of {studentAssessmentQuestions.length}
          </span>
        </div>
        <div
          className="mt-3 flex gap-[3px]"
          role="progressbar"
          aria-label="Assessment progress"
          aria-valuemin={1}
          aria-valuemax={studentAssessmentQuestions.length}
          aria-valuenow={questionIndex + 1}
        >
          {studentAssessmentQuestions.map((question, index) => (
            <span
              key={question.field}
              aria-hidden="true"
              className={`h-[5px] w-[17px] rounded-full ${
                index <= questionIndex ? 'bg-[#6a0dad]' : 'bg-[#d5d5da]'
              }`}
            />
          ))}
        </div>

        <QuestionCard
          question={currentQuestion}
          answers={answers}
          validationMessage={validationMessage}
          onSelect={selectAnswer}
          onBack={goBack}
          onContinue={continueAssessment}
          isLastQuestion={questionIndex === studentAssessmentQuestions.length - 1}
        />
        <button
          type="button"
          onClick={() => setExitDialogOpen(true)}
          className="mx-auto mt-4 block rounded-md px-3 py-2 text-xs font-medium text-[#171717] hover:text-[#6a0dad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
        >
          Exit assessment
        </button>
      </div>

      {exitDialogOpen && (
        <ExitAssessmentDialog
          onCancel={() => setExitDialogOpen(false)}
          onConfirm={() => void skipAssessment()}
        />
      )}
    </main>
  )
}

function QuestionCard({
  question,
  answers,
  validationMessage,
  onSelect,
  onBack,
  onContinue,
  isLastQuestion,
}: {
  question: StudentAssessmentQuestion
  answers: StudentAssessmentAnswers
  validationMessage: string
  onSelect: <K extends keyof StudentAssessmentAnswers>(
    field: K,
    value: NonNullable<StudentAssessmentAnswers[K]>,
  ) => void
  onBack: () => void
  onContinue: () => void
  isLastQuestion: boolean
}) {
  const HeaderIcon = questionIcons[question.icon]

  return (
    <section
      aria-labelledby="assessment-question-title"
      className="mt-5 rounded-2xl border border-[#e5e5e5] bg-white px-5 py-7 sm:px-10 sm:py-10"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#e9e9eb] text-[#15131d]">
        <HeaderIcon size={24} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <h1
        id="assessment-question-title"
        className="mt-3 text-center text-xl font-bold leading-7 text-[#271236]"
      >
        {question.title}
      </h1>

      <div
        role="group"
        aria-labelledby="assessment-question-title"
        className="mt-7 space-y-[10px]"
      >
        {question.options.map((option) => {
          const selected = answers[question.field] === option.value
          const OptionIcon = option.icon ? optionIcons[option.icon] : null

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onSelect(question.field, option.value)
              }
              className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border px-4 text-left text-sm font-medium text-[#24142e] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad] ${
                selected
                  ? 'border-[#ead8fb] bg-[#fcf8ff] shadow-[0_2px_4px_rgba(27,12,39,0.12)]'
                  : 'border-[#e5e5e5] bg-white hover:border-[#d8c1ee] hover:bg-[#fdfaff]'
              }`}
            >
              {OptionIcon && (
                <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-[#f0eff3] text-[#858595]">
                  <OptionIcon size={17} aria-hidden="true" />
                </span>
              )}
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>

      {validationMessage && (
        <p role="alert" className="mt-3 text-xs font-medium text-[#b42318]">
          {validationMessage}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#77717c] hover:bg-[#f7f4f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#6a0dad] px-5 py-2 text-sm font-medium text-white hover:bg-[#570991] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
        >
          {isLastQuestion
            ? 'See recommendation'
            : question.field === 'interest'
              ? 'Continue'
              : 'Next'}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

function RecommendationCard({
  recommendation,
  onStart,
  onView,
  onRetake,
}: {
  recommendation: NonNullable<
    ReturnType<typeof recommendStudentLearningPath>
  >
  onStart: () => void
  onView: () => void
  onRetake: () => void
}) {
  const { path, personalization } = recommendation
  const PathIcon = pathIcons[path.icon]

  return (
    <article className="rounded-xl border border-[#e5e5e5] px-5 py-6 sm:px-7">
      <div className="flex items-start gap-4">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${pathColors[path.id]} text-white`}
        >
          <PathIcon size={27} strokeWidth={2.1} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-7 text-[#111111] sm:text-[22px]">
            <span aria-hidden="true">{path.emoji} </span>
            {path.title}
          </h2>
          <p className="mt-1 text-sm leading-5 text-[#858599]">
            {path.description}
          </p>
          <p className="mt-2 text-xs leading-5 text-[#77717c]">
            {personalization}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#f3e7ff] bg-[#fbf8ff] p-4 sm:grid-cols-3 sm:gap-2">
        <MetadataItem icon={Clock3} label="Duration" value={path.duration} />
        <MetadataItem icon={BookOpen} label="Level" value={path.level} />
        <MetadataItem icon={CheckCircle2} label="Outcome" value={path.outcome} />
      </dl>

      <section className="mt-4">
        <h3 className="text-xs font-semibold text-[#2a1439]">
          Skills You&apos;ll Learn
        </h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {path.skills.map((skill, index) => (
            <li
              key={`${skill}-${index}`}
              className="rounded-md border border-[#bfb9c9] bg-[#fcfbff] px-2 py-1 text-[10px] leading-3 text-[#171121]"
            >
              {skill}
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        onClick={onStart}
        aria-label="Continue to the Student dashboard; this will not enroll you"
        className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#6a0dad] px-4 py-2 text-xs font-medium text-white hover:bg-[#570991] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
      >
        Start Learning Path
        <ArrowRight size={14} aria-hidden="true" />
      </button>
      <p className="mt-1 text-center text-[10px] text-[#89899a]">
        This recommendation does not enroll you automatically.
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onView}
          className="min-h-[30px] rounded-lg border border-[#e5e5e5] px-3 py-1 text-[11px] font-medium text-[#171717] hover:bg-[#fbf8ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
        >
          View Full Path
        </button>
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex min-h-[30px] items-center justify-center gap-2 rounded-lg border border-[#e5e5e5] px-3 py-1 text-[11px] font-medium text-[#171717] hover:bg-[#fbf8ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6a0dad]"
        >
          <RefreshCw size={13} aria-hidden="true" />
          Retake
        </button>
      </div>
    </article>
  )
}

function MetadataItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-2 text-[#2a1439]">
      <Icon size={15} className="shrink-0" aria-hidden="true" />
      <div>
        <dt className="text-[9px] leading-3 text-[#77717c]">{label}</dt>
        <dd className="text-xs font-medium leading-4">{value}</dd>
      </div>
    </div>
  )
}

function ExitAssessmentDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void
  onConfirm: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="exit-assessment-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e5e5e5] bg-white p-0 text-[#171121] shadow-2xl backdrop:bg-[#171121]/40"
    >
      <section className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="exit-assessment-title" className="text-lg font-bold">
              Exit assessment?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#77717c]">
              Your answers are only held for this visit and will not be saved
              when you leave.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Keep taking assessment"
            className="rounded-md p-1 text-[#77717c] hover:bg-[#f5f2f7]"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#e5e5e5] px-4 py-2 text-sm font-medium hover:bg-[#faf8fc]"
          >
            Keep going
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#6a0dad] px-4 py-2 text-sm font-medium text-white hover:bg-[#570991]"
          >
            Exit assessment
          </button>
        </div>
      </section>
    </dialog>
  )
}

function PathDetailsDialog({
  answers,
  recommendation,
  onClose,
  onContinue,
}: {
  answers: CompletedStudentAssessmentAnswers
  recommendation: NonNullable<
    ReturnType<typeof recommendStudentLearningPath>
  >
  onClose: () => void
  onContinue: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { path, personalization } = recommendation

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="full-path-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#e5e5e5] bg-white p-0 text-[#171121] shadow-2xl backdrop:bg-[#171121]/40"
    >
      <section className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#77717c]">Path overview</p>
            <h2 id="full-path-title" className="mt-1 text-xl font-bold">
              {path.emoji} {path.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close learning path details"
            className="rounded-md p-1 text-[#77717c] hover:bg-[#f5f2f7]"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-6 text-[#77717c]">
          {path.description}
        </p>
        <p className="mt-2 text-xs leading-5 text-[#77717c]">
          {personalization}
        </p>
        <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-[#fbf8ff] p-4">
          <div>
            <dt className="text-[10px] text-[#77717c]">Duration</dt>
            <dd className="mt-1 text-xs font-medium">{path.duration}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-[#77717c]">Level</dt>
            <dd className="mt-1 text-xs font-medium">{path.level}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-[#77717c]">Outcome</dt>
            <dd className="mt-1 text-xs font-medium">{path.outcome}</dd>
          </div>
        </dl>
        <h3 className="mt-5 text-sm font-semibold">Skills You&apos;ll Learn</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {path.skills.map((skill, index) => (
            <li
              key={`${skill}-${index}`}
              className="rounded-md border border-[#d8cedf] bg-[#fcfbff] px-2.5 py-1 text-xs"
            >
              {skill}
            </li>
          ))}
        </ul>
        <h3 className="mt-5 text-sm font-semibold">Possible Career Outcomes</h3>
        <ul className="mt-2 grid grid-cols-2 gap-2">
          {path.careerOutcomes.map((outcome) => (
            <li
              key={outcome}
              className="rounded-lg border border-[#e7e0ef] bg-[#fbf8ff] px-3 py-2 text-xs"
            >
              {outcome}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-5 text-[#77717c]">
          {answers.weeklyAvailability} hours per week ·{' '}
          {answers.experience === 'beginner'
            ? 'Complete beginner'
            : answers.experience === 'basic'
              ? 'Basic understanding'
              : answers.experience === 'some-experience'
                ? 'Some experience'
                : 'Switching careers'}
        </p>
        <p className="mt-1 text-[11px] text-[#89899a]">
          This preview is a recommendation, not an enrollment or a published
          course curriculum.
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#6a0dad] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#570991]"
        >
          Continue to dashboard
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </section>
    </dialog>
  )
}

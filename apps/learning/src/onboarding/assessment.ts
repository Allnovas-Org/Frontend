export type StudentInterest =
  | 'design'
  | 'coding'
  | 'ai'
  | 'product'
  | 'exploring'

export type PreferredWork =
  | 'creative'
  | 'logic'
  | 'systems'
  | 'planning'

export type ExperienceLevel =
  | 'beginner'
  | 'basic'
  | 'some-experience'
  | 'career-switcher'

export type LearningGoal =
  | 'tech-job'
  | 'freelancing'
  | 'startup'
  | 'new-skills'

export type LearningMethod =
  | 'visual'
  | 'hands-on'
  | 'structured'
  | 'mentorship'

export type WeeklyAvailability = '2-5' | '5-10' | '10+'

export type StudentLearningPathId =
  | 'ui-ux-design'
  | 'frontend-development'
  | 'ai-automation'
  | 'product-management'

export interface StudentAssessmentAnswers {
  interest: StudentInterest | null
  preferredWork: PreferredWork | null
  experience: ExperienceLevel | null
  goal: LearningGoal | null
  learningMethod: LearningMethod | null
  weeklyAvailability: WeeklyAvailability | null
}

export interface CompletedStudentAssessmentAnswers {
  interest: StudentInterest
  preferredWork: PreferredWork
  experience: ExperienceLevel
  goal: LearningGoal
  learningMethod: LearningMethod
  weeklyAvailability: WeeklyAvailability
}

export interface StudentAssessmentPayload {
  answers: CompletedStudentAssessmentAnswers
  recommendedPathId: StudentLearningPathId
}

export interface StudentLearningPath {
  id: StudentLearningPathId
  title: string
  emoji: string
  icon: 'palette' | 'code' | 'brain' | 'book'
  description: string
  duration: string
  level: string
  levelKind: 'beginner' | 'foundational'
  outcome: string
  skills: readonly string[]
  careerOutcomes: readonly string[]
}

export interface StudentAssessmentRecommendation {
  path: StudentLearningPath
  score: number
  personalization: string
}

export const initialStudentAssessmentAnswers: StudentAssessmentAnswers = {
  interest: null,
  preferredWork: null,
  experience: null,
  goal: null,
  learningMethod: null,
  weeklyAvailability: null,
}

export const studentLearningPaths: Record<
  StudentLearningPathId,
  StudentLearningPath
> = {
  'ui-ux-design': {
    id: 'ui-ux-design',
    title: 'UI/UX Design Path',
    emoji: '🎨',
    icon: 'palette',
    description:
      'Based on your interest in creativity and visual thinking, this path is a strong fit for your goals and learning style.',
    duration: '3–6 months',
    level: 'Beginner friendly',
    levelKind: 'beginner',
    outcome: 'Certificate',
    skills: ['Figma', 'UX Research', 'UI Design', 'Prototyping'],
    careerOutcomes: [
      'UI Designer',
      'UX Designer',
      'Product Designer',
      'Freelance Designer',
    ],
  },
  'frontend-development': {
    id: 'frontend-development',
    title: 'Frontend Development Path',
    emoji: '💻',
    icon: 'code',
    description:
      'Based on your interest in creativity and visual thinking, this path is a strong fit for your goals and learning style.',
    duration: '3–6 months',
    level: 'Beginner friendly',
    levelKind: 'beginner',
    outcome: 'Certificate',
    skills: ['HTML/CSS', 'JavaScript', 'React', 'TypeScript'],
    careerOutcomes: [
      'Freelance Developer',
      'React Developer',
      'Web Developer',
      'Frontend Developer',
    ],
  },
  'ai-automation': {
    id: 'ai-automation',
    title: 'AI & Automation Path',
    emoji: '🤖',
    icon: 'brain',
    description: 'Work with cutting-edge AI and automation tools',
    duration: '3–6 months',
    level: 'Some basics required',
    levelKind: 'foundational',
    outcome: 'Certificate',
    skills: ['Python', 'AI Tools', 'Automation', 'Data Analysis'],
    careerOutcomes: [
      'ML Engineer',
      'Data Analyst',
      'Automation Engineer',
      'AI Specialist',
    ],
  },
  'product-management': {
    id: 'product-management',
    title: 'Product Management Path',
    emoji: '📊',
    icon: 'book',
    description:
      'Your organizational skills and strategic thinking make you well-suited for managing digital products.',
    duration: '3–6 months',
    level: 'Some basics required',
    levelKind: 'foundational',
    outcome: 'Certificate',
    skills: ['Product Strategy', 'User Research', 'User Research', 'Analytics'],
    careerOutcomes: [
      'Product Manager',
      'Product Owner',
      'Strategy Lead',
      'Startup Founder',
    ],
  },
}

const pathOrder: readonly StudentLearningPathId[] = [
  'ui-ux-design',
  'frontend-development',
  'ai-automation',
  'product-management',
]

const interestPath: Partial<
  Record<StudentInterest, StudentLearningPathId>
> = {
  design: 'ui-ux-design',
  coding: 'frontend-development',
  ai: 'ai-automation',
  product: 'product-management',
}

const methodPath: Record<LearningMethod, StudentLearningPathId> = {
  visual: 'ui-ux-design',
  'hands-on': 'frontend-development',
  structured: 'product-management',
  mentorship: 'ai-automation',
}

export function hasCompleteStudentAssessmentAnswers(
  answers: StudentAssessmentAnswers,
): answers is CompletedStudentAssessmentAnswers {
  return (
    answers.interest !== null &&
    answers.preferredWork !== null &&
    answers.experience !== null &&
    answers.goal !== null &&
    answers.learningMethod !== null &&
    answers.weeklyAvailability !== null
  )
}

export function recommendStudentLearningPath(
  answers: CompletedStudentAssessmentAnswers,
): StudentAssessmentRecommendation {
  const scores: Record<StudentLearningPathId, number> = {
    'ui-ux-design': 0,
    'frontend-development': 0,
    'ai-automation': 0,
    'product-management': 0,
  }

  const addPoints = (pathId: StudentLearningPathId, points: number) => {
    scores[pathId] += points
  }

  const interestMatch = interestPath[answers.interest]
  if (interestMatch) addPoints(interestMatch, 6)

  switch (answers.preferredWork) {
    case 'creative':
      addPoints('ui-ux-design', 4)
      break
    case 'logic':
      addPoints('frontend-development', 2)
      addPoints('ai-automation', 2)
      break
    case 'systems':
      addPoints('frontend-development', 3)
      addPoints('ai-automation', 1)
      break
    case 'planning':
      addPoints('product-management', 4)
      break
  }

  switch (answers.goal) {
    case 'tech-job':
      addPoints('frontend-development', 3)
      addPoints('ui-ux-design', 2)
      addPoints('ai-automation', 2)
      addPoints('product-management', 2)
      break
    case 'freelancing':
      addPoints('ui-ux-design', 2)
      addPoints('frontend-development', 2)
      addPoints('ai-automation', 1)
      addPoints('product-management', 1)
      break
    case 'startup':
      addPoints('product-management', 3)
      addPoints('frontend-development', 1)
      addPoints('ai-automation', 1)
      addPoints('ui-ux-design', 1)
      break
    case 'new-skills':
      pathOrder.forEach((pathId) => addPoints(pathId, 1))
      break
  }

  const isBeginnerExperience =
    answers.experience === 'beginner' ||
    answers.experience === 'career-switcher'
  const preferredLevelKind = isBeginnerExperience
    ? 'beginner'
    : 'foundational'
  pathOrder.forEach((pathId) => {
    if (studentLearningPaths[pathId].levelKind === preferredLevelKind) {
      addPoints(pathId, 1)
    }
  })

  addPoints(methodPath[answers.learningMethod], 1)

  if (answers.weeklyAvailability === '2-5') {
    addPoints('ui-ux-design', 1)
    addPoints('frontend-development', 1)
  } else if (answers.weeklyAvailability === '10+') {
    addPoints('ai-automation', 1)
    addPoints('product-management', 1)
  }

  const path = pathOrder.reduce((best, candidate) =>
    scores[candidate] > scores[best] ? candidate : best,
  )
  const experienceLabels: Record<ExperienceLevel, string> = {
    beginner: 'complete beginner',
    basic: 'basic understanding',
    'some-experience': 'some experience',
    'career-switcher': 'career-switching',
  }
  const methodLabels: Record<LearningMethod, string> = {
    visual: 'visual learning',
    'hands-on': 'hands-on practice',
    structured: 'structured lessons',
    mentorship: 'guided mentorship',
  }

  return {
    path: studentLearningPaths[path],
    score: scores[path],
    personalization: `We'll tailor your study pace to your ${experienceLabels[answers.experience]} experience, your preference for ${methodLabels[answers.learningMethod]}, and ${answers.weeklyAvailability} hours each week.`,
  }
}

export interface AssessmentOption<Value extends string = string> {
  value: Value
  label: string
  icon?: 'palette' | 'brain' | 'code' | 'briefcase' | 'lightbulb'
}

export const studentAssessmentOptions = {
  interests: [
    { value: 'design', label: 'Designing apps & websites', icon: 'palette' },
    { value: 'coding', label: 'Building software & coding', icon: 'code' },
    { value: 'ai', label: 'Working with AI tools', icon: 'brain' },
    { value: 'product', label: 'Managing digital products', icon: 'briefcase' },
    { value: 'exploring', label: 'Still exploring', icon: 'lightbulb' },
  ] satisfies readonly AssessmentOption<StudentInterest>[],
  work: [
    { value: 'creative', label: 'Creative visual work', icon: 'palette' },
    { value: 'logic', label: 'Problem solving with logic', icon: 'brain' },
    { value: 'systems', label: 'Building systems & tools', icon: 'code' },
    { value: 'planning', label: 'Organizing and planning', icon: 'briefcase' },
  ] satisfies readonly AssessmentOption<PreferredWork>[],
  experience: [
    { value: 'beginner', label: 'Complete beginner' },
    { value: 'basic', label: 'Basic understanding' },
    { value: 'some-experience', label: 'Some experience' },
    { value: 'career-switcher', label: 'Switching careers' },
  ] satisfies readonly AssessmentOption<ExperienceLevel>[],
  goals: [
    { value: 'tech-job', label: 'Get a tech job' },
    { value: 'freelancing', label: 'Start freelancing' },
    { value: 'startup', label: 'Build a startup' },
    { value: 'new-skills', label: 'Learn new skills' },
  ] satisfies readonly AssessmentOption<LearningGoal>[],
  methods: [
    { value: 'visual', label: 'Visual learning' },
    { value: 'hands-on', label: 'Hands-on practice' },
    { value: 'structured', label: 'Structured lessons' },
    { value: 'mentorship', label: 'Guided mentorship' },
  ] satisfies readonly AssessmentOption<LearningMethod>[],
  availability: [
    { value: '2-5', label: '2–5 hours' },
    { value: '5-10', label: '5–10 hours' },
    { value: '10+', label: '10+ hours' },
  ] satisfies readonly AssessmentOption<WeeklyAvailability>[],
} as const

export type StudentAssessmentQuestion = {
  [Field in keyof StudentAssessmentAnswers]: {
    field: Field
    title: string
    icon: 'lightbulb' | 'target' | 'book' | 'clock'
    options: readonly AssessmentOption<
      NonNullable<StudentAssessmentAnswers[Field]>
    >[]
  }
}[keyof StudentAssessmentAnswers]

export const studentAssessmentQuestions = [
  {
    field: 'interest',
    title: 'What interests you most?',
    icon: 'lightbulb',
    options: studentAssessmentOptions.interests,
  },
  {
    field: 'preferredWork',
    title: 'What type of work excites you most?',
    icon: 'target',
    options: studentAssessmentOptions.work,
  },
  {
    field: 'experience',
    title: 'What is your experience level?',
    icon: 'book',
    options: studentAssessmentOptions.experience,
  },
  {
    field: 'goal',
    title: 'What is your main goal?',
    icon: 'target',
    options: studentAssessmentOptions.goals,
  },
  {
    field: 'learningMethod',
    title: 'How do you prefer to learn?',
    icon: 'book',
    options: studentAssessmentOptions.methods,
  },
  {
    field: 'weeklyAvailability',
    title: 'How much time can you commit weekly?',
    icon: 'clock',
    options: studentAssessmentOptions.availability,
  },
] as const satisfies readonly StudentAssessmentQuestion[]

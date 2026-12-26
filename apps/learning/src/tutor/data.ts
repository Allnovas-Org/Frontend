import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  BookOpen,
  CircleDollarSign,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Star,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'

export interface TutorNavigationItem {
  label: string
  to: string
  icon: LucideIcon
}

export interface TutorCourse {
  id: string
  title: string
  category: string
  status: 'Published' | 'Under Review' | 'Draft'
  students: number
  lessons: number
  price: number
  rating: number
  completion: number
}

export interface TutorStudent {
  id: string
  name: string
  email: string
  course: string
  progress: number
  lastActive: string
  status: 'Active' | 'At Risk' | 'Completed'
}

export interface TutorSubmission {
  id: string
  student: string
  assignment: string
  course: string
  submitted: string
  status: 'Pending Review' | 'Approved' | 'Revision Requested'
  score: number | null
}

export const tutorNavigation: TutorNavigationItem[] = [
  { label: 'Dashboard', to: '/tutor/dashboard', icon: LayoutDashboard },
  { label: 'Courses', to: '/tutor/courses', icon: BookOpen },
  { label: 'Learning path', to: '/tutor/paths', icon: GraduationCap },
  { label: 'Students', to: '/tutor/students', icon: Users },
  { label: 'Assessments', to: '/tutor/assessments', icon: BarChart3 },
  { label: 'Message', to: '/tutor/messages', icon: MessageCircle },
  { label: 'Community', to: '/tutor/community', icon: Users },
  { label: 'Reviews', to: '/tutor/reviews', icon: Star },
  { label: 'Earnings', to: '/tutor/earnings', icon: CircleDollarSign },
  { label: 'Withdrawals', to: '/tutor/withdrawals', icon: Wallet },
]

export const tutorAccountNavigation: TutorNavigationItem[] = [
  { label: 'Profile', to: '/tutor/profile', icon: UserRound },
  { label: 'Settings', to: '/tutor/settings', icon: Settings },
]

export const tutorCourses: TutorCourse[] = [
  {
    id: 'uiux-foundations',
    title: 'Introduction to UI/UX Design',
    category: 'Design',
    status: 'Published',
    students: 214,
    lessons: 8,
    price: 128400,
    rating: 4.8,
    completion: 76,
  },
  {
    id: 'javascript-basics',
    title: 'JavaScript Basics',
    category: 'Development',
    status: 'Under Review',
    students: 180,
    lessons: 10,
    price: 150000,
    rating: 4.7,
    completion: 81,
  },
  {
    id: 'figma-mastery',
    title: 'Figma Mastery',
    category: 'Design',
    status: 'Draft',
    students: 0,
    lessons: 6,
    price: 95000,
    rating: 4.9,
    completion: 0,
  },
]

export const tutorStudents: TutorStudent[] = [
  { id: 'sarah', name: 'Sarah Johnson', email: 'sarah.j@email.com', course: 'UI/UX Fundamentals', progress: 42, lastActive: '5 min ago', status: 'At Risk' },
  { id: 'james', name: 'James Bond', email: 'james.bond@mail.co.uk', course: 'Influencer Manager', progress: 78, lastActive: '10 min ago', status: 'Active' },
  { id: 'tony', name: 'Tony Stark', email: 'tony.stark@industries.com', course: 'Tech Innovator', progress: 100, lastActive: '15 min ago', status: 'Completed' },
  { id: 'peter', name: 'Peter Parker', email: 'peter.parker@dailybugle.com', course: 'Photographer', progress: 65, lastActive: '20 min ago', status: 'Active' },
  { id: 'natasha', name: 'Natasha Romanoff', email: 'natasha.romanoff@shield.com', course: 'Intelligence Officer', progress: 22, lastActive: '1 hour ago', status: 'At Risk' },
]

export const tutorSubmissions: TutorSubmission[] = [
  { id: 'ux-research', student: 'Sarah Johnson', assignment: 'UX Research Case Study', course: 'UI/UX Fundamentals', submitted: 'Today, 10:32 AM', status: 'Pending Review', score: null },
  { id: 'design-systems', student: 'Michael Kim', assignment: 'Design Systems', course: 'Figma Mastery', submitted: 'Today, 09:15 AM', status: 'Approved', score: 92 },
  { id: 'cloud-strategy', student: 'Satya Nadella', assignment: 'Cloud Strategy Meeting', course: 'Azure Updates', submitted: 'Yesterday', status: 'Revision Requested', score: 68 },
  { id: 'product-roadmap', student: 'Elon Musk', assignment: 'Product Roadmap Review', course: 'Product Design', submitted: 'Yesterday', status: 'Pending Review', score: null },
]

export const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString('en-NG')}`

export type CourseStatus =
  | "Draft"
  | "Pending Review"
  | "Published"
  | "Rejected"
  | "Archived";

export type TutorStatus = "Verified" | "Pending" | "Rejected" | "Corrections required" | "Approved";
export type ReviewStatus = "Pending" | "Approved" | "Rejected";

export type Course = {
  id: string;
  name: string;
  tutorId: string;
  category: string;
  enrollments: number | null;
  price: number | null;
  status: CourseStatus;
  updated: string;
  description: string;
  duration: string;
};

export type Tutor = {
  id: string;
  name: string;
  email: string;
  specialty: string;
  courses: number | null;
  students: number | null;
  status: TutorStatus;
  active: boolean | null;
  bio: string;
};

export type CourseReview = {
  id: string;
  courseId: string;
  learner: string;
  rating: number;
  comment: string;
  date: string;
  status: ReviewStatus;
};

export const courseCategories = [
  "Development",
  "Design",
  "Data",
  "Business",
  "Marketing",
];

export const initialTutors: Tutor[] = [
  {
    id: "tutor-1",
    name: "Jordan Ellis",
    email: "jordan.ellis@example.test",
    specialty: "Frontend Development",
    courses: 2,
    students: 306,
    status: "Verified",
    active: true,
    bio: "Fictional instructor focused on practical web development and accessible interfaces.",
  },
  {
    id: "tutor-2",
    name: "Riley Morgan",
    email: "riley.morgan@example.test",
    specialty: "Product Design",
    courses: 1,
    students: 268,
    status: "Verified",
    active: true,
    bio: "Fictional product designer teaching research-led design and prototyping.",
  },
  {
    id: "tutor-3",
    name: "Casey Parker",
    email: "casey.parker@example.test",
    specialty: "Data Analytics",
    courses: 1,
    students: 0,
    status: "Pending",
    active: false,
    bio: "Fictional analyst introducing learners to data storytelling and dashboards.",
  },
  {
    id: "tutor-4",
    name: "Avery Quinn",
    email: "avery.quinn@example.test",
    specialty: "Digital Marketing",
    courses: 2,
    students: 134,
    status: "Verified",
    active: true,
    bio: "Fictional marketing instructor with a practical, project-based curriculum.",
  },
  {
    id: "tutor-5",
    name: "Taylor Reed",
    email: "taylor.reed@example.test",
    specialty: "Business Strategy",
    courses: 1,
    students: 0,
    status: "Pending",
    active: false,
    bio: "Fictional tutor applicant awaiting preview verification.",
  },
];

export const initialCourses: Course[] = [
  {
    id: "course-1",
    name: "Modern Frontend Development",
    tutorId: "tutor-1",
    category: "Development",
    enrollments: 248,
    price: 89,
    status: "Published",
    updated: "2026-11-18",
    description: "Build responsive interfaces with modern HTML, CSS, TypeScript, and React.",
    duration: "8 weeks",
  },
  {
    id: "course-2",
    name: "UI Design Foundations",
    tutorId: "tutor-2",
    category: "Design",
    enrollments: 176,
    price: 75,
    status: "Published",
    updated: "2026-11-12",
    description: "Learn visual hierarchy, accessible components, and design systems.",
    duration: "6 weeks",
  },
  {
    id: "course-3",
    name: "Analytics with Real Projects",
    tutorId: "tutor-3",
    category: "Data",
    enrollments: 0,
    price: 95,
    status: "Pending Review",
    updated: "2026-12-03",
    description: "Explore data cleaning, analysis, and clear reporting through projects.",
    duration: "7 weeks",
  },
  {
    id: "course-4",
    name: "Product Design Portfolio",
    tutorId: "tutor-2",
    category: "Design",
    enrollments: 92,
    price: 110,
    status: "Published",
    updated: "2026-10-28",
    description: "Create a thoughtful portfolio and present your design decisions.",
    duration: "5 weeks",
  },
  {
    id: "course-5",
    name: "Digital Marketing Essentials",
    tutorId: "tutor-4",
    category: "Marketing",
    enrollments: 134,
    price: 69,
    status: "Published",
    updated: "2026-11-24",
    description: "Plan campaigns, define audiences, and interpret performance measures.",
    duration: "6 weeks",
  },
  {
    id: "course-6",
    name: "Building a Business Plan",
    tutorId: "tutor-5",
    category: "Business",
    enrollments: 0,
    price: 59,
    status: "Draft",
    updated: "2026-12-01",
    description: "A practical framework for shaping and validating a business idea.",
    duration: "4 weeks",
  },
  {
    id: "course-7",
    name: "Introduction to Web Accessibility",
    tutorId: "tutor-1",
    category: "Development",
    enrollments: 58,
    price: 49,
    status: "Archived",
    updated: "2026-09-11",
    description: "Understand inclusive design principles and accessibility testing.",
    duration: "3 weeks",
  },
  {
    id: "course-8",
    name: "Brand Strategy Workshop",
    tutorId: "tutor-4",
    category: "Marketing",
    enrollments: 0,
    price: 79,
    status: "Rejected",
    updated: "2026-11-29",
    description: "A workshop on positioning, messaging, and consistent brand systems.",
    duration: "4 weeks",
  },
];

export const initialCourseReviews: CourseReview[] = [
  {
    id: "review-1",
    courseId: "course-1",
    learner: "Mika Lane",
    rating: 5,
    comment: "Clear examples and a helpful sequence of practical exercises.",
    date: "2026-12-10",
    status: "Pending",
  },
  {
    id: "review-2",
    courseId: "course-2",
    learner: "Sam River",
    rating: 4,
    comment: "The design system module made the process easy to follow.",
    date: "2026-12-08",
    status: "Pending",
  },
  {
    id: "review-3",
    courseId: "course-5",
    learner: "Robin Hart",
    rating: 5,
    comment: "Useful campaign examples and concise lessons.",
    date: "2026-12-05",
    status: "Approved",
  },
];

export interface JobBadge {
  type: string;
  value: string;
}

export interface Job {
  clientProfileId?: string | null;
  externalOpportunity?: import("../services/jobs.service").ExternalOpportunity;
  qualifications?: string[];
  responsibilities?: string | string[];
  skills?: string[];
  id: string;
  logo: string;
  company: string;
  position: string;
  applicants: number | null;
  badges: JobBadge[];
  description: string;
  price: string;
  postedDate: number;
  posted: string;
  founded?: string;
  location?: string;
  rating?: number;
  reviewCount?: number;
  amountBudget?: string;
  deliveryPeriod?: string;
  services?: string[];
  experience?: string;
  budget?: string;
  currency?: string;
  delivery?: string;
  about?: string;
  hearted?: boolean;
  applied?: boolean;
  category?: string;
  subcategory?: string;
}

export interface Step {
  id: number;
  label: string;
}

export interface WorkExperience {
  jobTitle: string;
  company: string;
  stillWorking: boolean;
  jobDescription: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
}

export interface Seller {
  gigTitle: string;
  name: string;
  avatarUrl: string;
  isAvailable: boolean;
  recommendations: number;
}

export interface PricingTier {
  name: string;
  deliveryTime: string;
  plugins: boolean;
  pages: string;
  responsive: boolean;
  revisions: number;
  designSystem: boolean;
  mockup: boolean;
  price: number;
}

export interface GigDetailsData {
  description: string;
  tools: string[];
  pricing: PricingTier[];
}

export interface RatingBreakdown {
  label: string;
  score: number;
}

export interface CatalogueItem {
  id: string;
  image: string;
  title: string;
  deliveryTime: string;
  price: number;
  author: {
    name: string;
    avatar: string;
    rating: number;
    reviewsCount: number;
    isTopRated: boolean;
  };
}

export interface PortfolioItem {
  id: string;
  title: string;
  image: string;
}

export type TabType = "Profile" | "Portfolio" | "Catalogue" | "Review";

export interface TipItem {
  id: number;
  text: string;
}

export interface TabContent {
  title: string;
  tips: TipItem[];
}

export interface Service {
  id: string;
  image: string;
  title: string;
  deliveryTime: string;
  price: number | string | null;
}
export interface FAQ {
  question: string;
  answer: string;
}

export interface ProjectData {
  title: string;
  description: string;
  skills: string[];
  publishDate: string;
  link: string;
  author: string;
  images: {
    dashboard: string;
    gig: string;
    others: string[];
    dashboardTitle?: string;
    gigTitle?: string;
  };
}

export interface RatingStat {
  stars: number;
  percentage: number;
}

export interface Review {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  package: string;
  date: string;
  comment: string;
  response?: string;
}

export type StepId =
  | "basic"
  | "pricing"
  | "description"
  | "requirements"
  | "gallery"
  | "publish";

export interface CatalogueData {
  serviceTitle: string;
  category: string;
  subCategory: string;
  serviceType: "one-time" | "over-time";
  pricing: {
    basic: PricingTier;
    standard: PricingTier;
    premium: PricingTier;
  };
  faqs: Array<{ question: string; answer: string }>;
}

export interface PricingTier {
  deliveryTime: string;
  // pages: number;
  revisions: number;
  features: string[];
  price: number;
}

export interface ArticleCategory {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  icon?: string;
}

export interface ArticleSection {
  id: string;
  title: string;
  content: string;
  subsections?: ArticleSubsection[];
}

export interface ArticleSubsection {
  title: string;
  content: string;
}

export interface Article {
  id: string;
  title: string;
  readTime: number;
  author: string;
  description?: string;
  image?: string;
  category: string;
  publishedDate?: Date;
  sections?: ArticleSection[];
  content?: string;
  sidebarItems?: SidebarItem[];
}

export interface SidebarItem {
  id: string;
  label: string;
}

export interface HelpCategory {
  id: string;
  title: string;
  description: string;
  articleCount: number;
}

//Projects

export type ProjectStatus = "Active" | "On hold" | "Completed";

export type ProjectCategory =
  | "Web Development"
  | "Mobile App Development"
  | "Writing & Translation"
  | "Social Media Design & Management"
  | "Presentation Design"
  | "Video Editing &Animation";

export interface ClientInfo {
  country?: string;
  city?: string;
  localTime?: string;
  rating?: number;
  reviews?: number;
  jobsPosted?: number;
  hireRate?: string;
  openJobs?: number;
  identityVerified?: boolean;
  paymentVerified?: boolean;
  phoneVerified?: boolean;
}

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  budget: number;
  budgetType?: string;
  experienceLevel: string;
  freelancersNeeded: number;
  duration: string;
  applications: number;
  status: ProjectStatus;
  categories: ProjectCategory[];
  postedAt: string;
  skills: string[];
  location?: string;
  qualifications: string[];
  responsibilities?: string | string[];
  client: ClientInfo;
}

export type ProjectTab = "overview" | "applications" | "hire";

export type ApplicationStatus =
  | "all"
  | "shortlisted"
  | "interviewed"
  | "messaged"
  | "hired";

export interface Candidate {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  country: string;
  rating: number;
  hourlyRate: number;
  successRate: number;
  completedJobs: number;
  totalHours: number;
  earned: string;
  skills: string[];
  coverLetter: string;
  bestMatch?: boolean;
  hired?: boolean;
  appliedAt: string;
  status: ApplicationStatus;
}

export type OfferType = "fixed" | "milestone";

// export interface Milestone {
//   id: string;
//   title: string;
//   amount: number;
//   dueDate: string;
//   description: string;
// }

// types/payment.ts

export type PaymentMethod = "card" | "bank" | "usdt";

export interface Milestone {
  id: string;
  title: string;
  amount: number;
  duration: string;
  description?: string;
}

export interface OfferSummary {
  projectTitle: string;
  freelancerName: string;
  type: "fixed" | "milestone";
  deliverables: string;
  message: string;
  duration: string;
  budget: number;
  milestones: Milestone[];
}

import courseArtwork from "../../assets/learningcourse.png";

export interface LearningCourse {
  id: string;
  title: string;
  category: string;
  level: string;
  instructor: string;
  rating: string;
  reviews: string;
  duration: string;
  lessons: number;
  projects: number;
  price: string;
  progress?: number;
  image: string;
  description: string;
  skills: string[];
}

export const learningCourses: LearningCourse[] = [
  {
    id: "react-mastery",
    title: "React Development Mastery: Build Production Apps",
    category: "Frontend",
    level: "Intermediate",
    instructor: "Adebayo Adeniyi",
    rating: "4.9",
    reviews: "2,340",
    duration: "20+ hours",
    lessons: 47,
    projects: 12,
    price: "₦12,000",
    progress: 45,
    image: courseArtwork,
    description:
      "Master modern React from fundamentals to advanced patterns. Build real-world projects, deploy live apps, and become job-ready with hands-on mentorship and practical skills.",
    skills: ["React", "JavaScript", "HTML & CSS", "Git & GitHub"],
  },
  {
    id: "full-stack-web",
    title: "Full-stack Web Development",
    category: "Web Development",
    level: "Beginner",
    instructor: "Adebayo Adeniyi",
    rating: "4.9",
    reviews: "2,340",
    duration: "30+ hours",
    lessons: 58,
    projects: 15,
    price: "₦18,000",
    image: courseArtwork,
    description:
      "Go from your first HTML tag to deploying a complete web app with practical projects, modern tools, and expert guidance.",
    skills: ["HTML", "CSS", "JavaScript", "APIs"],
  },
  {
    id: "product-design",
    title: "Product Design: From Brief to Prototype",
    category: "Design",
    level: "Beginner",
    instructor: "Adeyemi Aduke",
    rating: "4.8",
    reviews: "1,260",
    duration: "16+ hours",
    lessons: 32,
    projects: 8,
    price: "₦10,000",
    image: courseArtwork,
    description:
      "Build user-centred product design skills through research, interaction design, prototyping, and portfolio-ready projects.",
    skills: ["Figma", "UI Design", "Prototyping", "Research"],
  },
];

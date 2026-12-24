export type Student = {
  id: string;
  name: string;
  email: string;
  path: string;
  progress: number | null;
  status: "Active" | "Inactive";
  joined: string;
};

export type Freelancer = {
  id: string;
  name: string;
  email: string;
  skill: string;
  category: string;
  projects: number | null;
  earning: number | null;
  status: "Active" | "Inactive" | "Busy";
  phone?: string;
  location?: string;
  experience?: string;
  hourlyRate?: number;
  availability?: string;
  skills?: string[];
  bio?: string;
};

export const initialStudents: Student[] = [
  { id: "s1", name: "Ada Field", email: "ada@example.test", path: "Frontend Development", progress: 50, status: "Active", joined: "Apr 3, 2026" },
  { id: "s2", name: "Mika Lane", email: "mika@example.test", path: "Product Design", progress: 32, status: "Active", joined: "Apr 8, 2026" },
  { id: "s3", name: "Sam River", email: "sam@example.test", path: "Data Analytics", progress: 68, status: "Inactive", joined: "May 12, 2026" },
  { id: "s4", name: "Robin Hart", email: "robin@example.test", path: "Frontend Development", progress: 18, status: "Active", joined: "May 20, 2026" },
  { id: "s5", name: "Alex Rowan", email: "alex@example.test", path: "Product Management", progress: 42, status: "Active", joined: "Jun 1, 2026" },
  { id: "s6", name: "Jules Park", email: "jules@example.test", path: "Quality Assurance", progress: 76, status: "Active", joined: "Jun 5, 2026" },
];

export const initialFreelancers: Freelancer[] = [
  { id: "f1", name: "Jordan Vale", email: "jordan@example.test", skill: "Product Designer", category: "Design", projects: 24, earning: 69, status: "Busy" },
  { id: "f2", name: "Taylor Bay", email: "taylor@example.test", skill: "Backend Developer", category: "Development", projects: 12, earning: 150, status: "Inactive" },
  { id: "f3", name: "Avery Brook", email: "avery@example.test", skill: "Web Designer", category: "Design", projects: 18, earning: 85, status: "Active" },
  { id: "f4", name: "Morgan Lake", email: "morgan@example.test", skill: "Content Writer", category: "Content Writing", projects: 10, earning: 50, status: "Active" },
  { id: "f5", name: "Casey Reed", email: "casey@example.test", skill: "Social Media Manager", category: "Social Media Manager", projects: 30, earning: 120, status: "Active" },
  { id: "f6", name: "Riley North", email: "riley@example.test", skill: "QA Tester", category: "QA / Testing", projects: 15, earning: 70, status: "Active" },
];

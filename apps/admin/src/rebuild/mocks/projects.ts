export type Project = {
  id: string;
  title: string;
  description: string;
  owner: string;
  ownerEmail?: string;
  ownerType: "Student" | "Freelancer";
  category: string;
  budget: number;
  deadline: string;
  progress: number;
  status: "Active" | "Completed" | "Rejected";
};

export const initialProjects: Project[] = [
  { id: "p1", title: "E-commerce Website Development", description: "Build a modern e-commerce platform with React and Node.js", owner: "Alex Rowan", ownerType: "Student", category: "Web Development", budget: 2500, deadline: "2026-07-15", progress: 65, status: "Active" },
  { id: "p2", title: "Mobile App UI/UX Design", description: "Design a fitness tracking mobile application", owner: "Jordan Vale", ownerType: "Freelancer", category: "Design", budget: 1800, deadline: "2026-06-25", progress: 40, status: "Active" },
  { id: "p3", title: "Learning Dashboard", description: "Create a dashboard for tracking learning progress", owner: "Mika Lane", ownerType: "Student", category: "Design", budget: 1200, deadline: "2026-08-12", progress: 100, status: "Completed" },
  { id: "p4", title: "Portfolio Website", description: "Build a responsive portfolio website", owner: "Taylor Bay", ownerType: "Freelancer", category: "Web Development", budget: 1500, deadline: "2026-09-10", progress: 25, status: "Active" },
];

import { createContext, useContext, useState, type ReactNode } from "react";
import { initialProjects, type Project } from "../mocks/projects";

type ProjectsContextValue = {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
};
const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsPreview({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState(initialProjects);
  return <ProjectsContext.Provider value={{ projects, setProjects }}>{children}</ProjectsContext.Provider>;
}

export function useProjectsPreview() {
  const context = useContext(ProjectsContext);
  if (!context) throw new Error("Projects preview must be used within ProjectsPreview.");
  return context;
}

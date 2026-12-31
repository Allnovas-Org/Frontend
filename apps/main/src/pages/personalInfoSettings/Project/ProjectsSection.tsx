import { AllnovaSignatureArrow as MoveUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import WorkspaceArtwork from "../WorkspaceArtwork";
import { Layers3, Image as WorkspaceImage, Award } from "lucide-react";
import "../workspace-premium.css";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Pencil, Plus, Search, BriefcaseBusiness } from "lucide-react";
import "./portfolio-workspace.css";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import Pagination from "../../../components/Pagination";
import ProjectModalSteps, { type ProjectFormValues } from "./ProjectModalSteps";
import ProfileModal from "../modals/PersonalInfoEditModal";
import ProjectDetail from "./ProjectDetail";
import { useAuthStore } from "../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../utils/apiError";
import { deletePortfolioProject, getPortfolioImage, getPortfolioProjects, savePortfolioProject, type PortfolioProject } from "../../../services/portfolio.service";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function useProjectImages(project: PortfolioProject, userId: string) {
  const images = useQueries({ queries: (["one", "two"] as const).map((slot) => ({
    queryKey: ["portfolio-image", userId, project.id, slot, project.updated_at],
    queryFn: () => getPortfolioImage(project.id, slot),
    enabled: slot === "one" ? project.has_image_one : project.has_image_two,
    retry: false,
  })) });
  const [urls, setUrls] = useState<[string, string]>(["", ""]);
  const first = images[0].data;
  const second = images[1].data;
  useEffect(() => {
    const one = first ? URL.createObjectURL(first) : "";
    const two = second ? URL.createObjectURL(second) : "";
    setUrls([one, two]);
    return () => { if (one) URL.revokeObjectURL(one); if (two) URL.revokeObjectURL(two); };
  }, [first, second]);
  return { urls, failed: images.some((query) => query.isError) };
}

function ProjectCard({ project, userId, onView }: { project: PortfolioProject; userId: string; onView: () => void }) {
  const { urls, failed } = useProjectImages(project, userId);
  return <article className="nova-portfolio-card">
    <button type="button" className="nova-portfolio-cover" onClick={onView}
      aria-label={`View ${project.title}`}>
      {urls[0] || urls[1] ? (
        <img src={urls[0] || urls[1]} alt={project.title}/>
      ) : (
        <div className="nova-portfolio-placeholder">
          <BriefcaseBusiness size={34} strokeWidth={1.5}/>
          <span>{failed ? "Image unavailable" : "Professional project"}</span>
        </div>
      )}
    </button>
    <div className="nova-portfolio-card-body">
      <h4>{project.title}</h4>
      <p className="nova-portfolio-description">{project.description}</p>
      <div className="nova-portfolio-tags">
        {project.skills.slice(0, 3).map(skill => (
          <span key={skill}>{skill}</span>
        ))}
        {project.skills.length > 3 && (
          <span>+{project.skills.length - 3}</span>
        )}
      </div>
      <button type="button" className="nova-portfolio-view" onClick={onView}>
        View project <MoveUpRight size={15}/>
      </button>
    </div>
  </article>;
}

function ProjectPreview({ project, userId }: { project: PortfolioProject; userId: string }) {
  const { urls, failed } = useProjectImages(project, userId);
  const user = useAuthStore((state) => state.user);
  return <>
    {failed && <p role='alert' className='text-sm text-red-600'>Could not load a project image.</p>}
    <ProjectDetail data={{
      title: project.title, description: project.description, skills: project.skills,
      publishDate: project.created_at.slice(0, 10), link: project.link,
      author: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
      images: { dashboard: urls[0], gig: urls[1], others: [], dashboardTitle: project.image_one_title, gigTitle: project.image_two_title },
    }} />
  </>;
}

function editValues(project: PortfolioProject): ProjectFormValues {
  const [startYear, startMonth] = project.start_date.split("-");
  const [endYear, endMonth] = project.end_date.split("-");
  return {
    title: project.title, description: project.description, startYear, endYear,
    startMonth: months[Number(startMonth) - 1], endMonth: months[Number(endMonth) - 1],
    link: project.link, tags: project.skills,
    images: [
      { title: project.image_one_title, file: null, existing: project.has_image_one, removed: false },
      { title: project.image_two_title, file: null, existing: project.has_image_two, removed: false },
    ],
  };
}

interface ProjectsSectionProps {
  showEdit?: boolean;
  userId: string;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({ userId }) => {
  const queryClient = useQueryClient();
  const projects = useQuery({ queryKey: ["portfolio", userId], queryFn: getPortfolioProjects, retry: false });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const allProjects = projects.data ?? [];
  const term = search.trim().toLowerCase();

  const filtered = allProjects.filter(project =>
    [project.title, project.description, ...project.skills]
      .some(value => value.toLowerCase().includes(term))
  );

  const total = Math.ceil(filtered.length / 6);
  const skillCount = new Set(
    allProjects.flatMap(project =>
      project.skills.map(skill => skill.trim().toLowerCase())
    ).filter(Boolean)
  ).size;

  useEffect(() => {
    setPage(previous => Math.min(previous, Math.max(1, total)));
  }, [total]);

  const save = async (values: ProjectFormValues) => {
    setError("");
    const start = months.indexOf(values.startMonth) + 1;
    const end = months.indexOf(values.endMonth) + 1;
    if (!start || !end || `${values.endYear}-${String(end).padStart(2, "0")}` < `${values.startYear}-${String(start).padStart(2, "0")}`) {
      setError("The end date must not precede the start date.");
      return false;
    }
    const data = new FormData();
    data.append("title", values.title.trim());
    data.append("description", values.description.trim());
    data.append("start_date", `${values.startYear}-${String(start).padStart(2, "0")}-01`);
    data.append("end_date", `${values.endYear}-${String(end).padStart(2, "0")}-01`);
    data.append("skills", JSON.stringify(values.tags));
    data.append("link", values.link.trim());
    values.images.forEach((image, index) => {
      const field = index === 0 ? "image_one" : "image_two";
      data.append(`${field}_title`, image.title.trim());
      if (image.file) data.append(field, image.file);
      else if (image.removed) data.append(`clear_${field}`, "true");
    });
    try {
      await savePortfolioProject(data, editing?.id);
      await queryClient.invalidateQueries({ queryKey: ["portfolio", userId] });
      setNotice("Project saved.");
      return true;
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Could not save your project."));
      return false;
    }
  };

  const remove = async () => {
    if (!selectedProject || deleting || !window.confirm("Delete this project?")) return;
    setDeleting(true);
    setError("");
    try {
      await deletePortfolioProject(selectedProject.id);
      await queryClient.invalidateQueries({ queryKey: ["portfolio", userId] });
      setSelectedProject(null);
      setPage(1);
      setNotice("Project deleted.");
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Could not delete your project."));
    } finally { setDeleting(false); }
  };

  return <section className="nova-portfolio">
    <header className="nova-portfolio-header">
      <div>
        <span className="nova-portfolio-kicker">YOUR PROFESSIONAL WORK</span>
        <h3>My portfolio</h3>
        <p>Showcase your experience through real work.</p>
      </div>
      <button type="button" className="nova-portfolio-primary"
        onClick={() => {
          setEditing(null);
          setError("");
          setOpen(true);
        }}>
        <Plus size={17}/> Add project
      </button>
    </header>

    {projects.isSuccess && (
      <div className="nova-portfolio-metrics nova-workspace-metrics">
        {[
          { label: "Projects", value: allProjects.length, Icon: Layers3, tone: "purple" },
          { label: "With work samples", value: allProjects.filter(
            item => item.has_image_one || item.has_image_two || item.link
          ).length, Icon: WorkspaceImage, tone: "green" },
          { label: "Skills showcased", value: skillCount, Icon: Award, tone: "amber" },
        ].map(({ label, value, Icon, tone }) => (
          <div key={label} className="nova-workspace-metric">
            <span className={`nova-metric-icon nova-tone-${tone}`}>
              <Icon size={19} strokeWidth={1.8}/>
            </span>
            <strong>{value}</strong>
            <span className="nova-metric-label">{label}</span>
          </div>
        ))}
      </div>
    )}

    <label className="nova-portfolio-search">
      <Search size={18}/>
      <input
        aria-label="Search portfolio projects"
        placeholder="Search your projects..."
        value={search}
        onChange={event => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
    </label>
    {projects.isPending && <ContentSkeleton variant="form" label="Loading projects..."/>}
    {projects.isError && <p role='alert'>Could not load projects. <button className='underline' onClick={() => void projects.refetch()}>Retry</button></p>}
    {projects.isSuccess && !allProjects.length && (
      <div className="nova-portfolio-empty nova-workspace-empty">
        <WorkspaceArtwork portfolio/>
        <h4>Let your work speak for itself.</h4>
        <p>Add a project that demonstrates what you can do.
          Professional, personal, academic and volunteer work
          are all welcome.</p>
        <button type="button" className="nova-portfolio-primary"
          onClick={() => {
            setEditing(null);
            setError("");
            setOpen(true);
          }}>
          <Plus size={17}/> Add your first project
        </button>
      </div>
    )}
    {projects.isSuccess && allProjects.length > 0 && !filtered.length && (
      <div className="nova-portfolio-empty nova-workspace-empty">
        <Search size={28}/>
        <h4>No matching projects</h4>
        <button type="button" onClick={() => setSearch("")}>
          Clear search
        </button>
      </div>
    )}
    {error && !open && <p role='alert' className='text-sm text-red-600'>{error}</p>}
    {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
    {open && <ProjectModalSteps key={editing?.id || "new"} open onClose={() => setOpen(false)} initial={editing ? editValues(editing) : undefined} onSave={save} saveError={error} />}
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
      {filtered.slice((page - 1) * 6, page * 6).map((project) =>
        <ProjectCard key={project.id} project={project} userId={userId} onView={() => { setError(""); setSelectedProject(project); }} />)}
    </div>
    <ProfileModal open={!!selectedProject} onClose={() => setSelectedProject(null)} title={selectedProject?.title || ""} className='max-w-6xl'>
      {selectedProject && <>
        <ProjectPreview project={selectedProject} userId={userId} />
        {error && <p role='alert' className='text-sm text-red-600'>{error}</p>}
        {<div className='flex justify-end gap-2 mt-4'>
          <button className='border rounded-lg px-4 py-2' onClick={() => { setEditing(selectedProject); setSelectedProject(null); setError(""); setOpen(true); }}><span className='inline-flex items-center gap-2'><Pencil size={14}/> Edit project</span></button>
          <button className='border rounded-lg px-4 py-2' disabled={deleting} onClick={() => void remove()}>{deleting ? "Deleting..." : "Delete"}</button>
        </div>}
      </>}
    </ProfileModal>
    {total > 1 && <div className='flex justify-end mt-4'><Pagination current={page} total={total} onPageChange={setPage} /></div>}
  </section>;
};

export default ProjectsSection;

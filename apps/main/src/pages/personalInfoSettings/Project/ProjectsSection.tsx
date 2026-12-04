import React, { useEffect, useState } from "react";
import { Pencil, MoveUpRight } from "lucide-react";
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
  return <div className='relative group rounded-lg overflow-hidden shadow-md'>
    {urls[0] ? <img src={urls[0]} alt={project.title} className='w-full h-72 object-cover' /> :
      <div className='w-full h-72 bg-gray-100 flex items-center justify-center'>{failed ? "Image unavailable" : project.title}</div>}
    <div className='absolute inset-0 bg-black bg-opacity-10 opacity-0 group-hover:opacity-35 transition'></div>
    <button className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition bg-black text-gray-lighter font-semibold text-sm gap-2 flex items-center px-8 py-2 rounded-lg shadow-lg' style={{ zIndex: 2 }} onClick={onView}>
      View <MoveUpRight className='w-4 h-4' />
    </button>
  </div>;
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

const ProjectsSection: React.FC<ProjectsSectionProps> = ({ showEdit, userId }) => {
  const queryClient = useQueryClient();
  const projects = useQuery({ queryKey: ["portfolio", userId], queryFn: getPortfolioProjects, retry: false });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const total = Math.ceil((projects.data?.length || 0) / 6);

  const save = async (values: ProjectFormValues) => {
    setError("");
    const start = months.indexOf(values.startMonth) + 1;
    const end = months.indexOf(values.endMonth) + 1;
    if (!start || !end || `${values.endYear}-${String(end).padStart(2, "0")}` < `${values.startYear}-${String(start).padStart(2, "0")}`) {
      setError("The end date must not precede the start date.");
      return false;
    }
    const data = new FormData();
    data.append("title", values.title);
    data.append("description", values.description);
    data.append("start_date", `${values.startYear}-${String(start).padStart(2, "0")}-01`);
    data.append("end_date", `${values.endYear}-${String(end).padStart(2, "0")}-01`);
    data.append("skills", JSON.stringify(values.tags));
    data.append("link", values.link);
    values.images.forEach((image, index) => {
      const field = index === 0 ? "image_one" : "image_two";
      data.append(`${field}_title`, image.title);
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

  return <div>
    <div className='flex items-center justify-between mb-4'>
      <div><h3 className='text-base font-semibold text-gray-darker'>Project</h3></div>
      {showEdit && <button className='bg-white rounded-full p-1 shadow hover:bg-gray-100 transition' onClick={() => { setEditing(null); setError(""); setOpen(true); }}>
        <span className='sr-only'>Edit Projects</span><Pencil className='w-4 h-4 text-gray-600' />
      </button>}
    </div>
    {projects.isPending && <p role='status'>Loading projects...</p>}
    {projects.isError && <p role='alert'>Could not load projects. <button className='underline' onClick={() => void projects.refetch()}>Retry</button></p>}
    {!projects.isPending && !projects.isError && projects.data?.length === 0 && <p className='text-sm text-gray-500'>No portfolio projects yet.</p>}
    {error && !open && <p role='alert' className='text-sm text-red-600'>{error}</p>}
    {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
    {open && <ProjectModalSteps key={editing?.id || "new"} open onClose={() => setOpen(false)} initial={editing ? editValues(editing) : undefined} onSave={save} saveError={error} />}
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
      {projects.data?.slice((page - 1) * 6, page * 6).map((project) =>
        <ProjectCard key={project.id} project={project} userId={userId} onView={() => { setError(""); setSelectedProject(project); }} />)}
    </div>
    <ProfileModal open={!!selectedProject} onClose={() => setSelectedProject(null)} title={selectedProject?.title || ""} className='max-w-6xl'>
      {selectedProject && <>
        <ProjectPreview project={selectedProject} userId={userId} />
        {error && <p role='alert' className='text-sm text-red-600'>{error}</p>}
        {showEdit && <div className='flex justify-end gap-2 mt-4'>
          <button className='border rounded-lg px-4 py-2' onClick={() => { setEditing(selectedProject); setSelectedProject(null); setError(""); setOpen(true); }}>Edit</button>
          <button className='border rounded-lg px-4 py-2' disabled={deleting} onClick={() => void remove()}>{deleting ? "Deleting..." : "Delete"}</button>
        </div>}
      </>}
    </ProfileModal>
    {total > 1 && <div className='flex justify-end mt-4'><Pagination current={page} total={total} onPageChange={setPage} /></div>}
  </div>;
};

export default ProjectsSection;

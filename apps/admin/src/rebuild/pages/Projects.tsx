import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, Eye, Plus, Tag } from "lucide-react";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";
import { useProjectsPreview } from "../components/ProjectsPreview";
import type { Project } from "../mocks/projects";

const fieldClass = "mt-1 w-full rounded border border-gray-300 bg-white px-3 py-2";

function NewProject({ onClose }: { onClose: () => void }) {
  const { setProjects } = useProjectsPreview();
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const type = data.get("ownerType");
    if (type !== "Student" && type !== "Freelancer") { setError("Select a user type."); return; }
    const description = String(data.get("description")).trim();
    if (!description) { setError("Enter a project description."); return; }
    const project: Project = {
      id: `preview-${Date.now()}`, title: String(data.get("title")).trim(), description,
      owner: String(data.get("owner")).trim(), ownerEmail: String(data.get("email")).trim(), ownerType: type, category: String(data.get("category")).trim(),
      budget: Number(data.get("budget")), deadline: String(data.get("deadline")), progress: 0, status: "Active",
    };
    setProjects((current) => [project, ...current]);
    onClose();
  }
  return <PreviewDialog title="Create New Project" onClose={onClose}>
    <p className="mb-4 text-xs text-gray-500">Add a project to this preview only. Nothing is sent to the server.</p>
    <form onSubmit={submit} className="max-h-[70vh] space-y-3 overflow-y-auto">
      <label className="block">Project Title *<input name="title" required pattern=".*\S.*" className={fieldClass} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>User Type *<select name="ownerType" required defaultValue="" className={fieldClass}><option value="" disabled>Select user type</option><option>Student</option><option>Freelancer</option></select></label>
        <label>Category *<input name="category" required pattern=".*\S.*" className={fieldClass} /></label>
        <label>User Name *<input name="owner" required pattern=".*\S.*" className={fieldClass} /></label>
        <label>User Email *<input name="email" type="email" required className={fieldClass} /></label>
        <label>Budget ($) *<input name="budget" type="number" min="0" step="0.01" required className={fieldClass} /></label>
      </div>
      <label className="block">Deadline *<input name="deadline" type="date" required className={fieldClass} /></label>
      <label className="block">Description *<textarea name="description" required className={fieldClass} rows={3} /></label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded border border-gray-300 px-4 py-2">Cancel</button><button type="submit" className="rounded bg-purple-700 px-4 py-2 text-white">Create in preview</button></div>
    </form>
  </PreviewDialog>;
}

export default function Projects() {
  const { projects } = useProjectsPreview();
  const [kind, setKind] = useState<"All" | "Student" | "Freelancer">("All");
  const [status, setStatus] = useState("All");
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    if (params.get("create") === "1") {
      setCreating(false);
      const next = new URLSearchParams(params);
      next.delete("create");
      setParams(next, { replace: true });
    }
  }, [params, setParams]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Default");
  const visible = projects.filter((project) => (kind === "All" || project.ownerType === kind) && (status === "All" || project.status === status) &&
    `${project.title} ${project.owner} ${project.category}`.toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a, b) => {
    if (sort === "Name") return a.title.localeCompare(b.title);
    if (sort === "Budget") return b.budget - a.budget;
    if (sort === "Deadline") return a.deadline.localeCompare(b.deadline);
    if (sort === "Progress") return b.progress - a.progress;
    return 0;
  });
  return <section className="text-sm text-[#160b21]">
    <p role="status" className="mb-4 text-xs text-gray-500">Project directory is unavailable in the inspected backend. Project creation and editing are disabled until the admin project API is implemented.</p>
    <div className="flex flex-wrap justify-between gap-4"><div><h1 className="text-xl font-semibold">Projects Management</h1><p className="mt-2 text-gray-500">Manage and monitor all student and freelancer projects</p></div><button type="button" disabled title="Admin project creation unavailable" onClick={() => setCreating(false)} className="flex items-center gap-2 rounded bg-purple-700 px-4 py-2 text-white"><Plus size={18} /> New Project</button></div>
    <div className="my-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap rounded-lg border border-gray-200 bg-gray-50 p-1" role="group" aria-label="Project owner type">
        {(["All", "Student", "Freelancer"] as const).map((value) => <button type="button" key={value} aria-pressed={kind === value} onClick={() => setKind(value)} className={`rounded px-3 py-2 ${kind === value ? "border border-purple-300 bg-white" : "text-gray-500"}`}>{value === "All" ? "All Projects" : `${value}s`} (—)</button>)}
      </div>
      <label className="sr-only" htmlFor="project-status">Filter projects by status</label><select id="project-status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-md border border-gray-200 bg-white px-3 py-2">{["All", "Active", "Completed", "Rejected"].map((item) => <option key={item}>{item}</option>)}</select>
    </div>
    <div className="mb-5 flex flex-wrap gap-3">
      <input aria-label="Search projects" value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder="Search projects..."
        className="rounded-md border border-gray-200 bg-white px-3 py-2" />
      <select aria-label="Sort projects" value={sort}
        onChange={event => setSort(event.target.value)}
        className="rounded-md border border-gray-200 bg-white px-3 py-2">
        {["Default", "Name", "Budget", "Deadline", "Progress"].map(value =>
          <option key={value}>{value}</option>
        )}
      </select>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((project) => <article key={project.id} className="rounded-lg border border-gray-300 bg-white p-4">
      <div className="flex items-center gap-2"><span className="rounded-md bg-purple-700 px-2 py-1 text-xs text-white">{project.status}</span><span className="rounded-md border border-gray-200 px-2 py-1 text-xs">{project.ownerType.toLowerCase()}</span></div>
      <h2 className="mt-7 font-semibold">{project.title}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-gray-500">{project.description}</p>
      <div className="mt-2 flex justify-between text-gray-500"><span>Progress</span><span className="text-gray-900">{project.progress}%</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-300"><div className="h-full bg-purple-700" style={{ width: `${project.progress}%` }} /></div>
      <div className="mt-6 flex items-center gap-2"><Avatar name={project.owner} /><div>{project.owner}<p className="text-xs text-gray-500">Project Owner</p></div></div>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-gray-500"><span>$ {project.budget.toLocaleString()}</span><span className="flex items-center gap-1"><CalendarDays size={15} />{project.deadline}</span></div>
      <p className="mt-3 flex items-center gap-1 text-gray-500"><Tag size={15} />{project.category}</p>
      <Link to={`/admin/projects/${project.id}`} className="mt-7 flex items-center justify-center gap-2 rounded border border-gray-300 py-2"><Eye size={16} /> View Project</Link>
    </article>)}</div>
    {visible.length === 0 && <p className="py-12 text-center text-gray-500">Project records are unavailable.</p>}
    {false && creating && <NewProject onClose={() => setCreating(false)} />}
  </section>;
}

import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import ImportedOpportunities from "../components/ImportedOpportunities";
import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {CalendarDays,Eye,Plus,Tag} from "lucide-react";
import {Avatar} from "../components/PeoplePreview";
import PreviewPagination from "../components/PreviewPagination";
import {liveWorkflow,type LiveProject} from "../data/liveWorkflow";
import {money,date,useWorkflowPage} from "../data/workflowDisplay";
export default function Projects(){
 const [page,setPage]=useState(1),[query,setQuery]=useState(""),[status,setStatus]=useState("All"),[sort,setSort]=useState("Default");
 const {rows,count,loading,error}=useWorkflowPage<LiveProject>("projects",page,query,status);
 const visible=sort==="Name"?[...rows].sort((a,b)=>a.title.localeCompare(b.title)):rows;
  return <section className="text-sm text-[#160b21]">
    <p role="status" className="mb-4 text-xs text-gray-500">Client-posted freelance projects. Student projects and administrative edits are not available.</p>
    <div className="flex flex-wrap justify-between gap-4"><div><h1 className="text-xl font-semibold">Projects Management</h1><p className="mt-2 text-gray-500">Manage and monitor all student and freelancer projects</p></div><button type="button" disabled title="Admin project creation unavailable"  className="flex items-center gap-2 rounded bg-purple-700 px-4 py-2 text-white"><Plus size={18} /> New Project</button></div>
    <div className="my-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap rounded-lg border border-gray-200 bg-gray-50 p-1" role="group" aria-label="Project owner type">
        {(["All", "Student", "Freelancer"] as const).map((value) => <button type="button" key={value} aria-pressed={value === "All"} disabled={value !== "All"} className={`rounded px-3 py-2 ${value === "All" ? "border border-purple-300 bg-white" : "text-gray-500"}`}>{value === "All" ? "All Projects" : `${value}s`} {value === "All" ? `(${count ?? "—"})` : "(—)"}</button>)}
      </div>
      <label className="sr-only" htmlFor="project-status">Filter projects by status</label><AllnovaPremiumSelect id="project-status" value={status} onChange={(event) => {setStatus(event.target.value); setPage(1)}} className="rounded-md border border-gray-200 bg-white px-3 py-2">{["All", "draft", "open", "in_progress", "completed", "cancelled"].map((item) => <option key={item}>{item}</option>)}</AllnovaPremiumSelect>
    </div>
    <div className="mb-5 flex flex-wrap gap-3">
      <input aria-label="Search projects" value={query}
        onChange={event => {setQuery(event.target.value);setPage(1)}}
        placeholder="Search projects..."
        className="rounded-md border border-gray-200 bg-white px-3 py-2" />
      <AllnovaPremiumSelect aria-label="Sort projects" value={sort}
        onChange={event => setSort(event.target.value)}
        className="rounded-md border border-gray-200 bg-white px-3 py-2">
        {["Default", "Name"].map(value =>
          <option key={value}>{value}</option>
        )}
      </AllnovaPremiumSelect>
    </div>
    {error && <p role="alert">{error}</p>}<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((project) => <article key={project.id} className="rounded-lg border border-gray-300 bg-white p-4">
      <div className="flex items-center gap-2"><span className="rounded-md bg-purple-700 px-2 py-1 text-xs text-white">{project.status}</span><span className="rounded-md border border-gray-200 px-2 py-1 text-xs">{"Client"}</span></div>
      <h2 className="mt-7 font-semibold">{project.title}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-gray-500">{project.description}</p>
      <div className="mt-2 flex justify-between text-gray-500"><span>Proposals</span><span className="text-gray-900">{project.proposal_count}</span></div>
      <div className="mt-6 flex items-center gap-2"><Avatar name={project.company_name || project.client_name || "Unavailable"} /><div>{project.company_name || project.client_name || "Unavailable"}<p className="text-xs text-gray-500">Project Owner</p></div></div>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-gray-500"><span>{money(project.budget,project.currency)}</span><span className="flex items-center gap-1"><CalendarDays size={15} />{date(project.created_at)}</span></div>
      <p className="mt-3 flex items-center gap-1 text-gray-500"><Tag size={15} />{project.category}</p>
      <Link to={`/admin/projects/${project.id}`} className="mt-7 flex items-center justify-center gap-2 rounded border border-gray-300 py-2"><Eye size={16} /> View Project</Link>
    </article>)}</div>
    {visible.length === 0 && <p className="py-12 text-center text-gray-500">{loading ? "Loading projects…" : error || "No matching projects."}</p>}
    <PreviewPagination page={page} total={count ?? 0} size={20} onChange={setPage}/>
    <ImportedOpportunities />
  </section>;
}

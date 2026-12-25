import PersonRecordDetails from "../components/PersonRecordDetails";
import {useEffect,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {CalendarDays,Clock,DollarSign,Tag} from "lucide-react";
import {Avatar} from "../components/PeoplePreview";
import {liveWorkflow,type LiveProject} from "../data/liveWorkflow";
import {money,date} from "../data/workflowDisplay";
export default function ProjectDetails(){
 const {id}=useParams();const [project,setProject]=useState<LiveProject|null>(null);const [error,setError]=useState("");
 useEffect(()=>{const c=new AbortController();setProject(null);setError("");if(id)liveWorkflow.project(id,c.signal).then(v=>{if(!c.signal.aborted)setProject(v)}).catch(e=>{if(!c.signal.aborted)setError(String(e))});return ()=>c.abort()},[id]);
 if(!project||project.id!==id)return <section><p role="status">{error||"Loading project…"}</p><Link to="/admin/projects">Back to projects</Link></section>;
  return <section className="text-sm text-[#160b21]">
    <p className="mb-4 text-gray-500">Read-only project details.</p>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><Link to="/admin/projects" className="text-purple-700 hover:underline">Projects Management</Link><h1 className="mt-2 text-xl font-semibold">{project.title}</h1><p className="mt-1 text-gray-500">Project ID: {project.id} <span className="ml-2 rounded bg-purple-700 px-2 py-1 text-xs text-white">{project.status}</span> <span className="ml-1 rounded border border-gray-200 px-2 py-1 text-xs">{"Client"}</span></p></div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled
      className="rounded border border-gray-300 px-4 py-2">Edit</button><button type="button" disabled className="rounded border border-gray-200 px-4 py-2">Approve</button><button type="button" disabled className="rounded border border-gray-200 px-4 py-2">Reject</button></div>
    </div>
    <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-semibold">Project Overview</h2><h3 className="mt-7 font-medium">Description</h3><p className="mt-2 text-gray-500">{project.description}</p><p className="mt-5">Proposals: {project.proposal_count}</p>
          <dl className="mt-5 grid gap-4 border-t border-gray-200 pt-5 sm:grid-cols-2">{[
            { label: "Budget", value: money(project.budget,project.currency), Icon: DollarSign },
            { label: "Created", value: date(project.created_at), Icon: CalendarDays },
            { label: "Category", value: project.category, Icon: Tag },
          ].map(({ label, value, Icon }) => <div key={label} className="flex items-center gap-3"><Icon size={20} className="text-gray-500" /><div><dt className="text-gray-500">{label}</dt><dd>{value}</dd></div></div>)}</dl>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Project operations</h2>
          <p className="mt-2 text-xs text-gray-500">
            Contracts, milestones, deliverables and review records.
          </p>
          <PersonRecordDetails
            key={project.id}
            userId={project.id}
            endpoint="/api/v1/admin/projects/"
            endpointSuffix="/operations/"
            tabs={[
              { key: "contracts", label: "Contracts" },
              { key: "milestones", label: "Milestones" },
              { key: "submissions", label: "Submissions" },
              { key: "attachments", label: "Files" },
              { key: "reviews", label: "Reviews" },
            ]}
          />
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Project Owner</h2><div className="mt-5 flex items-center gap-3"><Avatar name={project.company_name || project.client_name || "Unavailable"} /><div>{project.company_name || project.client_name || "Unavailable"}<p className="text-gray-500">{"Client"}</p></div></div><button type="button" disabled title="Profile integration is not yet available" className="mt-5 w-full rounded border border-gray-200 py-2 text-gray-400">View Profile unavailable</button></div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Recent Activity</h2><p className="mt-4 flex items-center gap-2 text-gray-500"><Clock size={16} /> Updated: {date(project.updated_at)}</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Quick Actions</h2><p className="mt-4 text-gray-500">Messaging, meetings and reports require backend integration.</p></div>
      </div>
    </div>
  </section>;
}

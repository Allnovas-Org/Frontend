import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, CircleCheck, Clock, DollarSign, Tag } from "lucide-react";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";
import { useProjectsPreview } from "../components/ProjectsPreview";

export default function ProjectDetails() {
  const { id } = useParams();
  const { projects, setProjects } = useProjectsPreview();
  const project = projects.find((item) => item.id === id);
  const [action, setAction] = useState<"Approve" | "Reject" | null>(null);

  if (!project) return <section><PreviewNotice /><p>Project not found in this preview.</p><Link className="text-purple-700 underline" to="/admin/projects">Back to projects</Link></section>;
  function confirm() {
    if (!project || !action) return;
    setProjects((current) => current.map((item) => item.id === project.id ? { ...item, status: action === "Approve" ? "Active" : "Rejected" } : item));
    setAction(null);
  }
  return <section className="text-sm text-[#160b21]">
    <PreviewNotice />
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><Link to="/admin/projects" className="text-purple-700 hover:underline">Projects Management</Link><h1 className="mt-2 text-xl font-semibold">{project.title}</h1><p className="mt-1 text-gray-500">Project ID: {project.id} <span className="ml-2 rounded bg-purple-700 px-2 py-1 text-xs text-white">{project.status}</span> <span className="ml-1 rounded border border-gray-200 px-2 py-1 text-xs">{project.ownerType.toLowerCase()}</span></p></div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled title="Editing is not yet available" className="rounded border border-gray-200 px-4 py-2 text-gray-400">Edit unavailable</button><button type="button" onClick={() => setAction("Approve")} className="rounded border border-gray-200 px-4 py-2">Approve</button><button type="button" onClick={() => setAction("Reject")} className="rounded border border-gray-200 px-4 py-2">Reject</button></div>
    </div>
    <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-semibold">Project Overview</h2><h3 className="mt-7 font-medium">Description</h3><p className="mt-2 text-gray-500">{project.description}</p><div className="mt-5 flex justify-between font-medium"><span>Progress</span><span>{project.progress}%</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-300"><div className="h-full bg-[#100018]" style={{ width: `${project.progress}%` }} /></div>
          <dl className="mt-5 grid gap-4 border-t border-gray-200 pt-5 sm:grid-cols-2">{[
            { label: "Budget", value: `$${project.budget.toLocaleString()}`, Icon: DollarSign },
            { label: "Deadline", value: project.deadline, Icon: CalendarDays },
            { label: "Category", value: project.category, Icon: Tag },
          ].map(({ label, value, Icon }) => <div key={label} className="flex items-center gap-3"><Icon size={20} className="text-gray-500" /><div><dt className="text-gray-500">{label}</dt><dd>{value}</dd></div></div>)}</dl>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Milestones &amp; Timeline</h2>{project.id === "p2" ? <ol className="mt-5 space-y-5">{["Requirements Gathering", "Design Phase", "Development", "Testing & QA", "Deployment"].map((item, index) => <li key={item} className="flex items-center gap-3"><CircleCheck size={20} className={index < 2 ? "text-purple-700" : "text-gray-300"} /><span>{item}</span></li>)}</ol> : <p className="mt-4 text-gray-500">No milestones in this preview.</p>}</div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Deliverables &amp; Files</h2><p className="mt-4 text-gray-500">No preview files available.</p></div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Project Owner</h2><div className="mt-5 flex items-center gap-3"><Avatar name={project.owner} /><div>{project.owner}<p className="text-gray-500">{project.ownerType}</p></div></div><button type="button" disabled title="Profile integration is not yet available" className="mt-5 w-full rounded border border-gray-200 py-2 text-gray-400">View Profile unavailable</button></div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Recent Activity</h2><p className="mt-4 flex items-center gap-2 text-gray-500"><Clock size={16} /> No activity in this preview.</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-6"><h2 className="font-medium">Quick Actions</h2><p className="mt-4 text-gray-500">Messaging, meetings and reports require backend integration.</p></div>
      </div>
    </div>
    {action && <PreviewDialog title={`${action} Project`} onClose={() => setAction(null)}><p className="text-gray-600">Change the status of <strong>{project.title}</strong> in this preview? No notification or real administrative action will occur.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setAction(null)} className="rounded border border-gray-300 px-4 py-2">Cancel</button><button type="button" onClick={confirm} className="rounded bg-purple-700 px-4 py-2 text-white">{action} in preview</button></div></PreviewDialog>}
  </section>;
}

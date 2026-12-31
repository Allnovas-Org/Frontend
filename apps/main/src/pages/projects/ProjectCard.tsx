import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import React, { useState } from "react";
import { MoreVertical, Clock, UsersRound, CircleDollarSign, BriefcaseBusiness } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { jobBudget, jobDate, jobDuration, jobStatusLabel, type ClientJob } from "../../services/client-jobs.service";
import JobActionDialog from "./JobActionDialog";

const ProjectCard = ({ project, onActionSuccess }: { project: ClientJob; onActionSuccess: (message: string) => void }) => {
	const [menuOpen, setMenuOpen] = useState(false);
	const [action, setAction] = useState<"cancel" | "delete" | null>(null);
	const navigate = useNavigate();

	return (
		<div className="nova-project-card group">
			<div className="flex items-start justify-between">
				<div className="nova-project-card-title">
					<div className="nova-project-card-icon"><BriefcaseBusiness size={21} /></div><h3 className="font-semibold">{project.title}</h3>
					<span data-status={project.status} className={`nova-project-status inline-block rounded-full px-3 py-0.5 text-xs ${
						project.status === "open" ? "bg-green-100/50 text-green-700"
							: project.status === "in_progress" ? "bg-blue-100/50 text-blue-700"
							: "bg-gray-100/50 text-gray-700"
					}`}>{jobStatusLabel(project.status)}</span>
				</div>
				<div className="nova-project-menu relative">
					<button type="button" aria-label={`Actions for ${project.title}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><MoreVertical size={18} /></button>
					{menuOpen && <div className="nova-project-menu-panel absolute right-0 mt-2 w-56 bg-white z-10">
						<button type="button" className="block w-full px-4 py-1 text-left text-sm hover:bg-gray-50" onClick={() => navigate(`/clients/projects/${encodeURIComponent(project.id)}`)}>View Project Details</button>
						<button type="button" disabled={project.status !== "draft" && project.status !== "open"} title={project.status !== "draft" && project.status !== "open" ? "Only draft and open jobs can be edited" : undefined} onClick={() => navigate(`/clients/edit-job/${encodeURIComponent(project.id)}`)} className="block w-full px-4 py-1 text-left text-sm hover:bg-gray-50 disabled:opacity-50">Edit Project</button>
						<button type="button" onClick={() => navigate(`/clients/post-a-job?reuse=${encodeURIComponent(project.id)}`)} className="block w-full px-4 py-1 text-left text-sm hover:bg-gray-50">Reuse job posting</button>
						{project.status === "open" && <button type="button" onClick={() => { setMenuOpen(false); setAction("cancel"); }} className="block w-full px-4 py-1 text-left text-sm hover:bg-gray-50">Cancel Job Posting</button>}
						{project.status === "draft" && <button type="button" onClick={() => { setMenuOpen(false); setAction("delete"); }} className="block w-full px-4 py-1 text-left text-sm hover:bg-gray-50">Delete draft</button>}
					</div>}
				</div>
			</div>
			<p className="nova-project-description">{project.description}</p>
			<div className="nova-project-meta">
				<span className="flex items-center gap-2"><CircleDollarSign className="w-5 h-5" />{jobBudget(project)}</span>
				<span className="flex gap-2"><Clock className="w-5 h-5" />{jobDuration(project.project_duration)}</span>
				<span className="flex gap-2"><UsersRound className="w-5 h-5" />Applications unavailable</span>
			</div>
			<div className="mt-3 flex flex-wrap gap-2">
				{project.category && <span className="nova-project-category">{project.category}</span>}
			</div>
			<div className="nova-project-footer"><p className="text-xs text-gray-500">{project.status === "draft" ? "Created" : "Posted"} {jobDate(project.published_at || project.created_at)}</p>
                        <button type="button" className="nova-project-view" onClick={() => navigate(`/clients/projects/${encodeURIComponent(project.id)}`)}>
                          View project <ArrowRight size={16} />
                        </button></div>
			{action && <JobActionDialog job={project} action={action} onClose={() => setAction(null)} onSuccess={(completed) => {
				setAction(null);
				onActionSuccess(completed === "cancel" ? "Job posting cancelled." : "Draft deleted.");
			}} />}
		</div>
	);
};

export default ProjectCard;

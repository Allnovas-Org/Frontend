import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CircleX, PencilLine, Plus, Undo2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getClientJob, jobBudget, jobDate, jobDuration, jobStatusLabel } from "../../../services/client-jobs.service";
import { useAuthStore } from "../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../utils/apiError";
import { useJobRateLimit } from "../hook/useJobRateLimit";
import JobActionDialog from "../JobActionDialog";
import { getResponsibilityText } from "../../../utils/jobResponsibilities";
import ClientApplications from "./ClientApplications";

const ProjectDetailsPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const userId = useAuthStore((state) => state.user?.id);
  const navigate = useNavigate();
  const [action, setAction] = useState<"cancel" | "delete" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "applications" | "hire">("overview");
  const job = useQuery({
    queryKey: ["client-job-detail", userId, projectId],
    queryFn: () => {
      if (!projectId) throw new Error("A job ID is required.");
      return getClientJob(projectId);
    },
    enabled: Boolean(userId && projectId),
    staleTime: 60_000,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const limit = useJobRateLimit([job]);
  const failure = job.error && typeof job.error === "object" && "status" in job.error ? job.error.status : undefined;

  if (job.isPending) return <ContentSkeleton variant="list" label="Loading project details..."/>;
  if (job.isError) return <div role='alert' className='mx-auto max-w-6xl px-4 py-20 text-sm text-red-700'>
    {failure === 404 ? "This job was not found or is not available to your account." : getApiErrorMessage(job.error, "Could not load this job.")}
    {failure !== 401 && failure !== 403 && failure !== 404 && <button type='button' className='ml-2 underline' disabled={limit.blocked || job.isFetching} onClick={() => void job.refetch()}>{limit.remaining > 0 ? `Retry in ${limit.remaining}s` : limit.unavailable ? "Retry unavailable" : "Retry"}</button>}
    {" "}<Link to='/clients/projects' className='underline'>My Projects</Link>
  </div>;

  const project = job.data;
  const skills = Array.isArray(project.skills) ? project.skills.filter((skill): skill is string => typeof skill === "string") : [];
  const responsibilities = getResponsibilityText(project.responsibilities);

  return (
    <div className='mx-auto max-w-6xl px-4 pt-24 pb-12'>
      {notice && <div role='status' className='mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800'>{notice} <button type='button' className='ml-2 underline' onClick={() => setNotice(null)}>Dismiss</button></div>}
      <div className='flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-purple-100 bg-[#f8f3fb] p-5 md:p-7'>
        <div>
          <h1 className='text-2xl font-semibold text-[#32133f]'>{project.title}</h1>
          <p className='text-sm text-gray-500'>{jobStatusLabel(project.status)}</p>
        </div>
        <button onClick={() => navigate("/clients/post-a-job")} className='rounded-lg bg-[#650b83] px-4 py-2 text-sm text-white flex items-center'>
          <Plus className='w-4 h-4 mr-1' /> Post New Job
        </button>
      </div>

      <div className='mt-6 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white p-2'>
        <button type='button' onClick={() => setTab("overview")} className={`rounded-lg px-4 py-2 text-sm ${tab === "overview" ? "bg-[#650b83] text-white" : "border border-input text-gray-dark"}`}>Job Post Overview</button>
        <button type='button' disabled={project.status === "draft"} title={project.status === "draft" ? "Available after publishing" : undefined} onClick={() => setTab("applications")} className={`rounded-lg px-4 py-2 text-sm disabled:opacity-50 ${tab === "applications" ? "bg-[#650b83] text-white" : "border border-input text-gray-dark"}`}>Review Applications</button>
        <button type='button' disabled={project.status === "draft"} title={project.status === "draft" ? "Available after publishing" : undefined} onClick={() => setTab("hire")} className={`rounded-lg px-4 py-2 text-sm disabled:opacity-50 ${tab === "hire" ? "bg-[#650b83] text-white" : "border border-input text-gray-dark"}`}>Hire</button>
      </div>
      {tab === "overview" ? <div className='mt-8 grid grid-cols-1 gap-5 lg:grid-cols-4'>
        <div className='lg:col-span-3 space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-7'>
          <div className='flex gap-4 text-sm text-gray-700'>
            <span>{project.status === "draft" ? "Created" : "Posted"} {jobDate(project.published_at || project.created_at)}</span>
          </div>
          <section>
            <h3 className='font-semibold'>Project Description</h3>
            <p className='mt-2 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap'>{project.description || "No description provided."}</p>
          </section>
          {responsibilities && (
            <section>
              <h3 className='font-semibold'>Responsibilities</h3>
              <p className='mt-2 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap'>{responsibilities}</p>
            </section>
          )}
          <section className="rounded-xl border border-purple-100 bg-[#fcf9fd] p-4"><h3 className="font-semibold text-[#650b83]">Expected deliverables</h3>{project.expected_deliverables?.length ? <ul className="mt-3 space-y-2 text-sm text-gray-700">{project.expected_deliverables.map((v,i)=><li key={i} className="flex gap-3"><span className="font-semibold text-[#650b83]">{String(i+1).padStart(2,"0")}</span><span>{v}</span></li>)}</ul> : <p className="mt-2 text-sm text-gray-500">No deliverables specified.</p>}</section>
          <section>
            <h3 className='font-semibold'>Required Skills</h3>
            <div className='mt-2 flex flex-wrap gap-2'>
              {skills.length ? skills.map((skill) => <span key={skill} className='px-3 py-1.5 rounded-full text-xs text-[#650b83] bg-purple-50'>{skill}</span>) : <span className='text-sm text-gray-400'>No skills provided.</span>}
            </div>
          </section>
          <section className='grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#f8f3fb] p-4 text-sm text-gray-700'>
            <p>Budget: {jobBudget(project)}</p>
            <p>Duration: {jobDuration(project.project_duration)}</p>
            {project.category && <p>Category: {project.category}</p>}
            {project.freelancers_needed !== null && <p>Freelancers needed: {project.freelancers_needed}</p>}
          </section>
        </div>
        <aside className='space-y-6 rounded-2xl border border-gray-200 bg-white p-4 self-start'>
          <div className='flex flex-col gap-3 text-sm'>
            <button type='button' disabled={project.status !== "draft" && project.status !== "open"} title={project.status !== "draft" && project.status !== "open" ? "Only draft and open jobs can be edited" : undefined} onClick={() => navigate(`/clients/edit-job/${encodeURIComponent(project.id)}`)} className='flex items-center gap-2 rounded px-3 py-2 text-left text-primary hover:bg-[#650b83]/10 transition disabled:opacity-50'><PencilLine size={16} /> Edit job posting</button>
            <button type='button' onClick={() => navigate(`/clients/post-a-job?reuse=${encodeURIComponent(project.id)}`)} className='flex items-center gap-2 rounded px-3 py-2 text-left text-primary hover:bg-[#650b83]/10 transition'><Undo2 size={16} /> Reuse job posting</button>
            {project.status === "open" && <button type='button' onClick={() => setAction("cancel")} className='flex items-center gap-2 rounded px-3 py-2 text-left text-primary hover:bg-[#650b83]/10 transition'><CircleX size={16} /> Cancel Job Posting</button>}
            {project.status === "draft" && <button type='button' onClick={() => setAction("delete")} className='flex items-center gap-2 rounded px-3 py-2 text-left text-primary hover:bg-[#650b83]/10 transition'><CircleX size={16} /> Delete draft</button>}
          </div>
        </aside>
      </div> : userId && <ClientApplications key={`${userId}:${project.id}:${tab}`} userId={userId} jobId={project.id} tab={tab} isOpen={project.status === "open"} />}
      {action && <JobActionDialog job={project} action={action} onClose={() => setAction(null)} onSuccess={(completed) => {
        setAction(null);
        if (completed === "delete") navigate("/clients/projects", { state: { jobNotice: "Draft deleted." } });
        else setNotice("Job posting cancelled.");
      }} />}
    </div>
  );
};

export default ProjectDetailsPage;

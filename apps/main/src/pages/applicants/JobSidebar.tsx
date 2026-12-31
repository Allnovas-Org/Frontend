import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import { getExternalApplicationUrl } from "./externalOpportunity";
import React, { useContext, useEffect, useState } from "react";
import { SavedJobsContext } from "../../store/SavedJobsContext";
import { DescriptionList } from "./help";
import Badge from "./Badge";
import { Job } from "../../types";
import { getResponsibilityItems, getResponsibilityText } from "../../utils/jobResponsibilities";
import { ArrowLeft, X, Wallet, CalendarDays, Users, FileText, ListChecks, Layers, Heart, BriefcaseBusiness } from "lucide-react";

export interface JobSidebarProps {
  job: Job & { expected_deliverables?: string[] };
  open: boolean;
  onClose: () => void;
  onApplyNow: () => void;
}

const JobSidebar: React.FC<JobSidebarProps> = ({
  job,
  open,
  onClose,
  onApplyNow,
}) => {
  const [visible, setVisible] = useState(open);
  const savedJobsContext = useContext(SavedJobsContext);
  if (!savedJobsContext) {
    throw new Error("SavedJobsContext is not provided");
  }
  const { error, pendingJobId, toggleSavedJob } = savedJobsContext;
  const responsibilityText = getResponsibilityText(job.responsibilities);
  const responsibilityItems = getResponsibilityItems(job.responsibilities);
  const skills = job.skills || [];
  const applicationUrl = getExternalApplicationUrl(job.externalOpportunity);

  useEffect(() => {
    if (open) {
      setVisible(true);
      return;
    }
    const timeout = window.setTimeout(() => setVisible(false), 300);
    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!visible) return null;

  return (
    <div className='fixed inset-0 z-50 flex justify-end'>
      <button type='button' tabIndex={-1} className='absolute inset-0 bg-[#21152b]/40' onClick={onClose} aria-label='Close job details' />
      <div role='dialog' aria-label='Job details' className={`relative bg-white shadow-2xl w-full max-w-[900px] h-full flex flex-col ${open ? "animate-slideInRight" : "animate-slideOutRight"}`}>
        <header className='shrink-0 flex items-center justify-between border-b border-[#eee9f1] px-5 sm:px-8 py-4'>
          <button type='button' onClick={onClose} className='flex items-center gap-2 text-sm text-[#650b83] hover:underline'><ArrowLeft className='w-4 h-4' /> Back to jobs</button>
          <button type='button' onClick={onClose} aria-label='Close panel' className='p-2 rounded-lg text-gray-500 hover:bg-[#f5edf9]'><X className='w-5 h-5' /></button>
        </header>
        <div className='flex-1 min-h-0 overflow-y-auto px-5 sm:px-8 py-6'>
          <div className='flex items-start gap-4'>
            <div className='w-12 h-12 shrink-0 rounded-xl bg-[#f2e8f8] text-[#650b83] flex items-center justify-center'><BriefcaseBusiness className='w-6 h-6' strokeWidth={1.6} /></div>
            <div className='min-w-0'>
              <h2 className='text-xl sm:text-2xl font-semibold text-heading break-words'>{job.position}</h2>
              {job.category && <p className='text-sm text-gray-500 mt-1'>{job.category}</p>}
              <div className='flex flex-wrap gap-2 mt-3'>{job.badges.map((badge, index) => <Badge key={`${badge.type}-${index}`} type={badge.type} value={badge.value} />)}</div>
            </div>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 my-6'>
            {[{ Icon: Wallet, label: job.externalOpportunity ? "Compensation" : "Project budget", value: job.price }, { Icon: CalendarDays, label: "Duration", value: job.delivery || "Not specified" }, { Icon: Users, label: "Applicants", value: job.applicants ?? "Not disclosed" }].map(({ Icon, label, value }) => (
              <div key={label} className='rounded-xl border border-[#eee9f1] bg-[#faf8fc] p-4 min-w-0'>
                <Icon className='w-5 h-5 text-[#650b83] mb-2' strokeWidth={1.7} />
                <p className='text-xs text-gray-500'>{label}</p><p className='mt-1 text-sm font-medium text-heading break-words'>{value}</p>
              </div>
            ))}
          </div>
          <div className='grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 items-start'>
            <main className='min-w-0 space-y-6'><section className="rounded-xl border border-purple-100 p-4 my-3"><h3 className="font-semibold text-[#650b83]">Expected deliverables</h3><ul className="list-disc pl-5 text-sm space-y-1">{job.expected_deliverables?.map((v,i) => <li key={i} className="break-words">{v}</li>)}</ul>{!job.expected_deliverables?.length && <p className="text-sm text-gray-500">No deliverables specified.</p>}</section>
              <section><h3 className='flex items-center gap-2 text-base font-medium text-heading mb-3'><FileText className='w-5 h-5 text-[#650b83]' strokeWidth={1.7} /> About the role</h3><p className='text-sm leading-7 text-text whitespace-pre-wrap break-words'>{job.description}</p></section>
              {(responsibilityText || responsibilityItems.length > 0) && <section className='border-t border-[#eee9f1] pt-5'><h3 className='flex items-center gap-2 text-base font-medium text-heading mb-3'><ListChecks className='w-5 h-5 text-[#650b83]' strokeWidth={1.7} /> Responsibilities</h3>{responsibilityText ? <p className='text-sm leading-7 text-text whitespace-pre-wrap break-words'>{responsibilityText}</p> : <DescriptionList items={responsibilityItems} />}</section>}
              {skills.length > 0 && <section className='border-t border-[#eee9f1] pt-5'><h3 className='flex items-center gap-2 text-base font-medium text-heading mb-3'><Layers className='w-5 h-5 text-[#650b83]' strokeWidth={1.7} /> Required skills</h3><div className='flex flex-wrap gap-2'>{skills.map((skill, index) => <span key={`${skill}-${index}`} className='rounded-md border border-[#e9d9f1] bg-[#faf5fc] px-3 py-1.5 text-xs text-[#650b83] break-all'>{skill}</span>)}</div></section>}
            </main>
            <aside className='rounded-xl border border-[#eee9f1] bg-[#faf9fb] p-4 space-y-4 min-w-0'>
              <h3 className='text-xs font-medium uppercase tracking-wide text-gray-500'>{job.externalOpportunity ? "About the employer" : "About the client"}</h3>
              <div className='flex items-center gap-3'><span className='w-10 h-10 shrink-0 rounded-lg bg-[#f2e8f8] text-[#650b83] flex items-center justify-center font-medium'>{job.company.trim().charAt(0).toUpperCase() || "C"}</span><span className='text-sm font-medium text-heading break-words min-w-0'>{job.company}</span></div>
              <div className='border-t border-[#eee9f1] pt-4 space-y-3'>
                {job.category && <div><p className='text-xs text-gray-500'>Category</p><p className='text-sm mt-1 break-words'>{job.category}</p></div>}
                {job.experience && <div><p className='text-xs text-gray-500'>Experience level</p><p className='text-sm mt-1'>{job.experience}</p></div>}
              </div>
              <div className='border-t border-[#eee9f1] pt-4'><p className='text-xs text-gray-500'>{job.externalOpportunity ? "Compensation" : "Project budget"}</p><p className='text-xl font-semibold text-[#650b83] mt-1 break-words'>{job.price}</p><p className='text-xs text-gray-500 leading-relaxed mt-3'>{job.externalOpportunity ? "This employer manages its own application and payment process." : "Payment preferences in a proposal do not create a contract or trigger a payment."}</p></div>
            </aside>
          </div>
        </div>
        <footer className='shrink-0 border-t border-[#eee9f1] bg-white px-5 sm:px-8 py-4'>
          {job.externalOpportunity && (
            <p className="mb-3 text-xs text-gray-600 leading-relaxed">
              Continue your application through Himalayas in a new tab.
              Allnova escrow and payment protection do not apply.
              {" "}<a href="https://himalayas.app" target="_blank"
                rel="noopener noreferrer" className="text-[#650b83] underline">
                Source: Himalayas
              </a>
            </p>
          )}
          {error && <p className='mb-3 text-sm text-red-600' role='alert'>{error}</p>}
          <div className='flex flex-col sm:flex-row gap-3'>
            {job.externalOpportunity ? (
              applicationUrl ? (
                <a href={applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className='flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#650b83] hover:bg-[#4d0965] text-white px-5 py-3 text-sm font-medium transition-colors'>
                  Apply Now<ArrowRight className='w-4 h-4' />
                </a>
              ) : (
                <button type="button" disabled
                  className="flex-1 rounded-lg bg-gray-200 text-gray-500 px-5 py-3 text-sm">
                  Application unavailable
                </button>
              )
            ) : (
              <button type='button' onClick={onApplyNow} className='flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#650b83] hover:bg-[#4d0965] text-white px-5 py-3 text-sm font-medium transition-colors'>{job.applied ? "View proposal" : "Apply Now"}<ArrowRight className='w-4 h-4' /></button>
            )}
            <button type='button' onClick={() => void toggleSavedJob(job.id, Boolean(job.hearted))} disabled={Boolean(pendingJobId)} aria-pressed={Boolean(job.hearted)} className='flex-1 flex items-center justify-center gap-2 rounded-lg border border-[#d8c4e4] text-[#650b83] hover:bg-[#faf5fc] px-5 py-3 text-sm font-medium disabled:opacity-50'><Heart className={`w-4 h-4 ${job.hearted ? "fill-[#650b83]" : ""}`} />{job.hearted ? "Remove saved job" : "Save job"}</button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default JobSidebar;

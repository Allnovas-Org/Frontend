import { Link } from "react-router-dom";
import React, { useContext } from "react";
import { Heart, Clock, ArrowUpRight } from "lucide-react";
import "./marketplace-future.css";
import Badge from "./Badge";
import { Job } from "../../types";
import { SavedJobsContext } from "../../store/SavedJobsContext";

interface BadgeType {
  type: string;
  value: string;
}

// export interface Job {
//   id: string;
//   position: string;
//   company: string;
//   logo: string;
//   applicants: number;
//   badges: BadgeType[];
//   description: string;
//   price: string;
//   posted: string;
//   postedDate: number;
//   hearted?: boolean;
// }

interface JobCardProps {
  job: Job;
}

// Truncate description to 2 lines (with ... at the end)
const truncate = (text: string, max: number = 120): string =>
  text.length > max ? text.slice(0, max) + "..." : text;

const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const savedJobsContext = useContext(SavedJobsContext);
  if (!savedJobsContext) {
    throw new Error("SavedJobsContext is not provided");
  }
  const { pendingJobId, toggleSavedJob } = savedJobsContext;
  const isHearted = Boolean(job.hearted);

  return (
    <div
      className="nova-premium-card"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--glow-x", `${x * 100}%`);
        card.style.setProperty("--glow-y", `${y * 100}%`);
        card.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
        card.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--tilt-x", "0deg");
        event.currentTarget.style.setProperty("--tilt-y", "0deg");
      }}
    >
      {/* Top row: logo, info, heart */}
      <div className='flex items-start'>
        {/* Company logo */}
        <div className='nova-client-logo mr-3 shrink-0'>
          {job.logo ? (
            <img
              src={job.logo}
              alt={`${job.company} logo`}
              className='w-10 h-10 object-contain'
            />
          ) : (
            <span className='font-medium text-[#650b83]' aria-hidden='true'>
              {job.company.trim().charAt(0).toUpperCase() || "C"}
            </span>
          )}
        </div>
        {/* Position, name, applicants */}
        <div className='flex-1 min-w-0 flex flex-col items-start'>
          <span className='nova-job-title'>
            {job.position}
          </span>
          <div className='flex flex-wrap items-center text-xs w-full gap-1.5 mb-1'>

            {job.clientProfileId && !job.externalOpportunity ? (
              <Link
                to={`/applicants/client-profile/${job.clientProfileId}`}
                className="nova-client-profile-link"
                onClick={event => event.stopPropagation()}
                onKeyDown={event => event.stopPropagation()}
                title="View client professional profile"
              >
                {job.company}
                <ArrowUpRight size={12} />
              </Link>
            ) : (
              <span className='text-text text-[11px]'>
                {job.company}
              </span>
            )}

            {job.applicants !== null && (
              <>
                <span className='w-1 h-1 rounded-full bg-gray-300 inline-block'></span>
                <span className='text-[11px] text-gray-500'>
                  {job.applicants} {job.applicants === 1 ? "Applicant" : "Applicants"}
                </span>
              </>
            )}
            {job.externalOpportunity && (
              <a href="https://himalayas.app"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
                className="text-[11px] text-[#650b83] underline">
                Source: Himalayas
              </a>
            )}
          </div>
        </div>
        {/* Love icon */}
        <button
          className='nova-save-button ml-2 shrink-0 text-[#91869a] hover:text-[#650b83] focus-visible:outline-2 focus-visible:outline-[#650b83] disabled:opacity-50'
          aria-label={isHearted ? "Remove saved job" : "Save job"}
          aria-pressed={isHearted}
          disabled={Boolean(pendingJobId)}
          type='button'
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            void toggleSavedJob(job.id, isHearted);
          }}
        >
          <Heart aria-hidden="true" className={`w-5 h-5 ${isHearted ? "fill-[#650b83] text-[#650b83]" : ""}`} strokeWidth={1.7} />
        </button>
      </div>
      {/* Badge indicators */}
      <div className='flex flex-wrap gap-2 justify-start'>
        {job.badges.map((badge: BadgeType, idx: number) => (
          <Badge key={idx} type={badge.type} value={badge.value} />
        ))}
      </div>
      {/* Job description */}
      <div className='nova-job-description'>
        {truncate(job.description)}
      </div>
      {/* Line demarcator */}
      <div className='border-t border-[#eee9f1]' />
      {/* Bottom row: price/hours, posted info */}
      <div className='flex items-center justify-between gap-2'>
        <div>
          <p className="nova-budget-label">{job.externalOpportunity ? "COMPENSATION" : "PROJECT BUDGET"}</p>
          <span className="nova-job-price">{job.price}</span>
        </div>
        <span className='flex items-center text-xs text-gray-500'>
          <Clock aria-hidden="true" className='mr-1 w-3.5 h-3.5 shrink-0' strokeWidth={1.7} />
          {job.posted}
        </span>
      </div>
      <div className="nova-view-project" aria-hidden="true">
        View project <ArrowUpRight size={17} />
      </div>
    </div>
  );
};

export default JobCard;

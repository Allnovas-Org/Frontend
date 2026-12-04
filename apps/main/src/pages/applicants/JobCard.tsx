import React, { useContext } from "react";
import { Heart, Clock } from "lucide-react";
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
    <div className='border border-[#e7e2eb] bg-white rounded-xl p-3 flex flex-col justify-between min-h-[220px] h-full transition-[border-color,box-shadow] duration-200 hover:border-[#b99acb] hover:shadow-md'>
      {/* Top row: logo, info, heart */}
      <div className='flex items-start'>
        {/* Company logo */}
        <div className='w-9 h-9 flex items-center justify-center bg-[#f2e8f8] rounded-lg mr-3 shrink-0'>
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
          <span className='font-medium text-left text-heading text-sm mb-1 break-words'>
            {job.position}
          </span>
          <div className='flex flex-wrap items-center text-xs w-full gap-1.5 mb-1'>
            <span className='text-text text-[11px]'>{job.company}</span>
            <span className='w-1 h-1 rounded-full bg-gray-300 inline-block'></span>
            <span className='text-[11px] text-gray-500 '>
              {job.applicants} {job.applicants === 1 ? "Applicant" : "Applicants"}
            </span>
          </div>
        </div>
        {/* Love icon */}
        <button
          className='ml-2 shrink-0 rounded-md text-[#91869a] hover:text-[#650b83] focus-visible:outline-2 focus-visible:outline-[#650b83] disabled:opacity-50'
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
      <div className='flex flex-wrap gap-2 justify-center'>
        {job.badges.map((badge: BadgeType, idx: number) => (
          <Badge key={idx} type={badge.type} value={badge.value} />
        ))}
      </div>
      {/* Job description */}
      <div className='text-[#625b69] text-xs leading-relaxed line-clamp-2'>
        {truncate(job.description)}
      </div>
      {/* Line demarcator */}
      <div className='border-t border-[#eee9f1]' />
      {/* Bottom row: price/hours, posted info */}
      <div className='flex items-center justify-between gap-2'>
        <span className='font-semibold text-[#48105e] text-sm'>{job.price}</span>
        <span className='flex items-center text-xs text-gray-500'>
          <Clock aria-hidden="true" className='mr-1 w-3.5 h-3.5 shrink-0' strokeWidth={1.7} />
          {job.posted}
        </span>
      </div>
    </div>
  );
};

export default JobCard;

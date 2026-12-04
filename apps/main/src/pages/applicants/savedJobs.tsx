import React, { useContext, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { SavedJobsContext } from "../../store/SavedJobsContext";
import { getSavedJobs } from "../../services/jobs.service";
import { getApiErrorMessage } from "../../utils/apiError";
import JobCard from "./JobCard";
import Pagination from "../../components/Pagination";
import {
  BackArrowIcon,
  FrontArrowIcon,
} from "../../assets/applicants/customIcons";
import { toMarketplaceJob } from "./jobPresentation";
import { useAuthStore } from "../../store/useAuthStore";
import JobSidebar from "./JobSidebar";
import JobApplicationPanel from "./JobApplicationPanel";
import type { Job } from "../../types";

const PAGE_SIZE = 16;

const SavedJobs: React.FC = () => {
  const [page, setPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplication, setShowApplication] = useState(false);
  const userId = useAuthStore((state) => state.user?.id);
  const navigate = useNavigate();
  const savedJobsContext = useContext(SavedJobsContext);
  if (!savedJobsContext) {
    throw new Error("SavedJobsContext is not provided");
  }
  const { error: saveError } = savedJobsContext;
  const query = useQuery({
    queryKey: ["saved-jobs", userId, page],
    queryFn: ({ signal }) =>
      getSavedJobs({ page, page_size: PAGE_SIZE }, signal),
    enabled: Boolean(userId),
  });
  const savedJobs = query.data?.results ?? [];
  const currentRecord = selectedJob ? savedJobs.find(({ job }) => job.id === selectedJob.id) : undefined;
  const currentJob = currentRecord
    ? toMarketplaceJob({ ...currentRecord.job, has_saved: true })
    : selectedJob && query.data ? { ...selectedJob, hearted: false } : selectedJob;
  const totalPages = Math.ceil((query.data?.count ?? 0) / PAGE_SIZE);
  const error = query.error
    ? getApiErrorMessage(query.error, "Could not load your saved jobs.")
    : saveError;

  return (
    <div className='max-w-5xl mx-auto py-8 px-4'>
      {showApplication && currentJob ? <JobApplicationPanel key={`${userId}:${currentJob.id}`} job={currentJob} onClose={() => setShowApplication(false)} /> : <>
      <button
        className='flex items-center gap-2 text-primary font-medium text-sm mb-9 focus:outline-none'
        onClick={() => navigate("/applicants")}
        type='button'
      >
        <BackArrowIcon className='w-6 h-6' />
        <span>Return to find jobs</span>
      </button>
      <h1 className='text-2xl font-bold text-heading mb-6'>Saved jobs</h1>
      {error && (
        <div className='mb-5 text-sm text-red-600' role='alert'>
          {error}
          {query.isError && (
            <button
              className='ml-2 underline'
              onClick={() => void query.refetch()}
              type='button'
            >
              Try again
            </button>
          )}
        </div>
      )}
      {query.isLoading ? (
        <p className='py-12 text-center text-gray-500' role='status'>
          Loading saved jobs…
        </p>
      ) : query.isError ? (
        <p className='py-12 text-center text-gray-500'>Saved jobs could not be loaded.</p>
      ) : savedJobs.length === 0 ? (
        <div className='flex flex-col items-center justify-center min-h-[50vh]'>
          <div className='flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4'>
            <img
              src='/images/applicants/notefavorite.svg'
              alt=''
              className='w-8 h-8'
            />
          </div>
          <p className='text-lg font-semibold text-gray-dark mb-4 text-center'>
            Save jobs you’re interested in and return to them here.
          </p>
          <button
            className='flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-primary-dark transition mt-2'
            onClick={() => navigate("/applicants")}
            type='button'
          >
            <span className='font-medium'>Browse openings</span>
            <FrontArrowIcon className='w-5 h-5' />
          </button>
        </div>
      ) : (
        <>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {savedJobs.map(({ job }) => {
              const displayJob = toMarketplaceJob({ ...job, has_saved: true });
              return <div key={job.id} onClick={() => setSelectedJob(displayJob)} className='cursor-pointer'>
                <JobCard job={displayJob} />
              </div>;
            })}
          </div>
          {totalPages > 1 && (
            <Pagination
              current={page}
              total={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
      {currentJob && <JobSidebar job={currentJob} open onClose={() => setSelectedJob(null)} onApplyNow={() => setShowApplication(true)} />}
      </>}
    </div>
  );
};

export default SavedJobs;

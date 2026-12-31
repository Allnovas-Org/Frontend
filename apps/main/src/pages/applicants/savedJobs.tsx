import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import React, { useContext, useEffect, useState } from "react";
import { Heart, ArrowLeft, Bookmark, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./saved-jobs-premium.css";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { SavedJobsContext } from "../../store/SavedJobsContext";
import { getSavedJobs } from "../../services/jobs.service";
import { getApiErrorMessage } from "../../utils/apiError";
import JobCard from "./JobCard";
import Pagination from "../../components/Pagination";
import { toMarketplaceJob } from "./jobPresentation";
import { useAuthStore } from "../../store/useAuthStore";
import JobSidebar from "./JobSidebar";
import JobApplicationPanel from "./JobApplicationPanel";
import type { Job } from "../../types";

const PAGE_SIZE = 16;

const SavedJobs: React.FC = () => {
  const [page, setPage] = useState(1);
  const reducedMotion = useReducedMotion();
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

  useEffect(() => {
    if (query.isSuccess && page > Math.max(1, totalPages)) {
      setPage(Math.max(1, totalPages));
    }
  }, [query.isSuccess, page, totalPages]);

  if (showApplication && currentJob) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4">
        <JobApplicationPanel
          key={`${userId}:${currentJob.id}`}
          job={currentJob}
          onClose={() => setShowApplication(false)}
        />
      </div>
    );
  }

  return (
    <main className="nova-saved-page">
      <button type="button" className="nova-saved-back"
        onClick={() => navigate("/applicants")}>
        <ArrowLeft size={17} /> Return to find jobs
      </button>

      <section className="nova-saved-hero">
        <div className="nova-saved-art" aria-hidden="true">
          <div className="nova-saved-orbit" />
          <div className="nova-saved-orbit orbit-two" />
          <div className="nova-saved-glass glass-back">
            <Bookmark />
          </div>
          <div className="nova-saved-glass glass-front">
            <span /><span />
            <Heart className="nova-saved-heart" />
          </div>
          <div className="nova-saved-sphere" />
          <Sparkles className="nova-saved-sparkle" />
        </div>

        <div className="nova-saved-hero-copy">
          <span className="nova-saved-eyebrow">
            YOUR NEXT OPPORTUNITY
          </span>
          <h1>Saved Jobs<span>.</span></h1>
          <p>Keep the opportunities that matter to you.
            Come back whenever you are ready to apply.</p>
        </div>
      </section>

      <div className="nova-saved-toolbar">
        <div>
          <h2>Your collection</h2>
          <p>Opportunities worth coming back to.</p>
        </div>
        {query.isSuccess && (
          <div className="nova-saved-count" aria-live="polite">
            <Heart size={16} />
            {query.data.count} saved {query.data.count === 1 ? "job" : "jobs"}
          </div>
        )}
      </div>

      {error && (
        <div className="nova-saved-error" role="alert">
          {error}
          {query.isError && (
            <button type="button"
              onClick={() => void query.refetch()}>
              Try again
            </button>
          )}
        </div>
      )}

      {!userId ? (
        <p role="alert">Sign in to view your saved jobs.</p>
      ) : query.isLoading ? (
        <div role="status" className="nova-saved-loading">
          <span>Loading saved jobs...</span>
          <div className="nova-saved-grid">
            {[0, 1, 2].map(i => (
              <div key={i} className="nova-saved-skeleton" />
            ))}
          </div>
        </div>
      ) : query.isError ? (
        <div className="nova-saved-empty">
          <p>Saved jobs could not be loaded.</p>
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="nova-saved-empty">
          <div className="nova-saved-empty-art" aria-hidden="true">
            <div className="nova-saved-empty-ring" />
            <div className="nova-saved-empty-tile">
              <Heart size={46} strokeWidth={1.4} />
            </div>
            <Sparkles className="nova-saved-empty-sparkle" />
          </div>
          <h2>Great opportunities are worth saving.</h2>
          <p>Save jobs you are interested in and return
            to them here whenever you need them.</p>
          <button type="button" className="nova-saved-browse"
            onClick={() => navigate("/applicants")}>
            Browse openings <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <>
          <div className="nova-saved-grid">
            <AnimatePresence initial={false}>
              {savedJobs.map(({ job }, index) => {
                const displayJob = toMarketplaceJob({
                  ...job, has_saved: true
                });
                return (
                  <motion.div
                    key={job.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25, delay: reducedMotion ? 0 : Math.min(index * 0.04, 0.2) }}
                    className="nova-saved-card-wrapper"
                    onClick={() => setSelectedJob(displayJob)}
                  >
                    <JobCard job={displayJob} />
                    <button type="button"
                      className="nova-saved-accessible-open"
                      onClick={event => {
                        event.stopPropagation();
                        setSelectedJob(displayJob);
                      }}>
                      View {displayJob.position}
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          {totalPages > 1 && (
            <Pagination current={page}
              total={totalPages} onPageChange={setPage} />
          )}
        </>
      )}

      {currentJob && (
        <JobSidebar job={currentJob} open
          onClose={() => setSelectedJob(null)}
          onApplyNow={() => setShowApplication(true)} />
      )}
    </main>
  );
};

export default SavedJobs;

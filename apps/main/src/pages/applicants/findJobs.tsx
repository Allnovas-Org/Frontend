import { ContentSkeleton } from "../../components/loading/Loading";
import "./marketplace-future.css";
import "./discovery-premium.css";
import { motion, useReducedMotion } from "framer-motion";

import { useSearchParams } from "react-router-dom";
import { useUIStore } from "../../store/useUIStore";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import Pagination from "../../components/Pagination";
import FilterDropdown from "./FilterDropdown";
import JobCard from "./JobCard";
import { Job } from "../../types";
import JobSidebar from "./JobSidebar";
import JobApplicationPanel from "./JobApplicationPanel";
import { getOpenJobs, JobFilters } from "../../services/jobs.service";
import { getApiErrorMessage } from "../../utils/apiError";
import { SavedJobsContext } from "../../store/SavedJobsContext";
import { toMarketplaceJob } from "./jobPresentation";
import { useAuthStore } from "../../store/useAuthStore";

const MarketplaceScene = React.lazy(() => import("./MarketplaceScene"));

class MarketplaceArtBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface Filters {
  budget?: string;
  customBudget?: [number, number] | null;
  experience?: string[];
  payment?: string[];
  professionalCategory?: number;
  professionalSubcategory?: number;
}

const PAGE_SIZE = 16;
const EXPERIENCE_FILTERS: Record<string, string> = {
  "Entry level": "entry",
  Intermediate: "intermediate",
  Expert: "expert",
};
const PAYMENT_FILTERS: Record<string, string> = {
  "Fixed price": "fixed",
  Hourly: "hourly",
};

const FindJobs: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showApplicationPanel, setShowApplicationPanel] = useState(false);
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [searchText, setSearchText] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);

  useEffect(() => {
    setSearchText(initialSearch);
    setSearch(initialSearch);
    setCurrentPage(1);
  }, [initialSearch]);
  const [sortOption, setSortOption] = useState("Most Recent");
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const userId = useAuthStore((state) => state.user?.id);
  const openSigninModal = useUIStore((state) => state.openSigninModal);

  const savedJobsContext = useContext(SavedJobsContext);
  if (!savedJobsContext) {
    throw new Error("SavedJobsContext is not provided");
  }
  const { error: saveError } = savedJobsContext;

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchText.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [searchText]);

  const queryFilters = useMemo<JobFilters>(() => {
    const postedWithinDays: Record<string, number | undefined> = {
      "Most Recent": undefined,
      "Last Week": 7,
      "Last Month": 30,
      "6 Months Ago": 180,
    };
    const days = postedWithinDays[sortOption];
    const customRange =
      filters.budget === "Custom" ? filters.customBudget : null;

    return {
      page: currentPage,
      page_size: PAGE_SIZE,
      search: search || undefined,
      professional_category: filters.professionalCategory,
      professional_subcategory: filters.professionalSubcategory,
      experience_level: filters.experience
        ?.map((value) => EXPERIENCE_FILTERS[value])
        .filter((value): value is string => Boolean(value)),
      budget_type: filters.payment
        ?.map((value) => PAYMENT_FILTERS[value])
        .filter((value): value is string => Boolean(value)),
      budget_min: customRange?.[0] ? customRange[0] : undefined,
      budget_max: customRange?.[1] ? customRange[1] : undefined,
      posted_after: days
        ? new Date(Date.now() - days * 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10)
        : undefined,
      sort: "recent",
    };
  }, [currentPage, filters, search, sortOption]);

  const jobsQuery = useQuery({
    queryKey: ["jobs", userId, queryFilters],
    queryFn: ({ signal }) => getOpenJobs(queryFilters, signal),
    enabled: Boolean(userId),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === userId ? previous : undefined,
  });
  const jobs = jobsQuery.data?.results ?? [];
  const currentJob = selectedJob
    ? jobs.find((job) => job.id === selectedJob.id)
    : undefined;
  const sidebarJob = currentJob ? toMarketplaceJob(currentJob) : selectedJob;
  const totalPages = Math.ceil((jobsQuery.data?.count ?? 0) / PAGE_SIZE);
  const queryError = jobsQuery.error
    ? getApiErrorMessage(jobsQuery.error, "Could not load open jobs.")
    : "";
  const error = queryError || saveError;

  function getPostedText(postedDate: number): string {
    if (!Number.isFinite(postedDate) || postedDate <= 0) return "Posting date unavailable";
    const diffDays = Math.floor(
      (Date.now() - postedDate) / (1000 * 60 * 60 * 24),
    );
    if (diffDays <= 0) return "Posted today";
    if (diffDays === 1) return "Posted 1 day ago";
    return `Posted ${diffDays} days ago`;
  }

  if (!userId) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold text-[#0F0F0F]">
          Discover opportunities on Allnova
        </h1>
        {searchText && (
          <p className="mt-4 text-gray-600">
            Your search: {searchText}
          </p>
        )}
        <p className="mt-3 text-gray-500">
          Sign in to explore available jobs and apply.
        </p>
        <button
          type="button"
          onClick={openSigninModal}
          className="mt-6 px-8 py-3 rounded-full bg-[#F05658] text-white font-medium"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className='nova-marketplace nova-discovery-premium min-h-screen px-4 sm:px-6 lg:px-6'>
      {showApplicationPanel && selectedJob ? (
        <JobApplicationPanel
          key={`${userId}:${selectedJob.id}`}
          onClose={() => setShowApplicationPanel(false)}
          job={selectedJob}
        />
      ) : (
        <div className='nova-discovery-container max-w-7xl mx-auto pt-6 pb-12'>
          <section className="nova-market-hero nova-premium-hero">
            <div className="nova-premium-art" aria-hidden="true">
              {!reduceMotion && (
                <MarketplaceArtBoundary>
                  <React.Suspense fallback={null}>
                    <MarketplaceScene />
                  </React.Suspense>
                </MarketplaceArtBoundary>
              )}
            </div>
            <div className="nova-hero-content">
              <div className="nova-hero-eyebrow">
                <span className="nova-pulse" />
                THE OPPORTUNITY SPACE
              </div>
              <h1>Find your next<br />
                <span>big opportunity.</span>
              </h1>
              <p>Great work starts with the right connection.</p>
              <div className="nova-integrated-search">
                <div className='relative w-full max-w-xl'>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 flex items-center'>
                <Search className='w-4 h-4 text-[#91869a]' aria-hidden='true' />
              </span>
              <input
                id='nova-job-search' type='search'
                placeholder='Search projects, skills or keywords...'
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setCurrentPage(1);
                }}
                className='w-full pl-10 pr-4 py-2 rounded-xl border border-[#e7e2eb] bg-white text-base text-heading focus:outline-none focus:ring-2 focus:ring-[#650b83]/20 focus:border-[#650b83]'
                aria-label='Search open jobs'
              />
            </div>
              </div>
            </div>
          </section>

          <div className="nova-market-toolbar">
            <div className="nova-results-heading">
              <div>
                <h2>Discover projects</h2>
                <p aria-live="polite">{jobsQuery.isLoading
                  ? "Discovering projects..."
                  : jobsQuery.isError
                    ? "Projects unavailable"
                    : `${jobsQuery.data?.count ?? 0} matching ${(jobsQuery.data?.count ?? 0) === 1 ? "opportunity" : "opportunities"}`}</p>
              </div>
            </div>

            <div className='nova-discovery-controls flex items-center gap-3'>
              <div className='relative'>
                <button
                  className='flex items-center gap-2 border border-[#e7e2eb] px-4 py-2 rounded-xl text-sm font-normal text-[#650b83] bg-white hover:bg-[#faf5fc]'
                  onClick={() => setSortDropdownOpen((value) => !value)}
                  type='button'
                >
                  {sortOption}<ChevronDown className="w-4 h-4" aria-hidden="true" />
                </button>
                {sortDropdownOpen && (
                  <div className='absolute right-0 mt-2 w-48 bg-white border border-input rounded-lg shadow-lg z-20'>
                    {["Most Recent", "Last Week", "Last Month", "6 Months Ago"].map(
                      (option) => (
                        <button
                          key={option}
                          className={`w-full text-left px-4 py-2 text-sm hover:bg-[#f4ebfa] ${
                            sortOption === option
                              ? "bg-[#f4ebfa] text-[#650b83] font-medium"
                              : "text-gray-700"
                          }`}
                          onClick={() => {
                            setSortOption(option);
                            setSortDropdownOpen(false);
                            setCurrentPage(1);
                          }}
                          type='button'
                        >
                          {option}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
              <div className='relative'>
                <button
                  className='nova-discovery-filter flex items-center gap-2 border-[#e7e2eb] border justify-center rounded-xl bg-[#faf5fc] text-[#650b83] hover:bg-[#f2e8f8]'
                  aria-label='Filter jobs'
                  onClick={() => setFilterDropdownOpen((value) => !value)}
                  type='button'
                >
                  <SlidersHorizontal className='w-4 h-4' aria-hidden='true' />
                  <span>Filters</span>
                </button>
                <FilterDropdown
                  open={filterDropdownOpen}
                  onClose={() => setFilterDropdownOpen(false)}
                  onApply={(selected) => {
                    setFilters(selected);
                    setCurrentPage(1);
                  }}
                  onReset={() => {
                    setFilters({});
                    setCurrentPage(1);
                  }}
                  initialFilters={filters}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className='mb-5 text-sm text-red-600' role='alert'>
              {error}
              {jobsQuery.isError && (
                <button
                  className='ml-2 underline'
                  onClick={() => void jobsQuery.refetch()}
                  type='button'
                >
                  Try again
                </button>
              )}
            </div>
          )}

          {!userId ? (
            <div className='text-center text-lg text-gray-500 py-12'>
              Sign in to browse open jobs.
            </div>
          ) : jobsQuery.isLoading ? (
            <ContentSkeleton variant="cards" label="Loading open jobs…"/>
          ) : jobs.length === 0 ? (
            <div className='text-center text-lg text-gray-500 py-12'>
              {jobsQuery.isError
                ? "Open jobs could not be loaded."
                : "No open jobs match your search."}
            </div>
          ) : (
            <>
              <div className='nova-job-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
                {jobs.map((job, index) => {
                  const displayJob = toMarketplaceJob(job);
                  return (
                    <motion.div
                      key={job.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.45, delay: reduceMotion ? 0 : Math.min(index, 8) * 0.055 }}
                      onClick={() => {
                        setSelectedJob(displayJob);
                        setSidebarOpen(true);
                      }}
                      className='cursor-pointer'
                    >
                      <JobCard
                        job={{
                          ...displayJob,
                          posted: getPostedText(displayJob.postedDate),
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>
              {totalPages > 1 && (
                <Pagination
                  current={currentPage}
                  total={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}

          {sidebarOpen && sidebarJob && (
            <JobSidebar
              job={sidebarJob}
              open={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              onApplyNow={() => {
                setSidebarOpen(false);
                setSelectedJob(sidebarJob);
                setShowApplicationPanel(true);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default FindJobs;

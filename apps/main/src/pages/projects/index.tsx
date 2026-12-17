import "./projects-premium.css";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Dropdown from "./Dropdown";
import ProjectCard from "./ProjectCard";
import StatsCard from "./StatsCard";
import EmptyState from "./EmptyState";
import { useJobRateLimit } from "./hook/useJobRateLimit";
import {
  getClientJobs, getClientJobCategories, getClientJobSummary, isClientJobStatus, jobStatusLabel,
  type ClientJobStatus,
} from "../../services/client-jobs.service";
import { useAuthStore } from "../../store/useAuthStore";
import { getApiErrorMessage } from "../../utils/apiError";

const queryOptions = {
  staleTime: 60_000,
  retry: false,
  retryOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
};

const Projects = () => {
  const [status, setStatus] = useState<ClientJobStatus | "">("");
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const userId = useAuthStore((state) => state.user?.id);
  const navigate = useNavigate();
  const location = useLocation();
  const navigationState = location.state as { jobNotice?: unknown } | null;
  const [notice, setNotice] = useState<string | null>(
    navigationState?.jobNotice === "Changes saved." || navigationState?.jobNotice === "Draft deleted." ? navigationState.jobNotice : null,
  );
  useEffect(() => {
    if (navigationState?.jobNotice === "Changes saved." || navigationState?.jobNotice === "Draft deleted.") {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, navigate, navigationState]);
  useEffect(() => {
    const timer = window.setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);
  const jobs = useQuery({
    queryKey: ["client-jobs", userId, status, page, ...(search || category ? [search, category] : [])],
    queryFn: () => getClientJobs(page, status, search, category),
    enabled: Boolean(userId),
    ...queryOptions,
  });
  const allJobs = useQuery({
    queryKey: ["client-jobs", userId, "", 1],
    queryFn: () => getClientJobs(1, ""),
    enabled: Boolean(userId),
    ...queryOptions,
  });
  const summary = useQuery({
    queryKey: ["client-job-summary", userId],
    queryFn: getClientJobSummary,
    enabled: Boolean(userId),
    ...queryOptions,
  });
  const categories = useQuery({
    queryKey: ["client-job-categories", userId],
    queryFn: getClientJobCategories,
    enabled: Boolean(userId),
    ...queryOptions,
  });
  const limit = useJobRateLimit([jobs, allJobs, summary, categories]);
  const controlsDisabled = jobs.isFetching || limit.blocked;
  const retryLabel = limit.remaining > 0 ? `Retry in ${limit.remaining}s` : limit.unavailable ? "Retry unavailable" : "Retry";
  const failureStatus = (error: unknown) =>
    error && typeof error === "object" && "status" in error ? error.status : undefined;
  const canRetry = (error: unknown) => ![401, 403, 404].includes(Number(failureStatus(error)));
  const handleActionSuccess = (message: string) => {
    setNotice(message);
    if (message === "Draft deleted." && page > 1 && jobs.data?.results.length === 1) setPage((current) => current - 1);
  };

  return (
    <section className='nova-projects-page mx-auto min-h-screen'>
      {notice && <div role='status' className='mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800'>{notice} <button type='button' className='ml-2 underline' onClick={() => setNotice(null)}>Dismiss</button></div>}
      <div className='nova-projects-hero'>
        <div>
          <span className='nova-projects-eyebrow'>CLIENT WORKSPACE</span>
          <h1>My Projects</h1>
          <p className='text-sm text-gray-dark'>Manage and track all your freelance projects in one place</p>
        </div>
        <button className='nova-projects-post' onClick={() => navigate("/clients/post-a-job")}>
          <Plus className='w-4 h-4' /> Post New Job
        </button>
        <div className='nova-projects-art' aria-hidden='true'>
          <div className='nova-projects-orbit' />
          <div className='nova-projects-orbit second' />
          <div className='nova-projects-float'>
            <BriefcaseBusiness size={76} strokeWidth={1.3} />
          </div>
          <div className='nova-projects-sphere' />
          <div className='nova-projects-spark'>✦</div>
        </div>
      </div>

      <div className='nova-projects-filters'>
        <input placeholder='Search jobs...' maxLength={200} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} className='flex-1 w-full rounded-lg border border-input px-4 py-2 text-sm' aria-label='Search projects' />
        <fieldset className='flex-1' disabled={controlsDisabled}>
          <Dropdown
            label={status ? jobStatusLabel(status) : "All Status"}
            value={status}
            onChange={(value) => {
              if (value === "" || isClientJobStatus(value)) {
                setStatus(value);
                setPage(1);
              }
            }}
            options={[
              { label: "All Status", value: "" },
              { label: "Draft", value: "draft" },
              { label: "Open", value: "open" },
              { label: "In Progress", value: "in_progress" },
              { label: "Completed", value: "completed" },
              { label: "Cancelled", value: "cancelled" },
            ]}
          />
        </fieldset>
        <fieldset className='flex-1' disabled={controlsDisabled || categories.isPending || categories.isError}>
          <Dropdown label={category || "All Categories"} value={category} onChange={(value) => { setCategory(value); setPage(1); }}
            options={[{ label: "All Categories", value: "" }, ...(categories.data ?? []).map((value) => ({ label: value, value }))]} />
        </fieldset>
      </div>
      {categories.isError && <p role='alert' className='-mt-4 mb-6 text-xs text-red-700'>{getApiErrorMessage(categories.error, "Could not load job categories.")} {canRetry(categories.error) && <button type='button' className='underline' disabled={limit.blocked || categories.isFetching} onClick={() => void categories.refetch()}>{retryLabel}</button>}</p>}

      <div className='nova-projects-stats'>
        <StatsCard label='Total Jobs' value={allJobs.isPending ? "Loading..." : allJobs.isError ? "Could not load" : allJobs.data.count} />
        <StatsCard label='Active Jobs' value={summary.isPending ? "Loading..." : summary.isError ? "Could not load" : summary.data.total_open + summary.data.total_in_progress} />
        <StatsCard label='Completed Jobs' value={summary.isPending ? "Loading..." : summary.isError ? "Could not load" : summary.data.total_completed} />
        <StatsCard label='Cancelled Jobs' value={summary.isPending ? "Loading..." : summary.isError ? "Could not load" : summary.data.total_cancelled} />
      </div>

      {summary.isError && <div role='alert' className='mb-4 text-sm text-red-700'>
        {getApiErrorMessage(summary.error, "Could not load job statistics.")}
        {canRetry(summary.error) && <button type='button' className='ml-2 underline' disabled={limit.blocked || summary.isFetching} onClick={() => void summary.refetch()}>{retryLabel}</button>}
      </div>}
      {allJobs.isError && (status !== "" || page !== 1 || search !== "" || category !== "") && <div role='alert' className='mb-4 text-sm text-red-700'>
        {getApiErrorMessage(allJobs.error, "Could not load the total number of jobs.")}
        {canRetry(allJobs.error) && <button type='button' className='ml-2 underline' disabled={limit.blocked || allJobs.isFetching} onClick={() => void allJobs.refetch()}>{retryLabel}</button>}
      </div>}
      <div className='nova-projects-list-heading'>
        <h2>Your projects</h2>
        {jobs.isSuccess && <span>{jobs.data.count} matching jobs</span>}
      </div>
      <div className='nova-projects-list'>
        {jobs.isPending ? <div role='status' aria-label='Loading your jobs' className='nova-projects-loading'>
            {[0, 1, 2].map((item) => <div key={item} className='nova-projects-skeleton' />)}
          </div>
          : jobs.isError ? <div role='alert' className='text-sm text-red-700'>
            {getApiErrorMessage(jobs.error, "Could not load your jobs.")}
            {canRetry(jobs.error) && <button type='button' className='ml-2 underline' disabled={limit.blocked || jobs.isFetching} onClick={() => void jobs.refetch()}>{retryLabel}</button>}
          </div>
          : jobs.data.results.length === 0 ? <EmptyState
            icon={<BriefcaseBusiness />}
            title={status || search || category ? "No jobs match these filters." : "You haven't posted any jobs yet."}
            description={status || search || category ? "Try another search or filter to see more jobs." : "Post a job to connect with talented freelancers."}
            actionLabel={status || search || category ? "Clear filters" : "Post New Job"}
            onAction={() => {
              if (status || search || category) {
                setStatus(""); setSearch(""); setSearchInput(""); setCategory(""); setPage(1);
              } else navigate("/clients/post-a-job");
            }}
          /> : jobs.data.results.map((job) => <ProjectCard key={job.id} project={job} onActionSuccess={handleActionSuccess} />)}
      </div>
      <div className='nova-projects-pagination'>
        <button type='button' className='text-primary underline disabled:text-gray-400' disabled={controlsDisabled || page === 1 || (jobs.isSuccess && !jobs.data.previous)} onClick={() => setPage((current) => current - 1)}>Previous</button>
        <span>Page {page}</span>
        <button type='button' className='text-primary underline disabled:text-gray-400' disabled={controlsDisabled || !jobs.data?.next} onClick={() => setPage((current) => current + 1)}>Next</button>
      </div>
    </section>
  );
};

export default Projects;

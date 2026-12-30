import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
	getClientJobs,
	isClientJobStatus,
	jobBudget,
	jobDate,
	jobStatusLabel,
	type ClientJobStatus,
} from "../../services/client-jobs.service";
import { getApiErrorMessage, getRetryAfterSeconds, hasRetryAfter } from "../../utils/apiError";

const ClientJobHistory: React.FC<{ userId: string }> = ({ userId }) => {
	const [status, setStatus] = useState<ClientJobStatus | "">("");
	const [page, setPage] = useState(1);
	const [retryRemaining, setRetryRemaining] = useState(0);
	const jobs = useQuery({
		queryKey: ["client-jobs", userId, status, page],
		queryFn: () => getClientJobs(page, status),
		staleTime: 60_000,
		retry: false,
		retryOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
	const failure = jobs.error as { status?: number } | null;
	const limited = failure?.status === 429;
	const retryUnavailable = limited && !hasRetryAfter(jobs.error);
	const retrySeconds = getRetryAfterSeconds(jobs.error);

	useEffect(() => {
		if (!limited || !hasRetryAfter(jobs.error)) {
			setRetryRemaining(0);
			return;
		}
		const update = () => setRetryRemaining(Math.max(
			0,
			Math.ceil((jobs.errorUpdatedAt + retrySeconds * 1000 - Date.now()) / 1000),
		));
		update();
		const timer = window.setInterval(update, 1000);
		return () => window.clearInterval(timer);
	}, [limited, jobs.error, jobs.errorUpdatedAt, retrySeconds]);

	const retryBlocked = retryUnavailable || (limited && (
		retryRemaining > 0 ||
		Date.now() < jobs.errorUpdatedAt + retrySeconds * 1000
	));
	const controlsDisabled = jobs.isFetching || retryBlocked;
	const errorMessage = failure?.status === 404
		? "This page of job history is no longer available."
		: getApiErrorMessage(jobs.error, "Could not load your job history.");

	return (
		<div className='cp-history'>
			<div className='flex flex-wrap items-center justify-between gap-3 mb-4'>
				<div>
					<h2 className='text-base font-semibold text-gray-darker'>Job History</h2>
					<p className='text-xs text-gray-dark-20'>Track and manage your posted opportunities.</p>
				</div>
				<label className='text-sm text-gray-600'>
					Status
					<AllnovaPremiumSelect
						className='ml-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm'
						value={status}
						disabled={controlsDisabled}
						onChange={(event) => {
							const value = event.target.value;
							if (value === "" || isClientJobStatus(value)) {
								setStatus(value);
								setPage(1);
							}
						}}
					>
						<option value=''>All</option>
						<option value='draft'>Draft</option>
						<option value='open'>Open</option>
						<option value='in_progress'>In Progress</option>
						<option value='completed'>Completed</option>
						<option value='cancelled'>Cancelled</option>
					</AllnovaPremiumSelect>
				</label>
			</div>
			{jobs.isPending ? (
				<ContentSkeleton variant="list" label="Loading your job history..."/>
			) : jobs.isError ? (
				<div role='alert' className='rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'>
					{errorMessage}
					{failure?.status !== 401 && failure?.status !== 403 && failure?.status !== 404 && (
						<button type='button' className='ml-2 underline' disabled={retryBlocked} onClick={() => void jobs.refetch()}>
							{retryRemaining > 0 ? `Retry in ${retryRemaining}s` : retryUnavailable ? "Retry unavailable" : "Retry"}
						</button>
					)}
				</div>
			) : jobs.data.results.length === 0 ? (
				<div className='rounded-lg overflow-hidden shadow-md bg-gray-50 p-6 text-sm text-gray-500'>
					{status ? "No jobs match this status." : "You haven't posted any jobs yet."}
					{!status && <Link to='/clients/post-a-job' className='ml-2 text-purple underline'>Post a Job</Link>}
				</div>
			) : (
				<div className='cp-job-grid'>
					{jobs.data.results.map((job) => (
						<article key={job.id} className='cp-job-card'>
							<div className='cp-job-top'>
        <span className='cp-status' data-status={job.status}>{jobStatusLabel(job.status)}</span>
        <span className='cp-budget'>{jobBudget(job)}</span>
    </div>
    <h3 className='cp-job-title'>{job.title}</h3>
							<p className='cp-job-description'>{job.description}</p>

							<p className='mt-2 text-xs text-gray-500'>{job.status === "draft" ? "Created" : "Posted"} {jobDate(job.created_at)} · Updated {jobDate(job.updated_at)}</p>
							{job.category && <p className='mt-2 text-xs text-gray-500'>Category: {job.category}</p>}
							{Array.isArray(job.skills) && job.skills.length > 0 && (
								<div className='cp-skills'>
        {job.skills.filter((skill): skill is string => typeof skill === "string").map((skill, index) => (
            <span key={`${skill}-${index}`}>{skill}</span>
        ))}
    </div>
							)}
							<div className='cp-job-footer'>
        {job.status === "draft" ? (
            <Link className='cp-button cp-secondary' to={`/clients/edit-job/${encodeURIComponent(job.id)}`}>Edit draft</Link>
        ) : (
            <Link className='cp-text-button' to='/clients/projects'>Go to projects →</Link>
        )}
    </div>
						</article>
					))}
				</div>
			)}
			<div className='cp-pagination'>
				<button type='button' className='text-purple underline disabled:text-gray-400' disabled={controlsDisabled || page === 1 || (jobs.isSuccess && !jobs.data.previous)} onClick={() => setPage((current) => current - 1)}>Previous</button>
				<span>Page {page}</span>
				<button type='button' className='text-purple underline disabled:text-gray-400' disabled={controlsDisabled || !jobs.data?.next} onClick={() => setPage((current) => current + 1)}>Next</button>
			</div>
		</div>
	);
};

export default ClientJobHistory;

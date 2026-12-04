import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { SavedJobsProvider } from "../../store/SavedJobsProvider";
import FindJobs from "./findJobs";
import JobCard from "./JobCard";
import { toMarketplaceJob } from "./jobPresentation";

test("Find Jobs prompts anonymous users to sign in instead of claiming there are no jobs", () => {
	const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } });
	const html = renderToStaticMarkup(
		<QueryClientProvider client={queries}><MemoryRouter><SavedJobsProvider>
			<FindJobs />
		</SavedJobsProvider></MemoryRouter></QueryClientProvider>,
	);
	assert.match(html, /Find Your Dream Job Here/);
	assert.match(html, /Sign in to browse open jobs/);
	assert.doesNotMatch(html, /No open jobs match your search/);
	assert.match(html, /Search open jobs/);
});

test("the job card renders a published API job", () => {
	const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } });
	const job = toMarketplaceJob({
		id: "job-1", title: "Synthetic API job", description: "API content", responsibilities: "",
		client_display_name: "Client", applicant_count: 2, budget: "100.00", category: "",
		currency: "USD", budget_type: "fixed", experience_level: "entry", status: "open",
		published_at: "2026-01-01T00:00:00Z", created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
		skills: [], has_saved: false, has_applied: false, freelancers_needed: 1, project_duration: null,
	});
	const html = renderToStaticMarkup(
		<QueryClientProvider client={queries}><MemoryRouter><SavedJobsProvider>
			<JobCard job={job} />
		</SavedJobsProvider></MemoryRouter></QueryClientProvider>,
	);
	assert.match(html, /Synthetic API job/);
	assert.match(html, /Save job/);
});

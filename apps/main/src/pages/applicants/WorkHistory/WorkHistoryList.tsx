import { useFreelancerDateFormatter } from "../../../preferences/FreelancerPreferences";
import "./work-history-premium.css";
import { BriefcaseBusiness, Layers, SlidersHorizontal, X } from "lucide-react";
import { Drawer } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEngagements, type EngagementFilters } from "../../../services/engagements.service";
import { useAuthStore } from "../../../store/useAuthStore";
import Pagination from "../../../components/Pagination";
import WorkHistoryCard from "./WorkHistoryCard";
import WorkHistoryEmpty from "./WorkHistoryEmpty";
import WorkHistorySideBar from "./WorkHistorySideBar";

const statusLabels = {
  completed: "Completed", active: "Active", completion_requested: "Completion requested",
  offered: "Offered", declined: "Declined", cancelled: "Cancelled",
} as const;

const WorkHistoryList: React.FC = () => {
  const formatDate = useFreelancerDateFormatter();

  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [filters, setFilters] = useState<EngagementFilters>({});
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch((filters.search ?? "").trim()), 300);
    return () => window.clearTimeout(timer);
  }, [filters.search]);
  const appliedFilters = { ...filters, search };
  const query = useQuery({
    queryKey: ["engagements", userId, page, appliedFilters],
    queryFn: ({ signal }) => getEngagements(page, signal, undefined, appliedFilters),
    enabled: Boolean(userId),
  });
  const updateFilters = (next: EngagementFilters) => { setFilters(next); setPage(1); };

  return (
    <main className="nova-work-history">
      <section className="nova-work-hero">
        <div className="nova-work-art" aria-hidden="true">
          <div className="nova-work-orbit" />
          <div className="nova-work-orbit second" />
          <div className="nova-work-cube back"><Layers /></div>
          <div className="nova-work-cube front"><BriefcaseBusiness /></div>
          <div className="nova-work-sphere" />
        </div>
        <div className="nova-work-hero-content">
          <span className="nova-work-eyebrow">YOUR PROFESSIONAL JOURNEY</span>
          <h1>Work History<span>.</span></h1>
          <p>Every project is a step forward. Manage your work and track your progress.</p>
        </div>
      </section>

      <div className="nova-work-layout">
        <aside className="nova-work-desktop-filters">
          <WorkHistorySideBar filters={filters} onChange={updateFilters} />
        </aside>

        <section className="nova-work-results">
          <div className="nova-work-toolbar">
            <div>
              <h2>Your projects</h2>
              <p aria-live="polite">
                {query.isSuccess
                  ? `${query.data.count} matching projects`
                  : "Manage your engagements"}
              </p>
            </div>
            <button type="button"
              className="nova-work-filter-toggle"
              onClick={() => setMobileFilters(true)}>
              <SlidersHorizontal size={18} /> Filters
            </button>
          </div>

          <Drawer anchor="right" open={mobileFilters}
            onClose={() => setMobileFilters(false)}
            PaperProps={{ sx: { width: "min(90vw, 380px)", p: 2 } }}>
            <div className="nova-work-drawer-header">
              <strong>Project filters</strong>
              <button type="button" aria-label="Close filters"
                onClick={() => setMobileFilters(false)}>
                <X size={22} />
              </button>
            </div>
            <WorkHistorySideBar filters={filters} onChange={updateFilters} />
            <button type="button" className="nova-work-done"
              onClick={() => setMobileFilters(false)}>
              Show projects
            </button>
          </Drawer>

          {!userId ? <p role="alert">Sign in to view work history.</p> :
          query.isPending ? (
            <div role="status" className="nova-work-loading">
              Loading work history...
              <div /><div /><div />
            </div>
          ) : query.isError ? (
            <div role="alert" className="nova-work-message">
              Could not load work history.
              <button className="underline"
                onClick={() => void query.refetch()}>Retry</button>
            </div>
          ) : !query.data.count ? (
            <WorkHistoryEmpty filters={filters} onChange={updateFilters} />
          ) : (
            <div className="nova-work-projects">
      <div className="space-y-6">
        {query.data.results.map((item) => (
          <WorkHistoryCard key={item.id} id={item.id} title={item.job_title}
            category={item.category || "Project"}
            status={statusLabels[item.status]}
            price={`Proposed: ${item.currency} ${item.proposed_amount}`} client={item.client_name}
            rating={item.review?.rating ?? null} description={item.description} tools={item.skills}
            duration={item.duration.replaceAll("_", " ")}
            completedDate={item.completed_at ? formatDate(item.completed_at, {
                year: "numeric",
                month: "short",
                day: "numeric"
            }) : "Not completed"} />
        ))}
      </div>
      {query.data.count > 16 && <Pagination current={page} total={Math.ceil(query.data.count / 16)} onPageChange={setPage} />}

            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default WorkHistoryList;

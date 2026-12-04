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
  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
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
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      <WorkHistorySideBar filters={filters} onChange={updateFilters} />
      {!userId ? <p role="alert" className="p-8 mt-20">Sign in to view work history.</p> :
      query.isPending ? <p role="status" className="p-8 mt-20">Loading work history...</p> :
      query.isError ? <div role="alert" className="p-8 mt-20">Could not load work history. <button className="underline" onClick={() => void query.refetch()}>Retry</button></div> :
      !query.data.count ? <WorkHistoryEmpty filters={filters} onChange={updateFilters} /> :
    <div className="min-h-screen bg-gray-50 p-8 mt-16 w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Work History</h1>
        <span className="text-sm text-gray-500">Showing {query.data.results.length} of {query.data.count} projects</span>
      </div>
      <div className="space-y-6">
        {query.data.results.map((item) => (
          <WorkHistoryCard key={item.id} id={item.id} title={item.job_title}
            category={item.category || "Project"}
            status={statusLabels[item.status]}
            price={`Proposed: ${item.currency} ${item.proposed_amount}`} client={item.client_name}
            rating={item.review?.rating ?? null} description={item.description} tools={item.skills}
            duration={item.duration.replaceAll("_", " ")}
            completedDate={item.completed_at ? new Date(item.completed_at).toLocaleDateString() : "Not completed"} />
        ))}
      </div>
      {query.data.count > 16 && <Pagination current={page} total={Math.ceil(query.data.count / 16)} onPageChange={setPage} />}
    </div>}
    </div>
  );
};

export default WorkHistoryList;

import React from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Briefcase, FolderOpen, Calendar, CalendarDays, CheckCircle2, Clock, DollarSign, FileText, MessageSquare, Star, User, Wrench } from "lucide-react";
import { getEngagement, updateEngagement } from "../../../services/engagements.service";
import { useAuthStore } from "../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../utils/apiError";

const formatDate = (value: string) => {
  const date = new Date(value.slice(0, 10) + "T00:00:00Z");
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};
const formatDuration = (value: string) => value.replaceAll("_", " ").replace(/(\d+) to (\d+)/g, "$1–$2");
const statusStyle = (status: string) => status === "completed" ? "bg-green-50 text-green-700 border-green-200" : status === "active" ? "bg-blue-50 text-blue-700 border-blue-200" : status === "cancelled" || status === "declined" ? "bg-gray-100 text-gray-700 border-gray-200" : "bg-amber-50 text-amber-700 border-amber-200";

const WorkHistoryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const userId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["engagement", userId, id],
    queryFn: ({ signal }) => {
      if (!id) throw new Error("An engagement ID is required.");
      return getEngagement(id, signal);
    },
    enabled: Boolean(userId && id),
  });
  const action = useMutation({
    mutationFn: (name: string) => {
      if (!id) throw new Error("An engagement ID is required.");
      return updateEngagement(id, name);
    },
    onSuccess: async (engagement) => {
      client.setQueryData(["engagement", userId, id], engagement);
      await client.invalidateQueries({ queryKey: ["engagements", userId] });
    },
  });

  return (
    <div className="min-h-screen bg-[#f8f7fa] py-8 px-4 md:px-8 mt-20">
      <Link to="/applicants/work-history" className="flex items-center gap-2 text-[#650b83] hover:underline mb-6 max-w-6xl mx-auto transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back to work history</span>
      </Link>
      {!userId || !id ? <p role="alert">Sign in to view this engagement.</p> :
        query.isPending ? <p role="status">Loading engagement...</p> :
          query.isError ? <p role="alert">Could not load this engagement. <button className="underline" onClick={() => void query.refetch()}>Retry</button></p> :
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0"><span className="shrink-0 rounded-xl bg-purple-50 p-3 text-[#650b83]"><Briefcase className="w-6 h-6" /></span><h1 className="text-xl md:text-2xl font-semibold text-gray-900 break-words">{query.data.job_title}</h1></div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">{query.data.category}</span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border capitalize ${statusStyle(query.data.status)}`}>{query.data.status.replaceAll("_", " ")}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-700 font-medium">{query.data.client_name}</span>
                  {query.data.review && <><Star className="w-4 h-4 text-yellow-400 fill-yellow-400 ml-2" /><span className="text-sm text-gray-700 font-medium">{query.data.review.rating}/5</span></>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <div className="flex items-start gap-3 rounded-xl bg-[#f8f6fa] p-4 min-w-0 break-words"><Calendar className="w-5 h-5 shrink-0 text-[#650b83] mt-1" /><div><p className="text-xs text-gray-500 mb-1">Duration</p><p className="text-sm font-semibold text-gray-900">{query.data.duration ? formatDuration(query.data.duration) : "Not available"}</p></div></div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#f8f6fa] p-4 min-w-0 break-words"><Clock className="w-5 h-5 shrink-0 text-[#650b83] mt-1" /><div><p className="text-xs text-gray-500 mb-1">Timeline</p><p className="text-sm font-semibold text-gray-900">{query.data.accepted_at ? `${formatDate(query.data.accepted_at)} - ${query.data.completed_at ? formatDate(query.data.completed_at) : "Present"}` : "Not started"}</p></div></div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#f8f6fa] p-4 min-w-0 break-words"><DollarSign className="w-5 h-5 shrink-0 text-[#650b83] mt-1" /><div><p className="text-xs text-gray-500 mb-1">Proposed terms</p><p className="text-sm font-semibold text-gray-900">{query.data.currency} {query.data.proposed_amount}</p><p className="text-xs text-gray-500">No payment recorded</p></div></div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#f8f6fa] p-4 min-w-0 break-words"><Star className="w-5 h-5 shrink-0 text-[#650b83] mt-1" /><div><p className="text-xs text-gray-500 mb-1">Rating</p><p className="text-sm font-semibold text-gray-900">{query.data.review ? `${query.data.review.rating}/5` : "Not available"}</p></div></div>
                </div>
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3"><FileText className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold">Project Description</h2></div>
                  <p className="bg-[#f8f6fa] rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap">{query.data.description}</p>
                </div>
                <div className="flex items-center gap-2 mb-3"><Wrench className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold">Skills and Tools</h2></div>
                <div className="flex flex-wrap gap-2">{query.data.skills.map((skill) => <span key={skill} className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-medium rounded-lg border border-purple-200">{skill}</span>)}</div>
                {query.data.status === "offered" && <div className="flex gap-2 mt-6">
                  <button disabled={action.isPending} className="px-4 py-2 bg-primary text-white rounded-lg" onClick={() => action.mutate("accept")}>Accept offer</button>
                  <button disabled={action.isPending} className="px-4 py-2 border rounded-lg" onClick={() => action.mutate("decline")}>Decline offer</button>
                </div>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4"><CheckCircle2 className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold text-gray-900">Deliverables</h2></div>
                <div className="rounded-xl bg-gray-50 p-5 flex flex-col items-center gap-2 text-center"><FolderOpen className="w-7 h-7 text-purple-300" /><p className="text-sm text-gray-500">Deliverable details are not available.</p></div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4"><CalendarDays className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold">Project Milestones</h2></div>
                {query.data.milestones.length > 0 ? <div className="mb-5"><p className="text-xs text-gray-600 mb-2">{query.data.milestones.filter(item => item.status === "completed").length} of {query.data.milestones.length} milestones completed</p><progress className="w-full h-2 accent-[#650b83]" value={query.data.milestones.filter(item => item.status === "completed").length} max={query.data.milestones.length} aria-label="Milestone completion" /></div> : <p className="text-sm text-gray-500">No milestones recorded.</p>}
                <div className="space-y-3">{query.data.milestones.map((milestone) => <div key={milestone.id} className="rounded-xl border border-gray-100 p-3">
                  <p className="text-sm font-medium">{milestone.description}</p>
                  <p className="text-xs text-gray-500">{milestone.due_date ? formatDate(milestone.due_date) : "No due date"} · {milestone.status.replaceAll("_", " ")}</p>
                  {query.data.status === "active" && milestone.status === "pending" && <button disabled={action.isPending} className="text-sm text-primary underline" onClick={() => action.mutate(`milestones/${encodeURIComponent(milestone.id)}/submit`)}>Submit milestone</button>}
                </div>)}</div>
                {query.data.status === "active" && query.data.milestones.length > 0 && query.data.milestones.every((item) => item.status === "completed") && <button disabled={action.isPending} className="mt-4 px-4 py-2 bg-primary text-white rounded-lg" onClick={() => action.mutate("request-completion")}>Request project completion</button>}
              </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-7">
                <div className="flex items-center gap-2 mb-5"><MessageSquare className="w-4 h-4" /><h2 className="text-base font-semibold">Client Feedback</h2></div>
                {query.data.review ? <div className="bg-[#f8f6fa] rounded-xl p-4"><div className="flex items-center gap-2 mb-3"><span className="text-2xl font-semibold text-[#650b83]">{query.data.review.rating}/5</span><div className="flex gap-1" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.floor(query.data.review!.rating) ? "text-amber-400 fill-amber-400" : "text-gray-300"}`} />)}</div></div><p className="text-sm text-gray-700 whitespace-pre-wrap">{query.data.review.comment}</p></div> : <p className="text-sm text-gray-500">No client feedback yet.</p>}
              </div>
              {action.isError && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(action.error, "Could not update this engagement.")}</p>}
              {action.isSuccess && <p role="status" className="text-sm text-green-700">Engagement updated.</p>}
            </div>}
    </div>
  );
};

export default WorkHistoryDetails;

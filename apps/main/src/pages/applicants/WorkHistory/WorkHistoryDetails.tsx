import { MilestoneFundingStatus } from "../../../components/MilestoneFunding";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React from "react";
import DeliverableHistory from "../../../components/DeliverableHistory";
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
  const [selected,setSelected] = React.useState("");
  const [notes,setNotes] = React.useState("");
  const [links,setLinks] = React.useState("");
  const [files,setFiles] = React.useState<File[]>([]);
  const [error,setError] = React.useState("");
  const action = useMutation({
    mutationFn: (input: string | {name:string; payload:FormData}) => {
      if (!id) throw new Error("An engagement ID is required.");
      return typeof input === "string" ? updateEngagement(id, input) : updateEngagement(id,input.name,input.payload);
    },
    onSuccess: async (engagement) => {
      setSelected(""); setNotes(""); setLinks(""); setFiles([]); setError("");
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
        query.isPending ? <ContentSkeleton variant="list" label="Loading engagement..."/> :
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
              <div className="grid grid-cols-1 gap-6">
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4"><CheckCircle2 className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold text-gray-900">Deliverables</h2></div>
                {query.data.expected_deliverables?.length ? <ul className="list-disc pl-5 space-y-2 text-sm">{query.data.expected_deliverables.map((v,i)=><li key={i}>{v}</li>)}</ul> : <div className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500"><FolderOpen className="w-7 h-7 text-purple-300" />No deliverables specified.</div>}
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4"><CalendarDays className="w-5 h-5 text-[#650b83]" /><h2 className="text-base font-semibold">Project Milestones</h2></div>
                {query.data.milestones.length > 0 ? <div className="mb-5"><p className="text-xs text-gray-600 mb-2">{query.data.milestones.filter(item => item.status === "completed").length} of {query.data.milestones.length} milestones completed</p><progress className="w-full h-2 accent-[#650b83]" value={query.data.milestones.filter(item => item.status === "completed").length} max={query.data.milestones.length} aria-label="Milestone completion" /></div> : <p className="text-sm text-gray-500">No milestones recorded.</p>}
                <div className="space-y-3">{query.data.milestones.map((milestone, index) => <div key={milestone.id} className="rounded-2xl border border-gray-200 p-4 md:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3"><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-[#650b83] mb-1">Milestone {String(index+1).padStart(2,"0")}</p><p className="text-sm font-semibold text-gray-900">{milestone.description}</p><p className="mt-1 text-xs text-gray-500">Due {formatDate(milestone.due_date)} · {query.data.currency} {milestone.amount} proposed</p></div><span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle(milestone.status)}`}>{milestone.status === "submitted" ? "Awaiting review" : milestone.status === "completed" ? "Completed" : "Pending"}</span></div>
                  {query.data.status === "active" && milestone.status === "pending" && <button disabled={action.isPending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#500967] disabled:opacity-50" onClick={() => {setSelected(milestone.id);setNotes("");setLinks("");setFiles([]);setError("");}}>Submit milestone</button>}
                  <><MilestoneFundingStatus status={milestone.test_funding_status}/><DeliverableHistory id={query.data.id} submissions={milestone.submissions}/></>
                  {selected === milestone.id && <form className="space-y-4 mt-4 rounded-xl border border-purple-100 bg-[#faf8fc] p-4" onSubmit={e=>{e.preventDefault();const urls=links.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);if(files.length>5 || files.reduce((n,f)=>n+f.size,0)>25*1024*1024 || urls.length>20 || urls.some(v=>!/^https?:\/\//i.test(v)) || (!notes.trim()&&!urls.length&&!files.length)){setError("Provide notes, valid HTTP(S) links or files (maximum 5 files, 25 MiB total, 20 links).");return;}const payload=new FormData();payload.append("notes",notes);payload.append("links",JSON.stringify(urls));files.forEach(f=>payload.append("attachments",f));setError("");action.mutate({name:`milestones/${encodeURIComponent(milestone.id)}/submit`,payload});}}><h3 className="font-semibold text-gray-900">Submit your work</h3><p className="text-xs text-gray-500">Share completed work for client review.</p><label className="block text-sm font-medium">Submission notes<textarea className="mt-2 block w-full min-h-[96px] rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#650b83] focus:ring-2 focus:ring-purple-100" placeholder="Describe what you completed..." maxLength={10000} value={notes} onChange={e=>setNotes(e.target.value)}/></label><label className="block text-sm">Links (one per line)<textarea className="mt-2 block w-full min-h-[96px] rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#650b83] focus:ring-2 focus:ring-purple-100" placeholder="https://figma.com/..." value={links} onChange={e=>setLinks(e.target.value)}/></label><label className="block text-sm">Attachments (5 files, 25 MiB total)<input type="file" multiple className="sr-only" disabled={action.isPending} onChange={e=>{setFiles(Array.from(e.target.files ?? []));e.target.value="";}}/><span className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-purple-200 bg-white p-6 text-center text-[#650b83]" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!action.isPending)setFiles(Array.from(e.dataTransfer.files));}}><FileText className="h-6 w-6"/>Drop files here or browse<span className="text-xs text-gray-500">5 files · 25 MiB combined</span></span></label>{files.map((file,i)=><div key={i} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-3 text-sm"><span className="flex-1 min-w-0 break-all">{file.name}</span><button type="button" disabled={action.isPending} className="text-[#650b83]" onClick={()=>setFiles(v=>v.filter((_,j)=>j!==i))}>Remove</button></div>)}{error && <p role="alert">{error}</p>}<button disabled={action.isPending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#500967] disabled:opacity-50">{action.isPending ? "Submitting..." : "Submit for review"}</button><button type="button" disabled={action.isPending} onClick={()=>setSelected("")} className="ml-2 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Cancel</button></form>}
                </div>)}</div>
                {query.data.status === "active" && query.data.milestones.length > 0 && query.data.milestones.every((item) => item.status === "completed") && <button disabled={action.isPending} className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#500967] disabled:opacity-50" onClick={() => action.mutate("request-completion")}>Request project completion</button>}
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

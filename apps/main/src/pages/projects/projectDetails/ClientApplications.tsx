import React, { useState } from "react";
import DeliverableHistory from "../../../components/DeliverableHistory";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Pagination from "../../../components/Pagination";
import { closeJobHiring, createEngagement, getEngagements, reviewEngagement, updateEngagement, type Engagement } from "../../../services/engagements.service";
import { getJobProposals, getProposalAttachment } from "../../../services/jobs.service";
import { getApiErrorMessage } from "../../../utils/apiError";

interface Props {
  userId: string;
  jobId: string;
  tab: "applications" | "hire";
  isOpen: boolean;
}

const EngagementCard: React.FC<{ item: Engagement; busy: boolean; run: (operation: () => Promise<unknown>) => void }> = ({ item, busy, run }) => {
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [revision,setRevision] = useState<Record<string,string>>({});
  const act = (name: string) => run(() => updateEngagement(item.id, name));
  return <div className="flex flex-col gap-3 border-t border-input p-6">
    <div className="flex justify-between gap-4"><p className="font-semibold">{item.freelancer_name}</p><p className="text-sm">{item.status.replaceAll("_", " ")}</p></div>
    <p className="text-sm text-gray-600">Proposed terms: {item.currency} {item.proposed_amount}. No payment is recorded.</p>
    {item.status === "offered" && <button className="self-start text-sm text-primary underline" disabled={busy} onClick={() => act("cancel-offer")}>Cancel offer</button>}
    <div><h3 className="font-medium">Expected deliverables</h3>{item.expected_deliverables?.length ? <ul className="list-disc pl-5">{item.expected_deliverables.map((v,i)=><li key={i}>{v}</li>)}</ul> : <p className="text-sm">No deliverables specified.</p>}</div>
    {item.milestones.map((milestone) => <div key={milestone.id} className="text-sm">
      <p>{milestone.description} — {milestone.status} ({milestone.due_date})</p>
      <DeliverableHistory id={item.id} submissions={milestone.submissions}/>
      {item.status === "active" && milestone.status === "submitted" && <div className="flex gap-4">
        <button className="text-primary underline" disabled={busy} onClick={() => act(`milestones/${encodeURIComponent(milestone.id)}/confirm`)}>Confirm milestone</button>
        <div><label className="block">Revision instructions<textarea className="block w-full border rounded p-2" maxLength={5000} value={revision[milestone.id] ?? ""} onChange={e=>setRevision(v=>({...v,[milestone.id]:e.target.value}))}/></label><button className="text-primary underline" disabled={busy || !revision[milestone.id]?.trim()} onClick={()=>run(()=>updateEngagement(item.id,`milestones/${encodeURIComponent(milestone.id)}/request-revision`,{revision_instructions:revision[milestone.id].trim()}))}>Request revision</button></div>
      </div>}
    </div>)}
    {item.status === "completion_requested" && <div className="flex gap-4 text-sm">
      <button className="text-primary underline" disabled={busy} onClick={() => act("confirm-completion")}>Confirm project completion</button>
      <button className="text-primary underline" disabled={busy} onClick={() => act("request-completion-revision")}>Request revision</button>
    </div>}
    {item.status === "completed" && !item.review && <form className="space-y-2" onSubmit={(event) => {
      event.preventDefault();
      run(() => reviewEngagement(item.id, Number(rating), comment.trim()));
    }}>
      <label className="block text-sm">Rating <select value={rating} onChange={(event) => setRating(event.target.value)} className="border rounded p-1">{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      <label className="block text-sm">Client feedback<textarea required maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} className="block w-full border rounded p-2" /></label>
      <button disabled={busy || !comment.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm text-white">Submit review</button>
    </form>}
    {item.review && <p className="text-sm">{item.review.rating}/5 — {item.review.comment}</p>}
  </div>;
};

const ClientApplications: React.FC<Props> = ({ userId, jobId, tab, isOpen }) => {
  const [page, setPage] = useState(1);
  const [attachmentError, setAttachmentError] = useState("");
  const client = useQueryClient();
  const proposals = useQuery({
    queryKey: ["client-job-proposals", userId, jobId, page],
    queryFn: ({ signal }) => getJobProposals(jobId, signal, page),
    enabled: tab === "applications",
  });
  const engagements = useQuery({
    queryKey: ["client-engagements", userId, jobId, page],
    queryFn: ({ signal }) => getEngagements(page, signal, jobId),
    enabled: tab === "hire",
  });
  const mutation = useMutation({
    mutationFn: (operation: () => Promise<unknown>) => operation(),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["client-engagements", userId, jobId] }),
        client.invalidateQueries({ queryKey: ["client-job-proposals", userId, jobId] }),
        client.invalidateQueries({ queryKey: ["client-job-detail", userId, jobId] }),
      ]);
    },
  });
  const download = async (proposalId: string, attachmentId: string, name: string) => {
    setAttachmentError("");
    try {
      const blob = await getProposalAttachment(proposalId, attachmentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setAttachmentError(getApiErrorMessage(error, "Could not download the attachment."));
    }
  };
  const query = tab === "applications" ? proposals : engagements;
  return <div className="mt-8">
    {tab === "hire" && isOpen && <button className="mb-4 rounded-lg border border-input px-4 py-2 text-sm" disabled={mutation.isPending} onClick={() => mutation.mutate(() => closeJobHiring(jobId))}>Close hiring for this job</button>}
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(mutation.error, "Could not update this engagement.")}</p>}
    {mutation.isSuccess && <p role="status" className="text-sm text-green-700">Changes saved.</p>}
    {attachmentError && <p role="alert" className="text-sm text-red-600">{attachmentError}</p>}
    {query.isPending ? <p role="status">Loading...</p> : query.isError ? <p role="alert">Could not load records. <button className="underline" onClick={() => void query.refetch()}>Retry</button></p> : <>
      {query.data.count === 0 && <p className="text-sm text-gray-500">No {tab === "applications" ? "applications" : "engagements"} yet.</p>}
      {tab === "applications" && proposals.data?.results.map((proposal) => <div key={proposal.id} className="flex flex-col gap-3 border-t border-input p-6">
        <div className="flex justify-between gap-4"><div><p className="font-semibold">{proposal.freelancer_name || "Freelancer"}</p><p className="text-sm text-gray-dark">{proposal.freelancer_title}</p></div><p className="text-sm">{proposal.status}</p></div>
        <p className="text-sm whitespace-pre-wrap">{proposal.cover_letter}</p>
        <p className="text-sm text-gray-600">Proposed: {proposal.job_currency} {proposal.proposed_amount}; duration: {proposal.duration.replaceAll("_", " ")}</p>
        {proposal.compensation_plan.map((phase, index) => <p key={index} className="text-sm">{phase.description} — {phase.dueDate} — {proposal.job_currency} {phase.amount}</p>)}
        {proposal.attachments.map((file) => <button key={file.id} className="self-start text-sm text-primary underline" onClick={() => void download(proposal.id, file.id, file.original_name)}>Download {file.original_name}</button>)}
        {isOpen && proposal.status === "submitted" && <button disabled={mutation.isPending} className="self-start rounded-lg bg-primary px-4 py-2 text-sm text-white" onClick={() => mutation.mutate(() => createEngagement(proposal.id))}>Send offer</button>}
      </div>)}
      {tab === "hire" && engagements.data?.results.map((item) => <EngagementCard key={item.id} item={item} busy={mutation.isPending} run={(operation) => mutation.mutate(operation)} />)}
      {query.data.count > 16 && <Pagination current={page} total={Math.ceil(query.data.count / 16)} onPageChange={setPage} />}
    </>}
  </div>;
};

export default ClientApplications;

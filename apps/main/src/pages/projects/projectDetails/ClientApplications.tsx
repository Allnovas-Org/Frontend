import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import MilestoneFunding from "../../../components/MilestoneFunding";
import ApplicantComparison, { ShortlistButton } from "./ApplicantComparison";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useState } from "react";
import { Download, FileText, CalendarDays, CheckCircle2, Clock3, X } from "lucide-react";
import { Dialog, DialogContent } from "@mui/material";
import type { JobProposal } from "../../../services/jobs.service";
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
  return <div className="nova-contract-card">
    <div className="flex justify-between gap-4"><p className="font-semibold">{item.freelancer_name}</p><span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#650b83] capitalize">{({
      offered: "Awaiting acceptance",
      active: "In progress",
      completion_requested: "Completion requested",
      completed: "Completed",
      declined: "Declined",
      cancelled: "Cancelled",
    })[item.status]}</span></div>
    <p className="text-sm text-gray-600">{item.status === "offered" ? "Offer amount" : "Contract amount"}: {item.currency} {item.proposed_amount}</p>
    {item.status === "offered" && (
      <div className="nova-pending-offer">
        <Clock3 size={20}/>
        <div><strong>Awaiting freelancer acceptance</strong>
          <p>Work has not started. The freelancer must accept your offer first.</p>
        </div>
      </div>
    )}
    {item.status === "offered" && <button className="self-start text-sm text-primary underline" disabled={busy} onClick={() => { if (window.confirm("Cancel this outstanding offer?")) act("cancel-offer"); }}>Cancel offer</button>}
    <div className="rounded-xl bg-[#faf8fc] p-4"><h3 className="font-semibold mb-3">Expected deliverables</h3>{item.expected_deliverables?.length ? <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">{item.expected_deliverables.map((v,i)=><li key={i}>{v}</li>)}</ul> : <p className="text-sm">No deliverables specified.</p>}</div>
    {["active", "completion_requested", "completed"].includes(item.status) && <div className="rounded-xl border border-gray-200 p-4"><h3 className="font-semibold">Project progress</h3><p className="text-sm text-gray-500 my-2">{item.milestones.filter(m=>m.status==="completed").length} of {item.milestones.length} milestones completed</p>{item.milestones.length>0 && <progress className="w-full h-2 accent-[#650b83]" value={item.milestones.filter(m=>m.status==="completed").length} max={item.milestones.length}/>}</div>}
    {item.milestones.map((milestone,index) => <div key={milestone.id} className="rounded-2xl border border-gray-200 p-4 md:p-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex-1 min-w-0"><p className="text-xs font-semibold text-[#650b83] mb-1">Milestone {String(index+1).padStart(2,"0")}</p><p className="font-semibold text-gray-900">{milestone.description}</p><p className="mt-1 text-xs text-gray-500">Due {new Date(milestone.due_date+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})} · {item.currency} {milestone.amount} proposed</p></div><span className={`rounded-full px-3 py-1 text-xs font-medium ${milestone.status==="completed"?"bg-green-100 text-green-800":"bg-amber-50 text-amber-800"}`}>{milestone.status==="completed"?"Completed":milestone.status==="submitted"?"Awaiting review":"Pending"}</span></div>
      {["active", "completion_requested", "completed"].includes(item.status) && <MilestoneFunding
        milestoneId={milestone.id}
        currency={item.currency}
        status={milestone.test_funding_status}
        disabled={busy}
        eligible={
          item.status === "active" &&
          ["pending", "submitted"].includes(milestone.status)
        }
      />}
      {["active", "completion_requested", "completed"].includes(item.status) && <DeliverableHistory id={item.id} submissions={milestone.submissions}/>}
      {item.status === "active" && milestone.status === "submitted" && <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
        <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#500967] disabled:opacity-50" disabled={busy} onClick={() => act(`milestones/${encodeURIComponent(milestone.id)}/confirm`)}>Approve milestone</button>
        <details className="rounded-xl border border-gray-200 p-3"><summary className="cursor-pointer font-medium text-[#650b83]">Request revision</summary><label className="block mt-3">Revision instructions<textarea className="mt-2 block w-full min-h-[96px] rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#650b83] focus:ring-2 focus:ring-purple-100" maxLength={5000} value={revision[milestone.id] ?? ""} onChange={e=>setRevision(v=>({...v,[milestone.id]:e.target.value}))}/></label><button className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled={busy || !revision[milestone.id]?.trim()} onClick={()=>run(()=>updateEngagement(item.id,`milestones/${encodeURIComponent(milestone.id)}/request-revision`,{revision_instructions:revision[milestone.id].trim()}))}>Send revision request</button></details>
      </div>}
    </div>)}
    {item.status === "completion_requested" && <div className="flex flex-wrap gap-3 text-sm">
      <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled={busy} onClick={() => act("confirm-completion")}>Confirm project completion</button>
      <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled={busy} onClick={() => act("request-completion-revision")}>Request revision</button>
    </div>}
    {item.status === "completed" && !item.review && <form className="space-y-4 rounded-xl border border-gray-200 p-4" onSubmit={(event) => {
      event.preventDefault();
      run(() => reviewEngagement(item.id, Number(rating), comment.trim()));
    }}>
      <h3 className="font-semibold">Review your freelancer</h3><div role="group" aria-label="Rating" className="flex gap-2">{[1,2,3,4,5].map(value=><button type="button" key={value} aria-label={`${value} stars`} aria-pressed={Number(rating)===value} onClick={()=>setRating(String(value))} className={`text-3xl ${value<=Number(rating)?"text-amber-500":"text-gray-300"}`}>★</button>)}</div>
      <label className="block text-sm">Client feedback<textarea required maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} className="mt-2 block w-full min-h-[96px] rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#650b83] focus:ring-2 focus:ring-purple-100" /></label>
      <button disabled={busy || !comment.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#500967] disabled:opacity-50">Submit review</button>
    </form>}
    {item.review && <p className="text-sm">{item.review.rating}/5 — {item.review.comment}</p>}
  </div>;
};

const ClientApplications: React.FC<Props> = ({ userId, jobId, tab, isOpen }) => {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string[]>([]);
  const toggleProposal = (id: string) => setExpanded(previous =>
    previous.includes(id)
      ? previous.filter(value => value !== id)
      : [...previous, id]
  );
  const [attachmentError, setAttachmentError] = useState("");
  const client = useQueryClient();
  const [shortlistedOnly, setShortlistedOnly] = useState(false);
  const [offerDraft, setOfferDraft] = useState<JobProposal | null>(null);
  const [viewOffer, setViewOffer] = useState<Engagement | null>(null);
  const [notice, setNotice] = useState("");
  const [offerError, setOfferError] = useState("");

  const proposals = useQuery({
    queryKey: ["client-job-proposals", userId, jobId, page, shortlistedOnly],
    queryFn: ({ signal }) => getJobProposals(jobId, signal, page, shortlistedOnly),
    enabled: tab === "applications",
  });
  const engagements = useQuery({
    queryKey: ["client-engagements", userId, jobId, page],
    queryFn: ({ signal }) => getEngagements(page, signal, jobId),
    enabled: tab === "hire",
  });
  const applicationOffers = useQuery({
    queryKey: ["client-engagements", userId, jobId, "all-offers"],
    enabled: tab === "applications",
    queryFn: async ({ signal }) => {
      const first = await getEngagements(1, signal, jobId);
      const records = [...first.results];
      for (let page = 2; page <= Math.ceil(first.count / 16); page++) {
        const next = await getEngagements(page, signal, jobId);
        records.push(...next.results);
      }
      return records;
    },
  });

  const offerByProposal = new Map(
    (applicationOffers.data ?? []).map(item => [item.proposal_id, item])
  );

  const sendOffer = useMutation({
    mutationFn: (proposalId: string) => createEngagement(proposalId),
    onSuccess: async (item) => {
      client.setQueryData<Engagement[]>(
        ["client-engagements", userId, jobId, "all-offers"],
        previous => [...(previous ?? []).filter(v => v.id !== item.id), item]
      );
      setOfferDraft(null);
      setNotice("Offer sent successfully. Awaiting freelancer acceptance.");
      await client.invalidateQueries({
        queryKey: ["client-engagements", userId, jobId],
      });
    },
    onError: async error => {
      setOfferError(getApiErrorMessage(error, "Could not send the offer."));
      await applicationOffers.refetch();
    },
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
  return <div className="nova-workspace-content">
    <div className="nova-workspace-section-heading">
      <div>
        <h2>{tab === "applications" ? "Project applicants" : "Offers & contracts"}</h2>
        <p>{tab === "applications"
          ? "Review proposals, compare talent and send offers."
          : "Track outstanding offers and manage your contracts."}</p>
      </div>
    </div>
    {tab === "hire" && isOpen && <button className="mb-4 rounded-lg border border-input px-4 py-2 text-sm" disabled={mutation.isPending} onClick={() => {
      if (window.confirm("Stop accepting new applications for this project?")) {
        mutation.mutate(() => closeJobHiring(jobId));
      }
    }}>Stop accepting applications</button>}
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(mutation.error, "Could not update this engagement.")}</p>}
    {mutation.isSuccess && !notice && <p role="status" className="text-sm text-green-700">Changes saved.</p>}
    {notice && <div role="status" className="mb-4 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
      <CheckCircle2 size={20} className="shrink-0"/>
      <span className="flex-1">{notice}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={18}/></button>
    </div>}
    {tab === "applications" && applicationOffers.isError && <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
      Could not check existing offers. Sending is disabled until the offer status is available.
      <button className="ml-2 underline" onClick={() => void applicationOffers.refetch()}>Retry</button>
    </div>}
    {attachmentError && <p role="alert" className="text-sm text-red-600">{attachmentError}</p>}
    {query.isPending ? <ContentSkeleton variant="list" label="Loading..."/> : query.isError ? <p role="alert">Could not load records. <button className="underline" onClick={() => void query.refetch()}>Retry</button></p> : <>
      {query.data.count === 0 && <p className="text-sm text-gray-500">No {tab === "applications" ? "applications" : "engagements"} yet.</p>}

      {tab === "applications" && (
        <>
          <div className="nova-workspace-filters">
            {[false, true].map(value => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={shortlistedOnly === value}
                onClick={() => {
                  setShortlistedOnly(value);
                  setPage(1);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  shortlistedOnly === value
                    ? "bg-[#650b83] text-white"
                    : "text-gray-600 hover:bg-purple-50"
                }`}
              >
                {value ? "Shortlisted" : "All applicants"}
              </button>
            ))}
          </div>

          <ApplicantComparison
            key={`${jobId}-${page}-${shortlistedOnly}`}
            proposals={proposals.data?.results ?? []}
            canManage={isOpen}
          />
        </>
      )}
      {tab === "applications" && proposals.data?.results.map((proposal) => {
      const existingOffer = offerByProposal.get(proposal.id);
      const offerLabels: Record<string, string> = {
        offered: "Awaiting acceptance",
        active: "Contract active",
        declined: "Offer declined",
        cancelled: "Offer cancelled",
        completion_requested: "Completion requested",
        completed: "Contract completed",
      };
      return <div key={proposal.id} className="nova-applicant-card">
        <div className="nova-applicant-header">
          <div className="nova-applicant-avatar" aria-hidden="true">
            {(proposal.freelancer_name || "Freelancer").split(" ").filter(Boolean).slice(0,2).map(v=>v[0]).join("")}
          </div>
          <div className="nova-applicant-identity"><p className="font-semibold">{proposal.freelancer_name || "Freelancer"}</p><p className="text-sm text-gray-dark">{proposal.freelancer_title}</p></div><p className="self-start rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold capitalize text-[#650b83]">{existingOffer ? offerLabels[existingOffer.status] : proposal.status}</p></div>
        <div className="nova-proposal-metrics"><div className="nova-proposal-metric"><p className="text-xs text-gray-500">Proposed amount</p><p className="text-xl font-semibold text-[#650b83]">{proposal.job_currency} {proposal.proposed_amount}</p></div><div className="nova-proposal-metric"><p className="text-xs text-gray-500">Proposed duration</p><p className="font-semibold capitalize">{proposal.duration.replaceAll("_", " ")}</p></div></div>

        <div className="nova-applicant-actions">
          <span className="nova-applicant-summary">
            {proposal.screening_answers?.length ?? 0} screening answers
            {" · "}{proposal.compensation_plan.length} milestones
            {" · "}{proposal.attachments.length} attachments
          </span>
          <button type="button"
            className="nova-workspace-secondary"
            aria-expanded={expanded.includes(proposal.id)}
            onClick={() => toggleProposal(proposal.id)}>
            {expanded.includes(proposal.id) ? "Hide proposal" : "Review proposal"}
          </button>
        </div>
        {expanded.includes(proposal.id) && (
          <div className="nova-proposal-expanded">
        <details open className="rounded-xl border border-gray-200 p-4"><summary className="cursor-pointer font-semibold text-[#650b83]">Read cover letter</summary><p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap break-words">{proposal.cover_letter}</p></details>
        {Boolean(proposal.screening_answers?.length) && (
          <details className="rounded-xl border border-purple-100 bg-[#faf7fc] p-4">
            <summary className="cursor-pointer font-semibold text-[#650b83]">
              Screening answers ({proposal.screening_answers?.length})
            </summary>

            <div className="mt-4 space-y-3">
              {proposal.screening_answers?.map((item, index) => (
                <div key={index} className="rounded-xl border border-gray-100 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#650b83]">
                    Question {index + 1}
                  </p>

                  <p className="mt-2 break-words text-sm font-semibold text-gray-900">
                    {item.question}
                  </p>

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </details>
        )}
        <section className="space-y-3"><h3 className="font-semibold">Proposed milestones</h3>{proposal.compensation_plan.map((phase,index)=><div key={index} className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 p-3"><span className="rounded-lg bg-purple-50 p-2 text-sm font-semibold text-[#650b83]">{String(index+1).padStart(2,"0")}</span><div className="min-w-0 flex-1"><p className="text-sm font-medium break-words">{phase.description}</p><p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><CalendarDays size={14}/>{new Date(phase.dueDate+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})}</p></div><span className="text-sm font-semibold">{proposal.job_currency} {phase.amount}</span></div>)}</section>
        {proposal.attachments.length>0 && <section className="space-y-2"><h3 className="font-semibold">Proposal attachments</h3>{proposal.attachments.map(file=><button type="button" key={file.id} className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left hover:bg-purple-50" onClick={()=>void download(proposal.id,file.id,file.original_name)}><FileText size={22} className="shrink-0 text-[#650b83]"/><span className="min-w-0 flex-1 break-all text-sm">{file.original_name}</span><Download size={18} className="shrink-0 text-[#650b83]"/></button>)}</section>}

          </div>
        )}
        {isOpen && (
          <ShortlistButton proposal={proposal}/>
        )}
        {existingOffer ? (
          <section className="nova-offer-summary">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-100 text-[#650b83]">
                {existingOffer.status === "offered" ? <Clock3 size={20}/> : <FileText size={20}/>}
              </span>
              <div className="flex-1">
                <h3 className="font-semibold text-[#650b83]">{offerLabels[existingOffer.status]}</h3>
                <p className="mt-1 text-sm text-gray-600">
                  {existingOffer.status === "offered"
                    ? "Your offer has been sent. The freelancer can accept or decline it."
                    : "Review the current engagement details."}
                </p>
                <p className="mt-3 text-lg font-semibold">{existingOffer.currency} {existingOffer.proposed_amount}</p>
              </div>
            </div>
            <div className="nova-offer-actions">
              <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-[#650b83] px-5 py-3 text-sm font-semibold text-white" onClick={() => setViewOffer(existingOffer)}>
                View offer <ArrowRight size={16}/>
              </button>
              {existingOffer.status === "offered" && <button type="button" disabled={mutation.isPending} className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium" onClick={() => {
                if (window.confirm("Cancel this outstanding offer?")) {
                  setNotice("");
                  mutation.mutate(() => updateEngagement(existingOffer.id, "cancel-offer"));
                }
              }}>Cancel offer</button>}
            </div>
          </section>
        ) : isOpen && proposal.status === "submitted" && (
          <button type="button"
            disabled={mutation.isPending || sendOffer.isPending || !applicationOffers.isSuccess || applicationOffers.isFetching}
            className="self-start rounded-xl bg-[#650b83] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            onClick={() => {
              setOfferError("");
              setNotice("");
              setOfferDraft(proposal);
            }}>
            {applicationOffers.isFetching ? "Checking offer status..." : "Send offer"}
          </button>
        )}
      </div>;
      })}
      {tab === "hire" && ([
        ["Pending offers", ["offered"]],
        ["Active contracts", ["active", "completion_requested"]],
        ["Completed contracts", ["completed"]],
        ["Closed offers", ["declined", "cancelled"]],
      ] as const).map(([label, statuses]) => {
        const items = (engagements.data?.results ?? []).filter(
          item => (statuses as readonly string[]).includes(item.status)
        );
        if (!items.length) return null;
        return <section key={label} className="nova-contract-group">
          <h3>{label} <span>{items.length}</span></h3>
          {items.map(item => <EngagementCard key={item.id}
            item={item} busy={mutation.isPending}
            run={operation => mutation.mutate(operation)}/>)}
        </section>;
      })}
      {query.data.count > 16 && <Pagination current={page} total={Math.ceil(query.data.count / 16)} onPageChange={setPage} />}
    </>}

    <Dialog className="nova-workspace-dialog" open={Boolean(offerDraft)} onClose={() => !sendOffer.isPending && setOfferDraft(null)} fullWidth maxWidth="sm">
      {offerDraft && <DialogContent>
        <div className="space-y-5 p-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#650b83]">Hiring workspace</p>
              <h2 className="mt-2 text-2xl font-semibold">Prepare your offer</h2>
              <p className="mt-1 text-sm text-gray-500">Review the proposed terms before sending.</p>
            </div>
            <button type="button" aria-label="Close" disabled={sendOffer.isPending} onClick={() => setOfferDraft(null)}><X size={22}/></button>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-purple-100 font-semibold text-[#650b83]">
              {(offerDraft.freelancer_name || "Freelancer").split(" ").slice(0,2).map(v=>v[0]).join("")}
            </span>
            <div><p className="font-semibold">{offerDraft.freelancer_name || "Freelancer"}</p><p className="text-sm text-gray-500">{offerDraft.freelancer_title}</p></div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-xs text-gray-500">Offer amount</p>
              <p className="mt-2 text-xl font-semibold text-[#650b83]">{offerDraft.job_currency} {offerDraft.proposed_amount}</p>
            </div>
            <div className="nova-proposal-metric">
              <p className="text-xs text-gray-500">Estimated duration</p>
              <p className="mt-2 font-semibold capitalize">{offerDraft.duration.replaceAll("_", " ")}</p>
            </div>
          </div>
          <section className="space-y-3">
            <h3 className="font-semibold">Payment schedule</h3>
            {offerDraft.compensation_plan.map((phase,index) => <div key={index} className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 p-4">
              <span className="text-sm font-semibold text-[#650b83]">{String(index+1).padStart(2,"0")}</span>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-medium">{phase.description}</p>
                <p className="mt-1 text-xs text-gray-500">Due {phase.dueDate}</p>
              </div>
              <span className="text-sm font-semibold">{offerDraft.job_currency} {phase.amount}</span>
            </div>)}
          </section>
          <div className="rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-600">
            The freelancer must accept this offer before the contract begins. Sending an offer does not deduct any payment.
          </div>
          {offerError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{offerError}</p>}
          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
            <button type="button" disabled={sendOffer.isPending} className="rounded-xl border px-5 py-3 text-sm" onClick={() => setOfferDraft(null)}>Cancel</button>
            <button type="button" disabled={sendOffer.isPending || !applicationOffers.isSuccess || offerByProposal.has(offerDraft.id)}
              className="rounded-xl bg-[#650b83] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              onClick={() => sendOffer.mutate(offerDraft.id)}>
              {sendOffer.isPending ? "Sending offer..." : "Confirm & send offer"}
            </button>
          </div>
        </div>
      </DialogContent>}
    </Dialog>

    <Dialog className="nova-workspace-dialog" open={Boolean(viewOffer)} onClose={() => setViewOffer(null)} fullWidth maxWidth="md">
      {viewOffer && <DialogContent>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Offer details</h2>
          <button type="button" aria-label="Close offer details" onClick={() => setViewOffer(null)}><X size={22}/></button>
        </div>
        <EngagementCard
          item={applicationOffers.data?.find(v => v.id === viewOffer.id) ?? engagements.data?.results.find(v => v.id === viewOffer.id) ?? viewOffer}
          busy={mutation.isPending}
          run={operation => mutation.mutate(operation)}
        />
        {mutation.isError && <p role="alert" className="text-sm text-red-600">{getApiErrorMessage(mutation.error, "Could not update the offer.")}</p>}
      </DialogContent>}
    </Dialog>
  </div>;
};

export default ClientApplications;

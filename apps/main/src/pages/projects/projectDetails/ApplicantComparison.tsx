import * as React from "react";
import { useState } from "react";
import { Bookmark, Check, UsersRound } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  setProposalShortlisted,
  type JobProposal,
} from "../../../services/jobs.service";
import { getApiErrorMessage } from "../../../utils/apiError";

export function ShortlistButton({
  proposal,
}: {
  proposal: JobProposal;
}) {
  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      setProposalShortlisted(proposal.id, !proposal.shortlisted),
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: ["client-job-proposals"],
      }),
  });

  if (proposal.status !== "submitted") return null;

  return (
    <div>
      <button
        type="button"
        aria-pressed={Boolean(proposal.shortlisted)}
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
          proposal.shortlisted
            ? "border-purple-200 bg-purple-50 text-[#650b83]"
            : "border-gray-200 text-gray-700"
        }`}
      >
        {proposal.shortlisted ? <Check size={16}/> : <Bookmark size={16}/>}
        {mutation.isPending
          ? "Saving..."
          : proposal.shortlisted
            ? "Shortlisted"
            : "Shortlist freelancer"}
      </button>

      {mutation.isError && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {getApiErrorMessage(mutation.error, "Could not update shortlist.")}
        </p>
      )}
    </div>
  );
}

export default function ApplicantComparison({
  proposals,
  canManage,
}: {
  proposals: JobProposal[];
  canManage: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const available = proposals.filter(p => p.status === "submitted");
  const chosen = available.filter(p => selected.includes(p.id));

  const toggle = (id: string) => {
    setSelected(current => {
      const valid = current.filter(
        item => available.some(p => p.id === item)
      );

      return valid.includes(id)
        ? valid.filter(item => item !== id)
        : valid.length < 3
          ? [...valid, id]
          : valid;
    });
  };

  if (available.length < 2) return null;

  const criteria: [string, (p: JobProposal) => string][] = [
    ["Professional title", p => p.freelancer_title || "Not provided"],
    ["Proposed price", p => `${p.job_currency} ${p.proposed_amount}`],
    ["Duration", p => p.duration.replaceAll("_", " ")],
    ["Milestones", p => String(p.compensation_plan.length)],
    ["Cover letter", p => p.cover_letter],
    ["Screening answers", p =>
      (p.screening_answers ?? []).map(
        item => `${item.question}\n${item.answer}`
      ).join("\n\n") || "No screening answers"],
    ["Attachments", p => String(p.attachments.length)],
  ];

  return (
    <section className="my-5 space-y-5 rounded-2xl border border-purple-100 bg-[#faf7fc] p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-purple-100 p-3 text-[#650b83]">
          <UsersRound size={22}/>
        </div>
        <div>
          <h3 className="font-semibold text-[#650b83]">Compare applicants</h3>
          <p className="text-sm text-gray-500">
            Select two or three applicants from this page.
          </p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {available.map(p => {
          const checked = chosen.some(item => item.id === p.id);

          return (
            <label key={p.id}
              className="flex items-center gap-3 rounded-xl border bg-white p-3">
              <input
                type="checkbox"
                checked={checked}
                disabled={!checked && chosen.length >= 3}
                onChange={() => toggle(p.id)}
                className="accent-[#650b83]"
              />
              <span className="min-w-0 break-words text-sm">
                {p.freelancer_name || "Freelancer"}
                {p.shortlisted && (
                  <span className="block text-xs text-[#650b83]">
                    Shortlisted
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {chosen.length >= 2 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed text-left text-sm">
            <thead>
              <tr>
                <th className="w-32 p-3">Criteria</th>
                {chosen.map(p => (
                  <th key={p.id} className="p-3 text-[#650b83]">
                    {p.freelancer_name || "Freelancer"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {criteria.map(([label, format]) => (
                <tr key={label} className="border-t border-purple-100 align-top">
                  <th className="p-3 font-medium text-gray-600">{label}</th>
                  {chosen.map(p => (
                    <td key={p.id} className="p-3 whitespace-pre-wrap break-words">
                      {format(p)}
                    </td>
                  ))}
                </tr>
              ))}

              {canManage && (
                <tr className="border-t border-purple-100">
                  <th className="p-3">Selection</th>
                  {chosen.map(p => (
                    <td key={p.id} className="p-3">
                      <ShortlistButton proposal={p}/>
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

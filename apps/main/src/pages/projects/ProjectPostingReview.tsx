import * as React from "react";
import { CheckCircle2, Circle, ClipboardList } from "lucide-react";
import type { PostJobFormValues } from "./postJobSchema";

export default function ProjectPostingReview({
  values,
  currency = "USD",
  specialisation,
}: {
  values: PostJobFormValues;
  currency?: string;
  specialisation?: string;
}) {
  const deliverables = (values.expectedDeliverables ?? "")
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean);

  const checks = [
    ["Project overview",
      values.title.trim().length >= 5 &&
      Boolean(values.category.trim())],
    ["Scope of work",
      values.description.trim().length >= 20],
    ["Budget and timeline",
      Boolean(values.budgetType && values.duration) &&
      Number.isFinite(Number(values.totalBudget)) &&
      Number(values.totalBudget) > 0],
    ["Freelancer requirements",
      Boolean(values.experienceLevel) &&
      Number(values.freelancers) >= 1 &&
      values.skills.length > 0],
  ] as const;

  const completed = checks.filter(([, done]) => done).length;

  const durationLabels = {
    less_than_1_month: "Less than 1 month",
    "1_to_3_months": "1–3 months",
    "3_to_6_months": "3–6 months",
  };

  const budget = values.totalBudget.trim()
    ? `${currency} ${values.totalBudget.trim()}${values.budgetType === "hourly" ? " / hour" : ""}`
    : "Not specified";

  return (
    <section
      aria-labelledby="project-review-heading"
      className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-purple-50 p-3 text-[#650b83]">
          <ClipboardList size={23} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="project-review-heading"
            className="text-lg font-semibold text-[#650b83]">
            Review your project
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Check your project brief before sharing it with freelancers.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-gray-50 p-4">
        <div className="flex justify-between gap-3 text-sm">
          <span className="font-medium">Project brief progress</span>
          <span className="text-[#650b83]">{completed} of 4 sections</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100">
          <div className="h-full rounded-full bg-[#650b83] transition-all"
            style={{ width: `${completed * 25}%` }} />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {checks.map(([name, done]) => (
            <div key={name} className="flex items-center gap-2 text-sm">
              {done
                ? <CheckCircle2 size={17} className="text-green-600 shrink-0"/>
                : <Circle size={17} className="text-gray-400 shrink-0"/>}
              <span className={done ? "text-gray-800" : "text-gray-500"}>
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs uppercase tracking-wider text-gray-500">
          Project preview
        </p>
        <h3 className="mt-2 break-words text-xl font-semibold text-gray-900">
          {values.title.trim() || "Your project title"}
        </h3>
        <p className="mt-1 text-sm text-[#650b83]">
          {values.category || "Category not selected"}
          {specialisation && (
            <span className="text-gray-500"> · {specialisation}</span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          [
            values.budgetType === "hourly" ? "Hourly rate" : "Project budget",
            budget,
          ],
          [
            "Project duration",
            values.duration ? durationLabels[values.duration] : "Not selected",
          ],
          [
            "Experience level",
            values.experienceLevel || "Not selected",
          ],
          [
            "Freelancers required",
            values.freelancers ?? "Not specified",
          ],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-gray-100 p-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-1 text-sm font-semibold capitalize break-words">
              {value}
            </p>
          </div>
        ))}
      </div>

      {values.targetDeliveryDate && (
        <div className="rounded-xl bg-purple-50 p-4">
          <p className="text-xs text-gray-500">Target delivery date</p>
          <p className="mt-1 font-semibold text-[#650b83]">
            {values.targetDeliveryDate}
          </p>
        </div>
      )}

      {values.description.trim() && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">Scope of work</h4>
          <p className="whitespace-pre-wrap break-words text-sm text-gray-600">
            {values.description}
          </p>
        </div>
      )}

      {values.responsibilities.trim() && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">Responsibilities</h4>
          <p className="whitespace-pre-wrap break-words text-sm text-gray-600">
            {values.responsibilities}
          </p>
        </div>
      )}

      <div>
        <h4 className="mb-2 text-sm font-semibold">Expected deliverables</h4>
        {deliverables.length ? (
          <ul className="space-y-2">
            {deliverables.map((item, index) => (
              <li key={index} className="flex gap-2 text-sm text-gray-600">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-[#650b83]" />
                <span className="break-words min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">
            Add clear deliverables to help freelancers understand what success looks like.
          </p>
        )}
      </div>

      {Boolean(values.screeningQuestions?.trim()) && (
        <div className="rounded-xl border border-purple-100 p-4">
          <h4 className="mb-3 text-sm font-semibold">
            Applicant screening questions
          </h4>

          <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-600">
            {(values.screeningQuestions ?? "")
              .split(/\r?\n/)
              .map(question => question.trim())
              .filter(Boolean)
              .map((question, index) => (
                <li key={index} className="break-words">
                  {question}
                </li>
              ))}
          </ol>
        </div>
      )}

      {values.skills.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">Required skills</h4>
          <div className="flex flex-wrap gap-2">
            {values.skills.map((skill, index) => (
              <span key={index}
                className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-medium text-[#650b83]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500">
        This is a preview of your brief. Final publication is subject to
        project validation.
      </p>
    </section>
  );
}

import * as React from "react";
import { Check, BriefcaseBusiness, ClipboardList, Wallet,
  UsersRound, FileCheck2 } from "lucide-react";
import { projectPostingSteps } from "./projectPostingSteps";

const icons = [
  BriefcaseBusiness, ClipboardList, Wallet, UsersRound, FileCheck2,
];

export default function ProjectPostingProgress({
  step,
}: {
  step: number;
}) {
  return (
    <div className="mb-7 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#650b83]">
            Project workspace
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Step {step + 1} of {projectPostingSteps.length}
          </p>
        </div>
        <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-[#650b83]">
          {Math.round((step + 1) / projectPostingSteps.length * 100)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Project posting progress"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={step + 1}
        className="h-2 overflow-hidden rounded-full bg-purple-100"
      >
        <div
          className="h-full rounded-full bg-[#650b83] transition-all duration-300 motion-reduce:transition-none"
          style={{ width: `${(step + 1) * 20}%` }}
        />
      </div>

      <ol className="grid grid-cols-5 gap-2">
        {projectPostingSteps.map((item, index) => {
          const Icon = icons[index];
          const current = index === step;
          const visited = index < step;

          return (
            <li
              key={item.title}
              aria-current={current ? "step" : undefined}
              className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-center ${
                current
                  ? "border-purple-200 bg-purple-50 text-[#650b83]"
                  : visited
                    ? "border-purple-100 text-[#650b83]"
                    : "border-transparent text-gray-500"
              }`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                current
                  ? "bg-[#650b83] text-white"
                  : visited
                    ? "bg-purple-100"
                    : "bg-gray-100"
              }`}>
                {visited ? <Check size={18} /> : <Icon size={18} />}
              </span>
              <span className="text-xs font-medium hidden sm:block">
                {item.title}
              </span>
              <span className="sr-only sm:hidden">{item.title}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

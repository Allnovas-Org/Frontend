import React, { useEffect } from "react";
import { BriefcaseBusiness, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "../../../../../store/useAuthStore";
import ProjectsSection from "../../../../personalInfoSettings/Project/ProjectsSection";
import type { FreelancerOnboardingStepProps } from "./types";

export default function PortfolioStep({
  registerSave,
}: FreelancerOnboardingStepProps) {
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    registerSave(9, async () => {
      // Portfolio projects are saved directly by the project editor.
    });
  }, [registerSave]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-purple-200 bg-purple-50/40 p-5">
        <div className="flex items-start gap-4">
          <BriefcaseBusiness
            size={26}
            className="shrink-0 text-[#650b83]"
          />
          <div>
            <h3 className="text-base font-semibold">
              Let your work speak for you.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Give potential clients a better understanding of
              your abilities by sharing projects you have worked on.
              You do not need previous paying clients to get started.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            "Professional and freelance projects",
            "Personal and independent projects",
            "Academic and training projects",
            "Volunteer and community work",
          ].map(item => (
            <div key={item} className="flex items-start gap-2 text-xs">
              <CheckCircle2
                size={16}
                className="shrink-0 text-green-600"
              />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {user?.id && (
        <ProjectsSection userId={user.id} showEdit/>
      )}

      <p className="text-xs leading-relaxed text-gray-500">
        Your saved projects will appear in your Portfolio workspace.
        You can add more projects or update existing ones later.
      </p>
    </div>
  );
}

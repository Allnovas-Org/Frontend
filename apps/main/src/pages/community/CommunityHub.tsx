import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import React from "react";
import { Link } from "react-router-dom";
import { Users, Compass } from "lucide-react";
import { GroupsList } from "./Groups";
import { useCommunityBase } from "./useCommunityBase";

export default function CommunityHub() {
  const base = useCommunityBase();

  return (
    <div className="min-w-0 space-y-6">
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#32103f] to-[#791b96] p-7 sm:p-10 text-white">
        <Users aria-hidden="true" size={150} strokeWidth={0.7} className="absolute -right-3 -bottom-5 text-white/15" />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-widest text-purple-200">
            Your professional spaces
          </p>
          <h1 className="an-joined-page-heading mt-3 text-3xl font-semibold sm:text-4xl">
            My communities
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-purple-100">
            Keep up with the communities you belong to and connect with people who share your interests.
          </p>
        </div>
      </section>

      <section className="an-workspace-card rounded-3xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="an-joined-section-heading text-xl font-semibold text-gray-900">Joined communities</h2>
        <p className="mb-5 mt-1 text-sm text-gray-500">Your communities, all in one place.</p>
        <GroupsList joined />
      </section>

      <section className="an-workspace-card rounded-3xl border border-purple-100 bg-white p-6">
        <Compass size={28} className="mb-3 text-purple-700" />
        <h2 className="an-network-expand-heading text-lg font-semibold text-gray-900">Expand your network</h2>
        <p className="mb-4 mt-2 text-sm text-gray-500">Find more professional communities and discover new perspectives.</p>
        <Link to={`${base}/categories`} className="inline-flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm font-semibold text-[#650b83]">
          Explore communities <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

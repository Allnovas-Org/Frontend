import { useState } from "react";
import { Link } from "react-router-dom";
import { StatsRow } from "../../../components/dashboard/internship/StatsRow";
import { FilterPills } from "../../../components/dashboard/internship/FilterPills";
import { InternshipCard } from "../../../components/dashboard/internship/InternshipCard";
import {
  internshipStats,
  internshipRoleOptions,
  internshipPreviewListings,
  totalOpenRoles,
} from "./data/mockInternshipData";

export function InternshipPage() {
  const [activeRole, setActiveRole] = useState("All Roles");
  const filteredListings = internshipPreviewListings.filter((listing) => {
    if (activeRole === "All Roles") return true;
    if (activeRole === "Remote") return listing.location.includes("Remote");
    if (activeRole === "Full-stack") return listing.title.includes("Full-stack");
    return listing.title.toLowerCase().includes(activeRole.toLowerCase());
  });

  return (
    <div className="flex flex-col gap-4">
      <StatsRow stats={internshipStats} />

      <FilterPills
        options={internshipRoleOptions}
        activeOption={activeRole}
        onSelect={setActiveRole}
      />

      <div className="flex items-center justify-between">
        <p className="text-base font-bold text-gray-900">More opportunity</p>
        <Link to="/dashboard/internship/all" className="text-sm font-medium text-[#7800B3] hover:underline">
          See all {totalOpenRoles}
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {filteredListings.length ? filteredListings.map((listing) => (
          <InternshipCard key={listing.id} listing={listing} />
        )) : <p className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">No roles match this filter. Try another role.</p>}
      </div>
    </div>
  );
}

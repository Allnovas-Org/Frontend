import { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { FilterPills } from "../../../../components/dashboard/internship/FilterPills";
import { StatsRow } from "../../../../components/dashboard/internship/StatsRow";
import { InternshipCard } from "../../../../components/dashboard/internship/InternshipCard";
import {
  internshipStats,
  allInternshipListings,
  internshipRoleOptions,
} from "../data/mockInternshipData";

export function AllInternshipsPage() {
  const [activeRole, setActiveRole] = useState("All Roles");
  const [search, setSearch] = useState("");
  const results = useMemo(
    () =>
      allInternshipListings.filter((listing) => {
        const matchesRole =
          activeRole === "All Roles" ||
          (activeRole === "Remote" && listing.location.includes("Remote")) ||
          (activeRole === "Full-stack" && listing.title.includes("Full-stack")) ||
          (activeRole !== "Remote" &&
            activeRole !== "Full-stack" &&
            listing.title.toLowerCase().includes(activeRole.toLowerCase()));
        const matchesSearch = `${listing.title} ${listing.companyName} ${listing.location}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());
        return matchesRole && matchesSearch;
      }),
    [activeRole, search],
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <Link to="/dashboard/internship" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#7800B3]">
        <ArrowLeft size={16} /> Back to internships
      </Link>
      <StatsRow stats={internshipStats} />
      <header>
        <h1 className="text-2xl font-bold text-gray-950">Internship opportunities</h1>
        <p className="mt-1 text-sm text-gray-500">Explore roles matched to your skills and career interests.</p>
      </header>
      <label className="relative block">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search internships" placeholder="Search role, company, or location" className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#7800B3]" />
      </label>
      <FilterPills options={internshipRoleOptions} activeOption={activeRole} onSelect={setActiveRole} />
      <p className="text-sm font-semibold text-gray-800">{results.length} matching roles</p>
      <div className="flex flex-col gap-3">
        {results.length ? results.map((listing) => (
          <InternshipCard key={listing.id} listing={listing} />
        )) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <h2 className="font-semibold text-gray-900">No matching internships</h2>
            <p className="mt-1 text-sm text-gray-500">Try another search or clear the selected role filter.</p>
          </div>
        )}
      </div>
      <p className="text-xs leading-5 text-gray-500">Listing data is a frontend preview. Applications, saved roles, and live availability require the internship API.</p>
    </div>
  );
}

export const InternshipAllPage = AllInternshipsPage;

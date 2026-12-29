import { Avatar } from "./PeoplePreview";
import type { Company } from "../mocks/recruiters";

function StatusBadge({ value }: { value: Company["status"] }) {
  const styles = {
    Verified: "bg-green-50 text-green-700",
    Active: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Inactive: "bg-gray-100 text-gray-500",
  } satisfies Record<Company["status"], string>;

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${styles[value]}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}

export function RecruitersTable({
  rows,
  onSelect,
}: {
  rows: Company[];
  onSelect: (company: Company) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[790px] text-left text-sm">
        <thead className="bg-[#fbf6ff] text-[#160b21]">
          <tr>
            {["Company", "Recruiters", "Opportunities", "Performance", "Status", "Action"].map((label) => (
              <th key={label} scope="col" className="px-4 py-4 font-medium">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((company) => (
            <tr key={company.id} className="border-t border-gray-200 transition-colors hover:bg-purple-50/30">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={company.name} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#160b21]">{company.name}</p>
                    <p className="mt-1 truncate text-xs text-gray-500">{company.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium text-[#160b21]">{company.recruiter}</p>
                <p className="mt-1 text-xs text-gray-500">{company.recruiterEmail}</p>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium">{company.roles === null ? "—" : `${company.roles} Roles`}</p>
                <p className="mt-1 max-w-48 truncate text-xs text-gray-500">{company.skills.join(", ") || "—"}</p>
              </td>
              <td className="px-4 py-3">
                {company.performance === null ? "—" : <div className="flex items-center gap-2">
                  <div
                    className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100"
                    role="progressbar"
                    aria-label={`${company.name} performance`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={company.performance}
                  >
                    <div
                      className={`h-full rounded-full ${company.performance >= 88 ? "bg-green-600" : "bg-amber-400"}`}
                      style={{ width: `${company.performance}%` }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${company.performance >= 88 ? "text-green-700" : "text-amber-700"}`}>
                    {company.performance}%
                  </span>
                </div>}
              </td>
              <td className="px-4 py-3"><StatusBadge value={company.status} /></td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSelect(company)}
                  className="font-medium text-purple-700 hover:text-purple-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-10 text-center text-gray-500">No companies match your filters.</p>}
    </div>
  );
}

import React, { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import type { EngagementFilters } from "../../../services/engagements.service";

type Props = { filters: EngagementFilters; onChange: (filters: EngagementFilters) => void };

const WorkHistorySideBar: React.FC<Props> = ({ filters, onChange }) => {
	const [openDropdown, setOpenDropdown] = useState<string | null>(null);

	const dropdowns = [
		{
			label: "Project Categories",
			key: "category" as const,
			options: [["", "All Categories"], ...["Web Design", "Prototype", "Mobile App", "Landing Page"].map((item) => [item, item])],
		},
		{
			label: "Budget Range",
			key: "budget" as const,
			options: [["", "All Budgets"], ["under_1000", "Under $1,000"], ["1000_6000", "$1,000 - $6,000"], ["6000_10000", "$6,000 - $10,000"], ["over_10000", "Over $10,000"]],
		},
		{
			label: "Sort By",
			key: "sort" as const,
			options: [["", "Newest First"], ["date", "Date"], ["budget", "Budget"], ["rating", "Rating"]],
		},
		{
			label: "Date Range",
			key: "date_range" as const,
			options: [["", "All"], ["30_days", "Last 30 days"], ["3_months", "Last 3 Months"], ["year", "Last year"]],
		},
		{
			label: "Status",
			key: "status" as const,
			options: [["", "All"], ["completed", "Completed"], ["active", "Active"], ["pending", "Pending"], ["cancelled", "Cancelled"]],
		},
	];

	return (
		<div className="w-full max-w-xs bg-white p-6 rounded-lg shadow-sm mt-20">
			{/* Header */}
			<div className="flex items-center justify-between mb-8">
				<h2 className="text-xl font-semibold text-gray-900">Filters</h2>
				<button type="button" onClick={() => { onChange({}); setOpenDropdown(null); }} className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors">
					Reset all
				</button>
			</div>

			{/* Search Input */}
			<div className="mb-6">
				<label className="block text-sm font-medium text-gray-900 mb-2">
					Search Projects
				</label>
				<div className="relative">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
					<input
						type="text"
						value={filters.search ?? ""}
						onChange={(event) => onChange({ ...filters, search: event.target.value })}
						maxLength={200}
						placeholder="Search by title, clients or skills..."
						className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200"
					/>
				</div>
			</div>

			{/* Custom Dropdowns */}
			{dropdowns.map((dropdown, index) => (
				<div
					key={dropdown.label}
					className={index < dropdowns.length - 1 ? "mb-6" : ""}
				>
					<label className="block text-sm font-medium text-gray-900 mb-2">
						{dropdown.label}
					</label>
					<div className="relative">
						{/* Trigger Button */}
						<button
							type="button"
							onClick={() =>
								setOpenDropdown(
									openDropdown === dropdown.label ? null : dropdown.label,
								)
							}
							className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors"
						>
							{dropdown.options.find(([value]) => value === (filters[dropdown.key] ?? ""))?.[1]}
							<ChevronDown
								className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
									openDropdown === dropdown.label ? "rotate-180" : ""
								}`}
							/>
						</button>

						{/* Dropdown Menu */}
						{openDropdown === dropdown.label && (
							<div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-md z-10 overflow-hidden">
								{dropdown.options.map(([value, label]) => (
									<button
										key={value}
										type="button"
										onClick={() => {
											onChange({ ...filters, [dropdown.key]: value || undefined });
											setOpenDropdown(null);
										}}
										className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
									>
										{label}
									</button>
								))}
							</div>
						)}
					</div>
				</div>
			))}
			<p className="mt-4 text-xs text-gray-500">Budget filters and sorting use USD proposals only.</p>
		</div>
	);
};

export default WorkHistorySideBar;

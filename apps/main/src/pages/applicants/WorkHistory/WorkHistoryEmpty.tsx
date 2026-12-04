import React, { useState } from "react";
import { Briefcase, ArrowRight, Search, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { EngagementFilters } from "../../../services/engagements.service";

const statuses = ["completed", "active", "pending", "cancelled"] as const;
const budgets = [["under_1000", "Under $1,000"], ["1000_6000", "$1,000 - $6,000"], ["6000_10000", "$6,000 - $10,000"], ["over_10000", "Over $10,000"]] as const;
const sorts = [["date", "Date"], ["budget", "Budget"], ["rating", "Rating"]] as const;
const ranges = [["30_days", "Last 30 days"], ["3_months", "Last 3 Months"], ["year", "Last year"]] as const;

const WorkHistoryEmpty: React.FC<{ filters: EngagementFilters; onChange: (filters: EngagementFilters) => void }> = ({ filters, onChange }) => {
  const [more, setMore] = useState(false);
  const filtered = Object.values(filters).some(Boolean);
  return (
  <div className='min-h-screen bg-white p-4 md:p-6 lg:p-8 lg:ml-8 flex-1'>
    <h1 className='text-2xl sm:text-3xl font-bold text-gray-900 mt-8 md:mt-12 lg:mt-16'>Work History</h1>
    <div className='flex flex-col sm:flex-row gap-4 mt-8 relative'>
      <div className='w-full sm:w-32 sm:flex-auto relative'>
        <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
        <input value={filters.search ?? ""} onChange={(event) => onChange({ ...filters, search: event.target.value })} maxLength={200} placeholder='Search by projects, clients or skills...' className='w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-200' />
      </div>
      <div className='relative w-full sm:w-48 lg:w-64'>
        <select aria-label="Project category" value={filters.category ?? ""} onChange={(event) => onChange({ ...filters, category: event.target.value || undefined })} className='appearance-none w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-500 bg-white'>
          <option value="">All Categories</option>{["Web Design", "Prototype", "Mobile App", "Landing Page"].map((category) => <option key={category}>{category}</option>)}
        </select><ChevronDown className='pointer-events-none absolute right-4 top-3 text-gray-400 w-5 h-5' />
      </div>
      <div className='relative w-full sm:w-48 lg:w-64'>
        <select aria-label="Status" value={filters.status ?? ""} onChange={(event) => onChange({ ...filters, status: statuses.find((status) => status === event.target.value) })} className='appearance-none w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-500 bg-white'>
          <option value="">All</option>{statuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
        </select><ChevronDown className='pointer-events-none absolute right-4 top-3 text-gray-400 w-5 h-5' />
      </div>
      <div className='relative'><button type="button" onClick={() => setMore(!more)} aria-expanded={more} className='w-full sm:w-auto px-6 py-3 border border-gray-300 rounded-lg text-sm text-gray-500 hover:bg-gray-50 flex items-center gap-2 justify-center'>
        <SlidersHorizontal className='w-5 h-5' /> More Filters
      </button>{more && <div className="absolute right-0 mt-2 w-full sm:w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
        <div className="p-4 border-b border-gray-200"><h3 className="text-sm font-semibold mb-3">Filter by Budget (USD)</h3>{budgets.map(([value, label]) => <button key={value} type="button" onClick={() => onChange({ ...filters, budget: filters.budget === value ? undefined : value })} className={`w-full text-left px-3 py-2 rounded text-sm ${filters.budget === value ? "bg-red-50 text-red-600" : "hover:bg-gray-50"}`}>{label}</button>)}</div>
        <div className="p-4 border-b border-gray-200"><h3 className="text-sm font-semibold mb-3">Sort By</h3>{sorts.map(([value, label]) => <button key={value} type="button" onClick={() => onChange({ ...filters, sort: filters.sort === value ? undefined : value })} className={`w-full text-left px-3 py-2 rounded text-sm ${filters.sort === value ? "bg-red-50 text-red-600" : "hover:bg-gray-50"}`}>{label}</button>)}</div>
        <div className="p-4"><h3 className="text-sm font-semibold mb-3">Date Range</h3>{ranges.map(([value, label]) => <button key={value} type="button" onClick={() => onChange({ ...filters, date_range: filters.date_range === value ? undefined : value })} className={`w-full text-left px-3 py-2 rounded text-sm ${filters.date_range === value ? "bg-red-50 text-red-600" : "hover:bg-gray-50"}`}>{label}</button>)}</div>
      </div>}</div>
    </div>
    <div className='flex flex-col items-center justify-center mt-16 sm:mt-20 lg:mt-32 px-4'>
    <div className='w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6'>
      <Briefcase className='w-8 h-8 sm:w-10 sm:h-10 text-gray-400' strokeWidth={1.5} />
    </div>
    <h2 className='text-lg sm:text-xl font-semibold text-gray-900 mb-3 text-center'>
      {filtered ? "No work history matches your filters." : "You don't have any work histories yet."}
    </h2>
    <p className='text-gray-600 text-center max-w-md mb-8 text-sm sm:text-base'>
      {filtered ? "Try changing or resetting your filters." : "Your offers, active and completed engagements will be available here."}
    </p>
    <Link
      to='/applicants'
      className='px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2 transition-colors'
    >
      Browse openings
      <ArrowRight className='w-5 h-5' />
    </Link>
    </div>
  </div>
  );
};

export default WorkHistoryEmpty;

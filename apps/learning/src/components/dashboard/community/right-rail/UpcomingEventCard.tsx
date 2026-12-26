import { CalendarBlank } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import type { UpcomingEventSummary } from "../../../../shared/types/community";
import { useCommunityState } from "../../../../pages/dashboard/community/communityState";

interface UpcomingEventCardProps {
  events: UpcomingEventSummary[];
}

export function UpcomingEventCard({ events }: UpcomingEventCardProps) {
  const { basePath } = useCommunityState();
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="mb-3 flex items-center gap-2">
        <CalendarBlank size={18} weight="regular" className="text-gray-700" aria-hidden="true" />
        <p className="text-sm font-bold text-gray-900">Upcoming event</p>
      </div>
      <Link to={`${basePath}/events`} className="mt-2 inline-block text-xs text-[#7800B3]">View events</Link>
      <div className="flex flex-col gap-3">
        {events.map((event) => (
          <div key={event.id} className="border-t border-gray-100 pt-3 first:border-t-0 first:pt-0">
            <p className="text-sm font-medium text-gray-800">{event.title}</p>
            <p className="text-xs text-gray-400">{event.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

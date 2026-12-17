import { Bell, Settings } from "lucide-react";
import { Link } from "react-router-dom";

interface UserMenuProps {
  userName: string;
  avatarUrl?: string;
}

export function UserMenu({ userName, avatarUrl }: UserMenuProps) {
  return (
    <div className="flex items-center gap-2">
      <Link
        to="/dashboard/settings?tab=notifications"
        aria-label="Notifications"
        className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-50 hover:text-gray-900"
      >
        <Bell size={22} strokeWidth={1.5} />
        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />
      </Link>

      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={userName}
          className="h-9 w-9 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-medium text-[#7800B3]">
          {userName.charAt(0)}
        </div>
      )}

      <Link
        to="/dashboard/settings"
        aria-label="Settings"
        className="hidden rounded-lg p-2 text-gray-700 hover:bg-gray-50 hover:text-gray-900 sm:inline-flex"
      >
        <Settings size={22} strokeWidth={1.5} />
      </Link>
    </div>
  );
}

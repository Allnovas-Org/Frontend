import { NavLink } from "react-router-dom";
import type { NavItem } from "../../../shared/types/dashboard";
import { NAV_ICON_STROKE_WIDTH } from "./sidebarConfig";
import { cn } from "../../../shared/utils/cn";

interface SidebarNavItemProps {
  item: NavItem;
  onNavigate?: () => void;
}

export function SidebarNavItem({ item, onNavigate }: SidebarNavItemProps) {
  const { label, path, icon: Icon } = item;

  return (
    <NavLink
      to={path}
      end={path === "/dashboard"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex items-center justify-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
          isActive
            ? "bg-[#7800B3] text-white font-medium"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700",
        )
      }
    >
      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center">
        <Icon
          size={18}
          strokeWidth={NAV_ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      </span>
      <span>{label}</span>
    </NavLink>
  );
}

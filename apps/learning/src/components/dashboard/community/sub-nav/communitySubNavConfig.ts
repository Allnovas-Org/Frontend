import {
  SquaresFour,
  TrendUp,
  Briefcase,
  PaintBrush,
  BookmarkSimple,
  CalendarBlank,
  Compass,
} from "@phosphor-icons/react";
import type { CommunityNavItem } from "../../../../shared/types/community";

export const communitySubNavItems: CommunityNavItem[] = [
  { label: "Feed", path: "feed", icon: SquaresFour },
  { label: "Trending", path: "trending", icon: TrendUp },
  { label: "Opportunities", path: "opportunities", icon: Briefcase },
  { label: "Showcase", path: "showcase", icon: PaintBrush },
  { label: "Saved", path: "saved", icon: BookmarkSimple },
  { label: "Events", path: "events", icon: CalendarBlank },
  { label: "Mentorship", path: "mentorship", icon: Compass },
];

import { communitySubNavItems } from "./communitySubNavConfig";
import { CommunitySubNavItem } from "./CommunitySubNavItem";

export function CommunitySubNav({ basePath }: { basePath: string }) {
  return (
    <nav
      aria-label="Community sections"
      className="flex shrink-0 gap-2 overflow-x-auto py-2
                 sm:w-44 sm:flex-col sm:overflow-visible sm:border-r sm:border-gray-200 sm:py-0 sm:pr-4"
    >
      {communitySubNavItems.map((item) => (
        <CommunitySubNavItem key={item.path} item={item} basePath={basePath} />
      ))}
    </nav>
  );
}

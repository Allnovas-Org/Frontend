import { SidebarNavItem } from "./SidebarNavItem";
import { primaryNavItems, secondaryNavItems } from "./sidebarConfig";

interface SidebarProps {
  isMobileNavOpen: boolean;
  onNavigate: () => void;
}

export function Sidebar({ isMobileNavOpen, onNavigate }: SidebarProps) {
  return (
    <>
      {isMobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-neutral-950/30 md:hidden"
          onClick={onNavigate}
        />
      )}
      <aside
        className={`fixed inset-y-[68px] left-0 z-40 flex w-[248px] flex-col justify-start overflow-y-auto border-r border-gray-100 bg-white px-4 py-5 transition-transform md:static md:z-auto md:h-auto md:w-[220px] md:translate-x-0 md:border-r-0 md:px-3 md:py-5 ${
          isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <nav
            aria-label="Main navigation"
            className="flex flex-col items-stretch justify-start gap-1.5"
          >
          {primaryNavItems.map((item) => (
              <SidebarNavItem
                key={item.path}
                item={item}
                onNavigate={onNavigate}
              />
          ))}
          </nav>
        </div>

        <nav
          aria-label="Account navigation"
          className="mt-4 flex flex-col items-stretch justify-start gap-1.5 border-t border-gray-100 pt-4"
        >
        {secondaryNavItems.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              onNavigate={onNavigate}
            />
        ))}
        </nav>
      </aside>
    </>
  );
}

import { Menu, X } from "lucide-react";
import { NavbarLogo } from "./NavbarLogo";
import { SearchInput } from "./SearchInput";
import { UserMenu } from "./UserMenu";

interface NavbarProps {
  userName: string;
  avatarUrl?: string;
  onMenuClick: () => void;
  isMobileNavOpen: boolean;
}

export function Navbar({
  userName,
  avatarUrl,
  onMenuClick,
  isMobileNavOpen,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 flex h-[68px] w-full flex-shrink-0 items-center gap-3 border-b border-gray-100 bg-white px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        aria-label={isMobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMobileNavOpen}
        className="rounded-lg p-2 text-gray-600 hover:bg-gray-50 md:hidden"
        onClick={onMenuClick}
      >
        {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <div className="shrink-0 md:hidden">
        <NavbarLogo compact />
      </div>
      <div className="hidden md:block">
        <NavbarLogo />
      </div>
      <div className="min-w-0 flex-1 md:flex-none">
        <SearchInput />
      </div>
      <div className="ml-auto flex-shrink-0">
        <UserMenu userName={userName} avatarUrl={avatarUrl} />
      </div>
    </header>
  );
}

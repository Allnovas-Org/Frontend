import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "../components/dashboard/navbar/Navbar";
import { Sidebar } from "../components/dashboard/sidebar/Sidebar";
import { SavedCoursesProvider } from "../shared/context/SavedCoursesContext";

// TODO: replace with real auth/user context once wired up
const currentUser = { name: "Shemilore", avatarUrl: undefined };

export function DashboardLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        userName={currentUser.name}
        avatarUrl={currentUser.avatarUrl}
        onMenuClick={() => setIsMobileNavOpen((open) => !open)}
        isMobileNavOpen={isMobileNavOpen}
      />
      <div className="relative flex min-h-0 flex-1">
        <Sidebar
          isMobileNavOpen={isMobileNavOpen}
          onNavigate={() => setIsMobileNavOpen(false)}
        />
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#fcfbfd] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <SavedCoursesProvider>
            <Outlet />
          </SavedCoursesProvider>
        </main>
      </div>
    </div>
  );
}

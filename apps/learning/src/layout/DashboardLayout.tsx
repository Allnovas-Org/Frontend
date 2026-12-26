import { useStudentProfile } from "../shared/context/studentProfileContext";
import { useState } from "react";
import { useAuthSession } from "../shared/hooks/useAuthSession";
import { Outlet } from "react-router-dom";
import { Navbar } from "../components/dashboard/navbar/Navbar";
import { Sidebar } from "../components/dashboard/sidebar/Sidebar";
import { SavedCoursesProvider } from "../shared/context/SavedCoursesContext";

export function DashboardLayout() {
  const { session } = useAuthSession();
  const { profile, photo } = useStudentProfile();

  const currentUser = {
    name: [
      profile?.first_name || session?.profile.first_name,
      profile?.last_name || session?.profile.last_name,
    ].filter(Boolean).join(" ") || "Student",
    avatarUrl: photo,
  };

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="learning-workspace flex h-dvh min-h-0 flex-col overflow-hidden bg-white">
      <div className="relative z-40 shrink-0">
      <Navbar
        userName={currentUser.name}
        avatarUrl={currentUser.avatarUrl}
        onMenuClick={() => setIsMobileNavOpen((open) => !open)}
        isMobileNavOpen={isMobileNavOpen}
      />
      </div>
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          isMobileNavOpen={isMobileNavOpen}
          onNavigate={() => setIsMobileNavOpen(false)}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain bg-[#fcfbfd] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <SavedCoursesProvider key={session?.profile.id ?? "signed-out"}>
            <Outlet />
          </SavedCoursesProvider>
        </main>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import allnovaLogo from "../assets/AllNova black 2 (1).png";
import { Search, Bell, Settings, Menu, X } from "lucide-react";
import adminProfile from "../assets/demilade.png";
import { PeoplePreview } from "../rebuild/components/PeoplePreview";
import { ProjectsPreview } from "../rebuild/components/ProjectsPreview";
const AdminLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const destinations = [
    ["Dashboard", "/admin"],
    ["User Management", "/admin/students"],
    ["Freelancers", "/admin/freelancers"],
    ["Recruiters / Clients", "/admin/recruiters-clients"],
    ["Projects", "/admin/projects"],
    ["Courses", "/admin/courses"],
    ["Applications", "/admin/applications"],
    ["Course / Internship Payments", "/admin/course-payments"],
    ["Freelancer Payments", "/admin/freelancer-payments"],
    ["Transactions", "/admin/transactions"],
    ["Messages", "/admin/messages"],
    ["Certificates", "/admin/certificates"],
    ["Community", "/admin/community"],
    ["Support Tickets", "/admin/support"],
    ["Administration", "/admin/administration"],
    ["Profile", "/admin/profile"],
    ["Settings", "/admin/settings"],
  ];
  const matches = search.trim()
    ? destinations.filter(([label]) => label.toLowerCase().includes(search.trim().toLowerCase()))
    : [];

  useEffect(() => {
    setMenuOpen(false);
    setSearch("");
    setNotificationsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("allnova-admin-settings-preferences.v1");
      const appearance: unknown = saved ? JSON.parse(saved)?.appearance : "light";
      const resolved = appearance === "dark" ? "dark" : "light";
      document.documentElement.dataset.adminAppearance = resolved;
      document.documentElement.style.colorScheme = resolved;
    } catch (error) {
      console.error("Could not load the saved admin appearance preference.", error);
      document.documentElement.dataset.adminAppearance = "light";
      document.documentElement.style.colorScheme = "light";
    }
  }, []);

  return (
    <div className="relative flex min-h-screen bg-gray-50">

      {/* Admin Sidebar */}
      {menuOpen && <button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}
      <div id="admin-navigation" className={`${menuOpen ? "block" : "hidden"} fixed bottom-0 left-0 top-20 z-40 w-64 bg-[#100018] lg:static lg:block lg:shrink-0 lg:pt-20`}>
        <AdminNavbar />
      </div>

      {/* Right Side Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top Navigation Bar */}
        <header className="fixed top-0 left-0 right-0 z-50 flex h-20 items-center justify-between gap-3 border-b border-gray-200 bg-white px-3 sm:px-6">
<button type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen((open) => !open)} className="rounded p-1 lg:hidden">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
{/* Allnova Logo */}
<div className="flex w-24 shrink-0 items-center justify-center sm:w-32 lg:w-64">
  <img
    src={allnovaLogo}
    alt="Allnova Logo"
    className="w-32 h-auto object-contain"
  />
</div>
          {/* Search Bar */}
<div className="relative w-full max-w-[576px] mx-auto">
  <Search
    size={18}
    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
  />

  <input
    type="text"
    placeholder="Search Allnova..."
    aria-label="Search admin navigation"
    value={search}
    onChange={event => setSearch(event.target.value)}
    onKeyDown={event => {
      if (event.key === "Escape") setSearch("");
      if (event.key === "Enter" && matches.length) {
        navigate(matches[0][1]);
        setSearch("");
      }
    }}
    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-purple-600"
  />
  {search.trim() && (
    <div className="absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
      {matches.length ? matches.map(([label, path]) => (
        <button key={path} type="button"
          onClick={() => { navigate(path); setSearch(""); }}
          className="block w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50">
          {label}
        </button>
      )) : <p className="p-3 text-sm text-gray-500">No matching sections</p>}
    </div>
  )}
</div>

          {/* Right Side Icons */}
          <div className="flex items-center gap-2 sm:ml-4 sm:gap-6">

           {/* Notifications */}
<button
  type="button"
  aria-label="Notifications"
  aria-expanded={notificationsOpen}
  onClick={() => { setNotificationsOpen(value => !value); setSearch(""); }}
  className="flex items-center justify-center text-gray-900"
>
  <span className="relative">
    <Bell size={24} strokeWidth={1.8} />
    {unread && <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-purple-600" />}
  </span>
</button>
  {notificationsOpen && (
    <div className="absolute right-3 top-[76px] w-[min(340px,90vw)] rounded-xl border border-gray-200 bg-white p-5 shadow-lg">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Notifications</h2>
        <button type="button" onClick={() => setUnread(false)}
          className="text-xs text-purple-700">Mark all as read</button>
      </div>
      <p className="mt-3 text-xs text-gray-500">Fictional preview notifications</p>
      {["New student registration", "Project awaiting review", "New application received"].map(item => (
        <div key={item} className="border-b border-gray-100 py-3 text-sm text-gray-700">
          {item}
        </div>
      ))}
      <button type="button" onClick={() => setNotificationsOpen(false)}
        className="mt-3 text-sm text-purple-700">Close</button>
    </div>
  )}

            {/* Admin Profile */}
<button type="button" aria-label="Open administrator profile"
      onClick={() => navigate("/admin/profile")}
      className="h-10 w-10 overflow-hidden rounded-full border-2 border-purple-100">
  <img
    src={adminProfile}
    alt="Admin Profile"
    className="h-full w-full object-cover object-top"
  />
</button>

            {/* Settings */}
            <button
  type="button"
  aria-label="Settings"
  onClick={() => navigate("/admin/settings")}
  className="flex items-center justify-center text-gray-500 hover:text-purple-700 transition-colors"
>
  <Settings size={24} strokeWidth={1.8} />
</button>

          </div>

        </header>

        {/* Dashboard Page Content */}
        <main className="min-w-0 flex-1 p-3 pt-24 sm:p-6 sm:pt-24">
          <PeoplePreview><ProjectsPreview><Outlet /></ProjectsPreview></PeoplePreview>
        </main>

      </div>

    </div>
  );
};

export default AdminLayout;

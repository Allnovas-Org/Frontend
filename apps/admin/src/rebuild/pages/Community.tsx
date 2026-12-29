import CommunityAnnouncements from "../components/CommunityAnnouncements";
import { useState } from "react";
import CommunityMemberManagement from "../components/CommunityMemberManagement";
import CommunityManagement from "../components/CommunityManagement";

export default function Community() {
  const [section, setSection] = useState("operations");
  return <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setSection("operations")}
          className={"rounded-xl px-5 py-3 text-sm font-semibold " +
            (section === "operations" ? "bg-[#8700D4] text-white" : "border")}>
          Community Operations
        </button>
        <button onClick={() => setSection("members")}
          className={"rounded-xl px-5 py-3 text-sm font-semibold " +
            (section === "members" ? "bg-[#8700D4] text-white" : "border")}>
          Member Management
        </button>
        <button onClick={() => setSection("announcements")}
          className={"rounded-xl px-5 py-3 text-sm font-semibold " +
            (section === "announcements" ? "bg-[#8700D4] text-white" : "border")}>
          Announcements
        </button>
      </div>
      {section === "announcements" ? <CommunityAnnouncements /> :
        section === "members" ? <CommunityMemberManagement /> :
        <CommunityManagement />}
    </div>;
}

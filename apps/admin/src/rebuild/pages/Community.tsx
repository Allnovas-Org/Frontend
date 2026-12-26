import { useState } from "react";
import CommunityMemberManagement from "../components/CommunityMemberManagement";
import CommunityManagement from "../components/CommunityManagement";

export default function Community() {
  const [members, setMembers] = useState(false);
  return <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setMembers(false)}
          className={"rounded-xl px-5 py-3 text-sm font-semibold " +
            (!members ? "bg-[#8700D4] text-white" : "border")}>
          Community Operations
        </button>
        <button onClick={() => setMembers(true)}
          className={"rounded-xl px-5 py-3 text-sm font-semibold " +
            (members ? "bg-[#8700D4] text-white" : "border")}>
          Member Management
        </button>
      </div>
      {members ? <CommunityMemberManagement /> : <CommunityManagement />}
    </div>;
}

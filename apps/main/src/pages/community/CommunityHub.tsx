import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, PeopleOutline, TrendingUp, Groups } from "@mui/icons-material";
import { InputAdornment, TextField } from "@mui/material";
import { getCommunityGroups, getCommunityMember } from "../../services/community.service";
import { useAuthStore } from "../../store/useAuthStore";
import CommunityFeed from "./CommunityFeed";
import { GroupsList } from "./Groups";

const CommunityHub = () => {
  const [activeTab, setActiveTab] = useState<"trending" | "new" | "challenges">("trending");
  const [search, setSearch] = useState("");
  const userId = useAuthStore((state) => state.user?.id);
  const member = useQuery({ queryKey: ["community", userId, "member", userId], queryFn: () => {
    if (!userId) throw new Error("Sign in to view your Community profile.");
    return getCommunityMember(userId);
  }, enabled: Boolean(userId), retry: false });
  const joined = useQuery({ queryKey: ["community", userId, "joined-count"], queryFn: () => getCommunityGroups(1, "", "", true), enabled: Boolean(userId), retry: false });
  return <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">

    <div className="mb-6 rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 to-white p-6 sm:p-8"><h1 className="text-3xl font-bold mb-2 text-gray-900">Community Hub</h1><p className="text-gray-600 text-sm">Discover communities, connect with professionals and share knowledge.</p>

    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"><div className="lg:col-span-2 min-w-0 space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"><h2 className="font-semibold text-lg mb-4">Joined Communities</h2><GroupsList joined /></div>
      <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"><h2 className="font-semibold text-lg mb-4">Available Communities</h2><GroupsList /></div>
      <h2 className="font-semibold text-lg text-gray-900">Community Discussions</h2>
      <div className="flex items-center gap-4"><TextField placeholder="Search discussions" value={search} onChange={(event) => setSearch(event.target.value)} variant="outlined" size="small" fullWidth sx={{ maxWidth: 400, backgroundColor: "white" }} InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: "#9ca3af", fontSize: 20 }} /></InputAdornment> }} /></div>
      <div className="flex flex-wrap rounded-xl border border-gray-200 bg-white p-1 mb-4">{(["trending", "new", "challenges"] as const).map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-3 rounded-lg font-medium relative ${activeTab === tab ? "bg-purple-50 text-[#6A0DAD]" : "text-gray-600 hover:text-gray-900"}`}>{tab === "new" ? "New" : tab === "trending" ? "Trending" : "Challenges"}{activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6A0DAD]" />}</button>)}</div>
      {activeTab === "challenges" ? <div className="bg-orange-50 border border-orange-200 rounded-lg p-5 text-sm text-gray-600">No challenges are available.</div> : <CommunityFeed search={search} category="" composing={false} onClose={() => undefined} groupOnly sort={activeTab === "trending" ? "trending" : "recent"} />}


    </div><aside className="space-y-6"><div className="bg-white rounded-2xl border border-gray-200 p-5"><h3 className="font-semibold text-gray-900 mb-4">Top Contributors</h3><p className="text-sm text-gray-500">Contributor rankings are not available.</p></div>
      <div className="bg-white rounded-2xl border border-gray-200 p-5"><h3 className="font-semibold text-gray-900 mb-4">Community Stats</h3>
        {(member.isError || joined.isError) && <p role="alert" className="text-sm text-red-600">Could not load community statistics.</p>}
        <div className="space-y-3">{[[<PeopleOutline sx={{ fontSize: 20, color: "#6A0DAD" }} />, "Followers", member.data?.followers], [<TrendingUp sx={{ fontSize: 20, color: "#ec4899" }} />, "Following", member.data?.following_count], [<Groups sx={{ fontSize: 20, color: "#10b981" }} />, "Communities", joined.data?.count]].map(([icon, label, value]) => <div key={String(label)} className="flex items-center justify-between"><div className="flex items-center gap-2 text-sm text-gray-600">{icon}<span>{label}</span></div><span className="font-semibold text-gray-900">{value ?? "—"}</span></div>)}</div>
      </div></aside></div>
  </div>;
};

export default CommunityHub;

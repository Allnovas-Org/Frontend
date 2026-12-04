import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowBack, Search, PeopleOutline, PersonAddOutlined, ArticleOutlined } from "@mui/icons-material";
import { Avatar } from "@mui/material";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { getCommunityConnections, getCommunityMember, toggleCommunityFollow } from "../../services/community.service";
import CommunityFeed from "./CommunityFeed";

export default function CommunityMember() {
  const params = useParams<{ memberId: string }>();
  const user = useAuthStore((state) => state.user);
  const memberId = params.memberId || user?.id;
  const location = useLocation();
  const client = useQueryClient();
  const [tab, setTab] = useState<"posts" | "followers" | "following">(location.pathname.endsWith("/followers") ? "followers" : "posts");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const base = `/${user?.userType === "Client" ? "clients" : "applicants"}/community`;
  useEffect(() => { setTab(location.pathname.endsWith("/followers") ? "followers" : "posts"); }, [location.pathname]);
  useEffect(() => { setPage(1); }, [tab, search, memberId]);
  const profile = useQuery({
    queryKey: ["community", user?.id, "member", memberId],
    queryFn: () => { if (!memberId) throw new Error("A member ID is required."); return getCommunityMember(memberId); },
    enabled: Boolean(user?.id && memberId), retry: false,
  });
  const connections = useQuery({
    queryKey: ["community", user?.id, "connections", memberId, tab, page, search],
    queryFn: () => {
      if (!memberId || tab === "posts") throw new Error("A member and connection type are required.");
      return getCommunityConnections(memberId, tab, page, search);
    },
    enabled: Boolean(user?.id && memberId && tab !== "posts"), retry: false,
  });
  const follow = useMutation({
    mutationFn: ({ id, following }: { id: string; following: boolean }) => toggleCommunityFollow(id, following),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["community", user?.id] }); },
  });
  const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  const followStyle = "shrink-0 rounded-xl border border-purple-200 px-4 py-2 text-sm font-medium text-[#6A0DAD] hover:bg-purple-50 transition-colors disabled:opacity-50";
  return <div className="min-h-screen bg-gray-50 px-4 sm:px-6 py-8 mt-16">
    <div className="max-w-5xl mx-auto space-y-5">
      <Link to={base} className="inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"><ArrowBack fontSize="small" /> Back to Community</Link>
      {profile.isLoading && <p role="status" className="rounded-xl bg-white p-6 text-gray-500">Loading community profile...</p>}
      {profile.isError && <p role="alert" className="rounded-xl bg-white p-6 text-red-600">This community profile is unavailable or could not be loaded.</p>}
      {profile.data && <>
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#370b55] via-[#7919b4] to-[#a855d5] px-6 sm:px-8 pt-8 pb-16 text-white">
            <div aria-hidden="true" className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/20" />
            <div aria-hidden="true" className="absolute right-8 -top-16 h-64 w-64 rounded-full border border-white/20" />
            <p className="relative text-xs font-medium tracking-widest uppercase">Allnova Community</p>
            <p className="relative mt-2 text-xl font-medium">Connect. Collaborate. Grow.</p>
          </div>
          <div className="relative px-6 sm:px-8 pb-6">
            <div className="-mt-10 mb-3"><Avatar sx={{ width: 80, height: 80, bgcolor: "#f3e8ff", color: "#6A0DAD", border: "4px solid white", fontSize: 26 }}>{initials(profile.data.name)}</Avatar></div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0"><h1 className="text-2xl font-semibold text-gray-900 break-words">{profile.data.name}</h1><p className="mt-1 text-sm text-gray-500">Community profile</p></div>
              {profile.data.id !== user?.id && <button type="button" className={followStyle} disabled={follow.isPending} onClick={() => follow.mutate({ id: profile.data.id, following: profile.data.following })}>{profile.data.following ? "Unfollow" : "Follow"}</button>}
            </div>
            <div className="mt-5 flex gap-8">
              <button type="button" onClick={() => setTab("followers")} className="text-left hover:text-purple-700"><span className="block text-xl font-semibold">{profile.data.followers}</span><span className="text-sm text-gray-500">Followers</span></button>
              <button type="button" onClick={() => setTab("following")} className="text-left hover:text-purple-700"><span className="block text-xl font-semibold">{profile.data.following_count}</span><span className="text-sm text-gray-500">Following</span></button>
            </div>
          </div>
        </section>
        <nav aria-label="Profile sections" className="grid grid-cols-3 gap-2 rounded-2xl border border-gray-200 bg-white p-2">
          {(["posts", "followers", "following"] as const).map((value) => { const Icon = value === "posts" ? ArticleOutlined : value === "followers" ? PeopleOutline : PersonAddOutlined; return <button type="button" key={value} aria-pressed={tab === value} onClick={() => setTab(value)} className={`flex flex-wrap items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-colors ${tab === value ? "bg-[#6A0DAD] text-white" : "text-gray-600 hover:bg-purple-50 hover:text-purple-700"}`}><Icon fontSize="small" />{value[0].toUpperCase() + value.slice(1)}</button>; })}
        </nav>
        {follow.isError && <p role="alert" className="text-red-600 text-sm">Could not update the follow. Please try again.</p>}
        {tab === "posts" ? <CommunityFeed search="" category="" composing={false} onClose={() => {}} authorId={profile.data.id} /> : <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">{tab === "followers" ? "Followers" : "Following"}</h2>
          <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus-within:border-purple-500"><Search fontSize="small" sx={{ color: "#9ca3af" }} /><input aria-label="Search connections" placeholder={`Search ${tab}...`} className="min-w-0 w-full bg-transparent text-sm outline-none" value={search} maxLength={200} onChange={(event) => setSearch(event.target.value)} /></label>
          {connections.isLoading && <p role="status" className="text-sm text-gray-500">Loading connections...</p>}
          {connections.isError && <p role="alert" className="text-red-600">Could not load connections.</p>}
          {connections.data?.results.length === 0 && <div className="rounded-xl border border-dashed border-gray-200 py-12 px-4 text-center"><div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-50 text-purple-700"><PeopleOutline fontSize="large" /></div><h3 className="font-medium text-gray-900">{search.trim() ? "No matching connections" : tab === "followers" ? "No followers yet" : "Not following anyone yet"}</h3><p className="mt-2 text-sm text-gray-500">{search.trim() ? "Try a different search." : "Community connections will appear here as this network grows."}</p><Link to={base} className="mt-5 inline-block rounded-lg bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700">Explore Community</Link></div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{connections.data?.results.map((person) => <div key={person.id} className="rounded-xl p-4 border border-gray-200 flex flex-wrap items-center justify-between gap-3 hover:border-purple-200 transition-colors">
            <Link to={`${base}/members/${encodeURIComponent(person.id)}`} className="flex min-w-0 items-center gap-3"><Avatar sx={{ width: 44, height: 44, bgcolor: "#f3e8ff", color: "#6A0DAD" }}>{initials(person.name)}</Avatar><span className="font-medium text-gray-900 break-words min-w-0">{person.name}</span></Link>
            {person.id !== user?.id && <button type="button" disabled={follow.isPending} onClick={() => follow.mutate({ id: person.id, following: person.following })} className={followStyle}>{person.following ? "Unfollow" : "Follow"}</button>}
          </div>)}</div>
          {connections.data && (connections.data.previous || connections.data.next || page > 1) && <div className="flex items-center justify-center gap-4 text-sm"><button type="button" className={followStyle} disabled={!connections.data.previous} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page}</span><button type="button" className={followStyle} disabled={!connections.data.next} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
        </section>}
      </>}
    </div>
  </div>;
}

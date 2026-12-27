import { NavLink } from "react-router-dom";
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, ArrowLeft, Users, MessageCircle, Plus, Home, LayoutGrid, Bookmark, UserRound, UserPlus } from "lucide-react";
import CategoryIcon from "./CategoryIcon";
import { Search } from "@mui/icons-material";
import { InputAdornment, TextField } from "@mui/material";
import { getCommunityGroup, getCommunityGroups, toggleGroupMembership } from "../../services/community.service";
import { useAuthStore } from "../../store/useAuthStore";
import CommunityFeed from "./CommunityFeed";
import { useCommunityBase } from "./useCommunityBase";

export function CommunityNavigation() {
  const base = useCommunityBase();
  const userId = useAuthStore(state => state.user?.id);
  const items = [{label:"Home Feed",path:base,Icon:Home},{label:"Explore Communities",path:`${base}/categories`,Icon:LayoutGrid},{label:"My Communities",path:`${base}/hub`,Icon:Users},{label:"Saved Posts",path:`${base}/saved-posts`,Icon:Bookmark},{label:"My Network",path:`${base}/followers`,Icon:UserPlus},...(userId ? [{label:"My Profile",path:`${base}/members/${encodeURIComponent(userId)}`,Icon:UserRound}] : [])];
  return <nav aria-label="Community navigation" className="rounded-2xl border border-gray-200 bg-white p-3 lg:sticky lg:top-24"><p className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Community workspace</p><div className="flex gap-1 overflow-x-auto lg:flex-col">{items.map(({label,path,Icon}) => <NavLink key={path} to={path} end={path === base} className={({isActive}) => `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm whitespace-nowrap ${isActive ? "bg-purple-50 text-[#650b83] font-medium" : "text-gray-600 hover:bg-gray-50"}`}><Icon size={19}/>{label}</NavLink>)}</div></nav>;
}

export function CommunitySubpage({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f7fa] pt-24 pb-8"><div className="mx-auto max-w-[1440px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-5 items-start"><CommunityNavigation/><div className="min-w-0">{children}</div></div></div>;
}

export function GroupsList({ category, joined = false }: { category?: string; joined?: boolean }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const userId = useAuthStore((state) => state.user?.id);
  const base = useCommunityBase();
  const groups = useQuery({ queryKey: ["community", userId, "groups", page, search, category, joined],
    queryFn: () => getCommunityGroups(page, search, category, joined), enabled: Boolean(userId), retry: false });
  return <div>
    <div className="flex items-center gap-3 mb-6">

      <TextField placeholder="Search communities" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} size="small" fullWidth InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 20 }} /></InputAdornment> }} />
    </div>
    {groups.isPending && <p role="status">Loading communities...</p>}
    {groups.isError && <p role="alert" className="text-red-600">Could not load communities. <button className="underline" onClick={() => void groups.refetch()}>Retry</button></p>}
    {groups.data?.results.length === 0 && <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">{joined ? "Your communities will appear here once you join them. Explore a professional space to get started." : "No groups match your search yet. Try another specialty or check back as the community grows."}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {groups.data?.results.map((group) => <Link key={group.id} to={`${base}/groups/${encodeURIComponent(group.slug)}`} className="flex flex-col bg-white rounded-xl p-4 border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all">
        <div className="flex items-start gap-3 mb-4"><CategoryIcon name={group.name} /><h3 className="font-semibold text-gray-900 text-base">{group.name}</h3></div>
        <p className="text-sm text-gray-600 mb-4 flex-1">{group.description || "Community discussion group"}</p>
        <div className="flex items-center justify-between text-xs text-gray-500"><span>{group.discussion_count > 0 ? `${group.discussion_count} discussions` : "Start a conversation"}</span><span>{group.member_count > 0 ? `${group.member_count} members` : "New community"}</span></div>
        <span className="mt-4 flex items-center justify-between rounded-lg bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-700">{group.joined ? "Open group" : "Explore community"}<ArrowRight size={16} /></span>
      </Link>)}
    </div>
    {(page > 1 || groups.data?.next) && <div className="flex items-center justify-center gap-4 mt-4 text-sm"><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!groups.data?.previous} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page}</span><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!groups.data?.next} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
  </div>;
}

export function GroupDetail() {
  const { slug = "" } = useParams();
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const userId = useAuthStore((state) => state.user?.id);
  const base = useCommunityBase();
  const navigate = useNavigate();
  const client = useQueryClient();
  const group = useQuery({ queryKey: ["community", userId, "group", slug], queryFn: () => getCommunityGroup(slug), enabled: Boolean(userId && slug), retry: false });
  const membership = useMutation({ mutationFn: (joined: boolean) => toggleGroupMembership(slug, joined),
    onSuccess: async (_result, wasJoined) => {
      client.removeQueries({ queryKey: ["community", userId, "posts"] });
      await client.invalidateQueries({ queryKey: ["community", userId] });
      if (wasJoined && group.data?.visibility === "restricted") navigate(`${base}/hub`);
    },
  });
  return <CommunitySubpage>
    {group.isPending && <p role="status">Loading community...</p>}
    {group.isError && <p role="alert" className="text-red-600">This community is unavailable or could not be loaded. <button className="underline" onClick={() => void group.refetch()}>Retry</button></p>}
    {group.data && <>
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#48115f] to-[#650b83] text-white mb-5">
        <Link to={`${base}/hub`} className="inline-flex items-center gap-2 text-sm text-purple-100 mb-4"><ArrowLeft size={16}/> Back to My Communities</Link><div className="flex flex-wrap items-start justify-between gap-4 mb-4"><div className="flex-1 min-w-0"><CategoryIcon name={group.data.name} /><p className="text-xs font-medium text-purple-200 mt-3 mb-2">{group.data.visibility === "public" ? "Public community" : "Restricted community"} {group.data.joined ? " / Member" : ""}</p><h1 className="text-2xl sm:text-3xl font-semibold mb-2">{group.data.name}</h1><p className="text-purple-100 text-sm">{group.data.description}</p></div>
          <button type="button" disabled={membership.isPending} onClick={() => membership.mutate(group.data.joined)} className="px-4 py-2 bg-white text-[#650b83] rounded-xl font-medium disabled:opacity-50">{group.data.joined ? "Leave" : "Join community"}</button></div>
        {membership.isError && <p role="alert" className="text-red-600">Could not update membership. Please try again.</p>}
        <div className="flex flex-wrap gap-5 mt-5 text-sm"><span className="flex items-center gap-2"><Users size={18}/>{group.data.member_count} members</span><span className="flex items-center gap-2"><MessageCircle size={18}/>{group.data.discussion_count} posts</span></div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start"><div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-3 justify-between items-center"><h2 className="font-semibold text-lg">Discussions</h2>{group.data.joined && <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#650b83] text-white rounded-xl" onClick={() => setComposing(true)}><Plus size={16}/> Create a Post</button>}</div>
        <TextField placeholder="Search Discussion, skills, topic...." value={search} onChange={(event) => setSearch(event.target.value)} size="small" fullWidth />
        <CommunityFeed search={search} category="" composing={composing} onClose={() => setComposing(false)} groupSlug={slug} groupId={group.data.id} />
      </div><aside className="space-y-6"><div className="bg-white rounded-xl p-5 border border-gray-200"><h3 className="font-semibold mb-4">About this community</h3><p className="text-sm text-gray-600">{group.data.description || "No description provided."}</p></div><div className="bg-white rounded-xl p-5 border border-gray-200"><h3 className="font-semibold mb-4">Members</h3><p className="text-sm text-gray-600">{group.data.member_count} {group.data.member_count === 1 ? "member" : "members"}</p></div></aside></div>
    </>}
  </CommunitySubpage>;
}

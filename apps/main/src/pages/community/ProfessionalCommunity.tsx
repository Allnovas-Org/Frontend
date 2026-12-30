import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Plus, Users, BadgeCheck, LockKeyhole,
  Globe2, MessageCircle, Settings, Flag, Check,
  ChevronDown, LogOut, Image, Lightbulb, Search,
  ShieldCheck, Info
} from "lucide-react";
import {
  getCommunityGroup, toggleGroupMembership,
  requestCommunityMembership, getGroupRequests,
  decideGroupRequest, reportCommunityGroup,
  getGroupMembers, getManagedGroupMembers, manageGroupMember,
  updateGroupSettings, archiveCommunity,
  type CommunityGroup
} from "../../services/community.service";
import { useAuthStore } from "../../store/useAuthStore";
import { useCommunityBase } from "./useCommunityBase";
import CommunityFeed from "./CommunityFeed";

const topicLists: Record<string, string[]> = {
  design: ["Graphic Design", "UI/UX", "Branding", "Illustration", "Presentation Design"],
  technology: ["Web Development", "Mobile Development", "Software", "AI", "Cybersecurity"],
  media: ["Video", "Photography", "Animation", "Audio"],
  marketing: ["SEO", "Social Media", "Advertising", "Strategy"],
  writing: ["Copywriting", "Translation", "Content Writing"],
  business: ["Consulting", "Finance", "Startups", "Career Growth"],
  other: ["Networking", "Collaboration", "Career Advice"],
};

const colors: Record<string, string> = {
  design: "#792596", technology: "#3730a3", media: "#be185d",
  marketing: "#047857", writing: "#b45309", business: "#6d28d9"
};

const field = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500";
const primary = "rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50";

function Management({ group }: { group: CommunityGroup }) {
  const base = useCommunityBase();
  const navigate = useNavigate();
  const client = useQueryClient();
  const userId = useAuthStore(state => state.user?.id);
  const [description, setDescription] = useState(group.description);
  const [guidelines, setGuidelines] = useState(group.guidelines ?? "");
  const [requestPage, setRequestPage] = useState(1);
  const [memberPage, setMemberPage] = useState(1);

  const owner = group.my_role === "owner";

  const refresh = () => client.invalidateQueries({
    queryKey: ["community", userId]
  });

  const requests = useQuery({
    queryKey: ["community", userId, "requests", group.slug, requestPage],
    queryFn: () => getGroupRequests(group.slug, requestPage),
    enabled: group.visibility === "restricted",
    retry: false,
  });

  const members = useQuery({
    queryKey: ["community", userId, "managed-members", group.slug, memberPage],
    queryFn: () => getManagedGroupMembers(group.slug, memberPage),
    retry: false,
  });

  const decision = useMutation({
    mutationFn: ({id, value}: {id: number; value: "approved" | "declined"}) =>
      decideGroupRequest(group.slug, id, value),
    onSuccess: refresh,
  });

  const management = useMutation({
    mutationFn: ({id, operation}: {id: string; operation: "promote" | "demote" | "remove"}) =>
      manageGroupMember(group.slug, id, operation),
    onSuccess: refresh,
  });

  const settings = useMutation({
    mutationFn: () => updateGroupSettings(group.slug, description, guidelines),
    onSuccess: refresh,
  });

  const archive = useMutation({
    mutationFn: () => archiveCommunity(group.slug),
    onSuccess: async () => {
      await refresh();
      navigate(`${base}/hub`);
    },
  });

  return <div className="space-y-6">
    {(decision.isError || management.isError || settings.isError || archive.isError) &&
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
        Could not complete this action. Please try again.
      </p>}

    {owner && <form className="space-y-4 rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5"
      onSubmit={e => { e.preventDefault(); settings.mutate(); }}>
      <h2 className="text-lg font-semibold">Community settings</h2>
      <label className="block space-y-2 text-sm">
        <span>Description</span>
        <textarea className={field} rows={4} minLength={10} maxLength={2000}
          required value={description} onChange={e => setDescription(e.target.value)}/>
      </label>
      <label className="block space-y-2 text-sm">
        <span>Community guidelines</span>
        <textarea className={field} rows={4} maxLength={5000}
          value={guidelines} onChange={e => setGuidelines(e.target.value)}/>
      </label>
      <button disabled={settings.isPending} className={primary}>Save settings</button>
      {settings.isSuccess && <p role="status" className="text-sm text-green-700">Settings saved.</p>}
    </form>}

    {group.visibility === "restricted" &&
      <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5 space-y-4">
        <h2 className="text-lg font-semibold">Membership requests</h2>
        {requests.isPending && <ContentSkeleton variant="list" label="Loading requests..."/>}
        {requests.isError && <p role="alert">Could not load requests.</p>}
        {requests.data?.results.length === 0 && <p className="text-sm text-gray-500">No pending requests.</p>}
        {requests.data?.results.map(item =>
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 py-3">
            <span className="text-sm font-medium">{item.name || "Allnova member"}</span>
            <div className="flex gap-2">
              <button disabled={decision.isPending}
                onClick={() => decision.mutate({id: item.id, value: "approved"})}
                className={primary}>Approve</button>
              <button disabled={decision.isPending}
                onClick={() => decision.mutate({id: item.id, value: "declined"})}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm">Decline</button>
            </div>
          </div>
        )}
        <div className="flex gap-3 text-sm">
          <button disabled={!requests.data?.previous} onClick={() => setRequestPage(v => v - 1)}>Previous</button>
          <span>Page {requestPage}</span>
          <button disabled={!requests.data?.next} onClick={() => setRequestPage(v => v + 1)}>Next</button>
        </div>
      </section>
    }

    <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5 space-y-3">
      <h2 className="text-lg font-semibold">Manage members</h2>
      {members.isPending && <ContentSkeleton variant="list" label="Loading members..."/>}
      {members.isError && <p role="alert">Could not load members.</p>}
      {members.data?.results.map(item =>
        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 py-3">
          <div>
            <p className="text-sm font-semibold">{item.name}</p>
            <p className="text-xs capitalize text-gray-500">{item.role}</p>
          </div>
          {item.role !== "owner" && item.id !== userId &&
            <div className="flex flex-wrap gap-2">
              {owner && <button disabled={management.isPending}
                onClick={() => management.mutate({
                  id: item.id,
                  operation: item.role === "moderator" ? "demote" : "promote"
                })}
                className="rounded-lg border border-gray-200 px-3 py-2 text-xs">
                {item.role === "moderator" ? "Remove moderator role" : "Make moderator"}
              </button>}
              {(owner || item.role !== "moderator") &&
                <button disabled={management.isPending}
                  onClick={() => {
                    if (window.confirm(`Remove ${item.name} from this community?`))
                      management.mutate({id: item.id, operation: "remove"});
                  }}
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">
                  Remove
                </button>
              }
            </div>
          }
        </div>
      )}
      <div className="flex gap-3 text-sm">
        <button disabled={!members.data?.previous} onClick={() => setMemberPage(v => v - 1)}>Previous</button>
        <span>Page {memberPage}</span>
        <button disabled={!members.data?.next} onClick={() => setMemberPage(v => v + 1)}>Next</button>
      </div>
    </section>

    {owner && !group.is_official &&
      <section className="an-workspace-card rounded-2xl border border-red-100 bg-white p-5">
        <h3 className="font-semibold">Archive community</h3>
        <p className="my-2 text-sm text-gray-500">Hide this community without deleting its existing content.</p>
        <button disabled={archive.isPending}
          onClick={() => { if (window.confirm("Archive this community?")) archive.mutate(); }}
          className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600">
          Archive community
        </button>
      </section>}
  </div>;
}

function Members({ group }: { group: CommunityGroup }) {
  const userId = useAuthStore(state => state.user?.id);
  const base = useCommunityBase();
  const [page, setPage] = useState(1);
  const members = useQuery({
    queryKey: ["community", userId, "group-members", group.slug, page],
    queryFn: () => getGroupMembers(group.slug, page),
    retry: false,
  });

  return <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5 space-y-4">
    <h2 className="font-semibold">Community members</h2>
    {members.isPending && <ContentSkeleton variant="list" label="Loading members..."/>}
    {members.isError && <p role="alert">Could not load members.</p>}
    {members.data?.results.length === 0 && <p className="text-sm text-gray-500">No discoverable members yet.</p>}
    {members.data?.results.map(member =>
      <Link key={member.id} to={`${base}/members/${encodeURIComponent(member.id)}`}
        className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 hover:bg-purple-50">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-700">
          {member.name.slice(0,1).toUpperCase()}
        </div>
        <span className="text-sm font-medium">{member.name}</span>
      </Link>
    )}
    <div className="flex gap-3 text-sm">
      <button disabled={!members.data?.previous} onClick={() => setPage(v => v - 1)}>Previous</button>
      <span>Page {page}</span>
      <button disabled={!members.data?.next} onClick={() => setPage(v => v + 1)}>Next</button>
    </div>
  </section>;
}

export default function ProfessionalCommunity() {
  const { slug = "" } = useParams();
  const base = useCommunityBase();
  const navigate = useNavigate();
  const client = useQueryClient();
  const userId = useAuthStore(state => state.user?.id);

  const [tab, setTab] = useState("Discussions");
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const [membershipMenu, setMembershipMenu] = useState(false);
  const [sort, setSort] = useState<"recent" | "trending">("recent");
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");

  const query = useQuery({
    queryKey: ["community", userId, "group", slug],
    queryFn: () => getCommunityGroup(slug),
    enabled: Boolean(userId && slug),
    retry: false,
  });

  const group = query.data;

  const refresh = () => client.invalidateQueries({
    queryKey: ["community", userId]
  });

  const membership = useMutation({
    mutationFn: async () => {
      if (!group) throw new Error("Community unavailable");

      if (group.visibility === "restricted" && !group.joined)
        return requestCommunityMembership(slug);

      return toggleGroupMembership(slug, group.joined);
    },
    onSuccess: async () => {
      setMembershipMenu(false);
      setComposing(false);
      setTab("Discussions");
      client.removeQueries({queryKey: ["community", userId, "posts"]});
      await refresh();
      if (group?.joined && group.visibility === "restricted")
        navigate(`${base}/categories`);
    },
  });

  const report = useMutation({
    mutationFn: () => reportCommunityGroup(slug, reason),
    onSuccess: () => { setReporting(false); setReason(""); },
  });

  if (query.isPending) return <ContentSkeleton variant="list" label="Loading community..."/>;

  if (!group || query.isError) return <div className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-6">
    <p role="alert">This community is unavailable.</p>
    <Link to={`${base}/categories`} className="mt-4 inline-block text-purple-700">Explore communities</Link>
  </div>;

  const canManage = group.my_role === "owner" || group.my_role === "moderator";
  const canView = group.visibility === "public" || group.joined;
  const topics = topicLists[group.interest ?? "other"] ?? topicLists.other;

  const tabs = [
    "Discussions", "Showcase", "Resources", "Skills", "Members",
    ...(canManage ? ["Manage"] : [])
  ];

  const category = ({
    Showcase: "Showcases",
    Resources: "Guide",
    Skills: "Skills",
  } as Record<string, string>)[tab] ?? "";

  return <div className="space-y-5 min-w-0">
    <Link to={`${base}/categories`} className="inline-flex items-center gap-2 text-sm font-medium text-[#650b83]">
      <ArrowLeft size={16}/> Explore communities
    </Link>

    <section style={{background: `linear-gradient(135deg,${colors[group.interest ?? ""] ?? "#650b83"},#291135)`}}
      className="relative rounded-[28px] p-7 text-white shadow-sm sm:p-9">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
        <Users size={200} strokeWidth={0.6} className="absolute -bottom-12 right-0 text-white/10"/>
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/5 blur-3xl"/>
      </div>
      <div className="relative">
        <div className="flex flex-wrap gap-3 text-xs text-white/80">
          {group.is_official && <span className="flex items-center gap-1"><BadgeCheck size={16}/> Official Allnova community</span>}
          <span className="flex items-center gap-1">
            {group.visibility === "public" ? <Globe2 size={15}/> : <LockKeyhole size={15}/>}
            {group.visibility === "public" ? "Public community" : "Private community"}
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{group.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">{group.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {group.my_role === "owner"
            ? <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm">
                <ShieldCheck size={17}/> Community owner
              </span>
            : group.joined
            ? <div className="relative">
                <button
                  disabled={membership.isPending}
                  aria-expanded={membershipMenu}
                  onClick={() => setMembershipMenu(v => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#650b83] shadow-sm hover:bg-purple-50">
                  <Check size={18}/> Joined <ChevronDown size={15}/>
                </button>

                {membershipMenu && <>
                  <button
                    type="button"
                    aria-label="Close membership menu"
                    className="fixed inset-0 z-20 cursor-default"
                    onClick={() => setMembershipMenu(false)}/>
                  <div className="an-workspace-card absolute left-0 top-full z-30 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-1.5 text-gray-900 shadow-xl">
                    <button
                      disabled={membership.isPending}
                      onClick={() => {
                        setMembershipMenu(false);
                        if (window.confirm("Leave this community?"))
                          membership.mutate();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50">
                      <LogOut size={17}/> Leave community
                    </button>
                  </div>
                </>}
              </div>
            : <button
                disabled={membership.isPending || group.request_status === "pending"}
                onClick={() => membership.mutate()}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#650b83] shadow-sm hover:bg-purple-50 disabled:opacity-60">
                <Plus size={18}/>
                {membership.isPending ? "Updating..." :
                  group.request_status === "pending" ? "Request pending" :
                  group.visibility === "restricted" ? "Request to join" : "Join community"}
              </button>
          }

          {group.member_count > 0 && <span className="text-sm text-white/80">
            {group.member_count} {group.member_count === 1 ? "member" : "members"}
          </span>}
        </div>

        {membership.isError && <p role="alert" className="mt-3 text-sm text-red-100">Membership could not be updated.</p>}
      </div>
    </section>

    {!canView ? <section className="an-workspace-card rounded-3xl border border-gray-200/80 bg-white shadow-sm p-10 text-center">
      <LockKeyhole size={38} className="mx-auto mb-4 text-purple-600"/>
      <h2 className="font-semibold text-lg">This is a private community</h2>
      <p className="mt-2 text-sm text-gray-500">
        Join with approval to access discussions and members.
      </p>
    </section> : <>
      <div className="an-workspace-card flex flex-wrap gap-1 rounded-2xl border border-gray-200/80 bg-white p-2 shadow-sm">
        {tabs.map(item =>
          <button key={item} aria-pressed={tab === item}
            onClick={() => { setTab(item); setTopic(""); setComposing(false); }}
            className={`rounded-lg px-4 py-3 text-sm font-medium ${
              tab === item ? "bg-purple-50 font-semibold text-[#650b83]" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            }`}>{item}</button>
        )}
      </div>

      {tab === "Manage" && canManage
        ? <Management key={slug} group={group}/>
        : tab === "Members"
        ? <Members key={slug} group={group}/>
        : <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
          <main className="min-w-0 space-y-4">
            {group.joined && !composing &&
              <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-100 text-[#650b83]">
                    <MessageCircle size={22}/>
                  </div>
                  <button
                    onClick={() => setComposing(true)}
                    className="flex-1 rounded-full bg-gray-50 px-5 py-3.5 text-left text-sm text-gray-500 transition hover:bg-purple-50">
                    Share an idea, ask a question...
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
                  <button onClick={() => setComposing(true)}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-600 hover:bg-purple-50">
                    <Image size={19} className="text-[#650b83]"/> Photo
                  </button>

                  <button onClick={() => setComposing(true)}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-600 hover:bg-purple-50">
                    <Lightbulb size={19} className="text-amber-500"/> Idea
                  </button>

                  <button onClick={() => setComposing(true)}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-600 hover:bg-purple-50">
                    <MessageCircle size={19} className="text-blue-500"/> Discussion
                  </button>

                  <button onClick={() => setComposing(true)}
                    className="ml-auto inline-flex items-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800">
                    <Plus size={17}/> Create post
                  </button>
                </div>
              </section>
            }

            {!group.joined &&
              <div className="rounded-xl border border-purple-100 bg-purple-50/60 p-4 text-sm text-purple-800">
                Join this community to contribute to discussions and share your work.
              </div>
            }

            <section className="an-workspace-card space-y-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{tab === "Discussions" ? "Community feed" : tab}</h2>
                  <p className="mt-1 text-xs text-gray-500">Discover conversations that matter to you.</p>
                </div>
                <AllnovaPremiumSelect
                  aria-label="Sort discussions"
                  value={sort}
                  onChange={e => setSort(e.target.value as "recent" | "trending")}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none">
                  <option value="recent">Most recent</option>
                  <option value="trending">Trending</option>
                </AllnovaPremiumSelect>
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/60 px-4 py-3">
                <Search size={18} className="shrink-0 text-gray-400"/>
                <input type="search"
                  className="w-full bg-transparent text-sm outline-none"
                  value={search}
                  maxLength={200}
                  aria-label="Search discussions"
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search conversations..."/>
              </label>

              <div className="flex flex-wrap gap-2">
                {["", ...topics].map(item =>
                  <button key={item} aria-pressed={topic === item}
                    onClick={() => setTopic(item)}
                    className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                      topic === item
                        ? "bg-[#650b83] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-[#650b83]"
                    }`}>
                    {item || "All topics"}
                  </button>
                )}
              </div>
            </section>

            <CommunityFeed key={`${slug}:${tab}`}
              search={search} category={category} topic={topic} sort={sort}
              composing={composing && group.joined}
              onClose={() => setComposing(false)}
              groupSlug={slug} groupId={group.id}/>
          </main>

          <aside className="space-y-4">
            <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-2.5 text-[#650b83]"><Info size={19}/></div>
                <h3 className="font-semibold text-gray-900">About this community</h3>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">{group.description}</p>
            </section>

            <section className="an-workspace-card rounded-2xl border border-gray-200/80 bg-white shadow-sm p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><ShieldCheck size={19}/></div>
                <h3 className="font-semibold text-gray-900">Community guidelines</h3>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                {group.guidelines || "Be respectful, share relevant content and support other members."}
              </p>
            </section>

            {canManage && <button onClick={() => setTab("Manage")}
              className="flex w-full items-center gap-2 rounded-xl border border-gray-200/80 bg-white shadow-sm p-4 text-sm font-medium text-purple-700">
              <Settings size={18}/> Manage community
            </button>}
          </aside>
        </div>
      }
    </>}

    <div>
      {report.isSuccess && <p role="status" className="text-sm text-green-700">Report submitted.</p>}
      {!reporting && !report.isSuccess &&
        <button onClick={() => setReporting(true)}
          className="flex items-center gap-2 text-xs text-gray-500">
          <Flag size={14}/> Report community
        </button>
      }
      {reporting && <form className="space-y-3 rounded-xl border border-gray-200/80 bg-white shadow-sm p-4"
        onSubmit={e => {e.preventDefault(); report.mutate();}}>
        <label className="block text-sm font-medium">Reason for reporting</label>
        <textarea required minLength={5} maxLength={1000}
          className={field} value={reason} onChange={e => setReason(e.target.value)}/>
        {report.isError && <p role="alert" className="text-sm text-red-600">Could not submit report.</p>}
        <div className="flex gap-3">
          <button className={primary} disabled={report.isPending}>Submit report</button>
          <button type="button" onClick={() => setReporting(false)} className="text-sm">Cancel</button>
        </div>
      </form>}
    </div>
  </div>;
}

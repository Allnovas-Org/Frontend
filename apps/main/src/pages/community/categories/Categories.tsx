import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../shared/ui/AllnovaArrows";
import AllnovaPremiumSelect from "../../../../../../shared/ui/PremiumSelect";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Plus, Users, Compass, Palette, Code2, Clapperboard, Megaphone, PenLine, BriefcaseBusiness, BadgeCheck, LockKeyhole, Globe2, X, Sparkles, Check } from "lucide-react";
import {
  createCommunity, getCommunityGroups,
  type CreateCommunityData
} from "../../../services/community.service";
import { useAuthStore } from "../../../store/useAuthStore";
import { useCommunityBase } from "../useCommunityBase";

export const interests = [
  { id: "design", name: "Design & Creative", Icon: Palette, color: "#792596" },
  { id: "technology", name: "Technology & Development", Icon: Code2, color: "#3730a3" },
  { id: "media", name: "Media & Content Creation", Icon: Clapperboard, color: "#be185d" },
  { id: "marketing", name: "Marketing & Growth", Icon: Megaphone, color: "#047857" },
  { id: "writing", name: "Writing & Communication", Icon: PenLine, color: "#b45309" },
  { id: "business", name: "Business & Entrepreneurship", Icon: BriefcaseBusiness, color: "#6d28d9" },
  { id: "other", name: "Other professional interests", Icon: Compass, color: "#475569" },
];

const emptyForm: CreateCommunityData = {
  name: "",
  description: "",
  interest: "design",
  guidelines: "",
  visibility: "public",
};

const field = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-purple-600";

export default function Categories() {
  const base = useCommunityBase();
  const navigate = useNavigate();
  const client = useQueryClient();
  const userId = useAuthStore(state => state.user?.id);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("discover");
  const [page, setPage] = useState(1);
  const [interest, setInterest] = useState("");
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (params.get("create") === "1") {
      setCreating(true);

      const next = new URLSearchParams(params);
      next.delete("create");
      setParams(next, { replace: true });
    }
  }, [params, setParams]);
  const [form, setForm] = useState<CreateCommunityData>(emptyForm);

  const groups = useQuery({
    queryKey: ["community", userId, "discovery", page, search, tab, interest],
    queryFn: () => getCommunityGroups(
      page, search, "", tab === "joined",
      tab === "official" || tab === "member" ? tab : "",
      interest
    ),
    enabled: Boolean(userId),
    retry: false,
  });

  const creation = useMutation({
    mutationFn: () => createCommunity(form),
    onSuccess: async group => {
      await client.invalidateQueries({ queryKey: ["community", userId] });
      setCreating(false);
      setForm(emptyForm);
      navigate(`${base}/groups/${encodeURIComponent(group.slug)}`);
    }
  });

  const errorData = (creation.error as {
    response?: { data?: unknown }
  } | null)?.response?.data;

  return <div className="min-w-0 space-y-7 pb-8">
    <section className="relative isolate overflow-hidden rounded-[28px] bg-[#351044] p-7 text-white sm:p-10">
      <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <Users size={220} strokeWidth={0.6} className="absolute -bottom-12 right-4 hidden text-white/10 md:block" />
      <div className="relative max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs">
          <Sparkles size={14}/> Your professional network
        </div>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
          Find your people.<br/>Create your space.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-purple-100">
          Join professional communities, exchange ideas and build meaningful connections.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#650b83]">
            <Plus size={18}/> Create community
          </button>
          <Link to={`${base}/hub`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-medium">
            My communities <ArrowRight size={16}/>
          </Link>
        </div>
      </div>
    </section>

    <section className="space-y-4">
      <h2 className="text-2xl font-semibold text-gray-900">Explore communities</h2>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <Search size={20} className="text-gray-400"/>
          <input type="search" value={search} maxLength={200}
            aria-label="Search communities"
            placeholder="Search communities or interests..."
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full min-w-0 bg-transparent text-sm outline-none"/>
        </label>
        <AllnovaPremiumSelect aria-label="Professional interest"
          value={interest}
          onChange={e => { setInterest(e.target.value); setPage(1); }}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm">
          <option value="">All interests</option>
          {interests.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </AllnovaPremiumSelect>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["discover", "Discover"],
          ["official", "Official"],
          ["member", "Member-created"],
          ["joined", "Joined"],
        ].map(([id, label]) =>
          <button key={id} aria-pressed={tab === id}
            onClick={() => { setTab(id); setPage(1); }}
            className={`rounded-full px-4 py-2.5 text-sm font-medium ${
              tab === id
              ? "bg-[#650b83] text-white"
              : "border border-gray-200 bg-white text-gray-600 hover:bg-purple-50"
            }`}>
            {label}
          </button>
        )}
      </div>
    </section>

    {groups.isPending && <ContentSkeleton variant="cards" label="Loading communities..."/>}

    {groups.isError && <div role="alert" className="an-workspace-card rounded-xl border border-gray-200 bg-white p-5">
      Could not load communities.
      <button onClick={() => void groups.refetch()} className="ml-2 text-purple-700 underline">Retry</button>
    </div>}

    {groups.isSuccess && groups.data.results.length === 0 &&
      <div className="an-workspace-card rounded-3xl border border-dashed border-gray-200 bg-white p-10 text-center">
        <Compass size={40} className="mx-auto mb-4 text-purple-400"/>
        <h3 className="text-lg font-semibold">Find your next connection</h3>
        <p className="mt-2 text-sm text-gray-500">
          {tab === "joined"
            ? "Join a community to see it here."
            : "No communities match this view yet."}
        </p>
        <button onClick={() => { setTab("discover"); setInterest(""); setSearch(""); setPage(1); }}
          className="mt-4 text-sm font-semibold text-purple-700">
          Explore all communities
        </button>
      </div>
    }

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {groups.data?.results.map(group => {
        const style = interests.find(item => item.id === group.interest) ?? interests[6];
        const Icon = style.Icon;

        return <Link key={group.id}
          to={`${base}/groups/${encodeURIComponent(group.slug)}`}
          className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
          <div style={{ background: `linear-gradient(135deg, ${style.color}, #26113c)` }}
            className="relative flex h-32 items-center overflow-hidden px-6 text-white">
            <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/15 bg-white/5"/>
            <Icon size={110} strokeWidth={0.7} className="absolute -right-2 bottom-0 text-white/20"/>
            <div className="an-workspace-card relative rounded-2xl border border-white/20 bg-white/15 p-3">
              <Icon size={28}/>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              {group.is_official
                ? <span className="inline-flex items-center gap-1 font-medium text-purple-700"><BadgeCheck size={15}/> Official</span>
                : <span>Member-created</span>}
              <span>·</span>
              {group.visibility === "restricted"
                ? <LockKeyhole size={13}/>
                : <Globe2 size={13}/>}
              {group.visibility === "restricted" ? "Private" : "Public"}
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-500 line-clamp-3">{group.description}</p>
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              <Users size={15}/>
              {group.member_count > 0
                ? `${group.member_count} ${group.member_count === 1 ? "member" : "members"}`
                : "New community"}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-purple-50 px-4 py-3 text-sm font-semibold text-[#650b83]">
              <span className="flex items-center gap-2">
                {group.joined && <Check size={15}/>}
                {group.joined ? "Open community" : "Explore community"}
              </span>
              <ArrowRight size={17}/>
            </div>
          </div>
        </Link>;
      })}
    </div>

    {(page > 1 || groups.data?.next) &&
      <div className="flex items-center justify-center gap-4 text-sm">
        <button disabled={!groups.data?.previous} onClick={() => setPage(v => v - 1)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 disabled:opacity-40">Previous</button>
        <span>Page {page}</span>
        <button disabled={!groups.data?.next} onClick={() => setPage(v => v + 1)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 disabled:opacity-40">Next</button>
      </div>
    }

    {creating && <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form role="dialog" aria-modal="true" aria-label="Create community"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        onSubmit={event => { event.preventDefault(); if (!creation.isPending) creation.mutate(); }}>

        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Create your community</h2>
            <p className="mt-1 text-sm text-gray-500">Bring professionals together.</p>
          </div>
          <button type="button" aria-label="Close" disabled={creation.isPending}
            onClick={() => { setCreating(false); creation.reset(); }}>
            <X size={22}/>
          </button>
        </div>

        <fieldset disabled={creation.isPending} className="space-y-4">
          <label className="block space-y-2 text-sm font-medium">
            <span>Community name</span>
            <input className={field} required minLength={3} maxLength={100}
              placeholder="e.g. Lagos Designers Network"
              value={form.name}
              onChange={e => setForm(v => ({...v, name: e.target.value}))}/>
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Description</span>
            <textarea className={field} required minLength={10} maxLength={2000} rows={3}
              placeholder="What is your community about?"
              value={form.description}
              onChange={e => setForm(v => ({...v, description: e.target.value}))}/>
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Professional interest</span>
            <AllnovaPremiumSelect className={field} value={form.interest}
              onChange={e => setForm(v => ({...v, interest: e.target.value}))}>
              {interests.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </AllnovaPremiumSelect>
          </label>

          <div className="space-y-2">
            <p className="text-sm font-medium">Community visibility</p>
            {(["public", "restricted"] as const).map(value =>
              <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                form.visibility === value ? "border-purple-500 bg-purple-50" : "border-gray-200"
              }`}>
                {value === "public" ? <Globe2 size={22}/> : <LockKeyhole size={22}/>}
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{value === "public" ? "Public" : "Private"}</span>
                  <span className="block text-xs text-gray-500">
                    {value === "public" ? "Members can join directly." : "Membership requires approval."}
                  </span>
                </span>
                <input type="radio" name="visibility" checked={form.visibility === value}
                  onChange={() => setForm(v => ({...v, visibility: value}))}/>
              </label>
            )}
          </div>

          <label className="block space-y-2 text-sm font-medium">
            <span>Community guidelines (optional)</span>
            <textarea className={field} rows={3} maxLength={5000}
              placeholder="Set expectations for your members..."
              value={form.guidelines}
              onChange={e => setForm(v => ({...v, guidelines: e.target.value}))}/>
          </label>

          {creation.isError && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {errorData && typeof errorData === "object"
              ? Object.values(errorData).map(value => String(value)).join(" ")
              : "Unable to create community. Check your details and try again."}
          </div>}

          <button type="submit"
            className="w-full rounded-xl bg-[#650b83] px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-50">
            {creation.isPending ? "Creating..." : "Create community"}
          </button>
        </fieldset>
      </form>
    </div>}
  </div>;
}

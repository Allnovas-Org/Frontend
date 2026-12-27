import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Home, Compass, UsersRound, Bookmark, UserRoundPlus,
  CircleUserRound, Plus, ChevronDown, ChevronRight,
  Palette, Code2, Clapperboard, Megaphone, PenLine,
  BriefcaseBusiness, Sparkles, ArrowRight, Menu
} from "lucide-react";

import { useAuthStore } from "../../store/useAuthStore";
import { getCommunityGroups } from "../../services/community.service";
import { useCommunityBase } from "./useCommunityBase";

const styles = {
  design: { Icon: Palette, color: "#792596" },
  technology: { Icon: Code2, color: "#3730a3" },
  media: { Icon: Clapperboard, color: "#be185d" },
  marketing: { Icon: Megaphone, color: "#047857" },
  writing: { Icon: PenLine, color: "#b45309" },
  business: { Icon: BriefcaseBusiness, color: "#6d28d9" },
  other: { Icon: UsersRound, color: "#64748b" },
};

type Props = {
  links: {
    home: string;
    explore: string;
    joined: string;
    saved: string;
    network: string;
    profile: string;
  };
};

export default function CommunitySidebar({ links }: Props) {
  const base = useCommunityBase();
  const location = useLocation();
  const userId = useAuthStore(state => state.user?.id);

  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const groups = useQuery({
    queryKey: ["community", userId, "sidebar-joined"],
    queryFn: () => getCommunityGroups(1, "", "", true),
    enabled: Boolean(userId),
    staleTime: 30000,
    retry: false,
  });

  const current = location.pathname + location.search;

  const discover = [
    { label: "Home Feed", Icon: Home, to: links.home },
    { label: "Explore Communities", Icon: Compass, to: links.explore },
    { label: "My Communities", Icon: UsersRound, to: links.joined },
    { label: "Saved Posts", Icon: Bookmark, to: links.saved },
  ];

  const personal = [
    { label: "My Network", Icon: UserRoundPlus, to: links.network },
    { label: "My Profile", Icon: CircleUserRound, to: links.profile },
  ];

  const isActive = (to: string) => {
    const target = to.split("?")[0];

    if (to.includes("?")) return current === to;

    if (to === links.explore) {
      const isGroupPage = location.pathname.startsWith(
        `${base}/groups/`
      );

      const joinedGroupActive = groups.data?.results
        .slice(0, 5)
        .some(group =>
          location.pathname ===
          `${base}/groups/${encodeURIComponent(group.slug)}`
        );

      return location.pathname === target ||
        location.pathname.startsWith(`${target}/`) ||
        (isGroupPage && !joinedGroupActive);
    }

    if (to === links.home) {
      return location.pathname === target ||
        location.pathname.startsWith(`${target}/posts/`);
    }

    return location.pathname === target &&
      !location.search.includes("saved");
  };

  const renderLink = ({
    label, Icon, to
  }: typeof discover[number]) => {
    const active = isActive(to);

    return <Link
      key={label}
      to={to}
      aria-current={active ? "page" : undefined}
      onClick={() => setMobileOpen(false)}
      className={`group relative flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
        active
          ? "bg-purple-50 font-semibold text-[#650b83]"
          : "font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}>
      <Icon size={19} strokeWidth={1.8} className="shrink-0"/>
      <span className="min-w-0 flex-1">{label}</span>
      {active && <span className="h-5 w-[3px] rounded-full bg-[#650b83]"/>}
    </Link>;
  };

  const createPath = `${links.explore}?create=1`;

  return <nav
    aria-label="Community workspace"
    className="min-w-0 rounded-2xl border border-gray-200/80 bg-white p-3 shadow-sm lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">

    <div className="flex items-center gap-3 p-2">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#650b83] text-white shadow-sm">
        <UsersRound size={22} strokeWidth={1.8}/>
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-base font-bold tracking-tight text-gray-900">
          Community
        </h2>
        <p className="text-[11px] text-gray-500">
          Your professional space
        </p>
      </div>

      <button
        aria-label="Toggle community navigation"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(v => !v)}
        className="rounded-lg p-2 text-gray-600 lg:hidden">
        <Menu size={20}/>
      </button>
    </div>

    <div className={`${mobileOpen ? "block" : "hidden"} lg:block`}>

      <Link
        to={createPath}
        onClick={() => setMobileOpen(false)}
        className="my-4 flex items-center justify-center gap-2 rounded-xl bg-[#650b83] px-3 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-purple-800">
        <Plus size={17}/>
        Create community
      </Link>

      <section className="space-y-1">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Discover
        </p>

        {discover.map(renderLink)}
      </section>

      <section className="mt-4 border-t border-gray-100 pt-4">
        <div className="mb-2 flex items-center gap-1 px-3">
          <button
            onClick={() => setExpanded(v => !v)}
            aria-expanded={expanded}
            className="flex flex-1 items-center gap-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Your communities
            {expanded
              ? <ChevronDown size={13}/>
              : <ChevronRight size={13}/>}
          </button>

          <Link
            to={links.explore}
            aria-label="Discover more communities"
            className="rounded-md p-1 text-gray-400 hover:bg-purple-50 hover:text-purple-700">
            <Plus size={15}/>
          </Link>
        </div>

        {expanded && <div className="space-y-1">

          {groups.isPending && userId && (
            <div className="space-y-2 px-3 py-2">
              {[1, 2].map(i =>
                <div key={i} className="flex animate-pulse items-center gap-2">
                  <span className="h-8 w-8 rounded-lg bg-gray-100"/>
                  <span className="h-3 w-24 rounded bg-gray-100"/>
                </div>
              )}
            </div>
          )}

          {groups.isError && (
            <button
              onClick={() => void groups.refetch()}
              className="px-3 py-2 text-xs text-purple-700">
              Retry loading communities
            </button>
          )}

          {groups.data?.results.slice(0, 5).map(group => {
            const style =
              styles[group.interest as keyof typeof styles] ??
              styles.other;

            const Icon = style.Icon;

            const to = `${base}/groups/${encodeURIComponent(group.slug)}`;
            const active = location.pathname === to;

            return <Link
              key={group.id}
              to={to}
              title={group.name}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs transition ${
                active
                  ? "bg-purple-50 font-semibold text-[#650b83]"
                  : "font-medium text-gray-600 hover:bg-gray-50"
              }`}>
              <span
                style={{ backgroundColor: style.color }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white">
                <Icon size={16} strokeWidth={1.8}/>
              </span>

              <span className="min-w-0 flex-1 break-words leading-snug">
                {group.name}
              </span>

              {active && <span className="h-2 w-2 shrink-0 rounded-full bg-[#650b83]"/>}
            </Link>;
          })}

          {groups.isSuccess && groups.data.results.length === 0 &&
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs leading-relaxed text-gray-500">
                Your joined communities will appear here.
              </p>
            </div>
          }

          <Link
            to={links.joined}
            className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-purple-700 hover:text-purple-900">
            View all communities <ArrowRight size={13}/>
          </Link>

        </div>}
      </section>

      <section className="mt-3 space-y-1 border-t border-gray-100 pt-4">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Personal
        </p>

        {personal.filter(item => Boolean(item.to)).map(renderLink)}
      </section>

      <div className="mt-4 rounded-xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-3.5">
        <Sparkles size={19} className="mb-2 text-purple-600"/>

        <h3 className="text-xs font-semibold text-gray-900">
          Better together.
        </h3>

        <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
          Connect, collaborate and grow with other professionals.
        </p>
      </div>

    </div>
  </nav>;
}

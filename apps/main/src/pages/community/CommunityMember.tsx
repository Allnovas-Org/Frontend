import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  UsersRound, UserPlus, Check, MapPin,
  Share2, Grid2X2, MessageSquare, ArrowRight,
  BriefcaseBusiness
} from "lucide-react";

import { useAuthStore } from "../../store/useAuthStore";
import { useCommunityBase } from "./useCommunityBase";

import {
  getCommunityConnections,
  getCommunityMember,
  getCommunityGroups,
  toggleCommunityFollow,
} from "../../services/community.service";

import CommunityFeed from "./CommunityFeed";
import { CommunitySubpage, GroupsList } from "./Groups";

import {
  MemberAvatar,
  PersonCard,
  PeopleSearch,
  PeopleEmpty,
  PeoplePagination,
} from "./CommunityPeople";

type Tab = "activity" | "communities" | "followers" | "following";

export default function CommunityMember() {
  const { memberId: routeId } = useParams<{ memberId: string }>();
  const user = useAuthStore(state => state.user);
  const userId = user?.id ?? "";
  const memberId = routeId ?? userId;
  const own = Boolean(userId && userId === memberId);

  const base = useCommunityBase();
  const client = useQueryClient();

  const [tab, setTab] = useState<Tab>("activity");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    setTab("activity");
    setPage(1);
    setSearch("");
    setComposing(false);
    setShareStatus("");
  }, [memberId]);

  const profile = useQuery({
    queryKey: ["community", userId, "member", memberId],
    queryFn: () => getCommunityMember(memberId),
    enabled: Boolean(userId && memberId),
    retry: false,
  });

  const joined = useQuery({
    queryKey: ["community", userId, "profile-joined"],
    queryFn: () => getCommunityGroups(1, "", "", true),
    enabled: own,
    retry: false,
  });

  const connections = useQuery({
    queryKey: [
      "community", userId, "connections",
      memberId, tab, page, search
    ],
    queryFn: () => getCommunityConnections(
      memberId,
      tab === "following" ? "following" : "followers",
      page,
      search
    ),
    enabled: Boolean(
      userId && memberId &&
      (tab === "followers" || tab === "following")
    ),
    retry: false,
  });

  const follow = useMutation({
    mutationFn: () => {
      if (!profile.data) throw new Error("Profile unavailable");
      return toggleCommunityFollow(
        memberId, profile.data.following
      );
    },
    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ["community", userId],
      });
    },
  });

  const chooseTab = (value: Tab) => {
    setTab(value);
    setPage(1);
    setSearch("");
    setComposing(false);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus("Profile link copied.");
    } catch {
      setShareStatus("Copy the profile URL from your address bar.");
    }
  };

  const ownName = [user?.firstName, user?.lastName]
    .filter(Boolean).join(" ").trim();

  const name = own
    ? ownName || (
        profile.data?.name !== "Member"
          ? profile.data?.name : ""
      ) || user?.username || "Member"
    : profile.data?.name ?? "Member";

  const tabs: { id: Tab; label: string }[] = [
    { id: "activity", label: "Activity" },
    ...(own
      ? [{ id: "communities" as const, label: "Communities" }]
      : []),
    { id: "followers", label: "Followers" },
    { id: "following", label: "Following" },
  ];

  return <CommunitySubpage>
    <div className="min-w-0 space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {own ? "My Profile" : "Member profile"}
        </h1>
        <Link
          to={`${base}/followers`}
          className="flex items-center gap-2 text-sm font-medium text-purple-700">
          My Network <ArrowRight size={16}/>
        </Link>
      </header>

      {profile.isPending &&
        <p role="status" className="rounded-2xl bg-white p-6 text-sm text-gray-500">
          Loading profile...
        </p>}

      {profile.isError &&
        <div role="alert" className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-600">
            This community profile is unavailable.
          </p>
          <Link to={`${base}/followers`}
            className="mt-4 inline-block text-sm font-medium text-purple-700">
            Explore your network
          </Link>
        </div>}

      {profile.data && <>
        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-[#351044] via-[#650b83] to-[#a855c7] sm:h-36">
            <div className="absolute -right-16 -top-32 h-96 w-96 rounded-full border border-white/15"/>
            <div className="absolute -right-4 -top-20 h-72 w-72 rounded-full border border-white/15"/>
            <div className="absolute right-12 -top-8 h-48 w-48 rounded-full border border-white/15"/>
          </div>

          <div className="px-5 pb-6 sm:px-7">
            <div className="relative -mt-11 flex flex-wrap items-end justify-between gap-4">
              <div className="rounded-full bg-white p-1.5 shadow-sm">
                <MemberAvatar
                  name={name}
                  photo={own ? user?.avatar : undefined}
                  size={86}/>
              </div>

              <div className="flex items-center gap-2">
                {!own && <button
                  disabled={follow.isPending}
                  onClick={() => follow.mutate()}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                    profile.data.following
                      ? "border border-purple-200 bg-purple-50 text-purple-700"
                      : "bg-[#650b83] text-white"
                  }`}>
                  {profile.data.following
                    ? <Check size={17}/>
                    : <UserPlus size={17}/>}
                  {profile.data.following ? "Following" : "Follow"}
                </button>}

                <button
                  aria-label="Share profile"
                  onClick={() => void share()}
                  className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-purple-50">
                  <Share2 size={19}/>
                </button>
              </div>
            </div>

            <div className="mt-4">
              <h2 className="break-words text-2xl font-semibold tracking-tight text-gray-900">
                {name}
              </h2>

              {own && <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <BriefcaseBusiness size={16}/>
                  {user?.userType === "Client"
                    ? "Client" : "Freelancer"}
                </span>

                {user?.country && <span className="flex items-center gap-1.5">
                  <MapPin size={16}/>
                  {user.country}
                </span>}
              </div>}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4">
              <button onClick={() => chooseTab("followers")}
                className="text-left hover:text-purple-700">
                <span className="block text-xl font-semibold">
                  {profile.data.followers}
                </span>
                <span className="text-xs text-gray-500">Followers</span>
              </button>

              <button onClick={() => chooseTab("following")}
                className="text-left hover:text-purple-700">
                <span className="block text-xl font-semibold">
                  {profile.data.following_count}
                </span>
                <span className="text-xs text-gray-500">Following</span>
              </button>

              {own && <button
                onClick={() => chooseTab("communities")}
                className="text-left hover:text-purple-700">
                <span className="block text-xl font-semibold">
                  {joined.data?.count ?? "—"}
                </span>
                <span className="text-xs text-gray-500">Communities</span>
              </button>}
            </div>

            {shareStatus && <p role="status"
              className="mt-3 text-xs text-purple-700">
              {shareStatus}
            </p>}

            {follow.isError && <p role="alert"
              className="mt-3 text-xs text-red-600">
              Could not update connection.
            </p>}
          </div>
        </section>

        <nav
          aria-label="Profile sections"
          className="flex flex-wrap gap-1 rounded-2xl border border-gray-200 bg-white p-2">
          {tabs.map(item =>
            <button
              key={item.id}
              aria-pressed={tab === item.id}
              onClick={() => chooseTab(item.id)}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                tab === item.id
                  ? "bg-purple-50 text-[#650b83]"
                  : "text-gray-600 hover:bg-gray-50"
              }`}>
              {item.label}
            </button>
          )}
        </nav>

        {tab === "activity" && <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-gray-900">
              {own ? "Your activity" : "Recent activity"}
            </h3>

            {own && !composing &&
              <button
                onClick={() => setComposing(true)}
                className="flex items-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white">
                <MessageSquare size={16}/> Create post
              </button>}
          </div>

          <CommunityFeed
            key={memberId}
            search=""
            category=""
            composing={own && composing}
            onClose={() => setComposing(false)}
            authorId={memberId}/>
        </section>}

        {tab === "communities" && own &&
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Grid2X2 size={20} className="text-purple-700"/>
                Your communities
              </h3>
              <Link to={`${base}/categories`}
                className="text-sm font-medium text-purple-700">
                Explore
              </Link>
            </div>
            <GroupsList joined/>
          </section>}

        {(tab === "followers" || tab === "following") &&
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <UsersRound size={20} className="text-purple-700"/>
              {tab === "followers" ? "Followers" : "Following"}
            </h3>

            <PeopleSearch
              value={search}
              onChange={value => {
                setSearch(value);
                setPage(1);
              }}
              placeholder={`Search ${tab}...`}/>

            {connections.isPending &&
              <p role="status" className="text-sm text-gray-500">
                Loading connections...
              </p>}

            {connections.isError &&
              <p role="alert" className="text-sm text-red-600">
                Could not load connections.
              </p>}

            {connections.isSuccess &&
              connections.data.results.length === 0 &&
                <PeopleEmpty
                  title={search ? "No matching connections" : "No connections yet"}
                  description="Professional connections will appear here as this network grows."/>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {connections.data?.results.map(person =>
                <PersonCard key={person.id} person={person}/>
              )}
            </div>

            <PeoplePagination
              page={page}
              previous={connections.data?.previous}
              next={connections.data?.next}
              onChange={setPage}/>
          </section>}
      </>}
    </div>
  </CommunitySubpage>;
}

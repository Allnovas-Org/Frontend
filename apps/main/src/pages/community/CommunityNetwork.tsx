import { AllnovaSignatureArrow as ArrowRight } from "../../../../../shared/ui/AllnovaArrows";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { UsersRound, UserRoundPlus, Compass, UserRoundCheck } from "lucide-react";

import {
  discoverCommunityMembers,
  getCommunityConnections,
  getCommunityMember,
} from "../../services/community.service";

import { useAuthStore } from "../../store/useAuthStore";
import { useCommunityBase } from "./useCommunityBase";
import { CommunitySubpage } from "./Groups";

import {
  PersonCard,
  PeopleSearch,
  PeopleEmpty,
  PeoplePagination,
} from "./CommunityPeople";

type Tab = "discover" | "followers" | "following";

export default function CommunityNetwork() {
  const base = useCommunityBase();
  const user = useAuthStore(state => state.user);
  const userId = user?.id ?? "";

  const [tab, setTab] = useState<Tab>("discover");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebounced(search.trim()),
      250
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  const profile = useQuery({
    queryKey: ["community", userId, "member", userId],
    queryFn: () => getCommunityMember(userId),
    enabled: Boolean(userId),
    retry: false,
  });

  const people = useQuery({
    queryKey: [
      "community", userId, "network",
      tab, page, debounced
    ],
    queryFn: () => tab === "discover"
      ? discoverCommunityMembers(page, debounced)
      : getCommunityConnections(
          userId, tab, page, debounced
        ),
    enabled: Boolean(userId),
    retry: false,
  });

  const chooseTab = (value: Tab) => {
    setTab(value);
    setPage(1);
    setSearch("");
    setDebounced("");
  };

  const tabs = [
    { id: "discover" as const, label: "Discover people", Icon: Compass },
    { id: "followers" as const, label: "Followers", Icon: UsersRound },
    { id: "following" as const, label: "Following", Icon: UserRoundCheck },
  ];

  return <CommunitySubpage>
    <div className="min-w-0 space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-purple-700">
            Your professional network
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            My Network
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Discover professionals and build meaningful connections.
          </p>
        </div>

        {userId && <Link
          to={`${base}/members/${encodeURIComponent(userId)}`}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-purple-700">
          My profile <ArrowRight size={16}/>
        </Link>}
      </header>

      <div className="grid grid-cols-2 gap-4">
        {[
          {
            label: "Followers",
            value: profile.data?.followers,
            Icon: UsersRound,
            tab: "followers" as const,
          },
          {
            label: "Following",
            value: profile.data?.following_count,
            Icon: UserRoundPlus,
            tab: "following" as const,
          },
        ].map(item =>
          <button
            key={item.label}
            onClick={() => chooseTab(item.tab)}
            className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-purple-200 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-xl bg-purple-50 p-3 text-[#650b83]">
                <item.Icon size={23}/>
              </span>
              <ArrowRight size={17} className="text-gray-400"/>
            </div>
            <p className="mt-4 text-3xl font-semibold text-gray-900">
              {item.value ?? "—"}
            </p>
            <p className="mt-1 text-sm text-gray-500">{item.label}</p>
          </button>
        )}
      </div>

      <section className="an-workspace-card rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <nav aria-label="Network sections"
          className="flex flex-wrap gap-2 border-b border-gray-100 pb-4">
          {tabs.map(item =>
            <button
              key={item.id}
              aria-pressed={tab === item.id}
              onClick={() => chooseTab(item.id)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                tab === item.id
                  ? "bg-purple-50 text-[#650b83]"
                  : "text-gray-600 hover:bg-gray-50"
              }`}>
              <item.Icon size={17}/>
              {item.label}
            </button>
          )}
        </nav>

        <div className="mt-4">
          <PeopleSearch
            value={search}
            onChange={value => {
              setSearch(value);
              setPage(1);
            }}
            placeholder={
              tab === "discover"
                ? "Search professionals by name..."
                : `Search ${tab}...`
            }/>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {tab === "discover"
              ? "Discover professionals"
              : tab === "followers" ? "Your followers" : "People you follow"}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {people.data
              ? `${people.data.count} ${people.data.count === 1 ? "person" : "people"}`
              : "Connect with the Allnova community"}
          </p>
        </div>

        {people.isPending && <ContentSkeleton variant="cards" label="Loading professionals..."/>}

        {people.isError && <div
          role="alert"
          className="an-workspace-card rounded-xl border border-red-100 bg-white p-5 text-sm text-gray-600">
          Could not load members.
          <button onClick={() => void people.refetch()}
            className="ml-2 font-medium text-purple-700">
            Retry
          </button>
        </div>}

        {people.isSuccess && people.data.results.length === 0 &&
          <PeopleEmpty
            title={search.trim()
              ? "No matching professionals"
              : tab === "followers"
              ? "No followers yet"
              : tab === "following"
              ? "Start building your network"
              : "No professionals to display"}
            description={search.trim()
              ? "Try searching another name."
              : "Discover people and connect through professional communities."}>
            {tab !== "discover" &&
              <button
                onClick={() => chooseTab("discover")}
                className="mt-5 rounded-xl bg-[#650b83] px-4 py-3 text-sm font-semibold text-white">
                Discover people
              </button>}
          </PeopleEmpty>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {people.data?.results.map(person =>
            <PersonCard key={person.id} person={person}/>
          )}
        </div>

        <PeoplePagination
          page={page}
          previous={people.data?.previous}
          next={people.data?.next}
          onChange={setPage}/>
      </section>
    </div>
  </CommunitySubpage>;
}

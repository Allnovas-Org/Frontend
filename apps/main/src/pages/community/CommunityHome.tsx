import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Search,
  Image,
  MessageCircle,
  BriefcaseBusiness,
  ArrowUpRight,
  ArrowRight,
  UsersRound,
  UserPlus,
  TrendingUp,
  Compass,
  Clock,
  Check,
} from "lucide-react";

import {
  getCommunityGroups,
  getCommunityPosts,
  discoverCommunityMembers,
  toggleCommunityFollow,
  type CommunityMember,
} from "../../services/community.service";

import { useAuthStore } from "../../store/useAuthStore";
import { ContentSkeleton } from "../../components/loading/Loading";

import { useCommunityBase } from "./useCommunityBase";
import { useCommunityProfilePhoto } from "./useCommunityProfilePhoto";
import { CommunitySubpage } from "./Groups";
import { MemberAvatar } from "./CommunityPeople";

import CommunityFeed from "./CommunityFeed";
import CategoryIcon from "./CategoryIcon";

type FeedTab =
  | "latest"
  | "following"
  | "joined"
  | "trending";

type ComposerMode =
  | "discussion"
  | "photo"
  | "showcase";

function safeName(value?: string) {
  const name = (value || "").trim();

  if (
    !name ||
    name.includes("@") ||
    /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(name)
  ) return "Community member";

  return name;
}

function Panel({
  title,
  children,
  link,
  linkLabel,
}: {
  title: string;
  children: React.ReactNode;
  link: string;
  linkLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4">
      <h2 className="mb-4 text-sm font-semibold text-gray-900">
        {title}
      </h2>

      <div className="space-y-4">
        {children}
      </div>

      <Link
        to={link}
        className="mt-4 flex items-center gap-1.5 border-t border-gray-100 pt-3 text-xs font-semibold text-[#650b83] hover:underline"
      >
        {linkLabel}
        <ArrowRight size={14}/>
      </Link>
    </section>
  );
}

function SuggestedPerson({
  person,
}: {
  person: CommunityMember;
}) {
  const base = useCommunityBase();
  const userId = useAuthStore(state => state.user?.id);
  const client = useQueryClient();

  const name = safeName(person.name);

  const follow = useMutation({
    mutationFn: () =>
      toggleCommunityFollow(
        person.id,
        person.following
      ),

    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ["community", userId],
      });
    },
  });

  return (
    <div>
      <div className="flex items-center gap-2.5">
        <Link
          to={`${base}/members/${encodeURIComponent(person.id)}`}
          className="flex min-w-0 flex-1 items-center gap-2.5"
        >
          <MemberAvatar name={name} size={38}/>

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-gray-900 hover:underline">
              {name}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {person.followers} {
                person.followers === 1
                  ? "follower"
                  : "followers"
              }
            </p>
          </div>
        </Link>

        <button
          type="button"
          aria-label={
            person.following
              ? `Unfollow ${name}`
              : `Follow ${name}`
          }
          disabled={follow.isPending}
          onClick={() => follow.mutate()}
          className="shrink-0 rounded-lg border border-purple-100 bg-purple-50 p-2 text-[#650b83] hover:bg-purple-100 disabled:opacity-40"
        >
          {person.following
            ? <Check size={16}/>
            : <UserPlus size={16}/>}
        </button>
      </div>

      {follow.isError && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          Could not update connection.
        </p>
      )}
    </div>
  );
}

function CommunityDiscovery() {
  const base = useCommunityBase();
  const userId = useAuthStore(state => state.user?.id);

  const groups = useQuery({
    queryKey: ["community", userId, "home-recommended-groups"],
    queryFn: () => getCommunityGroups(1),
    enabled: Boolean(userId),
    staleTime: 60000,
    retry: false,
  });

  const people = useQuery({
    queryKey: ["community", userId, "home-suggested-people"],
    queryFn: () => discoverCommunityMembers(1),
    enabled: Boolean(userId),
    staleTime: 60000,
    retry: false,
  });

  const trending = useQuery({
    queryKey: ["community", userId, "home-trending"],
    queryFn: () => getCommunityPosts(
      1, "", "", false,
      undefined, false,
      undefined, undefined,
      false, "trending"
    ),
    enabled: Boolean(userId),
    staleTime: 60000,
    retry: false,
  });

  const recommended = (groups.data?.results || [])
    .filter(group => group.active && !group.joined)
    .sort((a, b) => b.member_count - a.member_count)
    .slice(0, 4);

  const suggested = (people.data?.results || [])
    .filter(person =>
      !person.following &&
      person.id !== userId
    )
    .slice(0, 3);

  const discussions = (trending.data?.results || [])
    .filter(post =>
      post.visibility !== "private" &&
      (post.likes > 0 || post.comment_count > 0)
    )
    .slice(0, 3);

  return (
    <aside className="min-w-0 space-y-4">

      <Panel
        title="Recommended communities"
        link={`${base}/categories`}
        linkLabel="Explore communities"
      >
        {groups.isPending && (
          <ContentSkeleton variant="list" count={2}/>
        )}

        {groups.isError && (
          <p className="text-xs text-gray-500">
            Communities are temporarily unavailable.
          </p>
        )}

        {groups.isSuccess && !recommended.length && (
          <p className="text-xs leading-relaxed text-gray-500">
            Explore the community directory to find more groups.
          </p>
        )}

        {recommended.map(group => (
          <Link
            key={group.id}
            to={`${base}/groups/${encodeURIComponent(group.slug)}`}
            className="flex items-center gap-2.5 rounded-lg transition hover:bg-gray-50"
          >
            <CategoryIcon name={group.name} compact/>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-relaxed text-gray-900">
                {group.name}
              </p>

              <p className="mt-1 text-[11px] text-gray-500">
                {group.member_count} {
                  group.member_count === 1
                    ? "member" : "members"
                }
              </p>
            </div>

            <ArrowUpRight
              size={15}
              className="shrink-0 text-gray-400"
            />
          </Link>
        ))}
      </Panel>

      <Panel
        title="People to follow"
        link={`${base}/followers`}
        linkLabel="Discover professionals"
      >
        {people.isPending && (
          <ContentSkeleton variant="list" count={2}/>
        )}

        {people.isError && (
          <p className="text-xs text-gray-500">
            Member suggestions are temporarily unavailable.
          </p>
        )}

        {people.isSuccess && !suggested.length && (
          <p className="text-xs leading-relaxed text-gray-500">
            Discover more professionals in My Network.
          </p>
        )}

        {suggested.map(person => (
          <SuggestedPerson key={person.id} person={person}/>
        ))}
      </Panel>

      <Panel
        title="Trending discussions"
        link={`${base}?feed=trending`}
        linkLabel="See trending discussions"
      >
        {trending.isPending && (
          <ContentSkeleton variant="list" count={2}/>
        )}

        {trending.isError && (
          <p className="text-xs text-gray-500">
            Trending discussions are temporarily unavailable.
          </p>
        )}

        {trending.isSuccess && !discussions.length && (
          <div className="flex items-start gap-2 text-gray-500">
            <TrendingUp size={18}
              className="shrink-0 text-purple-500"/>
            <p className="text-xs leading-relaxed">
              Popular conversations will appear here as members participate.
            </p>
          </div>
        )}

        {discussions.map(post => (
          <Link
            key={post.id}
            to={`${base}/posts/${encodeURIComponent(post.id)}`}
            className="block border-b border-gray-100 pb-3 last:border-0 last:pb-0"
          >
            <p className="line-clamp-2 text-xs font-semibold leading-relaxed text-gray-800 hover:text-purple-700">
              {post.title}
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              {post.likes} likes · {post.comment_count} comments
            </p>
          </Link>
        ))}
      </Panel>

    </aside>
  );
}

export default function CommunityHome() {
  const base = useCommunityBase();
  const user = useAuthStore(state => state.user);
  const photo = useCommunityProfilePhoto();

  const [params, setParams] = useSearchParams();

  const selected = params.get("feed");

  const tab: FeedTab =
    selected === "following" ||
    selected === "joined" ||
    selected === "trending"
      ? selected : "latest";

  const setTab = (value: FeedTab) => {
    const next = new URLSearchParams(params);

    if (value === "latest") {
      next.delete("feed");
    } else {
      next.set("feed", value);
    }

    setParams(next, { replace: true });
  };
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [composing, setComposing] = useState(false);

  const [composerMode, setComposerMode] =
    useState<ComposerMode>("discussion");

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebounced(search.trim()),
      250
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  const openComposer = (mode: ComposerMode) => {
    setComposerMode(mode);
    setTab("latest");
    setSearch("");
    setDebounced("");
    setComposing(true);
  };

  const name = safeName(
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(" ")
  );

  const tabs = [
    {
      id: "latest" as const,
      label: "Latest",
      Icon: Clock,
    },
    {
      id: "following" as const,
      label: "Following",
      Icon: UserPlus,
    },
    {
      id: "joined" as const,
      label: "My Communities",
      Icon: UsersRound,
    },
    {
      id: "trending" as const,
      label: "Trending",
      Icon: TrendingUp,
    },
  ];

  return (
    <CommunitySubpage>
      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_270px]">

        <main className="min-w-0 space-y-4">

          <header className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Home Feed
            </h1>

            <Link
              to={`${base}/categories`}
              className="flex items-center gap-1.5 text-xs font-medium text-purple-700 xl:hidden"
            >
              <Compass size={16}/>
              Explore
            </Link>
          </header>

          <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 focus-within:border-purple-300">
            <Search size={19}
              className="shrink-0 text-gray-400"/>

            <input
              type="search"
              aria-label="Search community discussions"
              value={search}
              maxLength={200}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search discussions, skills and topics..."
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </label>

          {!composing && (
            <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">

              <div className="flex items-center gap-3">

                {user?.id ? (
                  <Link to={`${base}/members/${encodeURIComponent(user.id)}`}>
                    <MemberAvatar
                      name={name}
                      photo={photo || user.avatar}
                      size={44}
                    />
                  </Link>
                ) : (
                  <MemberAvatar name={name} size={44}/>
                )}

                <button
                  type="button"
                  onClick={() => openComposer("discussion")}
                  className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm text-gray-500 hover:border-purple-200 hover:bg-purple-50"
                >
                  Start a conversation...
                </button>

              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">

                {[
                  {
                    label: "Photo",
                    Icon: Image,
                    mode: "photo" as const,
                    color: "text-emerald-600",
                  },
                  {
                    label: "Ask a question",
                    Icon: MessageCircle,
                    mode: "discussion" as const,
                    color: "text-purple-600",
                  },
                  {
                    label: "Showcase",
                    Icon: BriefcaseBusiness,
                    mode: "showcase" as const,
                    color: "text-blue-600",
                  },
                ].map(action => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => openComposer(action.mode)}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 sm:text-sm"
                  >
                    <action.Icon size={19}
                      className={action.color}/>
                    {action.label}
                  </button>
                ))}

              </div>

            </section>
          )}

          <nav
            aria-label="Community feed filters"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white p-2"
          >
            {tabs.map(item => (
              <button
                key={item.id}
                type="button"
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? "bg-purple-50 text-[#650b83]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <item.Icon size={15}/>
                {item.label}
              </button>
            ))}
          </nav>

          <CommunityFeed
            search={debounced}
            category=""
            composing={composing}
            onClose={() => setComposing(false)}
            composerMode={composerMode}
            homeFeed
            scope={
              tab === "following"
                ? "following"
                : tab === "joined"
                  ? "joined"
                  : "all"
            }
            sort={
              tab === "trending"
                ? "trending"
                : "recent"
            }
          />

        </main>

        <CommunityDiscovery/>

      </div>
    </CommunitySubpage>
  );
}

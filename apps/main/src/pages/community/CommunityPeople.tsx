import React from "react";
import { Link } from "react-router-dom";
import { Avatar } from "@mui/material";
import { Check, UserPlus, Users, Search } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  toggleCommunityFollow,
  type CommunityMember,
} from "../../services/community.service";

import { useAuthStore } from "../../store/useAuthStore";
import { useCommunityBase } from "./useCommunityBase";

export const initials = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase() || "M";

export function MemberAvatar({
  name,
  photo,
  size = 48,
}: {
  name: string;
  photo?: string;
  size?: number;
}) {
  return <Avatar
    src={photo || undefined}
    alt={name}
    sx={{
      width: size,
      height: size,
      bgcolor: "#f1e5f7",
      color: "#650b83",
      fontSize: size * 0.32,
      fontWeight: 600,
    }}>
    {initials(name)}
  </Avatar>;
}

export function PersonCard({
  person,
}: {
  person: CommunityMember;
}) {
  const base = useCommunityBase();
  const client = useQueryClient();
  const user = useAuthStore(state => state.user);

  const own = person.id === user?.id;
  const ownName = [user?.firstName, user?.lastName]
    .filter(Boolean).join(" ").trim();

  const name = own && ownName
    ? ownName
    : person.name;

  const mutation = useMutation({
    mutationFn: () =>
      toggleCommunityFollow(person.id, person.following),
    onSuccess: async () => {
      await client.invalidateQueries({
        queryKey: ["community", user?.id],
      });
    },
  });

  return <article className="an-workspace-card rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-purple-200 hover:shadow-sm">
    <Link
      to={`${base}/members/${encodeURIComponent(person.id)}`}
      className="flex items-center gap-3">
      <MemberAvatar
        name={name}
        photo={own ? user?.avatar : undefined}/>
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-sm font-semibold text-gray-900">
          {name}
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          {person.followers} {person.followers === 1
            ? "follower" : "followers"}
        </p>
      </div>
    </Link>

    <div className="mt-4 flex gap-2">
      <Link
        to={`${base}/members/${encodeURIComponent(person.id)}`}
        className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-600 hover:bg-gray-50">
        View profile
      </Link>

      {!own && <button
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
          person.following
            ? "border border-purple-200 bg-purple-50 text-purple-800"
            : "bg-[#650b83] text-white hover:bg-purple-800"
        }`}>
        {person.following
          ? <Check size={15}/>
          : <UserPlus size={15}/>}
        {mutation.isPending
          ? "Updating..."
          : person.following ? "Following" : "Follow"}
      </button>}
    </div>

    {mutation.isError && <p
      role="alert"
      className="mt-2 text-xs text-red-600">
      Could not update connection.
    </p>}
  </article>;
}

export function PeopleSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
    <Search size={19} className="shrink-0 text-gray-400"/>
    <input
      type="search"
      aria-label="Search community members"
      value={value}
      maxLength={200}
      onChange={event => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full min-w-0 bg-transparent text-sm outline-none"/>
  </label>;
}

export function PeopleEmpty({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return <div className="an-workspace-card rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center">
    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-[#650b83]">
      <Users size={29}/>
    </div>
    <h3 className="font-semibold text-gray-900">{title}</h3>
    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
      {description}
    </p>
    {children}
  </div>;
}

export function PeoplePagination({
  page,
  previous,
  next,
  onChange,
}: {
  page: number;
  previous?: string | null;
  next?: string | null;
  onChange: (page: number) => void;
}) {
  if (page === 1 && !next) return null;

  return <div className="flex items-center justify-center gap-4 text-sm">
    <button
      disabled={!previous}
      onClick={() => onChange(page - 1)}
      className="rounded-lg border border-gray-200 bg-white px-4 py-2 disabled:opacity-40">
      Previous
    </button>
    <span className="text-gray-500">Page {page}</span>
    <button
      disabled={!next}
      onClick={() => onChange(page + 1)}
      className="rounded-lg border border-gray-200 bg-white px-4 py-2 disabled:opacity-40">
      Next
    </button>
  </div>;
}

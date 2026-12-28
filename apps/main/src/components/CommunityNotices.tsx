import { FreelancerDate } from "../preferences/FreelancerPreferences";
import * as React from "react";
import { useEffect, useState } from "react";
import { Megaphone, ShieldAlert, Clock, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";

import { api } from "../lib/axios";

type Announcement = {
  id: string;
  title: string;
  body: string;
  priority: "normal" | "important" | "urgent";
  publish_at: string;
};

type ModerationNotice = {
  id: number;
  action: "warn" | "restrict" | "release";
  reason: string;
  created_at: string;
  expires_at: string | null;
};

type Notices = {
  announcements: Announcement[];
  announcement_count: number;
  moderation_notices: ModerationNotice[];
  moderation_notice_count: number;
  active_restriction: {
    reason: string;
    expires_at: string;
  } | null;
};

async function loadNotices(signal: AbortSignal): Promise<Notices> {
  return (await api.get<Notices>("/community-notices/", { signal })).data;
}

const actionLabels = {
  warn: "Community warning",
  restrict: "Posting restriction",
  release: "Restriction lifted",
};

export default function CommunityNotices() {
  const [data, setData] = useState<Notices | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [history, setHistory] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      try {
        const result = await loadNotices(controller.signal);

        if (!controller.signal.aborted) {
          setData(result);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError(true);
        }
      }
    }

    void refresh();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60000);

    const onFocus = () => void refresh();

    window.addEventListener("focus", onFocus);

    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [revision]);

  if (error) return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 text-xs text-gray-500">
      <span>Community notices are temporarily unavailable.</span>
      <button className="flex items-center gap-2 font-medium text-purple-700"
        onClick={() => setRevision(value => value + 1)}>
        <RefreshCw size={14} /> Retry
      </button>
    </div>
  );

  if (!data) return null;

  const active = data.active_restriction &&
    Date.parse(data.active_restriction.expires_at) > Date.now()
      ? data.active_restriction : null;

  if (!data.announcements.length &&
      !data.moderation_notices.length && !active) return null;

  const visible = expanded
    ? data.announcements
    : data.announcements.slice(0, 2);

  return (
    <section aria-label="Community notices" className="mb-5 min-w-0 space-y-3">
      {active && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <div className="flex items-start gap-3">
            <ShieldAlert size={21} className="mt-1 shrink-0 text-amber-700" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold">Temporary posting restriction</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {active.reason}
              </p>
              <p className="mt-3 flex items-center gap-2 text-xs font-medium">
                <Clock size={14} />
                Ends <FreelancerDate value={active.expires_at} />
              </p>
              <p className="mt-2 text-xs">
                You can continue reading community discussions.
                Posting and other restricted discussion actions are unavailable until the restriction ends.
              </p>
            </div>
          </div>
        </div>
      )}

      {data.moderation_notices.length > 0 && (
        <div className="rounded-2xl border border-purple-200 bg-white p-4">
          <button className="flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={history}
            onClick={() => setHistory(value => !value)}>
            <span className="flex items-center gap-2 text-sm font-semibold text-purple-900">
              <ShieldAlert size={18} />
              Private moderation notices ({data.moderation_notice_count})
            </span>
            {history ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          {!history && (
            <div className="mt-3 border-t pt-3">
              <p className="text-xs font-semibold text-gray-700">
                {actionLabels[data.moderation_notices[0].action]}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">
                {data.moderation_notices[0].reason}
              </p>
            </div>
          )}

          {history && (
            <div className="mt-4 space-y-3">
              <p className="text-xs text-gray-500">
                Only you and authorized administrators can access your moderation records.
              </p>
              {data.moderation_notices.map(item => (
                <div key={item.id} className="rounded-xl bg-gray-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-gray-800">
                      {actionLabels[item.action]}
                    </span>
                    <span className="text-xs text-gray-500">
                      <FreelancerDate value={item.created_at} />
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-700">
                    {item.reason}
                  </p>
                  {item.expires_at && (
                    <p className="mt-2 text-xs text-gray-500">
                      Restriction expiry: <FreelancerDate value={item.expires_at} />
                    </p>
                  )}
                </div>
              ))}
              <p className="text-xs text-gray-500">
                Showing {data.moderation_notices.length} of {data.moderation_notice_count} records.
              </p>
            </div>
          )}
        </div>
      )}

      {visible.map(item => (
        <article key={item.id}
          className={"overflow-hidden rounded-2xl border bg-white p-4 " +
            (item.priority === "urgent"
              ? "border-red-300"
              : item.priority === "important"
                ? "border-amber-200" : "border-purple-200")}>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Megaphone size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-purple-700">
                  Official Allnova announcement
                </span>
                {item.priority !== "normal" && (
                  <span className={"rounded-full px-2 py-1 text-xs font-medium capitalize " +
                    (item.priority === "urgent"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700")}>
                    {item.priority}
                  </span>
                )}
              </div>
              <h3 className="mt-2 break-words text-base font-bold text-gray-900">
                {item.title}
              </h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                {item.body}
              </p>
              <p className="mt-3 text-xs text-gray-500">
                <FreelancerDate value={item.publish_at} options={{year:"numeric",month:"numeric",day:"numeric"}} />
              </p>
            </div>
          </div>
        </article>
      ))}

      {data.announcements.length > 2 && (
        <button className="w-full rounded-xl border border-purple-200 bg-white p-3 text-sm font-semibold text-purple-700"
          aria-expanded={expanded}
          onClick={() => setExpanded(value => !value)}>
          {expanded ? "Show fewer announcements" : "View all available announcements"}
        </button>
      )}
    </section>
  );
}

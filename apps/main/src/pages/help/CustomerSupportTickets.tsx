import { useFreelancerDateFormatter } from "../../preferences/FreelancerPreferences";
import { ContentSkeleton } from "../../components/loading/Loading";
import * as React from "react";
import { useEffect, useState } from "react";
import { api, apiBaseURL } from "../../lib/axios";

interface Ticket {
  id: string;
  subject: string;
  platform: string;
  status: string;
  priority: string;
  created_at: string;
  message?: string;
  reply_count?: number;
  replies?: {
    id: string;
    sender: string;
    body: string;
    created_at: string;
  }[];
}

interface TicketPage {
  count: number;
  next: string | null;
  results: Ticket[];
}

function endpoint(path = "") {
  if (!apiBaseURL) {
    throw new Error("Support service unavailable.");
  }

  return new URL(
    `/api/v1/support/tickets/${path}`,
    new URL(apiBaseURL, window.location.origin)
  ).toString();
}

export default function CustomerSupportTickets({
  refreshKey = "",
}: {
  refreshKey?: string;
}) {
  const formatDate = useFreelancerDateFormatter();

  const [expanded, setExpanded] = useState(false);
  const [data, setData] = useState<TicketPage | null>(null);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");

  useEffect(() => {
    if (!expanded) return;

    const controller = new AbortController();

    setError("");
    setData(null);
    setLoading(true);

    async function load() {
      try {
        if (!localStorage.getItem("auth-token")) {
          throw new Error("Authentication required");
        }

        const response = await api.get<TicketPage>(
          endpoint(`?page=${page}`),
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setData(response.data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Unable to load your support requests. Please ensure you are signed in."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [expanded, page, revision, refreshKey]);

  async function openTicket(id: string) {
    if (busy) return;

    setBusy(true);
    setError("");
    setSelected(null);
    setReply("");

    try {
      const response = await api.get<Ticket>(
        endpoint(`${encodeURIComponent(id)}/`)
      );

      setSelected(response.data);
    } catch {
      setError("Unable to open this support request.");
    } finally {
      setBusy(false);
    }
  }

  async function sendReply() {
    if (!selected || busy || !reply.trim()) return;

    setBusy(true);
    setError("");

    try {
      const response = await api.post<Ticket>(
        endpoint(`${encodeURIComponent(selected.id)}/reply/`),
        { body: reply.trim() }
      );

      setSelected(response.data);
      setReply("");
      setRevision(value => value + 1);
    } catch {
      setError(
        "Your reply could not be confirmed. Your message has been preserved."
      );
    } finally {
      setBusy(false);
    }
  }

  const control =
    "rounded-lg border border-gray-200 px-4 py-2 text-sm disabled:opacity-50";

  return (
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">
            My Support Requests
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Track your requests and communicate with Allnova Support.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          aria-expanded={expanded}
          className={control}
          onClick={() => {
            setExpanded(value => !value);
            setSelected(null);
            setReply("");
          }}
        >
          {expanded ? "Hide requests" : "View requests"}
        </button>
      </div>

      {expanded && (
        <div className="mt-6 space-y-4">
          <button
            type="button"
            disabled={busy || loading}
            className={control}
            onClick={() => setRevision(value => value + 1)}
          >
            Refresh requests
          </button>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading && (
            <ContentSkeleton variant="list" label="Loading your requests..."/>
          )}

          {data?.count === 0 && (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-gray-500">
              You have no support requests yet.
            </p>
          )}

          {data?.results.map(ticket => (
            <button
              key={ticket.id}
              type="button"
              disabled={busy}
              onClick={() => void openTicket(ticket.id)}
              className="block w-full rounded-xl border border-gray-200 p-4 text-left hover:border-purple-400"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{ticket.subject}</span>
                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs capitalize text-purple-700">
                  {ticket.status.replace(/_/g, " ")}
                </span>
              </div>
              <p className="mt-2 text-xs capitalize text-gray-500">
                {ticket.platform} · {formatDate(ticket.created_at)}
              </p>
              <p className="mt-1 break-all text-xs text-gray-400">
                {ticket.id}
              </p>
            </button>
          ))}

          {data && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                className={control}
                disabled={page <= 1 || busy}
                onClick={() => {
                  setSelected(null);
                  setReply("");
                  setPage(value => value - 1);
                }}
              >
                Previous
              </button>

              <span className="text-sm">Page {page}</span>

              <button
                type="button"
                className={control}
                disabled={!data.next || busy}
                onClick={() => {
                  setSelected(null);
                  setReply("");
                  setPage(value => value + 1);
                }}
              >
                Next
              </button>
            </div>
          )}

          {selected && (
            <article className="space-y-4 rounded-xl border border-purple-200 p-4 md:p-6">
              <div className="flex flex-wrap justify-between gap-3">
                <h4 className="font-semibold">{selected.subject}</h4>
                <button
                  type="button"
                  disabled={busy}
                  className="text-sm text-purple-700"
                  onClick={() => {
                    setSelected(null);
                    setReply("");
                  }}
                >
                  Close
                </button>
              </div>

              <p className="break-all text-xs text-gray-500">
                Reference: {selected.id}
              </p>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-semibold text-gray-500">
                  Original request
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                  {selected.message}
                </p>
              </div>

              {(selected.reply_count ?? 0) > 100 && (
                <p className="text-xs text-gray-500">
                  Showing the latest 100 replies.
                </p>
              )}

              {selected.replies?.map(message => (
                <div
                  key={message.id}
                  className={`rounded-lg p-4 ${
                    message.sender === "Customer"
                      ? "bg-gray-50"
                      : "bg-purple-50"
                  }`}
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs">
                    <span className="font-semibold">{message.sender}</span>
                    <span className="text-gray-500">{formatDate(message.created_at)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                    {message.body}
                  </p>
                </div>
              ))}

              {["closed", "resolved"].includes(selected.status) ? (
                <p className="text-sm text-gray-500">
                  This request is no longer accepting replies.
                </p>
              ) : (
                <div className="space-y-3">
                  <textarea
                    aria-label="Reply to support"
                    placeholder="Write your reply..."
                    rows={4}
                    maxLength={5000}
                    disabled={busy}
                    value={reply}
                    onChange={event => setReply(event.target.value)}
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm"
                  />

                  <button
                    type="button"
                    disabled={busy || !reply.trim()}
                    onClick={() => void sendReply()}
                    className="rounded-lg bg-[#710DB1] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {busy ? "Please wait..." : "Send reply"}
                  </button>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </section>
  );
}

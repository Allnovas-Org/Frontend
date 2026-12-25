import { useEffect, useState, type FormEvent } from "react";
import { MessageSquare, Send, RefreshCw } from "lucide-react";
import { supportApi, type SupportTicket } from "../api/support";

export function LearningSupport() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const field =
    "w-full rounded-xl border border-current/20 bg-transparent p-3 text-sm";

  const button =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-current/20 px-4 py-2.5 text-sm disabled:opacity-50";

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setTickets([]);

    supportApi.list(page, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;

        setTickets(data.results);
        setHasNext(Boolean(data.next));
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(error instanceof Error
            ? error.message : "Unable to load support requests.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, revision]);

  async function run(action: () => Promise<void>) {
    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await action();
    } catch (error) {
      setError(error instanceof Error
        ? error.message : "Unable to complete your request.");
    } finally {
      setBusy(false);
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!subject.trim() || !message.trim()) return;

    void run(async () => {
      const ticket = await supportApi.create(
        subject.trim(), message.trim()
      );

      setSelected(ticket);
      setSubject("");
      setMessage("");
      setPage(1);
      setRevision(value => value + 1);
      setNotice("Your support request has been received.");
    });
  }

  function sendReply() {
    if (!selected || !reply.trim()) return;

    void run(async () => {
      setSelected(await supportApi.reply(
        selected.id, reply.trim()
      ));

      setReply("");
      setRevision(value => value + 1);
      setNotice("Your reply has been sent.");
    });
  }

  return (
    <section className="aps-panel space-y-5">
      <div className="flex items-center gap-3">
        <MessageSquare size={22} className="text-purple-500" />
        <div>
          <h3>Allnova Support</h3>
          <p className="aps-description">
            Create requests and track responses from our support team.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="rounded-xl bg-green-500/10 p-3 text-sm text-green-600">
          {notice}
        </p>
      )}

      <form onSubmit={create} className="space-y-3">
        <label className="block space-y-2 text-sm">
          Subject
          <input
            className={field}
            required
            maxLength={180}
            value={subject}
            disabled={busy}
            onChange={event => setSubject(event.target.value)}
            placeholder="What do you need help with?"
          />
        </label>

        <label className="block space-y-2 text-sm">
          Message
          <textarea
            className={field}
            required
            rows={5}
            maxLength={2000}
            value={message}
            disabled={busy}
            onChange={event => setMessage(event.target.value)}
            placeholder="Describe your issue..."
          />
        </label>

        <p className="text-right text-xs opacity-60">
          {message.length}/2000
        </p>

        <button
          type="submit"
          disabled={busy || !subject.trim() || !message.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#710DB1] px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          <Send size={16} />
          {busy ? "Please wait..." : "Submit request"}
        </button>
      </form>

      <div className="border-t border-current/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3>My support requests</h3>
          <button
            type="button"
            className={button}
            disabled={busy || loading}
            onClick={() => {
              setError("");
              setRevision(value => value + 1);
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {loading && (
          <p className="py-4 text-sm opacity-60">
            Loading requests...
          </p>
        )}

        {!loading && !error && tickets.length === 0 && (
          <p className="py-6 text-center text-sm opacity-60">
            No support requests yet.
          </p>
        )}

        <div className="mt-4 space-y-3">
          {tickets.map(ticket => (
            <button
              key={ticket.id}
              type="button"
              disabled={busy}
              className="block w-full rounded-xl border border-current/15 p-4 text-left"
              onClick={() => void run(async () => {
                setSelected(await supportApi.detail(ticket.id));
                setReply("");
              })}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{ticket.subject}</span>
                <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs capitalize">
                  {ticket.status.replace(/_/g, " ")}
                </span>
              </div>

              <p className="mt-2 text-xs capitalize opacity-60">
                {ticket.platform} · {new Date(ticket.created_at).toLocaleString()}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            className={button}
            disabled={busy || loading || page <= 1}
            onClick={() => setPage(value => value - 1)}
          >
            Previous
          </button>
          <span className="text-xs">Page {page}</span>
          <button
            type="button"
            className={button}
            disabled={busy || loading || !hasNext}
            onClick={() => setPage(value => value + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {selected && (
        <article className="space-y-4 rounded-xl border border-purple-500/30 p-4">
          <div className="flex justify-between gap-3">
            <h3>{selected.subject}</h3>
            <button
              type="button"
              disabled={busy}
              className="text-sm text-purple-500"
              onClick={() => {
                setSelected(null);
                setReply("");
              }}
            >
              Close
            </button>
          </div>

          <p className="break-all text-xs opacity-60">
            Reference: {selected.id}
          </p>

          <p className="whitespace-pre-wrap break-words rounded-xl bg-current/5 p-4 text-sm">
            {selected.message}
          </p>

          {(selected.reply_count ?? 0) > 100 && (
            <p className="text-xs opacity-60">
              Showing the latest 100 replies.
            </p>
          )}

          {selected.replies?.map(item => (
            <div key={item.id} className="rounded-xl border border-current/10 p-4">
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <strong>{item.sender}</strong>
                <span className="opacity-60">
                  {new Date(item.created_at).toLocaleString()}
                </span>
              </div>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {item.body}
              </p>
            </div>
          ))}

          {["resolved", "closed"].includes(selected.status) ? (
            <p className="text-sm opacity-60">
              This request is no longer accepting replies.
            </p>
          ) : (
            <>
              <textarea
                className={field}
                aria-label="Reply to support"
                placeholder="Write your reply..."
                rows={4}
                maxLength={5000}
                disabled={busy}
                value={reply}
                onChange={event => setReply(event.target.value)}
              />

              <button
                type="button"
                className={button}
                disabled={busy || !reply.trim()}
                onClick={sendReply}
              >
                <Send size={14} /> Send reply
              </button>
            </>
          )}
        </article>
      )}
    </section>
  );
}

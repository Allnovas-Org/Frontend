import { PresenceIndicator } from "./PresenceIndicator";
import { LoadingSkeleton } from './LoadingSkeleton'
import { useEffect, useRef, useState } from "react";
import {
  Archive, ArchiveRestore, ArrowLeft, ArrowUpRight,
  BookOpen, Check, CheckCheck, LockKeyhole,
  MessageCircle, MessageSquarePlus, Pin,
  Search, Send, Smile, X,
} from "lucide-react";
import {
  useLearningMessages, messageDate, messageTime,
} from "../hooks/useLearningMessages";
import type { MessageFolder } from "../api/learningMessages";

const folders: MessageFolder[] = [
  "All", "Unread", "Pinned", "Archived",
];

function Avatar({ name, memberId }: { name: string; memberId?: string }) {
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-sm font-bold text-violet-800">
      {name.trim().split(/\s+/).slice(0, 2)
        .map(part => part[0]).join("").toUpperCase()}
      <PresenceIndicator memberId={memberId}/>
    </span>
  );
}

export function LearningMessaging({
  role,
  onViewProfile,
}: {
  role: "student" | "tutor";
  onViewProfile?: (id: string) => void;
}) {
  const [folder, setFolder] = useState<MessageFolder>("All");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [compose, setCompose] = useState(false);
  const [starting, setStarting] = useState(false);
  const [mobileChat, setMobileChat] = useState(false);
  const chat = useLearningMessages(folder, search);
  const selected = chat.selected;
  const id = selected?.id || "";
  const draft = drafts[id] || "";
  const recipient = role === "tutor" ? "student" : "tutor";
  const bottom = useRef<HTMLDivElement>(null);
  const startLock = useRef(false);
  const lastMessage = chat.messages[chat.messages.length - 1]?.id;

  function changeDraft(value: string) {
    setDrafts(current => ({ ...current, [id]: value.slice(0, 5000) }));
  }

  function openContacts() {
    setCompose(true);
    void chat.loadContacts();
  }

  async function start(enrollment: string) {
    if (startLock.current || chat.sending) return;
    startLock.current = true;
    setStarting(true);
    try {
      if (await chat.start(enrollment)) {
        setCompose(false);
        setFolder("All");
        setSearch("");
        setMobileChat(true);
      }
    } finally {
      startLock.current = false;
      setStarting(false);
    }
  }

  const startConversation = chat.start;

  useEffect(() => {
    const enrollment = new URLSearchParams(
      window.location.search
    ).get("enrollment");

    if (enrollment) {
      void startConversation(enrollment).then(success => {
        if (success) setMobileChat(true);
      });
    }
  }, [startConversation]);

  useEffect(() => {
    bottom.current?.scrollIntoView({
      behavior: "auto", block: "nearest",
    });
  }, [id, lastMessage, mobileChat]);

  const profileError = chat.error.includes(
    "No LearningProfile matches"
  );

  return (
    <div className="mx-auto max-w-[1600px]">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-violet-700">
            Learning workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Messages
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay connected with your {recipient}s.
          </p>
        </div>
        <button type="button" onClick={openContacts}
          className="flex items-center gap-2 rounded-xl bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#610895]">
          <MessageSquarePlus size={18}/> New message
        </button>
      </header>

      {chat.error && (
        <div role="alert" className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span className="flex-1">
            {profileError
              ? "Messaging requires a completed learning profile. Please complete your profile setup."
              : chat.error}
          </span>
          <button type="button" aria-label="Dismiss error"
            onClick={() => chat.setError("")}><X size={17}/></button>
        </div>
      )}

      <div className="grid h-[min(760px,calc(100dvh-210px))] min-h-[480px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[330px_minmax(0,1fr)]">

        <aside className={`${mobileChat ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-r border-slate-100`}>
          <div className="space-y-4 border-b border-slate-100 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Inbox</h2>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                {chat.conversations.length} chats
              </span>
            </div>
            <label className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3 text-slate-400">
              <Search size={17}/>
              <input value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none"/>
            </label>
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {folders.map(item => (
                <button type="button" key={item}
                  aria-pressed={folder === item}
                  onClick={() => setFolder(item)}
                  className={`flex-1 rounded-lg px-2 py-2 text-xs font-medium transition ${folder === item ? "bg-white text-violet-800 shadow-sm" : "text-slate-500"}`}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          {compose && (
            <div className="border-b border-violet-100 bg-violet-50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <strong className="text-sm text-violet-950">
                  Choose a {recipient}
                </strong>
                <button type="button" aria-label="Close contacts"
                  onClick={() => setCompose(false)}><X size={17}/></button>
              </div>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {chat.contacts.map(contact => (
                  <button key={contact.enrollment_id}
                    type="button" disabled={starting || chat.sending}
                    onClick={() => void start(contact.enrollment_id)}
                    className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left hover:shadow-sm">
                    <Avatar name={contact.name} memberId={contact.member_id}/>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm">{contact.name}</strong>
                      <span className="block truncate text-xs text-slate-500">{contact.course}</span>
                    </span>
                    <ArrowUpRight size={15}/>
                  </button>
                ))}
                {!chat.contacts.length && (
                  <p className="py-3 text-xs text-slate-600">
                    No eligible contacts loaded. Contacts are based on course enrollments.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
            {chat.conversations.map(conversation => (
              <div key={conversation.id}
                className={`flex items-center rounded-2xl border transition ${id === conversation.id ? "border-violet-200 bg-violet-50" : "border-transparent hover:bg-slate-50"}`}>
                <button type="button"
                  disabled={chat.sending || starting}
                  onClick={() => {
                    chat.select(conversation);
                    setMobileChat(true);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left">
                  <Avatar name={conversation.name} memberId={conversation.member_id}/>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <strong className="truncate text-sm text-slate-900">{conversation.name}</strong>
                      <span className="shrink-0 text-[10px] text-slate-400">{messageTime(conversation.updated_at)}</span>
                    </span>
                    <span className="block truncate text-xs text-violet-700">{conversation.course}</span>
                    <span className="mt-1 block truncate text-xs text-slate-500">{conversation.preview || "Start a conversation"}</span>
                  </span>
                  {conversation.unread > 0 && (
                    <span className="rounded-full bg-[#7800B3] px-2 py-1 text-[10px] font-bold text-white">
                      {conversation.unread}
                    </span>
                  )}
                </button>
                <button type="button"
                  aria-label={conversation.pinned ? "Unpin" : "Pin"}
                  onClick={() => void chat.preference(conversation, "pinned")}
                  className={`mr-2 p-2 ${conversation.pinned ? "text-violet-700" : "text-slate-300"}`}>
                  <Pin size={15}/>
                </button>
              </div>
            ))}
            {!chat.conversations.length && (
              <div className="px-4 py-12 text-center">
                <MessageCircle size={30} className="mx-auto mb-3 text-violet-300"/>
                <p className="text-sm font-semibold text-slate-800">
                  {chat.loading ? <LoadingSkeleton kind="messages" label="Loading inbox" count={3} /> : "No conversations here"}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Your learning conversations will appear here.
                </p>
              </div>
            )}
          </div>
        </aside>

        <section className={`${mobileChat ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-col bg-[#faf8fc]`}>
          {selected ? (
            <>
              <header className="flex items-center gap-3 border-b border-slate-100 bg-white p-4">
                <button type="button" aria-label="Back to inbox"
                  onClick={() => setMobileChat(false)}
                  className="p-2 lg:hidden"><ArrowLeft size={20}/></button>
                <Avatar name={selected.name} memberId={selected.member_id}/>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-bold text-slate-900">{selected.name}</h2>
                  <PresenceIndicator memberId={selected.member_id} label/>
                  <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                    <BookOpen size={12}/>{selected.course}
                  </p>
                </div>
                {onViewProfile && (
                  <button type="button"
                    onClick={() => onViewProfile(selected.enrollment_id)}
                    className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-800">
                    View profile
                  </button>
                )}
                <button type="button"
                  aria-label={selected.archived ? "Restore conversation" : "Archive conversation"}
                  onClick={() => void chat.preference(selected, "archived")}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                  {selected.archived ? <ArchiveRestore size={19}/> : <Archive size={19}/>}
                </button>
              </header>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
                {chat.hasOlder && (
                  <button type="button" onClick={() => void chat.loadOlder()}
                    className="mx-auto block rounded-full bg-white px-4 py-2 text-xs text-violet-700 shadow-sm">
                    Load older messages
                  </button>
                )}
                {chat.messages.map((item, index) => (
                  <div key={item.id}>
                    {(index === 0 || messageDate(chat.messages[index - 1].created_at) !== messageDate(item.created_at)) && (
                      <div className="mb-5 text-center">
                        <span className="rounded-full bg-white px-4 py-2 text-[11px] text-slate-500 shadow-sm">
                          {messageDate(item.created_at)}
                        </span>
                      </div>
                    )}
                    <div className={`flex ${item.outgoing ? "justify-end" : "justify-start"}`}>
                      <div className="max-w-[85%] sm:max-w-[72%]">
                        <p className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${item.outgoing ? "rounded-br-sm bg-[#7800B3] text-white" : "rounded-bl-sm border border-slate-100 bg-white text-slate-800"}`}>
                          {item.body}
                        </p>
                        <span className={`mt-1 flex items-center gap-1 text-[10px] text-slate-500 ${item.outgoing ? "justify-end" : ""}`}>
                          {messageTime(item.created_at)}
                          {item.outgoing && (item.read_at
                            ? <CheckCheck size={14} className="text-teal-600"/>
                            : <Check size={14}/>)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {!chat.messages.length && (
                  <div className="py-16 text-center">
                    <Avatar name={selected.name} memberId={selected.member_id}/>
                    <p className="mt-4 font-semibold text-slate-800">Start your conversation</p>
                    <p className="mt-2 text-sm text-slate-500">Say hello to {selected.name}.</p>
                  </div>
                )}
                <div ref={bottom}/>
              </div>

              <form className="border-t border-slate-100 bg-white p-4"
                onSubmit={async event => {
                  event.preventDefault();
                  if (await chat.send(draft)) changeDraft("");
                }}>
                <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <button type="button" disabled={chat.sending}
                    aria-label="Add smile"
                    onClick={() => changeDraft(draft + "🙂")}
                    className="p-3 text-slate-400 hover:text-violet-700">
                    <Smile size={20}/>
                  </button>
                  <textarea rows={1} maxLength={5000}
                    disabled={chat.sending || starting}
                    value={draft}
                    onChange={event => changeDraft(event.target.value)}
                    onKeyDown={event => {
                      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Write a message..."
                    aria-label="Write a message"
                    className="max-h-32 min-w-0 flex-1 resize-y bg-transparent py-3 text-sm outline-none"/>
                  <button type="submit"
                    disabled={!draft.trim() || chat.sending || starting}
                    aria-label="Send message"
                    className="rounded-xl bg-[#7800B3] p-3 text-white disabled:opacity-40">
                    <Send size={19}/>
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] text-slate-400">
                  Text messages only · Enter to send
                </p>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="relative mb-8">
                <div className="flex h-28 w-28 rotate-6 items-center justify-center rounded-[32px] bg-gradient-to-br from-violet-100 to-fuchsia-100">
                  <MessageCircle size={48} className="text-violet-700"/>
                </div>
                <span className="absolute -bottom-2 -right-4 rounded-2xl bg-[#7800B3] p-3 text-white shadow-lg">
                  <Send size={23}/>
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Great learning starts with a conversation.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
                Connect with your {recipient}s, ask questions and keep your learning journey moving.
              </p>
              <button type="button"
                onClick={() => {
                  setMobileChat(false);
                  openContacts();
                }}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#7800B3] px-5 py-3 text-sm font-semibold text-white">
                <MessageSquarePlus size={17}/> Start a conversation
              </button>
              <span className="mt-8 flex items-center gap-2 text-xs text-slate-400">
                <LockKeyhole size={13}/> Private course conversations
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

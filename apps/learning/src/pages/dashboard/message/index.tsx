import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  Archive,
  CheckCheck,
  Circle,
  FileText,
  Filter,
  Image,
  MoreHorizontal,
  Paperclip,
  Pin,
  Plus,
  Search,
  Send,
  Smile,
  X,
} from "lucide-react";

type MessageTab = "All" | "Unread" | "Pinned" | "Archived";
interface Conversation {
  id: string;
  name: string;
  preview: string;
  time: string;
  unread: number;
  pinned: boolean;
  archived: boolean;
  outgoing: string[];
}

const initialConversations: Conversation[] = [
  { id: "jonathon", name: "Jonathon", preview: "This is to say that the conjunction...", time: "9:30 AM", unread: 0, pinned: true, archived: false, outgoing: ["How are you doing Mark? 🙂 What do you think about us making use of the conventional method to bring the project to life?"] },
  { id: "mark-one", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "9:30 AM", unread: 2, pinned: true, archived: false, outgoing: [] },
  { id: "mark-two", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "2 days ago", unread: 1, pinned: true, archived: false, outgoing: [] },
  { id: "mark-three", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "Yesterday", unread: 1, pinned: false, archived: false, outgoing: [] },
  { id: "mark-four", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "9:30 AM", unread: 0, pinned: false, archived: false, outgoing: [] },
  { id: "mark-five", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "9:30 AM", unread: 1, pinned: false, archived: false, outgoing: [] },
  { id: "mark-archived-one", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "2 days ago", unread: 0, pinned: false, archived: true, outgoing: [] },
  { id: "mark-archived-two", name: "Mark Brun", preview: "This is to say that the conjunction...", time: "2 days ago", unread: 0, pinned: false, archived: true, outgoing: [] },
];

export function MessagePage() {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeTab, setActiveTab] = useState<MessageTab>("All");
  const [selectedId, setSelectedId] = useState("jonathon");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [isChatOnMobile, setIsChatOnMobile] = useState(false);
  const [attachmentName, setAttachmentName] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const filteredConversations = useMemo(() => conversations.filter((conversation) => {
    const matchesTab =
      activeTab === "Unread" ? conversation.unread > 0 && !conversation.archived :
      activeTab === "Pinned" ? conversation.pinned :
      activeTab === "Archived" ? conversation.archived :
      !conversation.archived;
    return matchesTab && conversation.name.toLowerCase().includes(search.toLowerCase());
  }), [activeTab, conversations, search]);
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0];

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text && !attachmentName) return;
    setConversations((current) => current.map((conversation) => conversation.id === selectedId
      ? { ...conversation, outgoing: [...conversation.outgoing, text || `Attachment: ${attachmentName}`], preview: text || `Attachment: ${attachmentName}`, time: "Now", unread: 0 }
      : conversation));
    setMessage("");
    setAttachmentName("");
  }

  function updateConversation(id: string, key: "pinned" | "archived") {
    setConversations((current) => current.map((conversation) => conversation.id === id ? { ...conversation, [key]: !conversation[key] } : conversation));
  }

  function pickConversation(id: string) {
    setSelectedId(id);
    setIsChatOnMobile(true);
    setConversations((current) => current.map((conversation) => conversation.id === id ? { ...conversation, unread: 0 } : conversation));
  }

  const tabs: MessageTab[] = ["All", "Unread", "Pinned", "Archived"];

  return (
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-4">
        <p className="text-sm font-medium text-[#7800B3]">Stay connected</p>
        <h1 className="mt-1 text-2xl font-bold text-gray-950">Messages</h1>
      </header>
      <div className="grid min-h-[min(760px,calc(100vh-180px))] overflow-hidden rounded-2xl border border-gray-200 bg-white lg:grid-cols-[350px_minmax(0,1fr)]">
        <section className={`${isChatOnMobile ? "hidden lg:flex" : "flex"} min-h-[550px] flex-col border-r border-gray-200`}>
          <div className="border-b border-gray-100 px-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Inbox</h2>
              <button type="button" onClick={() => setShowNewMessage((open) => !open)} aria-label="Compose a new message" className="rounded-lg bg-[#7800B3] p-2 text-white hover:bg-[#610895]"><Plus size={17} /></button>
            </div>
            <div className="mt-4 flex border-b border-gray-100" role="tablist" aria-label="Message folders">
              {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`flex-1 border-b-2 px-1 pb-3 text-xs font-medium ${activeTab === tab ? "border-[#7800B3] text-[#7800B3]" : "border-transparent text-gray-500 hover:text-gray-800"}`}>{tab}</button>)}
            </div>
            <div className="flex gap-2 py-3">
              <label className="relative min-w-0 flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search conversations" placeholder="Search messages" className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-[#7800B3]" />
              </label>
              <button type="button" aria-label="Toggle conversation filters" aria-expanded={showFilters} onClick={() => setShowFilters((open) => !open)} className={`rounded-lg border p-2 ${showFilters ? "border-violet-300 bg-violet-50 text-[#7800B3]" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}><Filter size={17} /></button>
            </div>
            {showFilters && <div className="mb-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-600"><p className="font-semibold text-gray-800">Conversation filters</p><p className="mt-1">Use the tabs above to sort by unread, pinned, or archived.</p></div>}
            {showNewMessage && <div className="mb-3 rounded-lg border border-violet-100 bg-violet-50 p-3"><p className="text-xs font-semibold text-violet-900">Start a conversation</p><p className="mt-1 text-xs text-violet-800">Choose a suggested contact to open a message.</p><button type="button" onClick={() => { pickConversation("jonathon"); setShowNewMessage(false); inputRef.current?.focus(); }} className="mt-2 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#7800B3]">Jonathon</button></div>}
          </div>
          <div className="flex-1 overflow-y-auto">
            {activeTab !== "All" && <div className="flex items-center gap-2 px-4 py-3 text-xs font-semibold text-gray-500"><Circle size={13} />{activeTab} messages</div>}
            {filteredConversations.length ? filteredConversations.map((conversation, index) => (
              <div key={conversation.id} className="group flex items-center border-b border-gray-100">
                <button type="button" onClick={() => pickConversation(conversation.id)} className={`flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left hover:bg-violet-50/50 ${selectedId === conversation.id ? "bg-violet-50/70" : ""}`}>
                  <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${index % 2 ? "bg-orange-100 text-orange-800" : "bg-sky-100 text-sky-800"}`}>{conversation.name.slice(0, 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-gray-900">{conversation.name}</span><span className="flex-shrink-0 text-[11px] text-gray-400">{conversation.time}</span></span>
                    <span className="mt-1 block truncate text-xs text-gray-500">{conversation.preview}</span>
                  </span>
                  {conversation.unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">{conversation.unread}</span>}
                </button>
                <button type="button" aria-label={conversation.pinned ? "Unpin conversation" : "Pin conversation"} onClick={() => updateConversation(conversation.id, "pinned")} className={`mr-2 rounded p-1 text-gray-400 hover:text-[#7800B3] ${conversation.pinned ? "text-[#7800B3]" : "opacity-0 group-hover:opacity-100"}`}><Pin size={14} /></button>
              </div>
            )) : <p className="px-4 py-10 text-center text-sm text-gray-500">No conversations in this folder.</p>}
          </div>
        </section>

        <section className={`${isChatOnMobile ? "flex" : "hidden lg:flex"} min-w-0 flex-col`}>
          {selectedConversation ? (
            <>
              <header className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 sm:px-5">
                <button type="button" onClick={() => setIsChatOnMobile(false)} className="rounded-md p-1 text-gray-500 hover:bg-gray-100 lg:hidden" aria-label="Back to conversations">←</button>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-800">{selectedConversation.name.slice(0, 1)}</span>
                <div className="min-w-0 flex-1"><h2 className="truncate text-sm font-bold text-gray-900">{selectedConversation.name}</h2><p className="text-xs text-gray-500">Select for contact info</p></div>
                <button type="button" aria-label="Archive conversation" onClick={() => updateConversation(selectedConversation.id, "archived")} className="rounded-lg p-2 text-gray-500 hover:bg-gray-50"><Archive size={17} /></button>
                <button type="button" aria-label="More message actions" onClick={() => updateConversation(selectedConversation.id, "pinned")} className="rounded-lg p-2 text-gray-500 hover:bg-gray-50"><MoreHorizontal size={19} /></button>
              </header>
              <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
                <div className="text-center"><span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] text-gray-500">Yesterday</span></div>
                <div className="flex items-end gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-800">{selectedConversation.name.slice(0, 1)}</span>
                  <div className="max-w-[75%] space-y-1">
                    <p className="w-fit rounded-2xl rounded-bl-md bg-gray-100 px-3 py-2 text-sm text-gray-800">Doing quite well</p>
                    <p className="w-fit rounded-2xl rounded-bl-md bg-gray-100 px-3 py-2 text-sm text-gray-800">How are you doing too?</p>
                    <span className="text-[10px] text-gray-400">10:30 AM</span>
                  </div>
                </div>
                {selectedConversation.outgoing.map((text, index) => (
                  <div key={`${text}-${index}`} className="flex justify-end gap-2">
                    <div className="max-w-[78%]">
                      {text.startsWith("Attachment: ") ? (
                        <div className="flex items-center gap-2 rounded-2xl rounded-br-md bg-[#7800B3] px-4 py-3 text-white"><FileText size={18} /><span className="text-xs">{text.slice(11)}</span></div>
                      ) : <p className="rounded-2xl rounded-br-md bg-[#7800B3] px-4 py-3 text-sm leading-5 text-white">{text}</p>}
                      <span className="mt-1 block text-right text-[10px] text-gray-400">3:25 PM</span>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center self-end rounded-full bg-violet-100 text-xs font-bold text-violet-800">You</span>
                    <CheckCheck size={15} className="mb-5 text-teal-500" />
                  </div>
                ))}
                <div className="text-center"><span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] text-gray-500">Today</span></div>
              </div>
              {attachmentName && <div className="mx-4 mb-2 flex items-center justify-between rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-900"><span className="flex items-center gap-2"><FileText size={14} />{attachmentName}</span><button type="button" onClick={() => setAttachmentName("")} aria-label="Remove attachment"><X size={14} /></button></div>}
              <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-gray-100 p-3 sm:p-4">
                <label className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-gray-500 hover:bg-gray-50" aria-label="Attach file"><Paperclip size={17} /><input type="file" className="sr-only" onChange={(event) => setAttachmentName(event.target.files?.[0]?.name ?? "")} /></label>
                <textarea ref={inputRef} value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={1} placeholder="Type a message..." aria-label="Type a message" className="max-h-28 min-h-10 flex-1 resize-y rounded-xl bg-gray-50 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#7800B3]/20" />
                <button type="button" onClick={() => setMessage((current) => `${current}🙂`)} aria-label="Add a smile" className="hidden rounded-lg p-2 text-gray-500 hover:bg-gray-50 sm:block"><Smile size={17} /></button>
                <label className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-gray-500 hover:bg-gray-50 sm:flex" aria-label="Attach image"><Image size={17} /><input type="file" accept="image/*" className="sr-only" onChange={(event) => setAttachmentName(event.target.files?.[0]?.name ?? "")} /></label>
                <button type="submit" disabled={!message.trim() && !attachmentName} aria-label="Send message" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#7800B3] text-white hover:bg-[#610895] disabled:cursor-not-allowed disabled:opacity-40"><Send size={17} /></button>
              </form>
              <p className="px-4 pb-2 text-center text-[10px] text-gray-400">Messages are a frontend preview; sending and file delivery require messaging service integration.</p>
            </>
          ) : <div className="flex flex-1 flex-col items-center justify-center p-8 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-[#7800B3]"><MessageEmptyIcon /></span><h2 className="mt-4 font-semibold text-gray-900">Choose a conversation</h2><p className="mt-1 text-sm text-gray-500">Your conversations will appear here.</p></div>}
        </section>
      </div>
    </div>
  );
}

function MessageEmptyIcon() {
  return <Send size={22} />;
}

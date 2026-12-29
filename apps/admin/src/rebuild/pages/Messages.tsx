import MessagingActivity from "../components/MessagingActivity";
import { useEffect, useRef, useState } from "react";
import {
  Archive, ArrowLeft, CheckCheck, FileText,
  MessageSquare, Mic, Paperclip, Pin,
  Search, Send, Smile, SquarePen, X
} from "lucide-react";

import { request, currentUser, type ApiMessage, type ApiConversation, type Page, downloadMessageAttachment } from "../data/liveAccount";
import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

import {
  type Conversation,
  type PreviewMessage
} from "../mocks/messages";

const tabs=["All","Unread","Pinned","Archived"] as const;

type Tab=typeof tabs[number];

function ExistingMessages(){

  const [conversations,setConversations]=useState<Conversation[]>([]);
  const [selectedId,setSelectedId]=useState("");
  const [tab,setTab]=useState<Tab>("All");
  const [query,setQuery]=useState("");
  const [draft,setDraft]=useState("");
  const [attachment,setAttachment]=useState<File|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [revision,setRevision]=useState(0);
  const [history,setHistory]=useState<PreviewMessage[]>([]);
  const [more,setMore]=useState(false);
  const [page,setPage]=useState(1);
  const [listMore,setListMore]=useState(false);
  const [mobileChat,setMobileChat]=useState(false);
  const [contactOpen,setContactOpen]=useState(false);

  const [emojiOpen,setEmojiOpen]=useState(false);

  const bottom=useRef<HTMLDivElement>(null);
  const fileInput=useRef<HTMLInputElement>(null);

  const selected=conversations.find(c=>c.id===selectedId);
  const [historyId,setHistoryId]=useState("");
  const visibleHistory=historyId===selectedId?history:[];

  const filtered=conversations;
  const base="/api/v1/messages/conversations/";
  function mapMessage(m:ApiMessage,other:string):PreviewMessage {
    return {id:m.id,text:m.body,outgoing:m.sender_id!==other,time:new Date(m.created_at).toLocaleString(),attachment:m.attachments.map(a=>a.original_name).join(", ")||undefined,files:m.attachments};
  }
  useEffect(()=>{
    const controller=new AbortController();
    setConversations([]);
    request<Page<ApiConversation>>(base+`?tab=${tab.toLowerCase()}&search=${encodeURIComponent(query)}&page=${page}`,{signal:controller.signal}).then(data=>{
      setListMore(Boolean(data.next));
      setConversations(data.results.map(c=>({id:c.id,name:[c.other_user.first_name,c.other_user.last_name].filter(Boolean).join(" ")||c.other_user.username,profession:c.job_title||"Contact",pinned:c.is_pinned,archived:c.is_archived,unread:c.unread_count,messages:c.latest_message?[mapMessage(c.latest_message,c.other_user.id)]:[]})));
    }).catch(e=>{if(!controller.signal.aborted)setError(String(e.message||e))});
    return ()=>controller.abort();
  },[tab,query,page,revision]);
  useEffect(()=>{
    if(!selectedId)return;
    const controller=new AbortController();
    setHistoryId("");setHistory([]);setMore(false);
    Promise.all([currentUser(controller.signal),request<Page<ApiMessage>>(base+selectedId+"/messages/?order=latest",{signal:controller.signal})]).then(([user,data])=>{
      if(controller.signal.aborted)return;
      setHistory(data.results.map(m=>({...mapMessage(m,""),outgoing:m.sender_id===user.id})).reverse());setHistoryId(selectedId);setMore(Boolean(data.next));
    }).catch(e=>{if(!controller.signal.aborted)setError(String(e.message||e))});
    return ()=>controller.abort();
  },[selectedId,revision]);
  async function older(){
    if(!selectedId||!visibleHistory.length||busy)return;
    setBusy(true);setError("");
    try{const [user,data]=await Promise.all([currentUser(),request<Page<ApiMessage>>(base+selectedId+"/messages/?order=latest&before="+encodeURIComponent(visibleHistory[0].id))]);setHistory(h=>[...data.results.map(m=>({...mapMessage(m,""),outgoing:m.sender_id===user.id})).reverse(),...h]);setMore(Boolean(data.next));}catch(e){setError(String(e))}finally{setBusy(false)}
  }
  const pinned=filtered.filter(c=>c.pinned);
  const unpinned=filtered.filter(c=>!c.pinned);

  useEffect(()=>{
    bottom.current?.scrollIntoView({block:"end"});
  },[selectedId,selected?.messages.length]);



  async function downloadAttachment(
    conversationId: string,
    file: {id: string; original_name: string}
  ) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await downloadMessageAttachment(
        base + encodeURIComponent(conversationId) +
        "/attachments/" + encodeURIComponent(file.id) + "/download/",
        file.original_name
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Attachment download failed."
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeReadState(
    id: string,
    unread: boolean
  ) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await request(
        base + encodeURIComponent(id) +
        (unread ? "/unread/" : "/read/"),
        {method: "POST"}
      );

      setRevision(r => r + 1);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to update conversation."
      );
    } finally {
      setBusy(false);
    }
  }

  async function update(id:string,patch:Partial<Conversation>){
    if(busy)return;
    setBusy(true);setError("");
    try{await request(base+id+"/preferences/",{method:"POST",body:JSON.stringify({is_pinned:patch.pinned,is_archived:patch.archived})});setRevision(r=>r+1);}catch(e){setError(String(e))}finally{setBusy(false)}
  }
  function select(c:Conversation){
    if(busy)return;
    setSelectedId(c.id);setDraft("");setAttachment(null);setMobileChat(true);setError("");
  }
  async function send(){
    if(!selected||busy||(!draft.trim()&&!attachment))return;
    setBusy(true);setError("");
    try{const body=new FormData();body.append("body",draft.trim());body.append("client_message_id",crypto.randomUUID());if(attachment)body.append("attachments",attachment);await request(base+selected.id+"/messages/",{method:"POST",body});setDraft("");setAttachment(null);setEmojiOpen(false);setRevision(r=>r+1);}catch(e){setError(String(e))}finally{setBusy(false)}
  }
  function renderConversation(c:Conversation){
    const last=c.messages.at(-1);

    return <button key={c.id} type="button"
      onClick={()=>select(c)}
      className={`flex w-full items-center gap-3 border-b border-gray-100 px-4 py-4 text-left transition ${
        selectedId===c.id?"bg-purple-50":"bg-white hover:bg-gray-50"
      }`}>

      <Avatar name={c.name}/>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium">{c.name}</p>
          <span className="shrink-0 text-[10px] text-gray-400">
            {last?.time}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-gray-500">
            {last?.text||last?.attachment||"No messages"}
          </p>

          {c.unread>0&&
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
              {c.unread}
            </span>
          }
        </div>
      </div>

    </button>;
  }

  return <section className="text-sm text-[#160b21]">

    <p className="mb-3 text-xs text-gray-500">Your own conversations only. <button onClick={()=>setRevision(r=>r+1)} className="text-purple-700">Refresh</button></p>{error&&<p role="alert" className="mb-3 text-red-700">{error}</p>}

    <h1 className="mb-5 text-xl font-semibold">Messages</h1>

    <div className="grid min-h-[650px] overflow-hidden rounded-lg border border-gray-200 bg-white lg:grid-cols-[minmax(260px,35%)_minmax(0,1fr)]">

      <aside className={`${mobileChat?"hidden lg:flex":"flex"} min-w-0 flex-col border-r border-gray-200`}>

        <div className="flex border-b border-gray-200">

          {tabs.map(value=>
            <button key={value} type="button"
              onClick={()=>{if(!busy){setTab(value);setPage(1);setSelectedId("");setMobileChat(false)}}}
              aria-pressed={value===tab}
              className={`flex-1 border-b-2 px-2 py-4 text-xs ${
                value===tab
                ?"border-purple-700 text-purple-700"
                :"border-transparent text-gray-500"
              }`}>
              {value}
            </button>
          )}

        </div>

        <div className="flex gap-2 border-b border-gray-200 p-3">

          <div className="relative min-w-0 flex-1">
            <Search size={15}
              className="absolute left-3 top-3 text-gray-400"/>

            <input aria-label="Search conversations"
              value={query}
              onChange={e=>{setQuery(e.target.value);setPage(1)}}
              placeholder="Search"
              className="w-full rounded-md border border-gray-200 py-2.5 pl-9 pr-2 text-xs"/>
          </div>

          <button type="button"
            aria-label="New conversation"
            disabled title="New administrator conversations are not supported"
            className="rounded border border-gray-200 px-3 text-gray-600">
            <SquarePen size={17}/>
          </button>

        </div>

        <div className="max-h-[620px] flex-1 overflow-y-auto">

          {pinned.length>0&&
            <div className="flex items-center gap-2 px-4 py-4 text-xs text-gray-500">
              <Pin size={14}/>Pinned Messages
            </div>
          }

          {pinned.map(renderConversation)}

          {unpinned.length>0&&
            <div className="flex items-center gap-2 px-4 py-4 text-xs text-gray-500">
              <MessageSquare size={14}/>All Messages
            </div>
          }

          {unpinned.map(renderConversation)}<div className="flex justify-between p-3"><button disabled={page===1||busy} onClick={()=>setPage(p=>p-1)}>Previous</button><button disabled={!listMore||busy} onClick={()=>setPage(p=>p+1)}>Next</button></div>

          {!filtered.length&&
            <p className="p-10 text-center text-xs text-gray-500">
              No matching conversations.
            </p>
          }

        </div>

      </aside>

      <div className={`${mobileChat?"flex":"hidden lg:flex"} min-w-0 flex-col`}>

        {selected?<>

          <header className="flex items-center justify-between gap-3 border-b border-gray-100 p-4">

            <div className="flex items-center gap-3">

              <button type="button"
                aria-label="Back to conversations"
                onClick={()=>setMobileChat(false)}
                className="lg:hidden">
                <ArrowLeft size={19}/>
              </button>

              <button type="button"
                onClick={()=>setContactOpen(true)}
                className="flex items-center gap-3 text-left">

                <Avatar name={selected.name}/>

                <div>
                  <p className="font-semibold">{selected.name}</p>
                  <p className="mt-1 text-xs text-gray-500">Select for contact info</p>
                </div>

              </button>

            </div>

            <div className="flex items-center gap-3">


              <button
                type="button"
                disabled={busy}
                aria-label={
                  selected.unread > 0
                    ? "Mark conversation as read"
                    : "Mark conversation as unread"
                }
                title={
                  selected.unread > 0
                    ? "Mark as read"
                    : "Mark as unread"
                }
                onClick={() => void changeReadState(
                  selected.id,
                  selected.unread === 0
                )}
                className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600 hover:bg-purple-50 disabled:opacity-40"
              >
                {selected.unread > 0
                  ? "Mark read"
                  : "Mark unread"}
              </button>

<button type="button"
                aria-label={selected.pinned?"Unpin conversation":"Pin conversation"}
                onClick={()=>update(selected.id,{pinned:!selected.pinned})}
                className={selected.pinned?"text-purple-700":"text-gray-400"}>
                <Pin size={18}/>
              </button>

              <button type="button"
                aria-label={selected.archived?"Unarchive conversation":"Archive conversation"}
                onClick={()=>update(selected.id,{archived:!selected.archived})}
                className="text-gray-500">
                <Archive size={18}/>
              </button>

            </div>

          </header>

          <div className="h-[510px] flex-1 space-y-5 overflow-y-auto p-5">

            <div className="text-center">
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                Conversation history
              </span>
            </div>

            {more&&<button disabled={busy} onClick={older}>Load older messages</button>}{visibleHistory.map(message=>
              <div key={message.id}
                className={`flex items-end gap-2 ${
                  message.outgoing?"justify-end":"justify-start"
                }`}>

                {!message.outgoing&&<Avatar name={selected.name}/>}

                <div className="max-w-[82%] sm:max-w-[68%]">

                  <div className={`whitespace-pre-wrap break-words rounded-xl px-4 py-3 leading-6 ${
                    message.outgoing
                    ?"rounded-br-sm bg-[#710DB1] text-white"
                    :"rounded-bl-sm bg-[#f6f7f9] text-gray-800"
                  }`}>

                    {message.text}

                    {message.attachment&&
                      <div className="mt-2 flex items-center gap-2 rounded-lg bg-white/15 p-2">
                        <FileText size={20}/>
                        <span className="break-all text-xs">

  {message.attachment}
  <span className="mt-2 block space-y-1">
    {message.files?.map(file => (
      <button
        key={file.id}
        type="button"
        disabled={busy}
        onClick={() => void downloadAttachment(
          selected.id,
          file
        )}
        className="block max-w-full break-all text-left text-xs underline disabled:opacity-40"
      >
        Download {file.original_name}
      </button>
    ))}
  </span>

                        </span>
                      </div>
                    }

                  </div>

                  <div className={`mt-1 flex items-center gap-2 text-[10px] text-gray-400 ${
                    message.outgoing?"justify-end":"justify-start"
                  }`}>
                    {message.time}

                  </div>

                </div>

                {message.outgoing&&<Avatar name="Administrator"/>}

              </div>
            )}

            <div ref={bottom}/>

          </div>

          <footer className="relative border-t border-gray-100 p-3">

            {attachment&&
              <div className="mb-2 flex items-center gap-2 rounded bg-purple-50 p-2 text-xs text-purple-700">
                <FileText size={16}/>
                <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
                <button type="button" aria-label="Remove attachment"
                  onClick={()=>setAttachment(null)}>
                  <X size={15}/>
                </button>
              </div>
            }

            {emojiOpen&&
              <div className="absolute bottom-full right-12 mb-2 flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
                {["😊","👍","🎉","❤️","👏","🙌"].map(emoji=>
                  <button key={emoji} type="button"
                    onClick={()=>{setDraft(value=>value+emoji);setEmojiOpen(false)}}>
                    {emoji}
                  </button>
                )}
              </div>
            }

            <form onSubmit={e=>{e.preventDefault();send()}}
              className="flex items-center gap-2">

              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg bg-gray-50 px-3 py-2">

                <input ref={fileInput} type="file"
                  className="hidden"
                  onChange={e=>{
                    setAttachment(e.target.files?.[0]||null);
                    e.target.value="";
                  }}/>

                <button type="button"
                  aria-label="Attach file"
                  onClick={()=>fileInput.current?.click()}
                  className="text-gray-500">
                  <Paperclip size={18}/>
                </button>

                <input aria-label="Message"
                  placeholder="Type a message..."
                  value={draft}
                  maxLength={3000}
                  onChange={e=>setDraft(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"/>

                <button type="button"
                  aria-label="Add emoji"
                  onClick={()=>setEmojiOpen(value=>!value)}
                  className="text-gray-500">
                  <Smile size={18}/>
                </button>

                <button type="button" disabled
                  title="Voice recording is not available in this preview"
                  aria-label="Voice recording unavailable"
                  className="text-gray-300">
                  <Mic size={18}/>
                </button>

              </div>

              <button type="submit"
                disabled={busy||(!draft.trim()&&!attachment)}
                aria-label="Send message"
                className="rounded-lg bg-[#710DB1] p-3 text-white disabled:opacity-40">
                <Send size={18}/>
              </button>

            </form>

            <p className="mt-2 text-[10px] text-gray-400">
              Messages and attachments are sent to the selected participant. Conversation read status can be managed from the header. Attachments can be downloaded by conversation participants.
            </p>

          </footer>

        </>:
          <div className="m-auto text-center text-gray-500">
            Select a conversation.
          </div>
        }

      </div>

    </div>

    {contactOpen&&selected&&
      <PreviewDialog title="Contact information"
        onClose={()=>setContactOpen(false)}>

        <div className="flex items-center gap-3">
          <Avatar name={selected.name}/>
          <div>
            <p className="font-medium">{selected.name}</p>
            <p className="text-xs text-gray-500">{selected.profession}</p>
          </div>
        </div>

        <button type="button"
          onClick={()=>setContactOpen(false)}
          className="mt-6 w-full rounded bg-purple-700 py-2 text-white">
          Close
        </button>

      </PreviewDialog>
    }

  </section>;
}


export default function Messages() {
  return (
    <div className="space-y-6">
      <MessagingActivity />
      <ExistingMessages />
    </div>
  );
}

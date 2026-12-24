import { useEffect, useRef, useState } from "react";
import {
  Archive, ArrowLeft, CheckCheck, FileText,
  MessageSquare, Mic, Paperclip, Pin,
  Search, Send, Smile, SquarePen, X
} from "lucide-react";

import { Avatar, PreviewNotice } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

import {
  initialConversations,
  type Conversation,
  type PreviewMessage
} from "../mocks/messages";

const tabs=["All","Unread","Pinned","Archived"] as const;

type Tab=typeof tabs[number];

export default function Messages(){

  const [conversations,setConversations]=useState(initialConversations);
  const [selectedId,setSelectedId]=useState(initialConversations[0].id);
  const [tab,setTab]=useState<Tab>("All");
  const [query,setQuery]=useState("");
  const [draft,setDraft]=useState("");
  const [attachment,setAttachment]=useState("");
  const [mobileChat,setMobileChat]=useState(false);
  const [contactOpen,setContactOpen]=useState(false);
  const [compose,setCompose]=useState(false);
  const [emojiOpen,setEmojiOpen]=useState(false);

  const bottom=useRef<HTMLDivElement>(null);
  const fileInput=useRef<HTMLInputElement>(null);

  const selected=conversations.find(c=>c.id===selectedId);

  const filtered=conversations.filter(c=>
    (tab==="Archived"?c.archived:!c.archived)&&
    (tab!=="Unread"||c.unread>0)&&
    (tab!=="Pinned"||c.pinned)&&
    `${c.name} ${c.profession}`.toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const pinned=filtered.filter(c=>c.pinned);
  const unpinned=filtered.filter(c=>!c.pinned);

  useEffect(()=>{
    bottom.current?.scrollIntoView({block:"end"});
  },[selectedId,selected?.messages.length]);

  function update(id:string,patch:Partial<Conversation>){
    setConversations(current=>
      current.map(c=>c.id===id?{...c,...patch}:c)
    );
  }

  function select(c:Conversation){
    setSelectedId(c.id);
    setDraft("");
    setAttachment("");
    setMobileChat(true);
    update(c.id,{unread:0});
  }

  function send(){
    if(!selected||(!draft.trim()&&!attachment))return;

    const message:PreviewMessage={
      id:crypto.randomUUID(),
      text:draft.trim(),
      outgoing:true,
      time:new Date().toLocaleTimeString("en-NG",{
        hour:"numeric",minute:"2-digit"
      }),
      attachment:attachment||undefined
    };

    update(selected.id,{
      messages:[...selected.messages,message]
    });

    setDraft("");
    setAttachment("");
    setEmojiOpen(false);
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

    <PreviewNotice/>

    <h1 className="mb-5 text-xl font-semibold">Messages</h1>

    <div className="grid min-h-[650px] overflow-hidden rounded-lg border border-gray-200 bg-white lg:grid-cols-[minmax(260px,35%)_minmax(0,1fr)]">

      <aside className={`${mobileChat?"hidden lg:flex":"flex"} min-w-0 flex-col border-r border-gray-200`}>

        <div className="flex border-b border-gray-200">

          {tabs.map(value=>
            <button key={value} type="button"
              onClick={()=>setTab(value)}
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
              onChange={e=>setQuery(e.target.value)}
              placeholder="Search"
              className="w-full rounded-md border border-gray-200 py-2.5 pl-9 pr-2 text-xs"/>
          </div>

          <button type="button"
            aria-label="New conversation"
            onClick={()=>setCompose(true)}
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

          {unpinned.map(renderConversation)}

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
                Preview conversation
              </span>
            </div>

            {selected.messages.map(message=>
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
                        </span>
                      </div>
                    }

                  </div>

                  <div className={`mt-1 flex items-center gap-2 text-[10px] text-gray-400 ${
                    message.outgoing?"justify-end":"justify-start"
                  }`}>
                    {message.time}
                    {message.outgoing&&<CheckCheck size={13} className="text-teal-500"/>}
                  </div>

                </div>

                {message.outgoing&&<Avatar name="Preview Admin"/>}

              </div>
            )}

            <div ref={bottom}/>

          </div>

          <footer className="relative border-t border-gray-100 p-3">

            {attachment&&
              <div className="mb-2 flex items-center gap-2 rounded bg-purple-50 p-2 text-xs text-purple-700">
                <FileText size={16}/>
                <span className="min-w-0 flex-1 truncate">{attachment}</span>
                <button type="button" aria-label="Remove attachment"
                  onClick={()=>setAttachment("")}>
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
                    setAttachment(e.target.files?.[0]?.name||"");
                    e.target.value="";
                  }}/>

                <button type="button"
                  aria-label="Attach local file"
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
                disabled={!draft.trim()&&!attachment}
                aria-label="Add preview message"
                className="rounded-lg bg-[#710DB1] p-3 text-white disabled:opacity-40">
                <Send size={18}/>
              </button>

            </form>

            <p className="mt-2 text-[10px] text-gray-400">
              Local preview only. Messages and attachments are not transmitted.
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

    {compose&&
      <PreviewDialog title="New conversation"
        onClose={()=>setCompose(false)}>

        <p className="mb-4 text-xs text-gray-500">
          Select a fictional preview contact.
        </p>

        {conversations.map(c=>
          <button key={c.id} type="button"
            onClick={()=>{select(c);setCompose(false)}}
            className="flex w-full items-center gap-3 border-b border-gray-100 py-3 text-left">
            <Avatar name={c.name}/>
            {c.name}
          </button>
        )}

      </PreviewDialog>
    }

  </section>;
}

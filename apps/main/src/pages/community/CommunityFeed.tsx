import { ChartNoAxesColumn } from "lucide-react";
import { EventEditor, CommunityEventCard, editableEvent, validEvent, eventPayload } from "../../../../../shared/ui/CommunityEvent";
import { voteCommunityPoll } from "../../services/community.service";
import { PollEditor, PollCard, validPoll } from "../../../../../shared/ui/CommunityPoll";
import "../../../../../shared/ui/community-composer.css";
import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import { useCommunityProfilePhoto } from "./useCommunityProfilePhoto";
import { ContentSkeleton } from "../../components/loading/Loading";
import { updateCommunityVisibility } from "../../services/community.service";
import React, { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar, Dialog, Menu, MenuItem, IconButton } from "@mui/material";
import { Bookmark, Heart, MessageCircle, Share2, UserPlus, MoreHorizontal, X, Lightbulb, LayoutGrid, BookOpen, Cpu, Check, UploadCloud, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { communityPostPath } from "./communityLinks";
import {
  addCommunityComment, deleteCommunityComment, deleteCommunityPost, editCommunityComment,
  getCommunityComments, getCommunityImage, getCommunityPost, getCommunityPosts, reportCommunityPost,
  saveCommunityPost, toggleCommunityAction, type CommunityPost,
} from "../../services/community.service";

const categories = ["Skills", "Discussion", "Showcases", "Guide", "Tech Summit", "Poll"];
const errorText = (error: unknown) =>
  typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
    ? error.message : "The request could not be completed. Please try again.";
const inputClass = "w-full rounded-lg border border-gray-300 p-2 text-sm";


const communityComposerCopy: Record<string, {
  heading: string;
  description: string;
  title: string;
  label: string;
  placeholder: string;
  action: string;
}> = {
  Skills: {
    heading: "Share a skill",
    description: "Help other professionals discover practical skills and techniques.",
    title: "What skill would you like to share?",
    label: "Your knowledge",
    placeholder: "Explain the skill, how you use it and what others can learn...",
    action: "Share skill",
  },
  Discussion: {
    heading: "Start a discussion",
    description: "Exchange ideas and start meaningful conversations.",
    title: "What would you like to discuss?",
    label: "Your discussion",
    placeholder: "Share your thoughts, experience or questions...",
    action: "Publish discussion",
  },
  Showcases: {
    heading: "Showcase your work",
    description: "Celebrate your achievements and inspire other professionals.",
    title: "Give your project a title",
    label: "About your project",
    placeholder: "Describe your project, the tools you used, your process and the results...",
    action: "Publish showcase",
  },
  Guide: {
    heading: "Create a guide",
    description: "Help the community learn something new, step by step.",
    title: "What will your guide teach?",
    label: "Your tutorial",
    placeholder: "Introduce the topic, explain each step and share helpful resources...",
    action: "Publish guide",
  },
  Poll: {
    heading: "Create a poll",
    description: "Ask the community and discover what members think.",
    title: "Ask your poll question",
    label: "Poll context (optional)",
    placeholder: "Give members some context for your question...",
    action: "Publish poll",
  },
  "Tech Summit": {
    heading: "Share a tech event",
    description: "Connect professionals with conferences, workshops and technology events.",
    title: "Enter the event name",
    label: "Event details",
    placeholder: "Describe the event, speakers, agenda and what attendees will gain...",
    action: "Publish event",
  },
};

function PostEditor({ post, onClose, groupId, defaultTopic, defaultCategory, focusImage }: { post?: CommunityPost; onClose: () => void; groupId?: string; defaultTopic?: string; defaultCategory?: string; focusImage?: boolean }) {
  const [audience, setAudience] = useState<
    "public" | "members" | "private"
  >(post?.visibility ?? (groupId ? "members" : "public"));

  const [topic, setTopic] = useState(post?.topic ?? defaultTopic ?? "");
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [category, setCategory] = useState(post?.category ?? defaultCategory ?? "Discussion");
  const copy = communityComposerCopy[category] ?? communityComposerCopy.Discussion;
  const [eventDetails, setEventDetails] = useState(
    () => editableEvent(post?.event_details)
  );
  const eventValid = category !== "Tech Summit" || validEvent(eventDetails);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollDuration, setPollDuration] = useState(3);
  const pollValid = category !== "Poll" || Boolean(post?.poll) || validPoll(pollOptions);
  const [image, setImage] = useState<File | null>(null);
  const [clearImage, setClearImage] = useState(false);
  const [preview, setPreview] = useState<string>();
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [previewPost, setPreviewPost] = useState(false);

  const fileInput = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusImage) {
      fileInput.current?.parentElement?.scrollIntoView({
        block: "center",
        behavior: "auto",
      });
    }
  }, [focusImage]);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => {
      const data = new FormData();
      data.append("visibility", audience);
      data.append("title", title);
      data.append("body", body);

      data.append("category", category);
      if (category === "Tech Summit") {
        data.append("event_details", JSON.stringify(eventPayload(eventDetails)));
      }

      if (category === "Poll" && !post) {
        data.append("poll_options", JSON.stringify(pollOptions));
        data.append("poll_duration", String(pollDuration));
      }
      if (groupId || post?.group) data.append("topic", topic.trim());
      if (!post && groupId) data.append("group", groupId);
      if (image) data.append("image", image);
      if (clearImage && !image) data.append("clear_image", "true");
      return saveCommunityPost(data, post?.id);
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["community"] }); onClose(); },
  });
  useEffect(() => {
    if (!image) { setPreview(undefined); return; }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  const chooseImage = (file?: File) => {
    if (!file || mutation.isPending) return;
    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0) {
      setFileError("Choose a JPEG, PNG or GIF image up to 5 MB."); return;
    }
    setFileError(""); setImage(file);
  };
  const icons = [Lightbulb, MessageCircle, LayoutGrid, BookOpen, Cpu, ChartNoAxesColumn];
  const field = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#650b83] focus:ring-2 focus:ring-purple-100";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!mutation.isPending && title.trim() && (category === "Poll" || body.trim()) && !fileError && pollValid && eventValid) mutation.mutate();
  };
  return (
    <form onSubmit={submit} className="mb-5 min-w-0 overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 p-4 sm:p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#650b83]"><MessageCircle size={23} /></div>
        <div className="min-w-0 flex-1"><h4 className="text-lg font-semibold text-gray-900">{post ? "Edit post" : copy.heading}</h4><p className="text-xs text-gray-500">{copy.description}</p></div>
        <button type="button" disabled={mutation.isPending} onClick={onClose} aria-label="Close post editor" className="rounded-lg p-2 text-gray-500 hover:bg-white"><X size={20}/></button>
      </div>
      <fieldset disabled={mutation.isPending} className="min-w-0 space-y-5 p-4 sm:p-5">
        <label className="block space-y-2 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
          <span className="block text-sm font-semibold text-gray-900">
            Who can see your post?
          </span>
          <AllnovaPremiumSelect
            className={field}
            value={audience}
            onChange={event => setAudience(
              event.target.value as typeof audience
            )}
          >
            <option value="public" disabled={Boolean(groupId || post?.group)}>Public</option>
            <option value="members">Allnova members</option>
            <option value="private" disabled={Boolean(groupId || post?.group)}>Only me</option>
          </AllnovaPremiumSelect>
          <span className="block text-xs leading-relaxed text-gray-600">
            {audience === "public"
              ? "Anyone on or outside Allnova can view your name, post and pictures."
              : audience === "private"
                ? "Only you can view this post."
                : "Only eligible signed-in community members can view this post."}
          </span>
        </label>

        <div><p className="mb-2 text-sm font-medium text-gray-800">Choose a category</p>
          <div role="group" aria-label="Post category" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((item, index) => { const Icon = icons[index]; return <button key={item} type="button" disabled={Boolean(post) && (item === "Poll" || Boolean(post?.poll))} aria-pressed={category === item} onClick={() => setCategory(item)} className={`flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-medium transition-colors ${category === item ? "border-[#650b83] bg-purple-50 text-[#650b83]" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}><Icon size={18} className="shrink-0"/><span className="flex-1">{item === "Tech Summit" ? "Tech & Events" : item}</span>{category === item && <Check size={14} className="shrink-0"/>}</button>; })}
          </div>
        </div>
        {(groupId || post?.group) && <label className="block space-y-2 text-sm font-medium text-gray-800">
          <span>Discussion topic (optional)</span>
          <input className={field} maxLength={100}
            value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="e.g. UI/UX, Web development, Career advice"/>
        </label>}
        <label className="block space-y-2 text-sm font-medium text-gray-800"><span className="flex justify-between gap-2">Title <span className="text-xs font-normal text-gray-500">{title.length}/150</span></span><input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={copy.title} readOnly={Boolean(post?.poll)} required maxLength={150}/></label>
        <label className="block space-y-2 text-sm font-medium text-gray-800"><span className="flex justify-between gap-2">{copy.label} <span className="text-xs font-normal text-gray-500">{body.length}/10000</span></span><textarea className={`${field} min-h-[150px] resize-y`} value={body} onChange={(e) => setBody(e.target.value)} placeholder={copy.placeholder} required={category !== "Poll"} maxLength={10000}/></label>
        {category === "Tech Summit" &&
          <EventEditor value={eventDetails} onChange={setEventDetails}/>}
        {category === "Poll" && !post && <PollEditor
          options={pollOptions} setOptions={setPollOptions}
          duration={pollDuration} setDuration={setPollDuration}
          disabled={mutation.isPending}/>}
        <div className="space-y-2"><p className="text-sm font-medium text-gray-800">Add an image <span className="font-normal text-gray-500">(optional)</span></p>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" tabIndex={-1} aria-label="Choose post image" onChange={(e) => { chooseImage(e.target.files?.[0]); e.target.value = ""; }}/>
          <button type="button" onClick={() => fileInput.current?.click()} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); chooseImage(e.dataTransfer.files[0]); }} className={`flex w-full flex-col items-center gap-2 rounded-xl border border-dashed p-5 text-center ${dragging ? "border-[#650b83] bg-purple-100" : "border-purple-200 bg-purple-50/40 hover:bg-purple-50"}`}><UploadCloud size={26} className="text-[#650b83]"/><span className="text-sm font-medium text-[#650b83]">Click to upload or drag and drop</span><span className="text-xs text-gray-500">JPEG, PNG or GIF · Maximum 5 MB</span></button>
          {image && <div className="overflow-hidden rounded-xl border border-gray-200"><img src={preview} alt="Selected image preview" className="max-h-64 w-full object-contain bg-gray-50"/><div className="flex items-center gap-2 p-3"><span className="min-w-0 flex-1 truncate text-xs text-gray-600">{image.name}</span><button type="button" onClick={() => { setImage(null); setFileError(""); }} className="text-sm text-[#650b83]">Remove</button></div></div>}
          {post?.has_image && !image && <label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={clearImage} onChange={(e) => setClearImage(e.target.checked)}/> Remove current image</label>}
          {fileError && <div role="alert" className="flex gap-2 text-sm text-red-600">{fileError}<button type="button" onClick={() => setFileError("")} className="underline">Dismiss</button></div>}
        </div>

        <button type="button"
          className="nova-preview-toggle"
          disabled={!title.trim() || (category !== "Poll" && !body.trim()) || mutation.isPending}
          onClick={() => setPreviewPost(value => !value)}>
          {previewPost ? "Hide preview" : "Preview post"}
        </button>

        {previewPost && <section className="nova-post-preview">
          <span className="nova-preview-eyebrow">POST PREVIEW</span>
          <span className="nova-preview-category">
            {category === "Tech Summit" ? "Tech & Events" : category}
          </span>
          <h3>{title}</h3>
          <p>{body}</p>
          {category === "Tech Summit" && eventValid &&
            <CommunityEventCard event={eventPayload(eventDetails)}/>}
          {preview && <img src={preview} alt="Post picture preview"/>}
          <small>{
            audience === "public" ? "Public" :
            audience === "private" ? "Only me" : "Members only"
          }</small>
        </section>}
        {mutation.isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errorText(mutation.error)}</p>}
      </fieldset>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 p-4 sm:p-5"><p className="mr-auto text-xs text-gray-500">Keep conversations respectful.</p><button type="button" disabled={mutation.isPending} onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100">Cancel</button><button type="submit" disabled={mutation.isPending || !title.trim() || (category !== "Poll" && !body.trim()) || Boolean(fileError) || !pollValid || !eventValid} className="flex items-center gap-2 rounded-xl bg-[#650b83] px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50"><Send size={16}/>{mutation.isPending ? "Saving..." : post ? "Save changes" : copy.action}</button></div>
    </form>
  );
}

function PostImage({ id, version }: { id: string; version: string }) {
  const [url, setUrl] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    setFailed(false);
    setUrl(undefined);
    setExpanded(false);
    getCommunityImage(id).then((blob) => {
      if (active) { objectUrl = URL.createObjectURL(blob); setUrl(objectUrl); }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id, version]);
  if (failed) return <p role="alert" className="px-5 text-sm text-red-600">The image could not be loaded.</p>;
  return url ? <div className="px-4 sm:px-5 pb-4"><button type="button" aria-label="Enlarge post image" onClick={() => setExpanded(true)} className="block w-full rounded-xl overflow-hidden bg-gray-50"><img src={url} alt="Community post" className="block w-full max-h-[520px] object-contain" /></button><Dialog open={expanded} onClose={() => setExpanded(false)} maxWidth="lg" fullWidth><div className="flex justify-end p-2"><IconButton aria-label="Close image" onClick={() => setExpanded(false)}><X /></IconButton></div><img src={url} alt="Community post enlarged" className="w-full max-h-[80vh] object-contain" /></Dialog></div> : null;
}

function Comments({ post }: { post: CommunityPost }) {
  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
  const [body, setBody] = useState("");
  const [parent, setParent] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["community", userId, "comments", post.id, page], queryFn: () => getCommunityComments(post.id, page), retry: false });
  const mutation = useMutation({
    mutationFn: (operation: () => Promise<unknown>) => operation(),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["community", userId] }); },
  });
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (post.locked) return;
    try { await mutation.mutateAsync(() => addCommunityComment(post.id, body, parent)); setBody(""); setParent(null); }
    catch { /* Mutation error is rendered below. */ }
  };
  return <div className="px-5 py-4 bg-gray-50 rounded-b-2xl border-t border-gray-100 space-y-3">
    {query.isLoading && <ContentSkeleton variant="feed" label="Loading comments..."/>}
    {query.isError && <p role="alert" className="text-sm text-red-600">{errorText(query.error)}</p>}
    {query.data?.results.map((comment) => <div key={comment.id} className={`text-sm rounded-xl bg-white border border-gray-100 p-3 ${comment.parent ? "ml-6" : ""}`}>
      <strong>{comment.author_name}</strong>{comment.parent && <span className="text-gray-400"> / Reply</span>}
      {editing === comment.id ? <div className="space-y-2"><textarea className={inputClass} value={editBody} onChange={(e) => setEditBody(e.target.value)} maxLength={3000} /><button onClick={async () => { try { await mutation.mutateAsync(() => editCommunityComment(comment.id, editBody)); setEditing(null); } catch { /* Error is rendered below. */ } }} className="text-purple-600">Save</button> <button onClick={() => setEditing(null)}>Cancel</button></div> : <p className="whitespace-pre-wrap text-gray-600">{comment.body}</p>}
      <button disabled={post.locked} onClick={() => setParent(comment.id)} className="text-purple-600 mr-3">Reply</button>
      {comment.author_id === userId && <><button onClick={() => { setEditing(comment.id); setEditBody(comment.body); }} className="text-gray-500 mr-3">Edit</button><button onClick={() => { if (window.confirm("Delete this comment and its replies?")) mutation.mutate(() => deleteCommunityComment(comment.id)); }} className="text-gray-500">Delete</button></>}
    </div>)}
    <div className="flex gap-3 text-sm"><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.previous} onClick={() => setPage((p) => p - 1)}>Previous</button><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.next} onClick={() => setPage((p) => p + 1)}>Next</button></div>
    {post.locked ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This discussion is locked. New comments and replies are unavailable.</p> : <form onSubmit={submit} className="space-y-2">
      {parent && <p className="text-xs text-gray-500">Replying to a comment <button type="button" onClick={() => setParent(null)}>Cancel</button></p>}
      <label className="block text-sm">Comment<textarea className={inputClass} value={body} onChange={(e) => setBody(e.target.value)} maxLength={3000} required /></label>
      <button disabled={mutation.isPending} className="bg-purple-700 text-white rounded-lg px-4 py-2 text-sm disabled:opacity-50">Post comment</button>
    </form>}
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{errorText(mutation.error)}</p>}
  </div>;
}

function OwnPostAvatar({ name }: { name: string }) {
  const user = useAuthStore(state => state.user);
  const photo = useCommunityProfilePhoto();

  return <Avatar
    src={photo || user?.avatar}
    alt={name}
    sx={{
      width: 44,
      height: 44,
      bgcolor: "#f3e8ff",
      color: "#650b83",
    }}>
    {name[0] || "M"}
  </Avatar>;
}

function PostCard({ post }: { post: CommunityPost }) {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const client = useQueryClient();
  const [comments, setComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [reported, setReported] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const visibility = post.visibility ?? "members";

  const postPath = communityPostPath(post.id);
  const memberPath = `/${user?.userType === "Client" ? "clients" : "applicants"}/community/members/${encodeURIComponent(post.author_id)}`;
  const copyLink = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(new URL(postPath, window.location.origin).href);
      setShareStatus(
        visibility === "public"
          ? "Public post link copied."
          : "Members-only link copied. Visitors must sign in."
      );
    } catch (error) {
      setShareStatus(errorText(error));
    }
  };
  const share = async () => {
    if (!navigator.share) { await copyLink(); return; }
    try {
      await navigator.share({ title: post.title, url: new URL(postPath, window.location.origin).href });
      setShareStatus("");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShareStatus(errorText(error));
    }
  };
  const mutation = useMutation({
    mutationFn: (operation: () => Promise<unknown>) => operation(),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["community", userId] }); },
  });
  if (editing) return <PostEditor post={post} onClose={() => setEditing(false)} />;
  return <article className="an-community-post mb-5 min-w-0">
    <div className="flex items-start justify-between gap-3 px-4 sm:px-5 pt-5 pb-3">
      <div className="flex items-center gap-3 min-w-0">{post.author_id === userId
        ? <OwnPostAvatar name={post.author_name}/>
        : <Avatar sx={{
            width: 44,
            height: 44,
            bgcolor: "#f3e8ff",
            color: "#650b83",
          }}>{post.author_name[0] || "M"}</Avatar>}<div className="min-w-0"><Link to={memberPath} className="text-sm font-medium text-gray-900 hover:underline break-words">{post.author_name}</Link><p className="text-xs text-gray-500 mt-1">{new Date(post.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p></div></div>
      <div className="flex items-center gap-1 shrink-0">
        {post.author_id !== userId && <button disabled={mutation.isPending} onClick={() => mutation.mutate(() => toggleCommunityAction(post.id, "follow", post.following))} className="flex items-center gap-1 text-xs text-purple-700 font-medium rounded-lg bg-purple-50 px-3 py-2"><UserPlus size={14} /> {post.following ? "Following" : "Follow"}</button>}
        <IconButton aria-label="Post options" aria-haspopup="menu" aria-expanded={Boolean(menu)} onClick={(event) => setMenu(event.currentTarget)}><MoreHorizontal size={20} /></IconButton>
        <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
          <MenuItem onClick={() => { setMenu(null); void copyLink(); }}>Copy link</MenuItem>
          {post.author_id === userId ? [...(
            (["public", "members", "private"] as const)
              .filter(next =>
                next !== visibility &&
                (!post.group || next === "members")
              )
              .map(next => (
                <MenuItem
                  key={`audience-${next}`}
                  disabled={mutation.isPending}
                  onClick={() => {
                    setMenu(null);
                    if (!window.confirm(
                      next === "public"
                        ? "Make your post and pictures visible to everyone?"
                        : next === "private"
                          ? "Make this post visible only to you?"
                          : "Restrict this post to Allnova members?"
                    )) return;

                    mutation.mutate(async () => {
                      await updateCommunityVisibility(post.id, next);
                      setShareStatus("Post audience updated.");
                    });
                  }}
                >
                  {next === "public" ? "Make public"
                    : next === "private" ? "Only me"
                    : "Restrict to members"}
                </MenuItem>
              ))
          ), <MenuItem key="edit" onClick={() => { setMenu(null); setEditing(true); }}>Edit</MenuItem>, <MenuItem key="delete" disabled={mutation.isPending} onClick={() => { setMenu(null); if (window.confirm("Delete this post?")) mutation.mutate(() => deleteCommunityPost(post.id)); }} sx={{ color: "error.main" }}>Delete</MenuItem>] : <MenuItem onClick={() => { setMenu(null); setReporting(!reporting); }}>Report</MenuItem>}
        </Menu>
      </div>
    </div>
    <div className="px-4 sm:px-5 pb-4">{(post.pinned || post.locked) && (
      <div className="mb-3 flex flex-wrap gap-2">
        {post.pinned && (
          <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
            Pinned discussion
          </span>
        )}
        {post.locked && (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Locked · New replies disabled
          </span>
        )}
      </div>
    )}<span className="inline-block rounded-md bg-purple-50 text-purple-700 px-2.5 py-1 text-xs font-medium mb-3">{post.category}</span>
    <span className="ml-2 inline-block rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
      {visibility === "public" ? "Public" : visibility === "private" ? "Only me" : "Members only"}
    </span><h4 className="text-lg font-semibold text-gray-900 mb-2 break-words"><Link to={postPath} className="hover:underline">{post.title}</Link></h4>\1
      <CommunityEventCard event={post.event_details}/>
      {post.poll && <PollCard key={post.id} poll={post.poll}
        locked={post.locked} vote={option => voteCommunityPoll(post.id, option)}/>}</div>
    {post.has_image && <PostImage id={post.id} version={post.updated_at} />}
    <div className="flex justify-between items-center px-4 sm:px-5 pb-3 text-xs text-gray-500"><span className="flex items-center gap-1.5"><Heart size={14} className="text-red-500" fill={post.likes ? "currentColor" : "none"} />{post.likes} {post.likes === 1 ? "like" : "likes"}</span><button onClick={() => setComments(!comments)}>{post.comment_count} {post.comment_count === 1 ? "comment" : "comments"}</button></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 mx-4 sm:mx-5 py-2 border-t border-gray-100">
      <button aria-pressed={post.liked} disabled={mutation.isPending} onClick={() => mutation.mutate(() => toggleCommunityAction(post.id, "reaction", post.liked))} className={`flex justify-center items-center gap-2 rounded-lg py-2.5 text-sm font-medium hover:bg-red-50 ${post.liked ? "text-red-500" : "text-gray-600"}`}><Heart size={18} fill={post.liked ? "currentColor" : "none"} /> Like</button>
      <button aria-expanded={comments} onClick={() => setComments(!comments)} className="flex justify-center items-center gap-2 rounded-lg py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"><MessageCircle size={18} /> Comment</button>
      <button onClick={() => void share()} className="flex justify-center items-center gap-2 rounded-lg py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"><Share2 size={18} /> Share</button>
      <button aria-pressed={post.bookmarked} disabled={mutation.isPending} onClick={() => mutation.mutate(() => toggleCommunityAction(post.id, "bookmark", post.bookmarked))} className={`flex justify-center items-center gap-2 rounded-lg py-2.5 text-sm font-medium hover:bg-purple-50 ${post.bookmarked ? "text-purple-600" : "text-gray-600"}`}><Bookmark size={18} fill={post.bookmarked ? "currentColor" : "none"} /> {post.bookmarked ? "Saved" : "Bookmark"}</button>
    </div>
    {reporting && <form className="px-5 pb-3" onSubmit={async (event) => { event.preventDefault(); try { await mutation.mutateAsync(() => reportCommunityPost(post.id, reason)); setReporting(false); setReported(true); } catch { /* Error is rendered below. */ } }}><label className="text-sm">Reason for report<textarea required maxLength={1000} className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)} /></label><button disabled={mutation.isPending} className="text-purple-600 text-sm">Submit report</button></form>}
    {reported && <p className="px-5 text-sm text-gray-500">Report submitted.</p>}
    {shareStatus && <p role="status" className="px-5 text-sm text-gray-500">{shareStatus}</p>}
    {mutation.isError && <p role="alert" className="px-5 text-sm text-red-600">{errorText(mutation.error)}</p>}
    {comments && <Comments post={post} />}
  </article>;
}

export default function CommunityFeed({ search, category, composing, onClose, postId, authorId, initialSaved = false, groupSlug, groupId, groupCategory, groupOnly = false, sort, topic,
    scope, homeFeed = false, composerMode = "discussion", onCompose }: { search: string; category: string; composing: boolean; onClose: () => void; postId?: string; authorId?: string; initialSaved?: boolean; groupSlug?: string; groupId?: string; groupCategory?: string; groupOnly?: boolean; sort?: "recent" | "trending"; topic?: string;
    scope?: "all" | "following" | "joined";
    homeFeed?: boolean;
    onCompose?: () => void;
    composerMode?: "discussion" | "photo" | "showcase";
  }) {
  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState(initialSaved);
  const [mine, setMine] = useState(false);
  useEffect(() => { setSaved(initialSaved); }, [initialSaved]);
  useEffect(() => { setPage(1); }, [search, category, saved, mine, authorId, groupSlug, groupCategory, groupOnly, sort, topic, scope]);
  const query = useQuery({ queryKey: ["community", userId, "posts", page, search, category, saved, authorId, mine, ...(groupSlug || groupCategory || groupOnly || sort ? [groupSlug, groupCategory, groupOnly, sort] : []), ...(topic ? [topic] : []),
    ...(scope ? [scope] : [])], queryFn: () => scope
    ? getCommunityPosts(
        page, search, category, saved,
        authorId, mine, groupSlug, groupCategory,
        groupOnly, sort, topic, scope
      )
    : topic
    ? getCommunityPosts(page, search, category, saved, authorId, mine, groupSlug, groupCategory, groupOnly, sort, topic)
    : getCommunityPosts(page, search, category, saved, authorId, mine, groupSlug, groupCategory, groupOnly, sort), enabled: Boolean(userId && !postId), retry: false });
  const detail = useQuery({ queryKey: ["community", userId, "post", postId], queryFn: () => {
    if (!postId) throw new Error("A discussion ID is required.");
    return getCommunityPost(postId);
  }, enabled: Boolean(userId && postId), retry: false });
  return <>
    {composing && <PostEditor
      onClose={onClose}
      groupId={groupId}
      defaultTopic={topic}
      defaultCategory={
        composerMode === "showcase"
          ? "Showcases" : "Discussion"
      }
      focusImage={composerMode === "photo"}
    />}
    {!homeFeed && !postId && !authorId && <div className="flex gap-4"><button className="mb-4 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700" onClick={() => setSaved(!saved)}>{saved ? "Show all discussions" : "Saved posts"}</button><button className="mb-4 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700" onClick={() => setMine(!mine)}>{mine ? "Show everyone's posts" : "My posts"}</button></div>}
    {(postId ? detail.isLoading : query.isLoading) && <ContentSkeleton variant="feed" label="Loading discussions..."/>}
    {(postId ? detail.isError : query.isError) && <p role="alert" className="text-sm text-red-600">{postId && (detail.error as { status?: number })?.status === 404 ? "This discussion is no longer available." : errorText(postId ? detail.error : query.error)}</p>}
    {postId ? detail.data && <PostCard key={detail.data.id} post={detail.data} /> : <>
      {query.data?.results.length === 0 && (
        homeFeed ? (
          <div className="an-community-empty an-community-enter">
            <div className="an-community-empty-icon">
              <MessageCircle size={32} strokeWidth={1.5}/>
            </div>

            <h3 className="an-community-empty-title">
              {search.trim()
                ? "No matching discussions"
                : scope === "following"
                  ? "Stay connected."
                  : scope === "joined"
                    ? "Find your people."
                    : sort === "trending"
                      ? "Discover what matters."
                      : "Start something meaningful."}
            </h3>

            <p className="an-community-empty-description">
              {search.trim()
                ? "Try searching for another discussion."
                : scope === "following"
                  ? "Conversations from people you follow will appear here."
                  : scope === "joined"
                    ? "Connect and share ideas within your joined communities."
                    : sort === "trending"
                      ? "Popular discussions will appear as the community grows."
                      : "Your next connection could begin with a conversation."}
            </p>

            {!search.trim() &&
              scope !== "following" &&
              scope !== "joined" &&
              sort !== "trending" &&
              !composing &&
              onCompose && (
                <button
                  type="button"
                  onClick={onCompose}
                  className="an-community-primary"
                >
                  <MessageCircle size={16}/>
                  Start a conversation
                </button>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            <MessageCircle size={28}
              className="mx-auto mb-3 text-purple-400"/>
            <p className="font-medium text-gray-700">
              Great ideas start with a conversation.
            </p>
            <p className="mt-1 text-sm">
              Share your experience, ask a question or discover new perspectives.
            </p>
          </div>
        )
      )}
      {query.data?.results.map((post) => <PostCard key={post.id} post={post} />)}
      {(page > 1 || query.data?.next) && <div className="flex items-center justify-center gap-4 mt-4 text-sm"><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.previous} onClick={() => setPage((p) => p - 1)}>Previous</button><span>Page {page}</span><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.next} onClick={() => setPage((p) => p + 1)}>Next</button></div>}
    </>}
  </>;
}

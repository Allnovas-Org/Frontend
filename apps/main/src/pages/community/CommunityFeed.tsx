import React, { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar, Dialog, Menu, MenuItem, IconButton } from "@mui/material";
import { Bookmark, Heart, MessageCircle, Share2, UserPlus, MoreHorizontal, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { communityPostPath } from "./communityLinks";
import {
  addCommunityComment, deleteCommunityComment, deleteCommunityPost, editCommunityComment,
  getCommunityComments, getCommunityImage, getCommunityPost, getCommunityPosts, reportCommunityPost,
  saveCommunityPost, toggleCommunityAction, type CommunityPost,
} from "../../services/community.service";

const categories = ["Skills", "Discussion", "Showcases", "Guide", "Tech Summit"];
const errorText = (error: unknown) =>
  typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
    ? error.message : "The request could not be completed. Please try again.";
const inputClass = "w-full rounded-lg border border-gray-300 p-2 text-sm";

function PostEditor({ post, onClose, groupId }: { post?: CommunityPost; onClose: () => void; groupId?: string }) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [category, setCategory] = useState(post?.category ?? "Discussion");
  const [image, setImage] = useState<File | null>(null);
  const [clearImage, setClearImage] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => {
      const data = new FormData();
      data.append("title", title);
      data.append("body", body);
      data.append("category", category);
      if (!post && groupId) data.append("group", groupId);
      if (image) data.append("image", image);
      if (clearImage && !image) data.append("clear_image", "true");
      return saveCommunityPost(data, post?.id);
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["community"] }); onClose(); },
  });
  const submit = (event: FormEvent) => { event.preventDefault(); mutation.mutate(); };
  return (
    <form onSubmit={submit} className="bg-white border border-gray-100 rounded-2xl p-5 mb-4 space-y-3">
      <h4 className="font-semibold">{post ? "Edit discussion" : "Ask the Community"}</h4>
      <label className="block text-sm">Title<input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={150} /></label>
      <label className="block text-sm">Discussion<textarea className={inputClass} value={body} onChange={(e) => setBody(e.target.value)} required maxLength={10000} /></label>
      <label className="block text-sm">Category<select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="block text-sm">Image (JPEG, PNG or GIF; up to 5 MB)<input type="file" accept="image/jpeg,image/png,image/gif" onChange={(e) => setImage(e.target.files?.[0] ?? null)} /></label>
      {post?.has_image && <label className="block text-sm"><input type="checkbox" checked={clearImage} onChange={(e) => setClearImage(e.target.checked)} /> Remove current image</label>}
      {mutation.isError && <p role="alert" className="text-sm text-red-600">{errorText(mutation.error)}</p>}
      <div className="flex gap-3"><button disabled={mutation.isPending} className="bg-purple-600 text-white rounded-full px-4 py-2 text-sm">Save</button><button type="button" onClick={onClose} className="text-sm text-gray-600">Cancel</button></div>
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
    try { await mutation.mutateAsync(() => addCommunityComment(post.id, body, parent)); setBody(""); setParent(null); }
    catch { /* Mutation error is rendered below. */ }
  };
  return <div className="px-5 py-4 bg-gray-50 rounded-b-2xl border-t border-gray-100 space-y-3">
    {query.isLoading && <p className="text-sm text-gray-500">Loading comments...</p>}
    {query.isError && <p role="alert" className="text-sm text-red-600">{errorText(query.error)}</p>}
    {query.data?.results.map((comment) => <div key={comment.id} className={`text-sm rounded-xl bg-white border border-gray-100 p-3 ${comment.parent ? "ml-6" : ""}`}>
      <strong>{comment.author_name}</strong>{comment.parent && <span className="text-gray-400"> / Reply</span>}
      {editing === comment.id ? <div className="space-y-2"><textarea className={inputClass} value={editBody} onChange={(e) => setEditBody(e.target.value)} maxLength={3000} /><button onClick={async () => { try { await mutation.mutateAsync(() => editCommunityComment(comment.id, editBody)); setEditing(null); } catch { /* Error is rendered below. */ } }} className="text-purple-600">Save</button> <button onClick={() => setEditing(null)}>Cancel</button></div> : <p className="whitespace-pre-wrap text-gray-600">{comment.body}</p>}
      <button onClick={() => setParent(comment.id)} className="text-purple-600 mr-3">Reply</button>
      {comment.author_id === userId && <><button onClick={() => { setEditing(comment.id); setEditBody(comment.body); }} className="text-gray-500 mr-3">Edit</button><button onClick={() => { if (window.confirm("Delete this comment and its replies?")) mutation.mutate(() => deleteCommunityComment(comment.id)); }} className="text-gray-500">Delete</button></>}
    </div>)}
    <div className="flex gap-3 text-sm"><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.previous} onClick={() => setPage((p) => p - 1)}>Previous</button><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.next} onClick={() => setPage((p) => p + 1)}>Next</button></div>
    <form onSubmit={submit} className="space-y-2">
      {parent && <p className="text-xs text-gray-500">Replying to a comment <button type="button" onClick={() => setParent(null)}>Cancel</button></p>}
      <label className="block text-sm">Comment<textarea className={inputClass} value={body} onChange={(e) => setBody(e.target.value)} maxLength={3000} required /></label>
      <button disabled={mutation.isPending} className="bg-purple-700 text-white rounded-lg px-4 py-2 text-sm disabled:opacity-50">Post comment</button>
    </form>
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{errorText(mutation.error)}</p>}
  </div>;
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
  const postPath = communityPostPath(post.id);
  const memberPath = `/${user?.userType === "Client" ? "clients" : "applicants"}/community/members/${encodeURIComponent(post.author_id)}`;
  const copyLink = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(new URL(postPath, window.location.origin).href);
      setShareStatus("Post link copied.");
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
  return <article className="bg-white border border-gray-200 rounded-2xl mb-5 shadow-sm min-w-0">
    <div className="flex items-start justify-between gap-3 px-4 sm:px-5 pt-5 pb-3">
      <div className="flex items-center gap-3 min-w-0"><Avatar sx={{ width: 44, height: 44, bgcolor: "#f3e8ff", color: "#6A0DAD", fontWeight: 500 }}>{post.author_name[0]}</Avatar><div className="min-w-0"><Link to={memberPath} className="text-sm font-medium text-gray-900 hover:underline break-words">{post.author_name}</Link><p className="text-xs text-gray-500 mt-1">{new Date(post.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p></div></div>
      <div className="flex items-center gap-1 shrink-0">
        {post.author_id !== userId && <button disabled={mutation.isPending} onClick={() => mutation.mutate(() => toggleCommunityAction(post.id, "follow", post.following))} className="flex items-center gap-1 text-xs text-purple-700 font-medium rounded-lg bg-purple-50 px-3 py-2"><UserPlus size={14} /> {post.following ? "Following" : "Follow"}</button>}
        <IconButton aria-label="Post options" aria-haspopup="menu" aria-expanded={Boolean(menu)} onClick={(event) => setMenu(event.currentTarget)}><MoreHorizontal size={20} /></IconButton>
        <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
          <MenuItem onClick={() => { setMenu(null); void copyLink(); }}>Copy link</MenuItem>
          {post.author_id === userId ? [<MenuItem key="edit" onClick={() => { setMenu(null); setEditing(true); }}>Edit</MenuItem>, <MenuItem key="delete" disabled={mutation.isPending} onClick={() => { setMenu(null); if (window.confirm("Delete this post?")) mutation.mutate(() => deleteCommunityPost(post.id)); }} sx={{ color: "error.main" }}>Delete</MenuItem>] : <MenuItem onClick={() => { setMenu(null); setReporting(!reporting); }}>Report</MenuItem>}
        </Menu>
      </div>
    </div>
    <div className="px-4 sm:px-5 pb-4"><span className="inline-block rounded-md bg-purple-50 text-purple-700 px-2.5 py-1 text-xs font-medium mb-3">{post.category}</span><h4 className="text-lg font-semibold text-gray-900 mb-2 break-words"><Link to={postPath} className="hover:underline">{post.title}</Link></h4><p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap break-words">{post.body}</p></div>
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

export default function CommunityFeed({ search, category, composing, onClose, postId, authorId, initialSaved = false, groupSlug, groupId, groupCategory, groupOnly = false, sort }: { search: string; category: string; composing: boolean; onClose: () => void; postId?: string; authorId?: string; initialSaved?: boolean; groupSlug?: string; groupId?: string; groupCategory?: string; groupOnly?: boolean; sort?: "recent" | "trending" }) {
  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState(initialSaved);
  const [mine, setMine] = useState(false);
  useEffect(() => { setSaved(initialSaved); }, [initialSaved]);
  useEffect(() => { setPage(1); }, [search, category, saved, mine, authorId, groupSlug, groupCategory, groupOnly, sort]);
  const query = useQuery({ queryKey: ["community", userId, "posts", page, search, category, saved, authorId, mine, ...(groupSlug || groupCategory || groupOnly || sort ? [groupSlug, groupCategory, groupOnly, sort] : [])], queryFn: () => getCommunityPosts(page, search, category, saved, authorId, mine, groupSlug, groupCategory, groupOnly, sort), enabled: Boolean(userId && !postId), retry: false });
  const detail = useQuery({ queryKey: ["community", userId, "post", postId], queryFn: () => {
    if (!postId) throw new Error("A discussion ID is required.");
    return getCommunityPost(postId);
  }, enabled: Boolean(userId && postId), retry: false });
  return <>
    {composing && <PostEditor onClose={onClose} groupId={groupId} />}
    {!postId && !authorId && <div className="flex gap-4"><button className="mb-4 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700" onClick={() => setSaved(!saved)}>{saved ? "Show all discussions" : "Saved posts"}</button><button className="mb-4 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700" onClick={() => setMine(!mine)}>{mine ? "Show everyone's posts" : "My posts"}</button></div>}
    {(postId ? detail.isLoading : query.isLoading) && <p className="text-sm text-gray-500">Loading discussions...</p>}
    {(postId ? detail.isError : query.isError) && <p role="alert" className="text-sm text-red-600">{postId && (detail.error as { status?: number })?.status === 404 ? "This discussion is no longer available." : errorText(postId ? detail.error : query.error)}</p>}
    {postId ? detail.data && <PostCard key={detail.data.id} post={detail.data} /> : <>
      {query.data?.results.length === 0 && <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500"><MessageCircle size={28} className="mx-auto mb-3 text-purple-400" /><p className="font-medium text-gray-700">No discussions found.</p><p className="mt-1 text-sm">New discussions will appear here when available.</p></div>}
      {query.data?.results.map((post) => <PostCard key={post.id} post={post} />)}
      {(page > 1 || query.data?.next) && <div className="flex items-center justify-center gap-4 mt-4 text-sm"><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.previous} onClick={() => setPage((p) => p - 1)}>Previous</button><span>Page {page}</span><button className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed" disabled={!query.data?.next} onClick={() => setPage((p) => p + 1)}>Next</button></div>}
    </>}
  </>;
}

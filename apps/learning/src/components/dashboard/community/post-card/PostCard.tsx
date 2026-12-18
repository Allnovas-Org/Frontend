import { useState, type FormEvent } from "react";
import { BookmarkSimple, ChatCircle, DotsThree, Heart, Repeat, Share } from "@phosphor-icons/react";
import type { Post } from "../../../../shared/types/community";
import { useCommunityState } from "../../../../pages/dashboard/community/communityState";
import { PostImageGrid } from "./PostImageGrid";

export function PostCard({ post }: { post: Post }) {
  const { currentUser, savedIds, likedIds, comments, toggleSaved, toggleLiked, addComment, updatePost } = useCommunityState();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [replyTo, setReplyTo] = useState<string>();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.body);
  const [notice, setNotice] = useState("");
  const postComments = comments[post.id] ?? [];
  const liked = likedIds.includes(post.id);
  const saved = savedIds.includes(post.id);
  const ownPost = Boolean(post.author.id && post.author.id === currentUser.id);

  function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim()) return;
    addComment(post.id, comment.trim(), replyTo);
    setComment("");
    setReplyTo(undefined);
  }

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-start gap-3">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${post.author.avatarColorClass}`}>{post.author.avatarInitials}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">{post.author.name}</p>
          <p className="truncate text-xs text-gray-500">{post.author.role} &middot; {post.postedAt}</p>
        </div>
        <div className="relative">
          <button type="button" aria-label="Post options" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded p-1 text-slate-500 hover:bg-gray-100"><DotsThree size={20} weight="bold" /></button>
          {menuOpen && <div className="absolute right-0 z-10 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
            {ownPost && <button type="button" onClick={() => { setEditing(true); setMenuOpen(false); }} className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-gray-50">Edit post</button>}
            <button type="button" onClick={() => { setNotice("Reporting is not connected; no report was sent."); setMenuOpen(false); }} className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-gray-50">Report post</button>
          </div>}
        </div>
      </div>
      {editing ? <form onSubmit={(event) => { event.preventDefault(); if (draft.trim()) { updatePost(post.id, draft.trim()); setEditing(false); } }} className="mt-3 space-y-2"><textarea aria-label="Edit post" required value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded border border-gray-200 p-2 text-sm" /><div className="flex gap-2"><button type="submit" className="rounded bg-[#7800B3] px-3 py-1 text-xs text-white">Save edit</button><button type="button" onClick={() => { setDraft(post.body); setEditing(false); }} className="text-xs text-gray-600">Cancel</button></div></form> : <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{post.body}</p>}
      {post.images && post.images.length > 0 && <PostImageGrid images={post.images} />}
      {post.tags.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{post.tags.map((tag) => <span key={tag} className="rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">{tag}</span>)}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
        <button type="button" aria-label={liked ? "Unlike post" : "Like post"} aria-pressed={liked} onClick={() => toggleLiked(post.id)} className="flex items-center gap-1 hover:text-[#7800B3]"><Heart size={16} weight={liked ? "fill" : "regular"} />{post.likeCount + Number(liked)}</button>
        <button type="button" aria-label="Show comments" aria-expanded={commentsOpen} onClick={() => setCommentsOpen(!commentsOpen)} className="flex items-center gap-1 hover:text-[#7800B3]"><ChatCircle size={16} />{post.commentCount + postComments.length}</button>
        <button type="button" onClick={() => setNotice("Reposting is not connected; nothing was shared.")} aria-label="Repost" className="flex items-center gap-1 hover:text-[#7800B3]"><Repeat size={16} />{post.repostCount}</button>
        <button type="button" aria-pressed={saved} onClick={() => toggleSaved(post.id)} className={`flex items-center gap-1 ${saved ? "text-[#7800B3]" : "hover:text-[#7800B3]"}`}><BookmarkSimple size={16} weight={saved ? "fill" : "regular"} />{saved ? "Saved" : "Save"}</button>
        <button type="button" aria-label="Share post" onClick={() => setNotice("Sharing is not connected in this preview.")} className="ml-auto hover:text-[#7800B3]"><Share size={16} /></button>
      </div>
      {commentsOpen && <div className="mt-3 border-t border-gray-100 pt-3">
        {post.commentCount > 0 && <p className="mb-2 text-xs text-gray-500">Existing comments are unavailable in this preview.</p>}
        <ul className="space-y-2">{postComments.map((item) => <li key={item.id} className="rounded bg-gray-50 p-2 text-xs"><strong>{item.author.name}</strong>{item.replyTo && <span className="text-gray-500"> replying to {postComments.find((comment) => comment.id === item.replyTo)?.author.name}</span>}<p className="mt-1 whitespace-pre-wrap">{item.text}</p><button type="button" onClick={() => setReplyTo(item.id)} className="mt-1 text-[#7800B3]">Reply</button></li>)}</ul>
        <form onSubmit={submitComment} className="mt-3 flex gap-2"><input aria-label={replyTo ? "Write a reply" : "Write a comment"} value={comment} onChange={(event) => setComment(event.target.value)} placeholder={replyTo ? "Write a reply..." : "Write a comment..."} className="min-w-0 flex-1 rounded border border-gray-200 px-3 py-2 text-xs" /><button type="submit" className="rounded bg-[#7800B3] px-3 text-xs text-white">Add</button></form>
        {replyTo && <button type="button" onClick={() => setReplyTo(undefined)} className="mt-2 text-xs text-gray-500">Cancel reply</button>}
        <p className="mt-2 text-xs text-gray-500">Comments are local preview only.</p>
      </div>}
      {notice && <p role="status" className="mt-3 text-xs text-gray-600">{notice}</p>}
    </article>
  );
}

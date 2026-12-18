import { useState } from "react";
import { Outlet } from "react-router-dom";
import { CommunitySubNav } from "../../../components/dashboard/community/sub-nav/CommunitySubNav";
import { feedPosts } from "./feed/data/mockFeedData";
import type { CommunityComment, CommunityState } from "./communityState";
import type { Post } from "../../../shared/types/community";

export function CommunityLayout() {
  const [posts, setPosts] = useState<Post[]>(feedPosts);
  const [savedIds, setSavedIds] = useState<string[]>(feedPosts.map((post) => post.id));
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<string, CommunityComment[]>>({});
  const toggle = (id: string, setter: React.Dispatch<React.SetStateAction<string[]>>) =>
    setter((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const state: CommunityState = {
    posts, savedIds, likedIds, comments,
    addPost: (body, images, category) => setPosts((items) => [{
      id: crypto.randomUUID(),
      author: { name: "Adeyemi Aduke", role: "Student", avatarInitials: "AA", avatarColorClass: "bg-violet-100 text-[#7800B3]" },
      postedAt: "Just now", body, images, tags: [], categories: [category],
      likeCount: 0, commentCount: 0, repostCount: 0,
    }, ...items]),
    updatePost: (id, body) => setPosts((items) => items.map((post) => post.id === id ? { ...post, body } : post)),
    toggleSaved: (id) => toggle(id, setSavedIds),
    toggleLiked: (id) => toggle(id, setLikedIds),
    addComment: (id, text, replyTo) => setComments((items) => ({
      ...items, [id]: [...(items[id] ?? []), { id: crypto.randomUUID(), text, replyTo }],
    })),
  };
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
      <CommunitySubNav />
      <div className="min-w-0 flex-1">
        <Outlet context={state} />
      </div>
    </div>
  );
}

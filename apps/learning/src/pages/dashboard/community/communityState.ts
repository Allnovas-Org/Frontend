import { useOutletContext } from "react-router-dom";
import type { Post } from "../../../shared/types/community";

export interface CommunityComment {
  id: string;
  text: string;
  replyTo?: string;
}

export interface CommunityState {
  posts: Post[];
  savedIds: string[];
  likedIds: string[];
  comments: Record<string, CommunityComment[]>;
  addPost: (body: string, images: string[], category: string) => void;
  updatePost: (id: string, body: string) => void;
  toggleSaved: (id: string) => void;
  toggleLiked: (id: string) => void;
  addComment: (id: string, text: string, replyTo?: string) => void;
}

export function useCommunityState() {
  return useOutletContext<CommunityState>();
}

import { api } from "../lib/axios";

export interface CommunityPost {
  visibility?: "public" | "members" | "private";
  pinned?: boolean;
  locked?: boolean;
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  body: string;
  category: string;
  group?: string | null;
  has_image: boolean;
  likes: number;
  comment_count: number;
  liked: boolean;
  bookmarked: boolean;
  following: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommunityComment {
  id: string;
  post: string;
  author_id: string;
  author_name: string;
  parent: string | null;
  body: string;
  created_at: string;
}

export interface CommunityPage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CommunityMember {
  id: string;
  name: string;
  followers: number;
  following_count: number;
  following: boolean;
}

export interface CommunityGroup {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: number;
  subcategory: number | null;
  visibility: "public" | "restricted";
  active: boolean;
  joined: boolean;
  member_count: number;
  discussion_count: number;
  created_at: string;
}

export interface CommunityCategoryStats {
  category_id: number;
  members: number;
  discussions: number;
}

export const getCommunityGroups = async (page: number, search = "", category = "", joined = false) =>
  (await api.get<CommunityPage<CommunityGroup>>("/community/groups/", { params: { page, search, category, ...(joined ? { joined: "true" } : {}) } })).data;
export const getCommunityGroup = async (slug: string) =>
  (await api.get<CommunityGroup>(`/community/groups/${encodeURIComponent(slug)}/`)).data;
export const toggleGroupMembership = async (slug: string, joined: boolean) =>
  joined ? api.delete(`/community/groups/${encodeURIComponent(slug)}/membership/`) : api.post(`/community/groups/${encodeURIComponent(slug)}/membership/`);
export const getCommunityCategoryStats = async () =>
  (await api.get<CommunityCategoryStats[]>("/community/groups/category-stats/")).data;

export const getCommunityPosts = async (page: number, search: string, category: string, saved = false, author?: string, mine = false, group?: string, groupCategory?: string, groupOnly = false, sort?: "recent" | "trending") =>
  (await api.get<CommunityPage<CommunityPost>>("/community/posts/", { params: { page, search, category, ...(saved ? { saved: "true" } : {}), ...(author ? { author } : {}), ...(mine ? { mine: "true" } : {}), ...(group ? { group } : {}), ...(groupCategory ? { group_category: groupCategory } : {}), ...(groupOnly ? { group_only: "true" } : {}), ...(sort ? { sort } : {}) } })).data;

export const getCommunityPost = async (id: string) => (await api.get<CommunityPost>(`/community/posts/${encodeURIComponent(id)}/`)).data;
export const getCommunityMember = async (id: string) => (await api.get<CommunityMember>(`/community/members/${encodeURIComponent(id)}/`)).data;
export const getCommunityConnections = async (id: string, kind: "followers" | "following", page: number, search: string) =>
  (await api.get<CommunityPage<CommunityMember>>(`/community/members/${encodeURIComponent(id)}/${kind}/`, { params: { page, search } })).data;
export const toggleCommunityFollow = async (id: string, following: boolean) =>
  (following ? await api.delete<CommunityMember>(`/community/members/${encodeURIComponent(id)}/follow/`)
    : await api.post<CommunityMember>(`/community/members/${encodeURIComponent(id)}/follow/`)).data;
export const saveCommunityPost = async (data: FormData, id?: string) =>
  (id ? await api.patch<CommunityPost>(`/community/posts/${encodeURIComponent(id)}/`, data)
    : await api.post<CommunityPost>("/community/posts/", data)).data;

export const deleteCommunityPost = async (id: string) => api.delete(`/community/posts/${encodeURIComponent(id)}/`);
export const getCommunityImage = async (id: string) => (await api.get<Blob>(`/community/posts/${encodeURIComponent(id)}/image/`, { responseType: "blob" })).data;
export const toggleCommunityAction = async (id: string, action: "reaction" | "bookmark" | "follow", active: boolean) =>
  (active ? await api.delete<CommunityPost>(`/community/posts/${encodeURIComponent(id)}/${action}/`)
    : await api.post<CommunityPost>(`/community/posts/${encodeURIComponent(id)}/${action}/`)).data;
export const reportCommunityPost = async (id: string, reason: string) => api.post(`/community/posts/${encodeURIComponent(id)}/report/`, { reason });
export const getCommunityComments = async (id: string, page: number) =>
  (await api.get<CommunityPage<CommunityComment>>(`/community/posts/${encodeURIComponent(id)}/comments/`, { params: { page } })).data;
export const addCommunityComment = async (id: string, body: string, parent: string | null) =>
  (await api.post<CommunityComment>(`/community/posts/${encodeURIComponent(id)}/comments/`, { body, parent })).data;
export const editCommunityComment = async (id: string, body: string) => api.patch(`/community/comments/${encodeURIComponent(id)}/`, { body });
export const deleteCommunityComment = async (id: string) => api.delete(`/community/comments/${encodeURIComponent(id)}/`);


export async function updateCommunityVisibility(
  postId: string,
  visibility: "public" | "members" | "private"
): Promise<void> {
  await api.patch(
    `/community/posts/${encodeURIComponent(postId)}/visibility/`,
    { visibility }
  );
}

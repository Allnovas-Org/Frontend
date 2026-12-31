import { type PollData } from "../../../../../shared/ui/CommunityPoll";
import { apiRequest } from './client';

const BASE = '/api/v1/learning/community/';

export type CommunityCategory =
  'discussion' | 'question' | 'showcase' | 'insight' | 'opportunity' | 'poll';

export interface Member {
  id: string;
  name: string;
  role: 'student' | 'tutor';
  following?: boolean;
  follower_count?: number;
  verified?: boolean;
  avatar_path?: string;
}

export interface CommunityPost {
  poll?: PollData | null;
  visibility?: 'public' | 'members' | 'private';
  pinned?: boolean;
  locked?: boolean;
  id: string;
  author: Member;
  title: string;
  body: string;
  category: CommunityCategory;
  created_at: string;
  updated_at: string;
  like_count: number;
  comment_count: number;
  liked: boolean;
  saved: boolean;
  following: boolean;
  is_owner: boolean;
  has_image: boolean;
  images?: { id: string }[];

}

export interface CommunityComment {
  id: string;
  author: Member;
  body: string;
  parent: string | null;
  created_at: string;
  is_owner: boolean;
}

export interface Page<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}

export interface PostInput {
  poll_options?: string[];
  poll_duration?: number;
  visibility?: 'public' | 'members' | 'private';
  title: string;
  body: string;
  category: CommunityCategory;
}

async function read<T>(path: string, signal?: AbortSignal) {
  return apiRequest<T>(BASE + path, {
    includeCookies: true,
    signal,
  });
}

async function write<T>(
  path: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body?: object | FormData,
) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    '/api/v1/learning/session/csrf/',
    { includeCookies: true },
  );

  if (!csrf.csrf_token) {
    throw new Error('Unable to establish a secure session. Please try again.');
  }

  return apiRequest<T>(BASE + path, {
    method,
    body,
    includeCookies: true,
    csrfToken: csrf.csrf_token,
  });
}

export const communityApi = {
  vote: (id: string, option: number) =>
    write<PollData>(`posts/${id}/vote/`, 'POST', { option }),

  publishGallery: (
    data: PostInput,
    images: File[],
    retained: string[],
    id?: string,
  ) => {
    const body = new FormData();
    if (data.visibility) body.append('visibility', data.visibility);
    body.append('title', data.title);
    body.append('body', data.body);
    body.append('category', data.category);
    if (data.poll_options)
      body.append('poll_options', JSON.stringify(data.poll_options));
    if (data.poll_duration)
      body.append('poll_duration', String(data.poll_duration));
    body.append('retain', JSON.stringify(retained));

    images.forEach(image => body.append('images', image));

    return write<CommunityPost>(
      id ? `posts/${id}/publish/` : 'posts/publish/',
      'POST',
      body,
    );
  },

  me: (signal?: AbortSignal) =>
    read<Member>('me/', signal),

  posts: (params: URLSearchParams, signal?: AbortSignal) =>
    read<Page<CommunityPost>>(`posts/?${params}`, signal),

  post: (id: string, signal?: AbortSignal) =>
    read<CommunityPost>(`posts/${id}/`, signal),

  create: (body: PostInput) =>
    write<CommunityPost>('posts/', 'POST', body),

  edit: (id: string, body: Partial<PostInput>) =>
    write<CommunityPost>(`posts/${id}/`, 'PATCH', body),

  remove: (id: string) =>
    write(`posts/${id}/`, 'DELETE'),

  engage: (id: string, action: 'like' | 'save', active: boolean) =>
    write<CommunityPost>(
      `posts/${id}/engagement/${action}/`,
      'POST',
      { active },
    ),

  comments: (id: string, page = 1, signal?: AbortSignal) =>
    read<Page<CommunityComment>>(
      `posts/${id}/comments/?page=${page}`, signal,
    ),

  comment: (id: string, body: string, parent?: string) =>
    write<CommunityComment>(
      `posts/${id}/comments/`,
      'POST',
      { body, ...(parent ? { parent } : {}) },
    ),

  removeComment: (id: string, comment: string) =>
    write(`posts/${id}/comments/${comment}/`, 'DELETE'),

  members: (signal?: AbortSignal) =>
    read<Page<Member>>('members/', signal),

  follow: (id: string, active: boolean) =>
    write(`members/${id}/follow/`, 'POST', { active }),

  report: (id: string, reason: string) =>
    write(`posts/${id}/report/`, 'POST', { reason }),

  uploadImage: (id: string, image: File) => {
    const body = new FormData();
    body.append('image', image);
    return write(`posts/${id}/image/`, 'POST', body);
  },

  removeImage: (id: string) =>
    write(`posts/${id}/image/`, 'DELETE'),
};

export interface CommunityEvent {
  id: string;
  host: Member;
  title: string;
  description: string;
  category: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  registered_count: number;
  available_seats: number;
  registered: boolean;
  is_owner: boolean;
  cancelled: boolean;
  meeting_url: string | null;
}

export interface Mentor {
  id: string;
  tutor: Member;
  headline: string;
  description: string;
  expertise: string;
  capacity: number;
  active_mentees: number;
  available: boolean;
  available_slots: number;
  is_owner: boolean;
}

export interface Mentorship {
  id: string;
  offering_id: string;
  headline: string;
  student: Member;
  tutor: Member;
  message: string;
  status: string;
  created_at: string;
  is_student: boolean;
}

export interface Opportunity {
  id: string;
  title: string;
  body: string;
  author: Member;
  organization: string;
  opportunity_type: string;
  work_mode: string;
  location: string;
  application_url: string;
  deadline: string | null;
  created_at: string;
  is_owner: boolean;
}

export const communityNetworkApi = {
  events: (view = 'upcoming', page = 1, signal?: AbortSignal) =>
    read<Page<CommunityEvent>>(
      `events/?view=${view}&page=${page}`, signal
    ),

  createEvent: (data: object) =>
    write<CommunityEvent>('events/', 'POST', data),

  register: (id: string, active: boolean) =>
    write<CommunityEvent>(
      `events/${id}/registration/`, 'POST', { active }
    ),

  cancelEvent: (id: string) =>
    write<CommunityEvent>(`events/${id}/cancel/`, 'POST', {}),

  mentors: (page = 1, signal?: AbortSignal) =>
    read<Page<Mentor>>(`mentors/?page=${page}`, signal),

  myOffering: (signal?: AbortSignal) =>
    read<{ offering: Mentor | null }>('mentors/me/', signal),

  saveOffering: (data: object) =>
    write<Mentor>('mentors/me/', 'POST', data),

  requestMentor: (id: string, message: string) =>
    write<Mentorship>(
      `mentors/${id}/request/`, 'POST', { message }
    ),

  mentorships: (page = 1, signal?: AbortSignal) =>
    read<Page<Mentorship>>(`mentorships/?page=${page}`, signal),

  mentorshipStatus: (id: string, status: string) =>
    write<Mentorship>(
      `mentorships/${id}/status/`, 'POST', { status }
    ),

  opportunities: (kind = '', page = 1, signal?: AbortSignal) =>
    read<Page<Opportunity>>(
      `opportunities/?type=${encodeURIComponent(kind)}&page=${page}`,
      signal
    ),

  createOpportunity: (data: object) =>
    write<Opportunity>('opportunities/', 'POST', data),
};


export interface CommunityMemberProfile extends Member {
  cover_path?: string | null;
  cover_position_x?: number;
  cover_position_y?: number;

  headline: string;
  biography: string;
  skills: { name: string; level: string }[];
  interests: string[];
  experience: string;
  is_owner: boolean;
  following_count: number;
  contribution_count: number;
  showcase_count: number;
}

export const communityProfileApi = {
  connections: (
    id: string,
    direction: 'followers' | 'following',
    page = 1,
    search = '',
    signal?: AbortSignal,
  ) =>
    read<Page<Member & { is_self: boolean }>>(
      `members/${encodeURIComponent(id)}/connections/${direction}/?page=${page}&search=${encodeURIComponent(search)}`,
      signal,
    ),

  uploadCover: (
    id: string,
    image: File,
    x: number,
    y: number,
  ) => {
    const body = new FormData();
    body.append('image', image);
    body.append('position_x', String(x));
    body.append('position_y', String(y));

    return write<Partial<CommunityMemberProfile>>(
      `members/${encodeURIComponent(id)}/cover/`,
      'POST',
      body,
    );
  },

  positionCover: (id: string, x: number, y: number) =>
    write<Partial<CommunityMemberProfile>>(
      `members/${encodeURIComponent(id)}/cover/`,
      'PATCH',
      { position_x: x, position_y: y },
    ),

  removeCover: (id: string) =>
    write<Partial<CommunityMemberProfile>>(
      `members/${encodeURIComponent(id)}/cover/`,
      'DELETE',
    ),

  profile: (id: string, signal?: AbortSignal) =>
    read<CommunityMemberProfile>(
      `members/${encodeURIComponent(id)}/`, signal
    ),

  posts: (
    id: string,
    showcase = false,
    page = 1,
    signal?: AbortSignal,
  ) =>
    read<Page<CommunityPost>>(
      `members/${encodeURIComponent(id)}/posts/?page=${page}${showcase ? '&category=showcase' : ''}`,
      signal,
    ),
};


export type MentorshipActivityKind =
  'message' | 'goal' | 'session' | 'resource';

export interface MentorshipActivity {
  id: string;
  kind: MentorshipActivityKind;
  author: Member;
  title: string;
  body: string;
  url: string;
  scheduled_at: string | null;
  completed: boolean;
  created_at: string;
  is_owner: boolean;
}

export interface MentorshipWorkspace extends Mentorship {
  goal_count: number;
  completed_goals: number;
  session_count: number;
  resource_count: number;
  can_write: boolean;
}

export const mentorshipWorkspaceApi = {
  get: (id: string, signal?: AbortSignal) =>
    read<MentorshipWorkspace>(
      `mentorships/${id}/workspace/`, signal
    ),

  activities: (
    id: string,
    kind: MentorshipActivityKind,
    page = 1,
    signal?: AbortSignal,
  ) =>
    read<Page<MentorshipActivity>>(
      `mentorships/${id}/activities/?kind=${kind}&page=${page}`,
      signal
    ),

  create: (id: string, data: object) =>
    write<MentorshipActivity>(
      `mentorships/${id}/activities/`, 'POST', data
    ),

  goal: (id: string, activity: string, completed: boolean) =>
    write<MentorshipActivity>(
      `mentorships/${id}/activities/${activity}/`,
      'PATCH',
      { completed }
    ),
};

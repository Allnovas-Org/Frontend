import { apiRequest } from './client'

const BASE = '/api/v1/learning/community/notifications/'

export interface LearningNotification {
  id: string
  kind: string
  title: string
  message: string
  resource_path: string
  read_at: string | null
  created_at: string
}

export interface NotificationPage {
  count: number
  unread_count: number
  page: number
  page_size: number
  results: LearningNotification[]
}

async function write<T>(path: string) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    '/api/v1/learning/session/csrf/',
    { includeCookies: true },
  )

  if (!csrf.csrf_token) {
    throw new Error('Unable to establish a secure session.')
  }

  return apiRequest<T>(BASE + path, {
    method: 'POST',
    body: {},
    csrfToken: csrf.csrf_token,
    includeCookies: true,
  })
}

export const learningNotifications = {
  count: (signal?: AbortSignal) =>
    apiRequest<{ unread_count: number }>(BASE + 'count/', {
      includeCookies: true,
      signal,
    }),

  list: (
    filter: 'all' | 'unread',
    page = 1,
    signal?: AbortSignal,
  ) =>
    apiRequest<NotificationPage>(
      BASE + `?filter=${filter}&page=${page}`,
      { includeCookies: true, signal },
    ),

  read: (id: string) =>
    write<LearningNotification>(
      `${encodeURIComponent(id)}/read/`,
    ),

  readAll: () =>
    write<{ unread_count: number }>('read-all/'),

  archive: (id: string) =>
    write<{ archived: boolean }>(
      `${encodeURIComponent(id)}/archive/`,
    ),
}

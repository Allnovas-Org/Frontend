import { apiRequest } from './client'

const base = '/api/v1/learning/community/presence/'

export interface PresencePreferences {
  show_online_status: boolean
  show_last_seen: boolean
}

export interface MemberPresence {
  status: 'online' | 'away' | 'offline' | 'hidden' | 'unknown'
  last_seen: string | null
}

async function write<T>(
  path: string,
  method: 'POST' | 'PATCH',
  body: unknown,
  signal?: AbortSignal,
) {
  const csrf = await apiRequest<{ csrf_token: string }>(
    '/api/v1/learning/session/csrf/',
    { includeCookies: true, signal },
  )

  if (!csrf.csrf_token) {
    throw new Error('Unable to establish a secure session.')
  }

  return apiRequest<T>(base + path, {
    method,
    body,
    includeCookies: true,
    csrfToken: csrf.csrf_token,
    signal,
  })
}

export const presenceApi = {
  preferences(signal?: AbortSignal) {
    return apiRequest<PresencePreferences>(
      base + 'preferences/',
      { includeCookies: true, signal },
    )
  },

  save(values: PresencePreferences, signal?: AbortSignal) {
    return write<PresencePreferences>(
      'preferences/', 'PATCH', values, signal,
    )
  },

  heartbeat(active: boolean, signal?: AbortSignal) {
    return write<{ success: boolean }>(
      'heartbeat/', 'POST', { active }, signal,
    )
  },

  lookup(ids: string[], signal?: AbortSignal) {
    return write<{ results: Record<string, MemberPresence> }>(
      'lookup/', 'POST', { member_ids: ids }, signal,
    )
  },
}

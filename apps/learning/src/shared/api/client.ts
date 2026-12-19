const configuredOrigin = import.meta.env.VITE_API_URL as string | undefined

const apiOrigin = (
  configuredOrigin || 'https://backend.allnovas.com'
).replace(/\/+$/, '')

const baseUrl = new URL(apiOrigin)

if (
  baseUrl.protocol !== 'https:' &&
  !['localhost', '127.0.0.1'].includes(baseUrl.hostname)
) {
  throw new Error('The Learning API requires HTTPS.')
}

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, message: string, data: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string
  csrfToken?: string
  includeCookies?: boolean
  signal?: AbortSignal
}

function errorMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>

    if (Array.isArray(record.requirements)) {
      const requirements = record.requirements.filter(
        (value): value is string => typeof value === 'string',
      )

      if (requirements.length) {
        return requirements.join(' ')
      }
    }

    for (const key of ['message', 'detail', 'error']) {
      if (typeof record[key] === 'string') {
        return record[key]
      }
    }

    const messages = Object.values(record)
      .flat()
      .filter((value): value is string => typeof value === 'string')

    if (messages.length) return messages.join(' ')
  }

  if (status === 401) return 'Authentication is required.'
  if (status === 403) return 'You do not have access to this service.'
  if (status === 429) return 'Too many requests. Please try again later.'

  return 'Unable to complete your request. Please try again.'
}

export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const url = new URL(path, baseUrl)

  if (
    url.origin !== baseUrl.origin ||
    !url.pathname.startsWith('/api/v1/learning/')
  ) {
    throw new Error('Invalid API endpoint.')
  }

  const headers = new Headers({
    Accept: 'application/json',
  })

  if (options.body !== undefined) {
    if (!(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json')
    }
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  if (options.csrfToken) {
    headers.set('X-CSRFToken', options.csrfToken)
  }

  let response: Response

  try {
    response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body),
      credentials: options.includeCookies
        ? 'include'
        : 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      0,
      'Unable to connect to Allnova. Please check your connection.',
      null,
    )
  }

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      response.status,
      errorMessage(data, response.status),
      data,
    )
  }

  return data as T
}

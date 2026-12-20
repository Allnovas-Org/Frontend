import { apiRequest } from './client'

const BASE = '/api/v1/learning/student/courses/'

const origin = (
  (import.meta.env.VITE_API_URL as string | undefined)
  || 'https://backend.allnovas.com'
).replace(/\/+$/, '')

export interface LessonResource {
  id: string
  original_name: string
  content_type: string
  size: number
}

export interface LessonMedia extends LessonResource {
  kind: 'video' | 'pdf'
}

export interface StudentLessonRecord {
  media?: LessonMedia | null
  id: string
  course_id: string
  course_title: string
  module_id: string
  module_title: string
  title: string
  kind: 'Text' | 'Quiz' | 'Task' | 'Video' | 'PDF'
  minutes: number
  body: string
  external_links: {
    label: string
    url: string
  }[]
  free_preview: boolean
  enrolled: boolean
  comments_enabled: boolean
  resources: LessonResource[]
}

function lessonUrl(
  courseId: string,
  lessonId: string,
) {
  return (
    `${BASE}${encodeURIComponent(courseId)}/`
    + `lessons/${encodeURIComponent(lessonId)}/`
  )
}

export const studentLessonsApi = {
  async loadMedia(
    courseId: string,
    lessonId: string,
    media: LessonMedia,
    signal?: AbortSignal,
  ) {
    const base = new URL(origin)
    const url = new URL(
      lessonUrl(courseId, lessonId) + 'media/',
      base,
    )

    if (
      url.origin !== base.origin ||
      !url.pathname.startsWith(BASE) ||
      (
        url.protocol !== 'https:' &&
        !['localhost', '127.0.0.1'].includes(url.hostname)
      )
    ) {
      throw new Error('Invalid media endpoint.')
    }

    const allowed = media.kind === 'video'
      ? ['video/mp4', 'video/webm']
      : media.kind === 'pdf'
        ? ['application/pdf']
        : []

    const maxBytes = (
      media.kind === 'video' ? 8 : 5
    ) * 1024 * 1024

    if (
      !allowed.includes(media.content_type) ||
      !Number.isSafeInteger(media.size) ||
      media.size <= 0 ||
      media.size > maxBytes
    ) {
      throw new Error('Invalid lesson media.')
    }

    const response = await fetch(url, {
      credentials: 'include',
      cache: 'no-store',
      redirect: 'error',
      signal,
    })

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? 'You do not have access to this lesson media.'
          : 'Unable to load lesson media.',
      )
    }

    const mime = (
      response.headers.get('Content-Type') || ''
    ).split(';')[0].trim().toLowerCase()

    if (mime !== media.content_type) {
      throw new Error('Unexpected media format.')
    }

    const reader = response.body?.getReader()

    if (!reader) {
      throw new Error('Media response is unavailable.')
    }

    const chunks: Uint8Array<ArrayBuffer>[] = []
    let size = 0

    try {
      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        size += value.byteLength

        if (size > maxBytes || size > media.size) {
          throw new Error('Media exceeds its expected size.')
        }

        chunks.push(new Uint8Array(value))
      }
    } finally {
      await reader.cancel().catch(() => {})
      reader.releaseLock()
    }

    if (size !== media.size || signal?.aborted) {
      throw new Error('Incomplete media response.')
    }

    return new Blob(chunks, { type: mime })
  },

  get(
    courseId: string,
    lessonId: string,
    signal?: AbortSignal,
  ) {
    return apiRequest<StudentLessonRecord>(
      lessonUrl(courseId, lessonId),
      {
        includeCookies: true,
        signal,
      },
    )
  },

  async downloadResource(
    courseId: string,
    lessonId: string,
    resource: LessonResource,
    signal?: AbortSignal,
  ) {
    const base = new URL(origin)

    const url = new URL(
      `${lessonUrl(courseId, lessonId)}`
      + `resources/${encodeURIComponent(resource.id)}/`,
      base,
    )

    if (
      url.origin !== base.origin ||
      !url.pathname.startsWith(BASE) ||
      (
        url.protocol !== 'https:' &&
        !['localhost', '127.0.0.1'].includes(url.hostname)
      )
    ) {
      throw new Error('Invalid resource endpoint.')
    }

    const response = await fetch(url, {
      credentials: 'include',
      cache: 'no-store',
      redirect: 'error',
      headers: {
        Accept: '*/*',
      },
      signal,
    })

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? 'You do not have access to this resource.'
          : 'Unable to download this resource.',
      )
    }

    const maxBytes = 5 * 1024 * 1024

    const declaredSize = Number(
      response.headers.get('Content-Length') || 0,
    )

    if (declaredSize > maxBytes) {
      throw new Error('Resource exceeds the size limit.')
    }

    const blob = await response.blob()

    if (!blob.size || blob.size > maxBytes) {
      throw new Error('Invalid resource size.')
    }

    if (signal?.aborted) return

    const safeName = resource.original_name
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      .slice(0, 200) || 'learning-resource'

    const objectUrl = URL.createObjectURL(
      new Blob([blob], {
        type: 'application/octet-stream',
      }),
    )

    const anchor = document.createElement('a')

    anchor.href = objectUrl
    anchor.download = safeName

    document.body.appendChild(anchor)

    try {
      anchor.click()
    } finally {
      anchor.remove()

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl)
      }, 1000)
    }
  },
}

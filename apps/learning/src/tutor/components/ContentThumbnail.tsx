import { useEffect, useState } from 'react'
import { learningContentApi } from '../../shared/api/learningContent'

interface Props {
  kind: 'courses' | 'paths'
  id: string
  fallback: string
  className?: string
  alt?: string
  version?: string
}

const allowedTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export default function ContentThumbnail({
  kind,
  id,
  fallback,
  className,
  alt = '',
  version,
}: Props) {
  const [image, setImage] = useState<{
    key: string
    url: string
  } | null>(null)

  const key = `${kind}:${id}:${version ?? ''}`
  const [resolvedKey, setResolvedKey] = useState<string | null>(null)
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const controller = new AbortController()
    let objectUrl: string | undefined

    async function load() {
      try {
        const media = await learningContentApi.listMedia(
          kind,
          id,
          controller.signal,
        )

        const thumbnail = media.find(
          item => item.kind === 'thumbnail',
        )

        if (!thumbnail || controller.signal.aborted) return

        const origin = new URL(
          import.meta.env.VITE_API_URL ||
          'https://backend.allnovas.com',
        )

        if (
          origin.protocol !== 'https:' &&
          origin.hostname !== 'localhost' &&
          origin.hostname !== '127.0.0.1'
        ) {
          throw new Error('Invalid media API origin')
        }

        const endpoint = new URL(
          `/api/v1/learning/tutor/${kind}/${encodeURIComponent(id)}/media/${encodeURIComponent(thumbnail.id)}/`,
          origin.origin,
        )

        const response = await fetch(endpoint, {
          credentials: 'include',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
          headers: {
            Accept: '*/*',
          },
        })

        if (!response.ok) {
          throw new Error('Thumbnail unavailable')
        }

        const type = (
          response.headers.get('Content-Type') || ''
        ).split(';')[0].trim().toLowerCase()

        if (!allowedTypes.includes(type)) {
          throw new Error('Invalid thumbnail type')
        }

        const blob = await response.blob()

        if (
          controller.signal.aborted ||
          blob.size === 0 ||
          blob.size > 5 * 1024 * 1024
        ) return

        objectUrl = URL.createObjectURL(blob)

        setImage({
          key,
          url: objectUrl,
        })
      } catch {
        if (!controller.signal.aborted) {
          setImage(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setResolvedKey(key)
        }
      }
    }

    void load()

    return () => {
      controller.abort()

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [kind, id, key])

  const uploadedUrl = image?.key === key ? image.url : null
  const source = uploadedUrl ?? fallback

  const loading = Boolean(id) && (
    resolvedKey !== key ||
    (uploadedUrl !== null && loadedUrl !== uploadedUrl)
  )

  return (
    <img
      src={id && resolvedKey !== key ? undefined : source}
      alt={loading ? '' : alt}
      aria-busy={loading}
      className={className}
      style={loading ? {
        backgroundColor: '#e2e8f0',
        color: 'transparent',
        objectPosition: '99999px 99999px',
      } : undefined}
      onLoad={() => setLoadedUrl(source)}
      onError={() => {
        if (uploadedUrl) setImage(null)
      }}
    />
  )
}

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
            Accept: 'image/jpeg, image/png, image/webp',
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

  return (
    <img
      src={image?.key === key ? image.url : fallback}
      alt={alt}
      className={className}
      onError={() => setImage(null)}
    />
  )
}

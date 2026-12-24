import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './smart-image.css'

type Props = {
  src?: string | null
  alt?: string
  className?: string
  imageClassName?: string
  placeholder?: ReactNode
  priority?: boolean
}

function ImageContent({
  src,
  alt = '',
  className = '',
  imageClassName = '',
  placeholder,
  priority = false,
}: Props) {
  const image = useRef<HTMLImageElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    const element = image.current

    if (element?.complete && element.naturalWidth > 0) {
      element.decode().then(() => {
        if (active) setReady(true)
      }).catch(() => {
        if (active) setFailed(true)
      })
    }

    return () => {
      active = false
    }
  }, [src])

  return (
    <div
      className={`allnova-smart-image ${className}`}
      data-ready={ready}
      aria-busy={Boolean(src && !ready && !failed)}
    >
      <div
        className="allnova-image-placeholder"
        aria-hidden="true"
      >
        {placeholder}
      </div>

      {src && !failed && (
        <img
          ref={image}
          src={src}
          alt={alt}
          className={`allnova-smart-image-content ${imageClassName}`}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={async event => {
            const element = event.currentTarget

            try {
              await element.decode()
              setReady(true)
            } catch {
              setFailed(true)
            }
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

export function SmartImage(props: Props) {
  return (
    <ImageContent
      key={props.src || 'empty'}
      {...props}
    />
  )
}

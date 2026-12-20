import { useEffect, useState } from 'react'
import ContentThumbnail from './ContentThumbnail'

interface Props {
  kind: 'courses' | 'paths'
  id: string
  file: File | null
  fallback: string
  className?: string
  version?: string
}

export default function BuilderThumbnail({
  kind,
  id,
  file,
  fallback,
  className,
  version,
}: Props) {
  const [preview, setPreview] = useState<{
    file: File
    url: string
  } | null>(null)

  useEffect(() => {
    if (!file) return

    const url = URL.createObjectURL(file)

    setPreview({ file, url })

    return () => URL.revokeObjectURL(url)
  }, [file])

  if (file && preview?.file !== file) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading thumbnail"
        className={className}
        style={{ backgroundColor: '#e2e8f0' }}
      />
    )
  }

  if (file && preview?.file === file) {
    return (
      <img
        src={preview.url}
        alt=""
        className={className}
      />
    )
  }

  return (
    <ContentThumbnail
      kind={kind}
      id={id}
      fallback={fallback}
      className={className}
      version={version}
    />
  )
}

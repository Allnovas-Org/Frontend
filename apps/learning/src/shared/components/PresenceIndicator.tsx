import { useEffect } from 'react'
import {
  usePresenceContext,
} from '../context/learningPresenceContext'

export function useMemberPresence(id?: string) {
  const { members, watch } = usePresenceContext()

  useEffect(() => {
    if (!id) return
    return watch(id)
  }, [id, watch])

  return id ? members[id] : undefined
}

export function PresenceIndicator({
  memberId, label = false,
}: {
  memberId?: string
  label?: boolean
}) {
  const presence = useMemberPresence(memberId)

  if (
    !presence ||
    presence.status === 'hidden' ||
    presence.status === 'unknown'
  ) return null

  const status = presence.status

  const color =
    status === 'online' ? '#22c55e'
    : status === 'away' ? '#eab308'
    : '#94a3b8'

  let text =
    status === 'online' ? 'Online now'
    : status === 'away' ? 'Away'
    : 'Offline'

  if (
    status === 'offline' &&
    presence.last_seen
  ) {
    const date = new Date(presence.last_seen)

    if (Number.isFinite(date.getTime())) {
      text = `Last seen ${date.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })}`
    }
  }

  if (label) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        {text}
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      className="absolute bottom-0 right-0 z-10 h-3.5 w-3.5 rounded-full border-2 border-white"
      style={{ backgroundColor: color }}
    />
  )
}

import {
  useCallback, useEffect, useRef, useState,
  type ReactNode,
} from 'react'
import { useAuthSession } from '../hooks/useAuthSession'
import {
  presenceApi, type MemberPresence,
} from '../api/learningPresence'
import {
  LearningPresenceContext,
} from './learningPresenceContext'

export function LearningPresenceProvider({
  children,
}: { children: ReactNode }) {
  const { session } = useAuthSession()

  return (
    <PresenceRuntime
      key={session?.profile.id ?? 'signed-out'}
      enabled={Boolean(session?.profile.id)}
    >
      {children}
    </PresenceRuntime>
  )
}

function PresenceRuntime({
  children, enabled,
}: {
  children: ReactNode
  enabled: boolean
}) {
  const [members, setMembers] =
    useState<Record<string, MemberPresence>>({})

  const watched = useRef(new Map<string, number>())

  const watch = useCallback((id: string) => {
    if (!/^[1-9]\d*$/.test(id)) return () => {}

    watched.current.set(
      id, (watched.current.get(id) || 0) + 1,
    )

    return () => {
      const count = watched.current.get(id) || 0

      if (count <= 1) watched.current.delete(id)
      else watched.current.set(id, count - 1)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    let lastActivity = Date.now()
    let running = false
    let heartbeatAt = 0
    let lookupAt = 0

    function activity() {
      lastActivity = Date.now()
    }

    async function refresh(force = false) {
      if (
        running ||
        controller.signal.aborted ||
        document.hidden
      ) return

      running = true

      try {
        const now = Date.now()

        if (force || now - heartbeatAt >= 30000) {
          await presenceApi.heartbeat(
            now - lastActivity < 300000,
            controller.signal,
          )

          heartbeatAt = Date.now()
        }

        if (force || now - lookupAt >= 30000) {
          const ids = Array.from(watched.current.keys())
          const results: Record<string, MemberPresence> = {}

          for (let i = 0; i < ids.length; i += 50) {
            const page = await presenceApi.lookup(
              ids.slice(i, i + 50),
              controller.signal,
            )

            Object.assign(results, page.results)
          }

          if (!controller.signal.aborted) {
            setMembers(results)
          }

          lookupAt = Date.now()
        }
      } catch {
        if (!controller.signal.aborted) {
          setMembers({})
        }
      } finally {
        running = false
      }
    }

    function visible() {
      if (!document.hidden) {
        activity()
        void refresh(true)
      }
    }

    function preferencesChanged() {
      void refresh(true)
    }

    const events = [
      'pointerdown', 'keydown', 'touchstart', 'scroll',
    ]

    events.forEach(event =>
      window.addEventListener(event, activity, {
        passive: true,
      }),
    )

    function visibilityChanged() {
      if (document.hidden) setMembers({})
      else visible()
    }

    document.addEventListener('visibilitychange', visibilityChanged)
    window.addEventListener('focus', visible)
    window.addEventListener(
      'allnova:presence-preferences', preferencesChanged,
    )

    const timer = window.setInterval(
      () => void refresh(), 5000,
    )

    void refresh(true)

    return () => {
      controller.abort()
      window.clearInterval(timer)

      events.forEach(event =>
        window.removeEventListener(event, activity),
      )

      document.removeEventListener(
        'visibilitychange', visibilityChanged,
      )

      window.removeEventListener('focus', visible)

      window.removeEventListener(
        'allnova:presence-preferences', preferencesChanged,
      )
    }
  }, [enabled])

  return (
    <LearningPresenceContext.Provider
      value={{ members, watch }}
    >
      {children}
    </LearningPresenceContext.Provider>
  )
}

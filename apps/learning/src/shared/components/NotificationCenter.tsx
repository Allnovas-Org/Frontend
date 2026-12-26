import { useAuthSession } from '../hooks/useAuthSession'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Archive, Bell, CheckCheck, ChevronLeft, ChevronRight,
  Heart, MessageCircle, UserPlus, GraduationCap, Award, CalendarDays,
  RefreshCw, X, ArrowUpRight,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  learningNotifications,
  type LearningNotification,
} from '../api/learningNotifications'
import './notification-center.css'

function timeLabel(value: string) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 60000),
  )
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`
  return new Date(value).toLocaleDateString()
}

function NotificationIcon({ kind }: { kind: string }) {
  const Icon = kind === 'follow' ? UserPlus
    : kind === 'like' ? Heart
    : ['comment', 'reply', 'message'].includes(kind) ? MessageCircle
    : kind === 'certificate' ? Award
    : kind.startsWith('event-') ? CalendarDays
    : ['mentorship', 'workspace', 'enrollment'].includes(kind) ? GraduationCap
    : Bell

  return (
    <span className={`ln-icon ln-icon-${kind}`}>
      <Icon size={19} strokeWidth={1.8} />
    </span>
  )
}

export function NotificationCenter() {
  const { session } = useAuthSession()

  if (!session?.profile?.id) return null

  return (
    <NotificationContent
      key={`${session.profile.id}:${session.profile.role}`}
    />
  )
}

function NotificationContent() {
  const navigate = useNavigate()
  const location = useLocation()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const sequence = useRef(0)

  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [items, setItems] = useState<LearningNotification[]>([])
  const [count, setCount] = useState(0)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async (
    signal?: AbortSignal,
    quiet = false,
  ) => {
    const request = ++sequence.current

    if (!quiet) setLoading(true)

    try {
      if (open) {
        const data = await learningNotifications.list(
          filter, page, signal,
        )

        if (signal?.aborted || request !== sequence.current) return

        setItems(data.results)
        setCount(data.unread_count)
        setTotal(data.count)

        const lastPage = Math.max(1, Math.ceil(data.count / data.page_size))
        if (page > lastPage) setPage(lastPage)
      } else {
        const data = await learningNotifications.count(signal)

        if (signal?.aborted || request !== sequence.current) return

        setCount(data.unread_count)
      }

      setError('')
    } catch {
      if (!signal?.aborted && request === sequence.current) {
        setError('Unable to refresh notifications. Please try again.')
      }
    } finally {
      if (!signal?.aborted && request === sequence.current) {
        setLoading(false)
      }
    }
  }, [open, filter, page])

  useEffect(() => {
    const controller = new AbortController()

    void refresh(controller.signal)

    const poll = () => {
      if (!document.hidden && !busy) {
        void refresh(controller.signal, true)
      }
    }

    const timer = window.setInterval(poll, 30000)

    document.addEventListener('visibilitychange', poll)
    window.addEventListener('focus', poll)

    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', poll)
      window.removeEventListener('focus', poll)
    }
  }, [refresh, busy])

  useEffect(() => {
    setOpen(false)
    setExpanded(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!open) return

    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false)
        setExpanded(false)
      }
    }

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setExpanded(false)
        trigger.current?.focus()
      }
    }

    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)

    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  async function action(work: () => Promise<unknown>) {
    if (busy) return

    setBusy(true)
    setError('')
    sequence.current++

    try {
      await work()
      await refresh(undefined, true)
    } catch {
      setError('Unable to update this notification. Please retry.')
    } finally {
      setBusy(false)
    }
  }

  async function openItem(item: LearningNotification) {
    await action(async () => {
      if (!item.read_at) {
        await learningNotifications.read(item.id)
      }

      const url = new URL(
        item.resource_path,
        window.location.origin,
      )

      if (url.origin !== window.location.origin) return

      const tutor = location.pathname.startsWith('/tutor/')
      let path = url.pathname

      if (tutor) {
        if (path.startsWith('/dashboard/community/')) {
          path = path.replace('/dashboard/community/', '/tutor/community/')
        } else if (path === '/dashboard/message') {
          path = '/tutor/messages'
        } else if (path === '/dashboard/profile') {
          path = '/tutor/profile'
        }
      }

      const prefix = tutor ? '/tutor/' : '/dashboard/'

      if (path.startsWith(prefix)) {
        setOpen(false)
        setExpanded(false)
        navigate(path + url.search)
      }
    })
  }

  return (
    <div className="ln-root" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="ln-trigger"
        aria-label={`Notifications, ${count} unread`}
        aria-expanded={open}
        onClick={() => {
          setOpen(value => !value)
          setExpanded(false)
          setPage(1)
        }}
      >
        <Bell size={22} strokeWidth={1.6} />
        {count > 0 && (
          <span className="ln-count">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <section
          className={`ln-panel ${expanded ? 'ln-expanded' : ''}`}
          aria-label="Notification center"
        >
          <header className="ln-heading">
            <div>
              <h2>Notifications</h2>
              <p>Stay connected with your Allnova activity.</p>
            </div>
            <button
              type="button"
              className="ln-icon-button"
              aria-label="Close notifications"
              onClick={() => {
                setOpen(false)
                setExpanded(false)
                trigger.current?.focus()
              }}
            >
              <X size={19} />
            </button>
          </header>

          <div className="ln-toolbar">
            <div className="ln-tabs">
              {(['all', 'unread'] as const).map(value => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  className={filter === value ? 'active' : ''}
                  onClick={() => {
                    setFilter(value)
                    setPage(1)
                  }}
                >
                  {value === 'all' ? 'All' : 'Unread'}
                  {value === 'unread' && count > 0 && (
                    <span>{count}</span>
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="ln-read-all"
              disabled={busy || count === 0}
              onClick={() => void action(
                learningNotifications.readAll,
              )}
            >
              <CheckCheck size={15} />
              Mark all as read
            </button>
          </div>

          {error && (
            <div className="ln-error" role="alert">
              {error}
              <button
                type="button"
                onClick={() => void refresh()}
              >
                Retry
              </button>
            </div>
          )}

          <div className="ln-list" aria-busy={loading}>
            {loading && items.length === 0 ? (
              <div className="ln-empty">
                <RefreshCw className="ln-spin" size={25} />
                <strong>Loading notifications...</strong>
              </div>
            ) : items.length === 0 ? (
              <div className="ln-empty">
                <span className="ln-empty-icon">
                  <Bell size={30} strokeWidth={1.5} />
                </span>
                <strong>
                  {filter === 'unread'
                    ? "You're all caught up"
                    : 'Nothing new yet'}
                </strong>
                <p>
                  New activity from your learning community
                  will appear here.
                </p>
              </div>
            ) : items.map(item => (
              <article
                key={item.id}
                className={`ln-item ${!item.read_at ? 'unread' : ''}`}
              >
                <button
                  type="button"
                  className="ln-item-main"
                  disabled={busy}
                  onClick={() => void openItem(item)}
                >
                  <NotificationIcon kind={item.kind} />
                  <span className="ln-copy">
                    <strong>{item.title}</strong>
                    <span>{item.message}</span>
                    <small>{timeLabel(item.created_at)}</small>
                  </span>
                  {!item.read_at && (
                    <span className="ln-unread-dot" />
                  )}
                </button>

                <button
                  type="button"
                  className="ln-archive"
                  aria-label={`Archive ${item.title}`}
                  title="Archive notification"
                  disabled={busy}
                  onClick={() => void action(
                    () => learningNotifications.archive(item.id),
                  )}
                >
                  <Archive size={15} />
                </button>
              </article>
            ))}
          </div>

          {total > 20 && (
            <div className="ln-pagination">
              <button
                type="button"
                disabled={page <= 1 || loading}
                aria-label="Previous page"
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Page {page} of {Math.ceil(total / 20)}
              </span>
              <button
                type="button"
                disabled={page * 20 >= total || loading}
                aria-label="Next page"
                onClick={() => setPage(p => p + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          <footer className="ln-footer">
            <button
              type="button"
              onClick={() => setExpanded(value => !value)}
            >
              {expanded ? 'Compact view' : 'View all notifications'}
              <ArrowUpRight size={15} />
            </button>
          </footer>
        </section>
      )}
    </div>
  )
}

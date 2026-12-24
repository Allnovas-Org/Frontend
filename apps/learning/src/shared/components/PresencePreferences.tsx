import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import {
  presenceApi, type PresencePreferences as Preferences,
} from '../api/learningPresence'
import { useAuthSession } from '../hooks/useAuthSession'

export function PresencePreferences() {
  const { session } = useAuthSession()

  return session?.profile.id
    ? <PreferenceContent key={session.profile.id} />
    : null
}

function PreferenceContent() {
  const [values, setValues] = useState<Preferences | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const controller = useRef<AbortController | null>(null)
  const lock = useRef(false)

  useEffect(() => {
    const request = new AbortController()
    controller.current = request

    presenceApi.preferences(request.signal)
      .then(data => {
        if (!request.signal.aborted) setValues(data)
      })
      .catch(() => {
        if (!request.signal.aborted) {
          setError('Unable to load your activity preferences.')
        }
      })

    return () => request.abort()
  }, [])

  async function update(next: Preferences) {
    if (lock.current || !values) return

    lock.current = true
    setBusy(true)
    setError('')
    setSaved(false)

    try {
      const data = await presenceApi.save(
        next, controller.current?.signal,
      )

      if (controller.current?.signal.aborted) return

      setValues(data)
      setSaved(true)

      window.dispatchEvent(
        new Event('allnova:presence-preferences'),
      )
    } catch (error) {
      if (!controller.current?.signal.aborted) {
        setError(
          error instanceof Error
            ? error.message
            : 'Unable to save preferences.',
        )
      }
    } finally {
      lock.current = false

      if (!controller.current?.signal.aborted) {
        setBusy(false)
      }
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-violet-100 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-violet-50 p-3 text-[#7800B3]">
          <ShieldCheck size={22}/>
        </span>
        <div>
          <h3 className="font-semibold text-slate-900">
            Activity &amp; privacy
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Control who can see your activity on Allnova.
          </p>
        </div>
      </div>

      {values && (
        <div className="mt-5 divide-y divide-slate-100">
          <PreferenceToggle
            title="Show online status"
            description="Allow other learning members to see when you are online or away."
            checked={values.show_online_status}
            disabled={busy}
            onChange={() => void update({
              show_online_status: !values.show_online_status,
              show_last_seen: false,
            })}
          />
          <PreferenceToggle
            title="Show last seen"
            description="Allow other members to see when you were last active."
            checked={values.show_last_seen}
            disabled={busy || !values.show_online_status}
            onChange={() => void update({
              ...values,
              show_last_seen: !values.show_last_seen,
            })}
          />
          <div className="flex items-center gap-2 pt-4 text-xs text-slate-500">
            {values.show_online_status
              ? <Eye size={15}/>
              : <EyeOff size={15}/>}
            {values.show_online_status
              ? 'Your online status is visible.'
              : 'Your activity status is hidden across Allnova Learning.'}
          </div>
        </div>
      )}

      {!values && !error && (
        <p className="mt-4 text-sm text-slate-500">
          Loading privacy preferences...
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs text-rose-600">
          {error}
        </p>
      )}

      {saved && (
        <p role="status" className="mt-3 text-xs text-emerald-700">
          Your activity preferences have been saved.
        </p>
      )}
    </section>
  )
}

function PreferenceToggle({
  title, description, checked, disabled, onChange,
}: {
  title: string
  description: string
  checked: boolean
  disabled: boolean
  onChange: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        disabled={disabled}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
          checked ? 'bg-[#7800B3]' : 'bg-slate-300'
        }`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`} style={{ left: 0 }}/>
      </button>
    </div>
  )
}

import React, { useEffect, useState } from 'react'

import './allnova-loader.css'

const logo = '/allnova-loading-logo.png'

type Props = {
  inline?: boolean
  onRetry?: () => void
}

export function AllnovaLoader({
  inline = false,
  onRetry,
}: Props) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(
      () => setSlow(true), 15000
    )

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className={`an-loader ${inline ? 'an-inline' : 'an-full'}`}>
      <div className="an-content" role="status" aria-live="polite">

        <div className="an-stage">
          <div className="an-glow" aria-hidden="true" />
          <div className="an-orbit an-orbit-one" aria-hidden="true" />
          <div className="an-orbit an-orbit-two" aria-hidden="true" />
          <div className="an-orbit an-orbit-three" aria-hidden="true" />

          <img
            className="an-logo"
            src={logo}
            alt="Allnova"
          />
        </div>

        <div className="an-track" aria-hidden="true">
          <span />
        </div>

        <p className="an-message">
          {slow
            ? 'This is taking a little longer than expected.'
            : 'Preparing your experience...'}
        </p>
      </div>

      {slow && (
        <button
          type="button"
          className="an-retry"
          onClick={() => {
            setSlow(false)

            if (onRetry) {
              onRetry()
            } else {
              window.location.reload()
            }
          }}
        >
          Try again
        </button>
      )}
    </div>
  )
}

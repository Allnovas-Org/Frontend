import { useEffect, useRef, useState } from 'react'
import './learning-showcase.css'

const stages = [
  { title: 'Learn tech skills', detail: 'Structured learning paths', symbol: '01' },
  { title: 'Build real experience', detail: 'Practical projects', symbol: '02' },
  { title: 'Become job-ready', detail: 'Career readiness', symbol: '03' },
]

export function LearningShowcase() {
  const scene = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const element = scene.current
    if (!element) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    let frame = 0

    const move = (event: PointerEvent) => {
      if (reduced.matches || paused || event.pointerType !== 'mouse') return

      cancelAnimationFrame(frame)

      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - .5
        const y = (event.clientY - rect.top) / rect.height - .5

        element.style.setProperty('--scene-x', `${x * 22}px`)
        element.style.setProperty('--scene-y', `${y * 18}px`)
      })
    }

    const reset = () => {
      cancelAnimationFrame(frame)
      element.style.setProperty('--scene-x', '0px')
      element.style.setProperty('--scene-y', '0px')
    }

    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', reset)

    return () => {
      reset()
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
    }
  }, [paused])

  return (
    <div
      ref={scene}
      className={`an-showcase ${paused ? 'an-showcase-paused' : ''}`}
      aria-label="Illustrative Allnova learning experience"
    >
      <div className="an-scene-grid" aria-hidden="true" />
      <div className="an-scene-glow" aria-hidden="true" />
      <div className="an-orbit an-orbit-one" aria-hidden="true"><i /></div>
      <div className="an-orbit an-orbit-two" aria-hidden="true"><i /></div>

      <div className="an-showcase-brand">
        <span className="an-live-dot" />
        ALLNOVA LEARNING
      </div>

      <div className="an-scene-content">
        <div className="an-stage-stack">
          {stages.map((stage, index) => (
            <div
              className={`an-stage an-stage-${index}`}
              key={stage.symbol}
            >
              <span className="an-stage-number">{stage.symbol}</span>
              <div>
                <strong>{stage.title}</strong>
                <small>{stage.detail}</small>
              </div>
            </div>
          ))}
        </div>

        <div className="an-product-window">
          <div className="an-window-top">
            <div className="an-window-dots">
              <i /><i /><i />
            </div>
            <span>Learning experience</span>
          </div>

          <div className="an-window-body">
            <span className="an-window-eyebrow">YOUR LEARNING JOURNEY</span>
            <h3>Build your future.</h3>

            <div className="an-progress-label">
              <span>Skill development</span>
              <span>Progress</span>
            </div>

            <div className="an-skill-track">
              <div />
            </div>

            <div className="an-chart" aria-hidden="true">
              {[32, 48, 40, 65, 54, 82, 70, 96].map((height, i) => (
                <div
                  key={i}
                  style={{
                    height: `${height}%`,
                    animationDelay: `${i * -.23}s`,
                  }}
                />
              ))}
            </div>

            <div className="an-window-bottom">
              <span>Learn</span>
              <span>Practice</span>
              <span>Grow</span>
            </div>
          </div>
        </div>

        <div className="an-outcome-stack">
          <div className="an-outcome an-outcome-first">
            <span className="an-outcome-icon">✓</span>
            <strong>Skills mastered</strong>
            <small>Track your progress</small>
          </div>

          <div className="an-outcome an-outcome-second">
            <span className="an-outcome-icon">◇</span>
            <strong>Project portfolio</strong>
            <small>Showcase your work</small>
          </div>

          <div className="an-outcome an-outcome-third">
            <span className="an-outcome-icon">✦</span>
            <strong>Career readiness</strong>
            <small>Your next chapter</small>
          </div>
        </div>
      </div>

      <div className="an-showcase-footer">
        <span>Illustrative learning experience</span>
        <button
          type="button"
          onClick={() => setPaused(value => !value)}
          aria-pressed={paused}
        >
          {paused ? 'Play motion' : 'Pause motion'}
        </button>
      </div>
    </div>
  )
}

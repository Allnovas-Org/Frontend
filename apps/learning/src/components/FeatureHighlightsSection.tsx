import type { Feature } from '../types/landing.ts'
import './landing-feature-redesign.css'

type FeatureHighlightsSectionProps = {
  features: readonly Feature[]
  title?: string
  description?: string
  twoColumn?: boolean
  threeColumn?: boolean
  fullBleed?: boolean
  paddingClassName?: string
}

function FeatureVisual({ index }: { index: number }) {
  return (
    <div className="af-visual" aria-hidden="true">
      {index === 0 ? (
        <svg viewBox="0 0 320 110" className="af-chart">
          {[20, 45, 70, 95].map(y => (
            <path key={y} d={`M0 ${y} H320`}
              stroke="currentColor" opacity=".09"
              strokeDasharray="5 6" />
          ))}
          <path d="M0 95 C40 95 45 68 80 72 S130 82 165 45 S210 60 245 27 S290 35 320 5 V110 H0Z"
            fill="currentColor" opacity=".08" />
          <path className="af-chart-line"
            d="M0 95 C40 95 45 68 80 72 S130 82 165 45 S210 60 245 27 S290 35 320 5"
            fill="none" stroke="currentColor"
            strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : index === 1 ? (
        <div className="af-code">
          <span>&lt;</span>
          <span>/</span>
          <span>&gt;</span>
          <i>✓</i>
        </div>
      ) : index === 2 ? (
        <div className="af-payment">
          <span>50%</span>
          <span>50%</span>
        </div>
      ) : index === 3 ? (
        <div className="af-community">
          {[0, 1, 2].map(n => (
            <div key={n} className="af-person">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="13" r="6"
                  fill="currentColor" />
                <path d="M9 32v-3a11 11 0 0 1 22 0v3"
                  fill="currentColor" />
              </svg>
            </div>
          ))}
        </div>
      ) : (
        <div className="af-portfolio">
          {[0, 1, 2].map(n => (
            <div key={n}>
              <span />
              <i />
              <i />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function FeatureHighlightsSection({
  features,
  title = 'Feature Highlights',
  description = 'Every tool and feature designed to accelerate your journey from learner to professional',
  twoColumn = false,
  threeColumn = false,
}: FeatureHighlightsSectionProps) {
  const layout = twoColumn
    ? 'af-two'
    : threeColumn
      ? 'af-three'
      : features.length === 5
        ? 'af-bento'
        : 'af-three'

  return (
    <section className="af-section">
      <header className="af-heading">
        <span className="af-heading-mark" aria-hidden="true" />
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>

      <div className={`af-grid ${layout}`}>
        {features.map((feature, index) => (
          <article key={feature.id}
            className={`af-card af-card-${index}`}
            style={{ animationDelay: `${index * 100}ms` }}>
            <div className="af-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <FeatureVisual index={index} />
          </article>
        ))}
      </div>
    </section>
  )
}

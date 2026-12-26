import './loading-skeleton.css'

type SkeletonKind =
  | 'cards'
  | 'table'
  | 'stats'
  | 'feed'
  | 'profile'
  | 'messages'
  | 'detail'
  | 'compact'

type Props = {
  kind?: SkeletonKind
  label?: string
  count?: number
}

function Line({ width = '100%' }: { width?: string }) {
  return (
    <div
      className="als-shimmer als-line"
      style={{ width }}
    />
  )
}

export function LoadingSkeleton({
  kind = 'detail',
  label = 'Loading content',
  count,
}: Props) {
  const total = count ?? (
    kind === 'cards' ? 3 :
    kind === 'stats' ? 3 :
    kind === 'compact' ? 1 :
    kind === 'feed' ? 2 :
    kind === 'profile' ? 1 :
    kind === 'detail' ? 1 : 5
  )

  return (
    <div
      className={`als-root als-${kind}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="als-sr-only">{label}</span>

      <div className="als-grid" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <div className="als-item" key={index}>

            {kind === 'cards' && (
              <>
                <div className="als-shimmer als-cover" />
                <Line width="85%" />
                <Line width="62%" />
                <div className="als-between">
                  <div className="als-shimmer als-pill" />
                  <div className="als-shimmer als-pill" />
                </div>
              </>
            )}

            {(kind === 'table' || kind === 'messages') && (
              <div className="als-person">
                <div className="als-shimmer als-avatar" />
                <div className="als-grow">
                  <Line width="70%" />
                  <Line width="45%" />
                </div>
                <div className="als-shimmer als-pill" />
              </div>
            )}

            {kind === 'stats' && (
              <>
                <Line width="60%" />
                <div className="als-shimmer als-number" />
                <Line width="45%" />
              </>
            )}

            {kind === 'feed' && (
              <>
                <div className="als-person">
                  <div className="als-shimmer als-avatar" />
                  <div className="als-grow">
                    <Line width="45%" />
                    <Line width="25%" />
                  </div>
                </div>
                <Line />
                <Line width="90%" />
                <Line width="65%" />
                <div className="als-between">
                  <div className="als-shimmer als-pill" />
                  <div className="als-shimmer als-pill" />
                </div>
              </>
            )}

            {kind === 'profile' && (
              <>
                <div className="als-person">
                  <div className="als-shimmer als-avatar als-large-avatar" />
                  <div className="als-grow">
                    <Line width="50%" />
                    <Line width="35%" />
                  </div>
                </div>
                <div className="als-fields">
                  {Array.from({ length: 6 }, (_, field) => (
                    <div key={field}>
                      <Line width="40%" />
                      <div className="als-shimmer als-input" />
                    </div>
                  ))}
                </div>
              </>
            )}

            {kind === 'detail' && (
              <>
                <Line width="45%" />
                <Line />
                <Line width="90%" />
                <Line width="65%" />
                <div className="als-shimmer als-detail-block" />
              </>
            )}

            {kind === 'compact' && (
              <>
                <Line width="75%" />
                <Line width="45%" />
              </>
            )}

          </div>
        ))}
      </div>
    </div>
  )
}

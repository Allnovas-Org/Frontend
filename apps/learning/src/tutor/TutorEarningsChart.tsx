import AllnovaPremiumSelect from "../../../../shared/ui/PremiumSelect";
import { useState } from 'react'
import { BarChart3, TrendingUp, CalendarDays } from 'lucide-react'
import type { TutorMonthlyEarnings } from '../shared/api/tutorFinances'
import { formatMinor } from '../shared/api/studentPayments'

type Metric = 'earnings_minor' | 'gross_sales_minor' | 'commission_minor'
type Period = 3 | 6 | 12

const metricOptions: { value: Metric; label: string }[] = [
  { value: 'earnings_minor', label: 'Net earnings' },
  { value: 'gross_sales_minor', label: 'Gross sales' },
  { value: 'commission_minor', label: 'Commission' },
]

function monthLabel(month: string, full = false) {
  return new Date(month + '-01T00:00:00Z').toLocaleDateString('en-NG', {
    month: full ? 'long' : 'short',
    ...(full ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
}

function compactMoney(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value / 100)
}

export default function TutorEarningsChart({
  history,
  loading,
  error,
}: {
  history?: TutorMonthlyEarnings[]
  loading: boolean
  error: boolean
}) {
  const [period, setPeriod] = useState<Period>(12)
  const [metric, setMetric] = useState<Metric>('earnings_minor')
  const [selected, setSelected] = useState<string | null>(null)

  const available = (history ?? [])
    .filter(item =>
      /^\d{4}-(0[1-9]|1[0-2])$/.test(item.month) &&
      metricOptions.every(option =>
        Number.isFinite(item[option.value]) &&
        item[option.value] >= 0
      )
    )
    .sort((a, b) => a.month.localeCompare(b.month))

  const visible = available.slice(-period)
  const active = visible.find(item => item.month === selected)
    ?? visible[visible.length - 1]

  const total = visible.reduce((sum, item) => sum + item[metric], 0)
  const maximum = Math.max(100, ...visible.map(item => item[metric]))
  const ceiling = Math.ceil(maximum / Math.pow(10, Math.floor(Math.log10(maximum))))
    * Math.pow(10, Math.floor(Math.log10(maximum)))

  const label = metricOptions.find(item => item.value === metric)?.label

  return (
    <div className="td-history">
      <div className="td-history-heading">
        <div>
          <div className="td-history-kicker">
            <TrendingUp size={15} /> FINANCIAL ANALYTICS
          </div>
          <h3>Earnings performance</h3>
          <p>Monthly activity from verified transactions.</p>
        </div>
        <div className="td-history-periods" aria-label="Chart period">
          {([3, 6, 12] as Period[]).map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => {
                setPeriod(value)
                setSelected(null)
              }}
            >
              {value}M
            </button>
          ))}
        </div>
      </div>

      {visible.length > 0 && active ? (
        <>
          <div className="td-history-summary">
            <div>
              <span>{label} · Last {period} months</span>
              <strong>{formatMinor(total)}</strong>
            </div>
            <AllnovaPremiumSelect
              aria-label="Financial chart metric"
              value={metric}
              onChange={event => setMetric(event.target.value as Metric)}
            >
              {metricOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </AllnovaPremiumSelect>
          </div>

          <div className="td-history-scroll">
            <div className="td-history-plot">
              <div className="td-history-axis" aria-hidden="true">
                {[1, .75, .5, .25, 0].map(tick => (
                  <span key={tick}>{compactMoney(ceiling * tick)}</span>
                ))}
              </div>
              <div className="td-history-columns">
                <div className="td-history-grid" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map(line => <i key={line} />)}
                </div>
                {visible.map(item => (
                  <button
                    key={item.month}
                    type="button"
                    className="td-history-column"
                    aria-pressed={active.month === item.month}
                    aria-label={`${monthLabel(item.month, true)}: ${formatMinor(item[metric])}`}
                    onClick={() => setSelected(item.month)}
                    onFocus={() => setSelected(item.month)}
                    onMouseEnter={() => setSelected(item.month)}
                  >
                    <span className="td-history-track">
                      <span
                        className="td-history-bar"
                        style={{
                          height: item[metric] / ceiling * 100 + '%',
                          minHeight: item[metric] > 0 ? 4 : 0,
                        }}
                      />
                    </span>
                    <small>{monthLabel(item.month)}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="td-history-detail">
            <div className="td-history-month">
              <CalendarDays size={18} />
              <div>
                <strong>{monthLabel(active.month, true)}</strong>
                <span>{active.transaction_count} verified transactions</span>
              </div>
            </div>
            <div>
              <span>Gross sales</span>
              <strong>{formatMinor(active.gross_sales_minor)}</strong>
            </div>
            <div>
              <span>Commission</span>
              <strong>{formatMinor(active.commission_minor)}</strong>
            </div>
            <div>
              <span>Net earnings</span>
              <strong>{formatMinor(active.earnings_minor)}</strong>
            </div>
          </div>

          {visible.every(item => item.transaction_count === 0) && (
            <p className="td-history-note">
              No verified transactions in this period. Earnings will
              appear automatically when transactions are recorded.
            </p>
          )}
        </>
      ) : (
        <div className="td-history-empty" role="status">
          <BarChart3 size={30} />
          <strong>
            {error
              ? 'Historical earnings unavailable'
              : loading
                ? 'Loading earnings history...'
                : 'Monthly history unavailable'}
          </strong>
          <p>Verified monthly earnings will appear here.</p>
        </div>
      )}
    </div>
  )
}

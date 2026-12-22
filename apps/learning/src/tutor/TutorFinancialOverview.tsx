import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Wallet, ArrowUpRight, ArrowRight,
  CalendarDays, ShoppingBag, RefreshCw,
} from 'lucide-react'
import {
  tutorFinancesApi,
  type TutorEarnings,
  type TutorTransaction,
} from '../shared/api/tutorFinances'
import { formatMinor } from '../shared/api/studentPayments'

export default function TutorFinancialOverview() {
  const [earnings, setEarnings] =
    useState<TutorEarnings | null>(null)

  const [transactions, setTransactions] =
    useState<TutorTransaction[] | null>(null)

  const [hasMore, setHasMore] = useState(false)
  const [summaryError, setSummaryError] = useState(false)
  const [transactionError, setTransactionError] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setEarnings(null)
    setTransactions(null)
    setSummaryError(false)
    setTransactionError(false)
    setHasMore(false)

    tutorFinancesApi.earnings(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setEarnings(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setSummaryError(true)
      })

    tutorFinancesApi.transactions(1, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setTransactions(data.results)
          setHasMore(Boolean(data.next))
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setTransactionError(true)
      })

    return () => controller.abort()
  }, [revision])

  const money = (amount?: number) =>
    typeof amount === 'number' && Number.isFinite(amount)
      ? formatMinor(amount)
      : '—'

  const testMode =
    earnings?.environment?.toLowerCase() === 'test'

  const recent = (transactions ?? []).slice(0, 7).reverse()

  const maximum = Math.max(
    1,
    ...recent.map(record => record.earnings_minor)
  )

  const metrics = [
    {
      label: 'Total earnings',
      value: money(earnings?.total_earnings_minor),
      icon: ArrowUpRight,
      tone: 'purple',
    },
    {
      label: 'This month',
      value: money(earnings?.monthly_earnings_minor),
      icon: CalendarDays,
      tone: 'green',
    },
    {
      label: 'Withdrawable balance',
      value: money(earnings?.withdrawable_minor),
      icon: Wallet,
      tone: 'blue',
    },
    {
      label: 'Completed purchases',
      value: earnings
        ? earnings.completed_purchase_count.toLocaleString()
        : '—',
      icon: ShoppingBag,
      tone: 'amber',
    },
  ]

  return (
    <section className="td-financial td-enter">
      <div className="td-section-heading">
        <div>
          <h2>Financial overview</h2>
          <p>Track your course sales and earnings.</p>
        </div>
        <Link to="/tutor/earnings" className="td-fin-link">
          View earnings <ArrowRight size={15} />
        </Link>
      </div>

      {earnings && (
        <div className="td-fin-environment">
          <span className="td-fin-dot" />
          {testMode
            ? 'Test mode · Earnings are not real payouts'
            : 'Payment environment: ' + earnings.environment}
          {!earnings.withdrawals_enabled && ' · Withdrawals disabled'}
        </div>
      )}

      <div className="td-fin-metrics">
        {metrics.map(item => (
          <article key={item.label} className="td-fin-metric">
            <span className={'td-fin-icon td-fin-' + item.tone}>
              <item.icon size={19} />
            </span>
            <p>{item.label}</p>
            <strong>{item.value}</strong>
          </article>
        ))}
      </div>

      {!earnings && !summaryError && (
        <p role="status" className="td-fin-note">
          Loading financial summary...
        </p>
      )}

      {(summaryError || transactionError) && (
        <div role="alert" className="td-fin-error">
          <span>
            {summaryError && 'Earnings unavailable. '}
            {transactionError && 'Transactions unavailable.'}
          </span>
          <button type="button"
            onClick={() => setRevision(value => value + 1)}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <div className="td-fin-bottom">
        <div className="td-fin-chart">
          <h3>Recent transaction earnings</h3>
          <p>Your share of the latest seven transactions.</p>

          {recent.length > 0 ? (
            <div className="td-fin-bars">
              {recent.map(record => (
                <div key={record.id} className="td-fin-bar-column">
                  <span>{money(record.earnings_minor)}</span>
                  <div className="td-fin-bar-track">
                    <div className="td-fin-bar"
                      style={{
                        height: Math.max(
                          0,
                          record.earnings_minor / maximum * 100
                        ) + '%',
                      }}
                    />
                  </div>
                  <small>
                    {new Date(record.verified_at)
                      .toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        timeZone: 'UTC',
                      })}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <div className="td-fin-empty">
              <Wallet size={27} />
              <strong>
                {transactionError
                  ? 'Transaction history unavailable'
                  : transactions
                    ? 'No transactions yet'
                    : 'Loading transactions...'}
              </strong>
              {transactions && (
                <p>Course earnings will appear here.</p>
              )}
            </div>
          )}

          <Link to="/tutor/earnings" className="td-fin-link">
            {hasMore || (transactions?.length ?? 0) > 7
              ? 'View complete transaction history'
              : 'View transactions'}
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="td-fin-breakdown">
          <h3>Earnings breakdown</h3>
          {[
            ['Gross course sales', earnings?.gross_sales_minor],
            ['Platform commission', earnings?.commission_minor],
            ['Your earnings', earnings?.total_earnings_minor],
          ].map(([label, amount]) => (
            <div key={String(label)} className="td-fin-line">
              <span>{label}</span>
              <strong>
                {money(typeof amount === 'number' ? amount : undefined)}
              </strong>
            </div>
          ))}

          <Link to="/tutor/withdrawals" className="td-fin-withdraw">
            Manage withdrawals <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}

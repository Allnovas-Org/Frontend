import { Check, X, Laptop, Layers } from 'lucide-react'
import type { ComparisonItem } from '../types/landing.ts'
import './landing-feature-redesign.css'

type WhyAllnovaSectionProps = {
  regularAppItems: readonly ComparisonItem[]
  allnovaItems: readonly ComparisonItem[]
}

function ComparisonCard({
  title,
  items,
  positive,
}: {
  title: string
  items: readonly ComparisonItem[]
  positive: boolean
}) {
  return (
    <article className={`ac-card ${positive ? 'ac-positive' : 'ac-regular'}`}>
      <div className="ac-illustration" aria-hidden="true">
        {positive ? (
          <div className="ac-product">
            <div className="ac-product-top">
              <i /><i /><i />
            </div>
            <div className="ac-product-body">
              <Layers size={38} strokeWidth={1.5} />
              <div className="ac-product-bars">
                <span /><span /><span />
              </div>
            </div>
            <div className="ac-floating-check">
              <Check size={24} />
            </div>
          </div>
        ) : (
          <Laptop size={80} strokeWidth={1} />
        )}
      </div>

      <h3>{title}</h3>

      <ul>
        {items.map(item => (
          <li key={item.text}>
            <span className="ac-status" aria-hidden="true">
              {positive ? <Check size={17} /> : <X size={17} />}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

export function WhyAllnovaSection({
  regularAppItems,
  allnovaItems,
}: WhyAllnovaSectionProps) {
  return (
    <section className="ac-section">
      <header className="af-heading">
        <span className="af-heading-mark" aria-hidden="true" />
        <h2>Why Allnova is different</h2>
        <p>See how we compare to typical learning platforms.</p>
      </header>

      <div className="ac-grid">
        <ComparisonCard
          title="Regular Learning App"
          items={regularAppItems}
          positive={false}
        />
        <ComparisonCard
          title="Allnova Learning App"
          items={allnovaItems}
          positive
        />
      </div>
    </section>
  )
}

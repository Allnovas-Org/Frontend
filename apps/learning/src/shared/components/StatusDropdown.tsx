import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, ListFilter } from 'lucide-react'
import './status-dropdown.css'

type Props = {
  value: string
  options: string[]
  onChange: (value: string) => void
}

const colors: Record<string, string> = {
  All: '#95899f',
  Published: '#16a374',
  'Under Review': '#d99a24',
  Draft: '#8b5ac4',
  'Corrections Required': '#e58b36',
  Rejected: '#dc5364',
  Archived: '#94a3b8',
}

export function StatusDropdown({
  value,
  options,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return

    const buttons = menu.current?.querySelectorAll('button')
    const selected = options.indexOf(value)

    buttons?.[Math.max(0, selected)]?.focus()

    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', outside)

    return () => {
      document.removeEventListener('pointerdown', outside)
    }
  }, [open, options, value])

  return (
    <div
      className="asdd-root"
      ref={root}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={`asdd-trigger ${open ? 'asdd-open' : ''}`}
        aria-label={`Publication status: ${value}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(current => !current)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <ListFilter size={15} className="asdd-filter-icon"/>
        <span>{value === 'All' ? 'All statuses' : value}</span>
        <ChevronDown size={15} className="asdd-chevron"/>
      </button>

      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label="Publication status"
          className="asdd-menu"
          onKeyDown={event => {
            const buttons = Array.from(
              menu.current?.querySelectorAll('button') || []
            )
            const index = buttons.indexOf(
              document.activeElement as HTMLButtonElement
            )

            let next = index

            if (event.key === 'ArrowDown') {
              next = (index + 1) % buttons.length
            } else if (event.key === 'ArrowUp') {
              next = (index - 1 + buttons.length) % buttons.length
            } else if (event.key === 'Home') {
              next = 0
            } else if (event.key === 'End') {
              next = buttons.length - 1
            } else {
              return
            }

            event.preventDefault()
            buttons[next]?.focus()
          }}
        >
          <div className="asdd-heading">
            Publication status
          </div>

          {options.map(option => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={value === option}
              className={`asdd-option ${value === option ? 'asdd-selected' : ''}`}
              onClick={() => {
                onChange(option)
                setOpen(false)
                trigger.current?.focus()
              }}
            >
              <span
                className="asdd-dot"
                style={{ backgroundColor: colors[option] || '#95899f' }}
              />
              <span className="asdd-label">
                {option === 'All' ? 'All statuses' : option}
              </span>
              {value === option && <Check size={15}/>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

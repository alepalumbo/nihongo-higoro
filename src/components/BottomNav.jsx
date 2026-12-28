import { useState } from 'react'
import { TABS } from './Tabs.jsx'

const MAIN = TABS.filter((t) => t.main)
const MORE = TABS.filter((t) => !t.main)

// Fixed bottom navigation for mobile (hidden on sm+ where top tabs show):
// the main sections plus "Altro", which opens the remaining ones.
export default function BottomNav({ active, onChange }) {
  const [open, setOpen] = useState(false)
  const go = (id) => {
    setOpen(false)
    onChange(id)
  }
  const inMore = MORE.find((t) => t.id === active)

  return (
    <div className="sm:hidden">
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50" onClick={() => setOpen(false)}>
          <ul
            className="toast-in absolute inset-x-3 bottom-24 grid grid-cols-2 gap-2 rounded-2xl bg-elevated p-3 shadow-soft ring-1 ring-line"
            onClick={(e) => e.stopPropagation()}
          >
            {MORE.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => go(t.id)}
                  aria-current={active === t.id ? 'page' : undefined}
                  className={[
                    'tap flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold',
                    active === t.id ? 'bg-accent-soft text-accent-600' : 'text-txt',
                  ].join(' ')}
                >
                  <span className="font-jp text-xl font-bold leading-none" aria-hidden>
                    {t.icon}
                  </span>
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Navigazione principale"
      >
        <ul className="mx-auto flex max-w-3xl items-stretch justify-around">
          {MAIN.map((it) => (
            <Item key={it.id} item={it} on={active === it.id} onClick={() => go(it.id)} />
          ))}
          <Item
            item={inMore || { label: 'Altro', icon: '⋯' }}
            on={open || !!inMore}
            expanded={open}
            onClick={() => setOpen((o) => !o)}
          />
        </ul>
      </nav>
    </div>
  )
}

function Item({ item, on, expanded, onClick }) {
  return (
    <li className="flex-1">
      <button
        onClick={onClick}
        aria-label={expanded === undefined ? item.label : `Altre sezioni (${item.label})`}
        aria-expanded={expanded}
        aria-current={on && expanded === undefined ? 'page' : undefined}
        className={[
          'tap flex w-full flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition',
          on ? 'text-accent-600' : 'text-muted hover:text-accent-500',
        ].join(' ')}
      >
        <span className="font-jp text-xl font-bold leading-none" aria-hidden>
          {item.icon}
        </span>
        {item.label}
        <span
          className={['mt-0.5 h-0.5 w-6 rounded-full transition-colors', on ? 'bg-accent-600' : 'bg-transparent'].join(' ')}
          aria-hidden
        />
      </button>
    </li>
  )
}

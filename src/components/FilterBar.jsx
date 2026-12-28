import { lastLessons } from '../lib/filters.js'
import { cleanTitle } from '../lib/merge.js'
import MultiSelect from './MultiSelect.jsx'

// Study filter shared by Oggi, Flashcard, Quiz and the verb gym.
//   lessons: [{ num, title, count }]   showKind: false where it makes no sense
export default function FilterBar({ filters, onChange, lessons, showKind = true, children }) {
  const all = lessons.map((l) => l.num)
  const last = lastLessons(all)
  const selected = filters.lessons ?? all
  const isLast = filters.lessons?.length === last.length && last.every((n) => filters.lessons.includes(n))
  const setKind = (kind) => onChange({ kind: filters.kind === kind ? 'all' : kind })

  return (
    <div className="mb-5 space-y-3">
      <div className={children ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : ''}>
        <MultiSelect
          label="Lezioni"
          options={lessons.map((l) => ({ value: l.num, label: `${l.num ? cleanTitle(l.title) : 'Senza lezione'} (${l.count})` }))}
          selected={selected}
          onChange={(v) => onChange({ lessons: v.length === all.length ? null : v })}
          allLabel="Tutte le lezioni"
        />
        {children}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtri rapidi">
        {last.length > 0 && last.length < all.length && (
          <Chip on={isLast} onClick={() => onChange({ lessons: isLast ? null : last })}>
            Ultime {last.length} lezioni
          </Chip>
        )}
        <Chip on={filters.errorsOnly} onClick={() => onChange({ errorsOnly: !filters.errorsOnly })}>
          Solo i miei errori
        </Chip>
        {showKind && (
          <>
            <Chip on={filters.kind === 'kanji'} onClick={() => setKind('kanji')}>
              Solo kanji
            </Chip>
            <Chip on={filters.kind === 'verbo'} onClick={() => setKind('verbo')}>
              Solo verbi
            </Chip>
          </>
        )}
      </div>
    </div>
  )
}

function Chip({ on, onClick, children }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={[
        'min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition',
        on ? 'bg-accent-600 text-white ring-accent-600' : 'bg-surface text-muted ring-line hover:text-txt',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

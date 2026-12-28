import { useMemo, useState } from 'react'
import { PHRASES, searchPhrases, TRAVEL_CATEGORIES } from '../../lib/travel.js'
import Ruby from '../Ruby.jsx'
import Empty from '../ui/Empty.jsx'

// Phrasebook: Japanese with furigana, romaji and Italian. Works offline.
export default function TravelTab() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const found = useMemo(() => searchPhrases(PHRASES, query, category), [query, category])
  const groups = TRAVEL_CATEGORIES.map((c) => ({ ...c, items: found.filter((p) => p.cat === c.id) })).filter((g) => g.items.length)

  return (
    <div className="tab-enter space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cerca in italiano, romaji o giapponese…"
        aria-label="Cerca una frase"
        className="w-full rounded-xl bg-surface px-4 py-3 text-base text-txt shadow-soft ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-accent-400"
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria">
        {[{ id: 'all', label: 'Tutte', icon: '🗾' }, ...TRAVEL_CATEGORIES].map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            aria-pressed={category === c.id}
            className={[
              'min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition',
              category === c.id ? 'bg-accent-600 text-white ring-accent-600' : 'bg-surface text-muted ring-line hover:text-txt',
            ].join(' ')}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {!groups.length && <Empty icon="🔍" title="Nessuna frase trovata" hint="Prova un'altra parola o togli il filtro." />}
      {groups.map((g) => (
        <section key={g.id} className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-line">
          <h2 className="mb-1 font-semibold text-txt">
            {g.icon} {g.label}
          </h2>
          <ul className="divide-y divide-line">
            {g.items.map((p) => (
              <li key={p.id} className="py-3">
                <p className="text-xl font-semibold leading-loose text-txt">
                  <Ruby text={p.jp} />
                </p>
                <p className="text-sm text-muted">{p.romaji}</p>
                <p className="mt-0.5 text-sm text-txt">{p.it}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

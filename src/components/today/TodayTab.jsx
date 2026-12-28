import { useEffect, useMemo, useState } from 'react'
import { buildQueue, GRADES, intervalLabel, previewIntervals } from '../../lib/srs.js'
import { cleanTitle } from '../../lib/merge.js'
import { dayKey } from '../../lib/stats.js'
import Flashcard from '../flashcards/Flashcard.jsx'
import Empty from '../ui/Empty.jsx'
import Segmented from '../ui/Segmented.jsx'

const GRADE_STYLE = {
  again: 'bg-red-600 hover:bg-red-700',
  hard: 'bg-amber-700 hover:bg-amber-800',
  good: 'bg-green-700 hover:bg-green-800',
  easy: 'bg-blue-600 hover:bg-blue-700',
}
const AGAIN_GAP = 5 // a "Di nuovo" card comes back after this many others

// "Oggi": today's spaced-repetition session. `cards` is the filtered deck.
export default function TodayTab({ cards, filterBar, progress, furigana, onGrade, onPrefs }) {
  const { srs, newLog, prefs } = progress
  const today = dayKey()
  const { due, fresh, freshTotal } = useMemo(
    () => buildQueue(cards, srs, { today, newLimit: prefs.newLimit, introduced: newLog[today] || 0 }),
    [cards, srs, newLog, prefs.newLimit, today],
  )

  // The running session is a fixed list of cards; grading only moves along it.
  const [session, setSession] = useState(null) // { queue, done, again }
  const [flipped, setFlipped] = useState(false)
  useEffect(() => setSession(null), [cards])

  const start = (list) => {
    setFlipped(false)
    setSession({ queue: list, done: 0, again: 0 })
  }
  const card = session?.queue[0]

  const grade = (g) => {
    if (!card || !flipped) return
    onGrade(card, g)
    setFlipped(false)
    setSession(({ queue, done, again }) => {
      const rest = queue.slice(1)
      if (g !== 'again') return { queue: rest, done: done + 1, again }
      rest.splice(Math.min(AGAIN_GAP, rest.length), 0, card)
      return { queue: rest, done, again: again + 1 }
    })
  }

  useEffect(() => {
    if (!card) return
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea, button')) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (GRADES[e.key - 1]) grade(GRADES[e.key - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (card) {
    const next = previewIntervals(srs[card.key])
    const total = session.done + session.queue.length
    return (
      <div className="tab-enter space-y-5">
        <div>
          <div className="mb-1 flex items-center justify-between text-sm text-muted">
            <span>
              {session.done} / {total} · {srs[card.key] ? 'ripasso' : 'nuova'} · {cleanTitle(card.lesson).split(' —')[0]}
            </span>
            <button onClick={() => setSession(null)} className="tap font-medium text-accent-600 hover:underline">
              Termina
            </button>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${(session.done / total) * 100}%` }} />
          </div>
        </div>

        <Flashcard
          key={`${session.done}-${session.again}-${card.key}`}
          card={card}
          flipped={flipped}
          mode={prefs.direction}
          furigana={furigana}
          onFlip={() => setFlipped((f) => !f)}
        />

        {flipped ? (
          <div className="grid grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <button
                key={g.id}
                onClick={() => grade(g.id)}
                className={['tap rounded-xl px-1 py-2.5 text-sm font-semibold text-white shadow-soft transition active:scale-95', GRADE_STYLE[g.id]].join(' ')}
              >
                {g.label}
                <span className="block text-[11px] font-medium">{intervalLabel(next[g.id])}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={() => setFlipped(true)}
            className="tap w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700"
          >
            Mostra risposta
          </button>
        )}
      </div>
    )
  }

  const count = due.length + fresh.length
  return (
    <div className="tab-enter space-y-4">
      {filterBar}
      {session && (
        <p role="status" className="rounded-2xl bg-green-600/10 p-4 text-sm font-medium text-txt ring-1 ring-green-600/40">
          Sessione finita: {session.done} schede ripassate{session.again > 0 && `, ${session.again} da rivedere`}. お疲れさま！
        </p>
      )}

      {!cards.length ? (
        <Empty icon="📅" title="Nessuna scheda da ripassare" hint="Sincronizza o carica il CSV, oppure allarga i filtri." />
      ) : (
        <section className="rounded-3xl bg-surface p-6 text-center shadow-soft ring-1 ring-line">
          <div className="flex justify-center gap-10">
            <Count value={due.length} label="da ripassare" />
            <Count value={fresh.length} label="nuove" />
          </div>
          <button
            onClick={() => start([...due, ...fresh])}
            disabled={!count}
            className="tap mt-6 w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {count ? `Inizia (${count})` : 'Per oggi hai finito ✓'}
          </button>
          {!count && freshTotal > 0 && (
            <button
              onClick={() => start(buildQueue(cards, srs, { today, newLimit: 10 }).fresh)}
              className="tap mt-2 text-sm font-medium text-accent-600 hover:underline"
            >
              Studia altre 10 schede nuove
            </button>
          )}
          <p className="mt-3 text-xs text-muted">
            {freshTotal} schede mai studiate con questi filtri
          </p>
        </section>
      )}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-line">
        <label className="flex items-center gap-3 text-sm text-txt">
          Schede nuove al giorno
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="200"
            value={prefs.newLimit}
            onChange={(e) => onPrefs({ newLimit: Math.max(0, Math.min(200, Math.round(+e.target.value) || 0)) })}
            className="tap w-20 rounded-lg bg-bg px-3 text-center text-txt ring-1 ring-line focus:outline-none focus:ring-accent-400"
          />
        </label>
        <Segmented
          label="Direzione"
          value={prefs.direction}
          onChange={(direction) => onPrefs({ direction })}
          options={[
            { id: 'jp-it', label: 'JP → IT' },
            { id: 'it-jp', label: 'IT → JP' },
          ]}
        />
      </section>
    </div>
  )
}

function Count({ value, label }) {
  return (
    <div>
      <div className="text-4xl font-bold text-txt">{value}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  )
}

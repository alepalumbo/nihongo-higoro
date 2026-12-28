import { useMemo, useRef } from 'react'
import { topicStyle } from '../../lib/topics.js'
import { deckProgress, STREAK_MIN, last7, normalizeStats, pct, todaySummary } from '../../lib/stats.js'
import { LEARNED_DAYS } from '../../lib/srs.js'

const KANJI_TARGET = 300 // roughly what the JLPT N4 asks for

export default function StatsPanel({ cards, stats: rawStats, progress, onExport, onImport }) {
  const deck = useMemo(() => deckProgress(cards, progress, LEARNED_DAYS), [cards, progress])
  const stats = normalizeStats(rawStats)
  const today = todaySummary(stats)
  const week = last7(stats.studiedDates)
  const weekMax = Math.max(STREAK_MIN, ...week.map((d) => d.count))

  // Cards per topic in the deck.
  const byTopic = {}
  for (const c of cards) byTopic[c.topic || 'altro'] = (byTopic[c.topic || 'altro'] || 0) + 1
  const topics = Object.entries(byTopic).sort((a, b) => b[1] - a[1])
  const topicMax = Math.max(1, ...topics.map(([, n]) => n))

  // Top 5 topics by number of mistakes.
  const errors = Object.entries(stats.topicErrors)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const errMax = Math.max(1, ...errors.map(([, n]) => n))

  const items = [
    { label: 'Carte nel mazzo', value: cards.length, jp: '単語' },
    { label: 'Schede viste', value: deck.seen, jp: '見た' },
    { label: `Imparate (≥${LEARNED_DAYS} giorni)`, value: deck.learned, jp: '覚えた' },
    { label: 'Sessioni di studio', value: stats.sessions, jp: '回数' },
    { label: `Serie (≥${STREAK_MIN}/giorno)`, value: `${today.streak}🔥`, jp: '連続' },
    { label: 'Studiate oggi', value: today.seen, jp: '今日' },
    { label: 'Corrette oggi', value: today.seen ? `${today.rate}%` : '—', jp: '今日の正解' },
    { label: 'Corrette in totale', value: stats.seen ? `${pct(stats.correct, stats.seen)}%` : '—', jp: '正解率' },
  ]

  return (
    <div className="tab-enter space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((it) => (
          <div key={it.label} className="rounded-2xl bg-surface p-4 text-center shadow-soft ring-1 ring-line">
            <div className="font-jp text-xs text-accent-400">{it.jp}</div>
            <div className="mt-1 text-3xl font-bold text-txt">{it.value}</div>
            <div className="mt-1 text-xs text-muted">{it.label}</div>
          </div>
        ))}
      </div>

      {/* 7-day study bar chart; bars that reached the daily goal are solid */}
      <Card title="Studiate negli ultimi 7 giorni" note={`obiettivo serie: ${STREAK_MIN}/giorno`}>
        <div className="relative flex items-end justify-between gap-2" style={{ height: 104 }}>
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-accent-400/60"
            style={{ bottom: 20 + (STREAK_MIN / weekMax) * 72 }}
            aria-hidden
          />
          {week.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-semibold text-muted">{d.count || ''}</span>
              <div
                className="w-full rounded-t-md bg-accent-500 transition-all duration-500"
                style={{
                  height: `${(d.count / weekMax) * 72}px`,
                  minHeight: d.count ? 4 : 2,
                  opacity: d.count >= STREAK_MIN ? 1 : d.count ? 0.45 : 0.2,
                }}
                title={`${d.key}: ${d.count}`}
              />
              <span className="text-[10px] capitalize text-muted">{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Kanji verso N4" note={`${deck.kanji.total} nelle lezioni`}>
        <Bar seen={deck.kanji.seen} learned={deck.kanji.learned} total={KANJI_TARGET} label="Kanji verso N4" />
        <p className="mt-2 text-xs text-muted">
          <strong className="text-txt">{deck.kanji.seen}</strong> incontrati su circa {KANJI_TARGET}, di cui{' '}
          <strong className="text-txt">{deck.kanji.learned}</strong> imparati
        </p>
      </Card>

      {deck.lessons.length > 0 && (
        <Card title="Avanzamento per lezione" note="viste / totale">
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {deck.lessons.map((l) => (
              <li key={l.num} className="flex items-center gap-3">
                <span className="w-9 shrink-0 text-xs font-semibold text-muted">{l.num ? `L${l.num}` : '—'}</span>
                <Bar seen={l.seen} learned={l.learned} total={l.total} label={`Lezione ${l.num}`} />
                <span className="w-16 shrink-0 text-right text-xs font-semibold text-txt">
                  {l.seen}/{l.total}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Colore pieno = imparate, chiaro = viste.</p>
        </Card>
      )}

      {/* Topics with most mistakes */}
      <Card title="Topic con più errori">
        {errors.length === 0 ? (
          <p className="text-sm text-muted">Ancora nessun errore registrato — continua così!</p>
        ) : (
          <ul className="space-y-2">
            {errors.map(([topic, n]) => (
              <TopicBar
                key={topic}
                topic={topic}
                value={n}
                max={errMax}
                barClass="bg-red-500"
                right={`${n} · ${pct(n, stats.topicSeen[topic] || n)}%`}
              />
            ))}
          </ul>
        )}
      </Card>

      {topics.length > 0 && (
        <Card title="Carte per topic">
          <ul className="space-y-2">
            {topics.map(([topic, n]) => (
              <TopicBar key={topic} topic={topic} value={n} max={topicMax} barClass={topicStyle(topic).badge} right={n} />
            ))}
          </ul>
        </Card>
      )}

      <Backup onExport={onExport} onImport={onImport} />
    </div>
  )
}

// Two-tone bar: learned (solid) inside seen (light).
function Bar({ seen, learned, total, label }) {
  const width = (n) => `${Math.min(100, (n / Math.max(1, total)) * 100)}%`
  return (
    <div
      className="relative h-2.5 w-full overflow-hidden rounded-full bg-line"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.min(seen, total)}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <div className="absolute inset-y-0 left-0 rounded-full bg-accent-500/40" style={{ width: width(seen) }} />
      <div className="absolute inset-y-0 left-0 rounded-full bg-accent-500" style={{ width: width(learned) }} />
    </div>
  )
}

function Backup({ onExport, onImport }) {
  const input = useRef(null)
  const button =
    'tap flex-1 rounded-xl bg-bg px-4 py-2.5 text-sm font-semibold text-accent-600 ring-1 ring-line transition hover:bg-accent-soft'
  return (
    <Card title="Backup dei progressi">
      <p className="mb-3 text-xs text-muted">
        Ripassi, errori e statistiche stanno solo su questo dispositivo: salvali in un file JSON per non perderli o per
        spostarli su un altro.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button onClick={onExport} className={button}>
          Esporta progressi
        </button>
        <button onClick={() => input.current?.click()} className={button}>
          Importa progressi
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        className="hidden"
        aria-label="File di backup"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = '' // allow the same file again
          if (file) onImport(await file.text())
        }}
      />
    </Card>
  )
}

function Card({ title, note, children }) {
  return (
    <div className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-line">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-txt">{title}</p>
        {note && <p className="text-[11px] text-muted">{note}</p>}
      </div>
      {children}
    </div>
  )
}

function TopicBar({ topic, value, max, barClass, right }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex w-24 shrink-0 items-center gap-2 text-xs capitalize text-muted">
        <span className={['h-2.5 w-2.5 rounded-full', topicStyle(topic).dot].join(' ')} />
        {topic}
      </span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
        <div className={['h-full rounded-full', barClass].join(' ')} style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="w-16 shrink-0 text-right text-xs font-semibold text-txt">{right}</span>
    </li>
  )
}

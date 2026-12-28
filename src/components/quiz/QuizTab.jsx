import { useMemo, useState } from 'react'
import { buildIndex, buildSession, QUIZ_TYPES, SESSION_SIZE, shuffle } from '../../lib/quiz.js'
import FilterBar from '../FilterBar.jsx'
import JapaneseText from '../JapaneseText.jsx'
import Ruby from '../Ruby.jsx'
import ChoiceGrid from '../ui/ChoiceGrid.jsx'
import Empty from '../ui/Empty.jsx'

const TYPE_BY_ID = Object.fromEntries(QUIZ_TYPES.map((t) => [t.id, t]))

// JLPT-style quiz. `deck` = every card (source of the wrong options),
// `cards` = deck after the shared filter, `errors` = "I miei errori".
export default function QuizTab({ deck, cards, filterBar, errors, furigana, onStudy }) {
  const [types, setTypes] = useState(QUIZ_TYPES.map((t) => t.id))
  const [session, setSession] = useState(null) // { id, questions }
  const [empty, setEmpty] = useState(false)
  const index = useMemo(() => buildIndex(deck), [deck])
  const { filters } = filterBar

  // Grammar has no lesson and no topic: it is left out when asking for
  // kanji or verbs only.
  const usable = filters.kind === 'all' ? types : types.filter((t) => t !== 'D')

  const start = (questions) => {
    setEmpty(!questions.length)
    setSession((prev) => (questions.length ? { id: (prev?.id || 0) + 1, questions } : null))
  }
  const startNew = () => start(buildSession({ types: usable, cards, index, errors: filters.errorsOnly ? errors : null }))

  if (session) {
    return (
      <Session
        key={session.id} // new questions restart the component from scratch
        questions={session.questions}
        furigana={furigana}
        onStudy={onStudy}
        onRetry={(wrong) => start(wrong.map((q) => ({ ...q, options: shuffle(q.options) })))}
        onNew={startNew}
        onExit={() => setSession(null)}
      />
    )
  }

  const toggle = (id) => setTypes((ts) => (ts.includes(id) ? ts.filter((t) => t !== id) : [...ts, id]))
  return (
    <div className="tab-enter space-y-4">
      <FilterBar {...filterBar} />
      <section className="rounded-3xl bg-surface p-5 shadow-soft ring-1 ring-line">
        <p className="mb-3 text-sm font-semibold text-txt">Tipi di domanda</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {QUIZ_TYPES.map((t) => {
            const on = types.includes(t.id)
            const off = t.id === 'D' && filters.kind !== 'all'
            return (
              <button
                key={t.id}
                onClick={() => toggle(t.id)}
                aria-pressed={on}
                disabled={off}
                className={[
                  'tap rounded-xl px-4 py-3 text-left ring-1 transition disabled:opacity-40',
                  on ? 'bg-accent-soft ring-accent-400' : 'bg-bg ring-line',
                ].join(' ')}
              >
                <span className="block text-sm font-semibold text-txt">
                  {on ? '✓ ' : ''}
                  {t.label}
                </span>
                <span className="block text-xs text-muted">{t.desc}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-muted">Le domande di grammatica non dipendono dalla lezione scelta.</p>
        <button
          onClick={startNew}
          disabled={!usable.length}
          className="tap mt-4 w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Inizia ({SESSION_SIZE} domande)
        </button>
      </section>
      {empty && (
        <Empty
          icon="📝"
          title="Nessuna domanda con questi filtri"
          hint={filters.errorsOnly ? 'Non hai errori da ripassare qui: ottimo!' : 'Aggiungi lezioni o tipi di domanda.'}
        />
      )}
    </div>
  )
}

function Session({ questions, furigana, onStudy, onRetry, onNew, onExit }) {
  const [answers, setAnswers] = useState([]) // picked option per question
  const [i, setI] = useState(0)
  const q = questions[i]
  const picked = answers[i] ?? null
  const right = questions.filter((x, j) => answers[j] === x.answer).length

  if (!q) {
    const wrong = questions.filter((x, j) => answers[j] !== x.answer)
    return (
      <div className="tab-enter space-y-4">
        <section className="rounded-3xl bg-surface p-8 text-center shadow-soft ring-1 ring-line">
          <p className="text-sm text-muted">Punteggio</p>
          <p className="mt-1 text-5xl font-bold text-txt">
            {right} / {questions.length}
          </p>
          <p className="mt-2 text-sm text-muted">{wrong.length ? 'Gli errori sono in “I miei errori”.' : 'Tutto giusto! よくできました！'}</p>
        </section>
        <div className="flex flex-col gap-2 sm:flex-row">
          {wrong.length > 0 && (
            <button onClick={() => onRetry(wrong)} className="tap flex-1 rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700">
              Ripassa gli errori ({wrong.length})
            </button>
          )}
          <button onClick={onNew} className="tap flex-1 rounded-xl bg-surface py-3 text-sm font-semibold text-accent-600 ring-1 ring-line hover:bg-accent-soft">
            Nuovo quiz
          </button>
          <button onClick={onExit} className="tap flex-1 rounded-xl bg-surface py-3 text-sm font-semibold text-muted ring-1 ring-line hover:text-txt">
            Cambia impostazioni
          </button>
        </div>
        {wrong.length > 0 && (
          <ul className="space-y-2">
            {wrong.map((x) => (
              <li key={x.errorId} className="rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-line">
                <Solution q={x} />
                <p className="mt-1 text-xs text-muted">
                  La tua risposta: <Ruby text={answers[questions.indexOf(x)]} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  const pick = (o) => {
    setAnswers((a) => [...a, o])
    onStudy({ correct: o === q.answer, topic: q.topic, key: q.key, errorId: q.errorId })
  }
  const optionText = (o) => {
    if (q.type !== 'C') return <Ruby text={o} />
    return <JapaneseText card={q.cards[o]} mode={furigana} />
  }

  return (
    <div className="tab-enter space-y-4">
      <div>
        <div className="mb-1 flex items-center justify-between text-sm text-muted">
          <span>
            Domanda {i + 1} / {questions.length} · {right} giuste
          </span>
          <button onClick={onExit} className="tap font-medium text-accent-600 hover:underline">
            Esci
          </button>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${((i + (picked ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
      </div>

      <section className="rounded-3xl bg-surface p-6 text-center shadow-soft ring-1 ring-line">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{TYPE_BY_ID[q.type].desc}</p>
        <p className={['mt-4 font-bold leading-relaxed text-txt', q.type === 'C' ? 'text-2xl' : q.type === 'D' ? 'font-jp text-2xl' : 'font-jp text-4xl'].join(' ')}>
          {q.type === 'D' ? <Ruby text={q.prompt} /> : q.prompt}
        </p>
        {q.hint && <p className="mt-3 text-sm text-muted">{q.hint}</p>}
      </section>

      <ChoiceGrid options={q.options} answer={q.answer} picked={picked} onPick={pick} render={optionText} optionClass="text-xl" />

      {picked != null && (
        <section role="status" className="tab-enter rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-line">
          <p className={['font-bold', picked === q.answer ? 'text-green-600' : 'text-red-600'].join(' ')}>
            {picked === q.answer ? '✓ Giusto!' : '✗ Sbagliato'}
          </p>
          <div className="mt-1">
            <Solution q={q} />
          </div>
          <button
            onClick={() => setI(i + 1)}
            autoFocus
            className="tap mt-3 w-full rounded-xl bg-accent-600 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-accent-700"
          >
            {i + 1 < questions.length ? 'Avanti →' : 'Vedi il punteggio'}
          </button>
        </section>
      )}
    </div>
  )
}

// The right answer with reading and meaning (or the grammar rule).
function Solution({ q }) {
  if (q.type === 'D') {
    return (
      <>
        <Ruby text={q.prompt.replace('＿', q.answer)} className="text-lg font-semibold text-txt" />
        <p className="text-sm text-txt">{q.hint}</p>
        <p className="text-sm text-muted">{q.explain}</p>
      </>
    )
  }
  return (
    <p className="text-sm text-txt">
      <span className="font-jp text-lg font-semibold">{q.word}</span>
      {q.reading && q.reading !== q.word && <span className="font-jp text-muted"> （{q.reading}）</span>} — {q.explain}
    </p>
  )
}

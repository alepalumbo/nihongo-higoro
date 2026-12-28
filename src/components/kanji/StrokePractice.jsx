import { useEffect, useRef, useState } from 'react'
import strokeKanji from '../../data/stroke_kanji.json' with { type: 'json' }
import Segmented from '../ui/Segmented.jsx'

// Kanji whose stroke order is known (see scripts/make-strokes.mjs).
const AVAILABLE = new Set(strokeKanji)
export const hasStrokes = (kanji) => AVAILABLE.has(kanji)

// The writer library and the stroke data (1 MB) are loaded on first use, then
// kept in memory; both files are in the app, so this works offline too.
let assets = null
function loadAssets() {
  assets ??= Promise.all([
    import('hanzi-writer'),
    fetch(`${import.meta.env.BASE_URL}strokes.json`).then((r) => {
      if (!r.ok) throw new Error(`strokes.json: ${r.status}`)
      return r.json()
    }),
  ]).catch((e) => {
    assets = null // allow another try
    throw e
  })
  return assets
}

const SIZE = 260

// Stroke order of one kanji: "Guarda" plays it, "Scrivi tu" checks each stroke.
export default function StrokePractice({ kanji }) {
  const box = useRef(null)
  const writer = useRef(null)
  const [mode, setMode] = useState('watch') // 'watch' | 'write'
  const [round, setRound] = useState(0) // bump to start again
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [message, setMessage] = useState('')

  useEffect(() => {
    let alive = true
    const el = box.current
    setMessage('')
    loadAssets()
      .then(([{ default: HanziWriter }, data]) => {
        if (!alive) return
        const color = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
        const total = data[kanji].strokes.length
        const w = HanziWriter.create(el, kanji, {
          width: SIZE,
          height: SIZE,
          padding: 12,
          showCharacter: false,
          strokeColor: color('--text'),
          outlineColor: color('--line'),
          drawingColor: color('--text'),
          highlightColor: '#6366f1',
          drawingWidth: 26,
          delayBetweenStrokes: 350,
          strokeAnimationSpeed: 0.9,
          charDataLoader: () => data[kanji],
        })
        writer.current = w
        setStatus('ready')
        if (mode === 'watch') {
          setMessage(`${total} tratti`)
          w.animateCharacter()
        } else {
          setMessage(`Tratto 1 di ${total}`)
          w.quiz({
            showHintAfterMisses: 2,
            onMistake: (s) => alive && setMessage(`Tratto ${s.strokeNum + 1} di ${total}: riprova`),
            onCorrectStroke: (s) => alive && s.strokesRemaining > 0 && setMessage(`Tratto ${s.strokeNum + 2} di ${total}`),
            onComplete: (s) => alive && setMessage(s.totalMistakes ? `Fatto! Errori: ${s.totalMistakes}` : 'Perfetto! 完璧！'),
          })
        }
      })
      .catch(() => alive && setStatus('error'))
    return () => {
      alive = false
      writer.current?.cancelQuiz()
      writer.current = null
      el.replaceChildren()
    }
  }, [kanji, mode, round])

  return (
    <div className="mt-4 rounded-2xl bg-bg p-4 text-center">
      <Segmented
        label="Scrittura"
        value={mode}
        onChange={setMode}
        options={[
          { id: 'watch', label: 'Guarda' },
          { id: 'write', label: 'Scrivi tu' },
        ]}
      />
      <div
        ref={box}
        className="stroke-box mx-auto mt-3 touch-none rounded-xl bg-surface ring-1 ring-line"
        style={{ width: SIZE, height: SIZE }}
        aria-label={`Ordine dei tratti di ${kanji}`}
        role="img"
      />
      <p role="status" className="mt-2 text-sm text-muted">
        {status === 'loading' ? 'Carico i tratti…' : status === 'error' ? 'Non riesco a caricare i tratti.' : message}
      </p>
      <button onClick={() => setRound((r) => r + 1)} className="tap text-sm font-semibold text-accent-600 hover:underline">
        {status === 'error' ? 'Riprova' : 'Ricomincia'}
      </button>
    </div>
  )
}

// Spaced repetition, SM-2 style. One state per card (see cardKey):
//   { ease, interval (days), due 'YYYY-MM-DD', lapses, reps }
// Four grades: again / hard / good / easy.

import { dayKey } from './stats.js'

export const GRADES = [
  { id: 'again', label: 'Di nuovo' },
  { id: 'hard', label: 'Difficile' },
  { id: 'good', label: 'Bene' },
  { id: 'easy', label: 'Facile' },
]

export const START_EASE = 2.5
export const MIN_EASE = 1.3
export const MAX_INTERVAL = 365
export const LEARNED_DAYS = 21 // interval from which a card counts as learned

const EASE_STEP = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }

export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

// Next interval in days for each grade, always again < hard ≤ good < easy.
function nextIntervals(state) {
  const prev = state?.interval || 0
  if (!prev) return { again: 0, hard: 1, good: 1, easy: 4 }
  const ease = state.ease
  const hard = Math.max(prev + 1, Math.round(prev * 1.2))
  const good = Math.max(hard + 1, state.reps <= 1 ? 6 : Math.round(prev * ease))
  const easy = Math.max(good + 1, Math.round(good * 1.3))
  return { again: 0, hard, good, easy }
}

// New state after a review. "Di nuovo" keeps the card due today: it comes back
// in the same session and restarts from one day.
export function reviewCard(state, grade, today = dayKey()) {
  const s = state || { ease: START_EASE, interval: 0, due: today, lapses: 0, reps: 0 }
  const interval = Math.min(MAX_INTERVAL, nextIntervals(s)[grade])
  // A brand-new card that is not known yet is not penalised: it is just new.
  const ease = s.interval || grade === 'easy' ? Math.max(MIN_EASE, s.ease + EASE_STEP[grade]) : s.ease
  return {
    ease: Math.round(ease * 100) / 100,
    interval,
    due: addDays(today, interval),
    lapses: s.lapses + (grade === 'again' && s.interval > 0 ? 1 : 0),
    reps: grade === 'again' ? 0 : s.reps + 1,
  }
}

export function previewIntervals(state) {
  const next = nextIntervals(state)
  return Object.fromEntries(Object.entries(next).map(([g, d]) => [g, Math.min(MAX_INTERVAL, d)]))
}

export function intervalLabel(days) {
  if (!days) return 'oggi'
  if (days < 30) return days === 1 ? '1 giorno' : `${days} giorni`
  if (days < 365) return `${Math.round(days / 30)} mes${Math.round(days / 30) === 1 ? 'e' : 'i'}`
  return '1 anno'
}

// Cards to study today: every due review (oldest first), then new cards in
// deck order up to what is left of the daily limit. Twin rows count once.
export function buildQueue(cards, srs, { today = dayKey(), newLimit = 20, introduced = 0 } = {}) {
  const seen = new Set()
  const due = []
  const fresh = []
  let freshTotal = 0
  for (const c of cards) {
    if (seen.has(c.key)) continue
    seen.add(c.key)
    const s = srs[c.key]
    if (s) {
      if (s.due <= today) due.push(c)
    } else {
      freshTotal++
      if (fresh.length < newLimit - introduced) fresh.push(c)
    }
  }
  due.sort((a, b) => (srs[a.key].due < srs[b.key].due ? -1 : srs[a.key].due > srs[b.key].due ? 1 : 0))
  return { due, fresh, freshTotal }
}

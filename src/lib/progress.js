// Learning progress, persisted in localStorage (KEYS.progress). It is keyed by
// cardKey, so it survives a new CSV: a sync only replaces the deck.
//   srs     { key: SM-2 state }
//   seen    { key: 1 }                     cards met at least once, anywhere
//   errors  { id: { n, ok, last } }        "I miei errori"
//   newLog  { 'YYYY-MM-DD': new cards introduced that day }
//   prefs   { newLimit, direction }
// Error ids: a cardKey, "g:<id>" (grammar item) or "v:<romaji>|<kana>|<form>".

import { dayKey } from './stats.js'
import { reviewCard } from './srs.js'

export const DEFAULT_PREFS = { newLimit: 20, direction: 'jp-it' }
export const ERROR_CLEARED_AFTER = 2 // right answers in a row to leave the list

export const EMPTY_PROGRESS = { v: 1, srs: {}, seen: {}, errors: {}, newLog: {}, prefs: DEFAULT_PREFS }

const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o)

export function normalizeProgress(p) {
  const s = isObj(p) ? p : {}
  return {
    v: 1,
    srs: isObj(s.srs) ? s.srs : {},
    seen: isObj(s.seen) ? s.seen : {},
    errors: isObj(s.errors) ? s.errors : {},
    newLog: isObj(s.newLog) ? s.newLog : {},
    prefs: { ...DEFAULT_PREFS, ...(isObj(s.prefs) ? s.prefs : {}) },
  }
}

function updateErrors(errors, id, correct, day) {
  const e = errors[id]
  if (!correct) return { ...errors, [id]: { n: (e?.n || 0) + 1, ok: 0, last: day } }
  if (!e) return errors
  if (e.ok + 1 >= ERROR_CLEARED_AFTER) {
    const { [id]: _done, ...rest } = errors
    return rest
  }
  return { ...errors, [id]: { ...e, ok: e.ok + 1 } }
}

// Any right/wrong answer. `key` = card involved, `errorId` = what to retry.
export function applyAnswer(prev, { key, errorId = key, correct }, day = dayKey()) {
  const p = normalizeProgress(prev)
  return {
    ...p,
    seen: key && !p.seen[key] ? { ...p.seen, [key]: 1 } : p.seen,
    errors: errorId ? updateErrors(p.errors, errorId, correct, day) : p.errors,
  }
}

// An SRS review of a card.
export function applyGrade(prev, { key, grade }, day = dayKey()) {
  const p = applyAnswer(prev, { key, correct: grade !== 'again' }, day)
  const isNew = !p.srs[key]
  return {
    ...p,
    srs: { ...p.srs, [key]: reviewCard(p.srs[key], grade, day) },
    // Only today's count matters: older days are dropped.
    newLog: isNew ? { [day]: (p.newLog[day] || 0) + 1 } : p.newLog,
  }
}

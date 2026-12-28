// Backup of the learning progress as one JSON file. The deck, the notes and
// the verbs are not included: they come from the sync.

import { normalizeProgress } from './progress.js'
import { dayKey, normalizeStats } from './stats.js'

const APP = 'nihongo-higoro'
const VERSION = 1

export function createBackup({ progress, stats, verbPrefs }, now = new Date()) {
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: now.toISOString(), progress, stats, verbPrefs }, null, 1)
}

export const backupName = (now = new Date()) => `nihongo-higoro-progressi-${dayKey(now)}.json`

const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o)
const isCount = (n) => Number.isFinite(n) && n >= 0

// Parse and check a backup; throws an Error with a message for the user.
export function readBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Il file non è un JSON valido.')
  }
  if (!isObj(data) || data.app !== APP || !isObj(data.progress) || !isObj(data.stats)) {
    throw new Error('Il file non è un backup di Nihongo Higoro.')
  }
  if (data.version > VERSION) throw new Error('Backup creato con una versione più recente dell’app.')

  const progress = normalizeProgress(data.progress)
  const srsOk = Object.values(progress.srs).every(
    (s) => isObj(s) && isCount(s.ease) && isCount(s.interval) && isCount(s.lapses) && isCount(s.reps) && /^\d{4}-\d\d-\d\d$/.test(s.due),
  )
  if (!srsOk) throw new Error('Il backup è danneggiato: dati di ripasso non validi.')
  return {
    exportedAt: data.exportedAt,
    progress,
    stats: normalizeStats(data.stats),
    verbPrefs: isObj(data.verbPrefs) ? data.verbPrefs : null,
  }
}

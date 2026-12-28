import { describe, expect, it } from 'vitest'
import { createBackup, readBackup } from '../src/lib/backup.js'
import { applyGrade, EMPTY_PROGRESS } from '../src/lib/progress.js'
import { deckProgress, recordStudy } from '../src/lib/stats.js'

const progress = applyGrade(applyGrade(EMPTY_PROGRESS, { key: 'a', grade: 'easy' }, '2026-12-28'), { key: 'b', grade: 'again' }, '2026-12-28')
const stats = recordStudy(null, { correct: true, topic: 'verbo' })

describe('backup', () => {
  it('esporta e reimporta gli stessi progressi', () => {
    const b = readBackup(createBackup({ progress, stats, verbPrefs: { mode: 'write' } }))
    expect(b.progress).toEqual(progress)
    expect(b.stats).toEqual(stats)
    expect(b.verbPrefs).toEqual({ mode: 'write' })
  })
  it('rifiuta file non validi con un messaggio chiaro', () => {
    expect(() => readBackup('ciao')).toThrow(/JSON/)
    expect(() => readBackup('{"a":1}')).toThrow(/non è un backup/)
    expect(() => readBackup('[]')).toThrow(/non è un backup/)
    const broken = { app: 'nihongo-higoro', version: 1, stats: {}, progress: { srs: { a: { due: 'domani' } } } }
    expect(() => readBackup(JSON.stringify(broken))).toThrow(/danneggiato/)
  })
})

describe('avanzamento del mazzo', () => {
  it('conta viste, imparate, kanji e lezioni senza contare i doppioni', () => {
    const deck = [
      { key: 'a', topic: 'kanji', lessonNum: 1 },
      { key: 'a', topic: 'kanji', lessonNum: 1 },
      { key: 'b', topic: 'verbo', lessonNum: 2 },
      { key: 'c', topic: 'kanji', lessonNum: 2 },
    ]
    const p = deckProgress(deck, { seen: { a: 1, b: 1 }, srs: { a: { interval: 30 }, b: { interval: 3 } } }, 21)
    expect(p).toMatchObject({ total: 3, seen: 2, learned: 1, kanji: { total: 2, seen: 1, learned: 1 } })
    expect(p.lessons).toEqual([
      { num: 1, total: 1, seen: 1, learned: 1 },
      { num: 2, total: 2, seen: 1, learned: 0 },
    ])
  })
})

import { describe, expect, it } from 'vitest'
import { addDays, buildQueue, intervalLabel, MIN_EASE, previewIntervals, reviewCard } from '../src/lib/srs.js'
import { applyAnswer, applyGrade, EMPTY_PROGRESS, normalizeProgress } from '../src/lib/progress.js'
import { cardKey } from '../src/lib/lessons.js'

const DAY = '2026-12-28'
const run = (grades) => {
  let s
  let day = DAY
  const out = []
  for (const g of grades) {
    s = reviewCard(s, g, day)
    out.push(s.interval)
    day = s.due
  }
  return { s, out }
}

describe('SRS (SM-2)', () => {
  it('sempre "Bene": 1, 6, 15, 38, 95 giorni', () => {
    expect(run(['good', 'good', 'good', 'good', 'good']).out).toEqual([1, 6, 15, 38, 95])
  })
  it('scheda nuova: di nuovo oggi, difficile/bene domani, facile tra 4 giorni', () => {
    expect(previewIntervals(undefined)).toEqual({ again: 0, hard: 1, good: 1, easy: 4 })
    expect(reviewCard(undefined, 'easy', DAY).due).toBe('2027-01-01')
  })
  it('gli intervalli crescono sempre da difficile a facile', () => {
    for (const ease of [1.3, 1.8, 2.5, 3])
      for (const interval of [1, 2, 6, 15, 40, 100])
        for (const reps of [1, 2, 5]) {
          const p = previewIntervals({ ease, interval, reps, lapses: 0, due: DAY })
          expect(p.hard).toBeGreaterThan(interval)
          expect(p.good).toBeGreaterThan(p.hard)
          expect(p.easy).toBeGreaterThan(p.good)
        }
  })
  it('"Di nuovo" conta un errore, abbassa ease e fa ripartire da un giorno', () => {
    const { s } = run(['good', 'good', 'good', 'again'])
    expect(s).toMatchObject({ interval: 0, lapses: 1, reps: 0, ease: 2.3 })
    expect(reviewCard(s, 'good', s.due).interval).toBe(1)
  })
  it('ease mai sotto il minimo, intervallo mai oltre un anno', () => {
    let s = run(['good']).s
    for (let i = 0; i < 20; i++) s = reviewCard(s, 'hard', s.due)
    expect(s.ease).toBe(MIN_EASE)
    expect(run(Array(12).fill('easy')).s.interval).toBe(365)
  })
  it('date locali corrette a cavallo di mese, anno e ora legale', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26')
  })
  it('etichette', () => {
    expect([0, 1, 6, 30, 95, 365].map(intervalLabel)).toEqual(['oggi', '1 giorno', '6 giorni', '1 mese', '3 mesi', '1 anno'])
  })
})

describe('coda di oggi', () => {
  const cards = ['a', 'b', 'c', 'd', 'e'].map((k) => ({ key: k }))
  it('scadute prima (dalla più vecchia), poi nuove entro il limite', () => {
    const srs = { c: { due: DAY }, a: { due: '2026-12-20' }, b: { due: '2027-01-05' } }
    const q = buildQueue(cards, srs, { today: DAY, newLimit: 1 })
    expect(q.due.map((c) => c.key)).toEqual(['a', 'c'])
    expect(q.fresh.map((c) => c.key)).toEqual(['d'])
    expect(q.freshTotal).toBe(2)
    expect(buildQueue(cards, srs, { today: DAY, newLimit: 1, introduced: 1 }).fresh).toEqual([])
  })
  it('le righe doppie contano una volta sola', () => {
    expect(buildQueue([...cards, ...cards], {}, { today: DAY }).fresh.length).toBe(5)
  })
})

describe('progressi', () => {
  it('la chiave è topic+romaji+kana e non dipende dalla posizione o dalla traduzione', () => {
    const c = { topic: 'verbo', romaji: 'kimasu', kana: '来ます', italiano: 'venire', uid: 3 }
    expect(cardKey(c)).toBe(cardKey({ ...c, italiano: 'arrivare', uid: 99 }))
    expect(cardKey(c)).not.toBe(cardKey({ ...c, kana: '着ます' }))
  })
  it('conta le nuove del giorno una volta per scheda', () => {
    let p = applyGrade(EMPTY_PROGRESS, { key: 'a', grade: 'again' }, DAY)
    p = applyGrade(p, { key: 'a', grade: 'good' }, DAY)
    p = applyGrade(p, { key: 'b', grade: 'good' }, DAY)
    expect(p.newLog[DAY]).toBe(2)
    expect(Object.keys(p.seen)).toEqual(['a', 'b'])
  })
  it('un errore entra in lista ed esce dopo due risposte giuste di fila', () => {
    let p = applyAnswer(EMPTY_PROGRESS, { key: 'a', correct: false }, DAY)
    p = applyAnswer(p, { key: 'a', correct: true }, DAY)
    expect(p.errors.a).toMatchObject({ n: 1, ok: 1 })
    p = applyAnswer(p, { key: 'a', correct: false }, DAY)
    expect(p.errors.a).toMatchObject({ n: 2, ok: 0 })
    p = applyAnswer(applyAnswer(p, { key: 'a', correct: true }, DAY), { key: 'a', correct: true }, DAY)
    expect(p.errors).toEqual({})
  })
  it('dati salvati rovinati non rompono l’app', () => {
    expect(normalizeProgress(null)).toEqual(EMPTY_PROGRESS)
    expect(normalizeProgress({ srs: [], prefs: { newLimit: 5 } }).prefs).toEqual({ newLimit: 5, direction: 'jp-it' })
  })
})

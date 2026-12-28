import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, filterDeck, lastLessons, lessonNumbers, normalizeFilters, verbLessons } from '../src/lib/filters.js'
import { assignLessons } from '../src/lib/lessons.js'
import { lessonNumber } from '../src/lib/merge.js'
import { parseCsv } from '../src/lib/parseCsv.js'
import { parseMarkdown } from '../src/lib/parseMarkdown.js'
import { BUNDLED_VERBS } from '../src/lib/verbs.js'

const lessons = parseMarkdown(readFileSync('data/giapponese_con_mayu.md', 'utf8'))
const deck = assignLessons(parseCsv(readFileSync('data/anki_nihongo_con_mayu.csv', 'utf8')), lessons)
const all = lessonNumbers(deck)
const f = (patch) => normalizeFilters({ ...DEFAULT_FILTERS, ...patch }, all)

describe('filtri condivisi', () => {
  it('lezioni disponibili L1…L27 e preset ultime 3', () => {
    expect(all).toEqual(Array.from({ length: 27 }, (_, i) => i + 1))
    expect(lastLessons(all)).toEqual([25, 26, 27])
    expect(filterDeck(deck, f({ lessons: [25, 26, 27] }), {}).length).toBe(105 + 52 + 42)
  })
  it('lezioni, tipo ed errori si combinano', () => {
    const kanji = filterDeck(deck, f({ lessons: [21, 22], kind: 'kanji' }), {})
    expect(kanji.length).toBeGreaterThan(0)
    expect(kanji.every((c) => c.topic === 'kanji' && [21, 22].includes(c.lessonNum))).toBe(true)
    const key = kanji[0].key
    expect(filterDeck(deck, f({ errorsOnly: true }), { [key]: {} }).map((c) => c.key)).toEqual([key])
  })
  it('selezioni non più valide tornano a "tutte"', () => {
    expect(f({ lessons: [99] }).lessons).toBeNull()
    expect(f({ lessons: all }).lessons).toBeNull()
    expect(normalizeFilters(undefined, all)).toEqual(DEFAULT_FILTERS)
  })
  it('i verbi del JSON sono abbinati alla lezione in cui compaiono', () => {
    const pages = lessons.map((l) => ({ num: Number.isFinite(lessonNumber(l.title)) ? lessonNumber(l.title) : 0, content: l.content }))
    const map = verbLessons(BUNDLED_VERBS, deck, pages)
    // Pochi verbi non compaiono né nel CSV né negli appunti.
    expect([...map].filter(([, n]) => n).length / map.size).toBeGreaterThan(0.9)
    expect(map.get('denwa suru|電話する')).toBe(27)
    expect(map.get('iku|行く')).toBe(3)
  })
})

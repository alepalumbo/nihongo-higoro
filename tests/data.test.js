// The app's parsers against the real files in data/.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { parseCsv } from '../src/lib/parseCsv.js'
import { parseMarkdown } from '../src/lib/parseMarkdown.js'
import { assignLessons, NO_LESSON } from '../src/lib/lessons.js'
import { lessonNumber } from '../src/lib/merge.js'
import { BUNDLED_VERBS, isValidVerbs } from '../src/lib/verbs.js'
import { kanjiCategory, kanjiItemsFromDeck, KANJI_CATEGORIES } from '../src/lib/kanji.js'

const csv = readFileSync('data/anki_nihongo_con_mayu.csv', 'utf8')
const cards = parseCsv(csv)
const lessons = parseMarkdown(readFileSync('data/giapponese_con_mayu.md', 'utf8'))

describe('file reali in data/', () => {
  it('parseCsv legge ogni riga del CSV', () => {
    expect(cards.length).toBe(csv.split(/\r?\n/).filter((l) => l.trim()).length)
    expect(cards.length).toBeGreaterThanOrEqual(2078)
    for (const c of cards) expect(c.romaji && c.kana && c.italiano, JSON.stringify(c)).toBeTruthy()
  })
  it('isValidVerbs accetta i 152 verbi', () => {
    expect(isValidVerbs(BUNDLED_VERBS)).toBe(true)
    expect(BUNDLED_VERBS.length).toBeGreaterThanOrEqual(152)
  })
  it('ogni carta ha una lezione e i tag vengono rispettati', () => {
    const deck = assignLessons(cards, lessons)
    for (const c of deck) {
      expect(Number.isFinite(lessonNumber(c.lesson))).toBe(true)
      if (c.lessonRef) expect(lessonNumber(c.lesson)).toBe(c.lessonRef)
    }
    expect(new Set(deck.map((c) => c.lesson)).size).toBe(27)
  })
  it('senza appunti le carte senza tag restano "Senza lezione"', () => {
    const deck = assignLessons(cards, [])
    for (const c of deck) expect(c.lesson).toBe(c.lessonRef ? `Lezione ${c.lessonRef}` : NO_LESSON)
  })
})

describe('categorie dei kanji', () => {
  it('tutti i kanji del CSV sono classificati a mano', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const items = kanjiItemsFromDeck(cards)
    expect(items.length).toBeGreaterThanOrEqual(422)
    expect(warn).not.toHaveBeenCalled()
    const ids = new Set(KANJI_CATEGORIES.map((c) => c.id))
    for (const k of items) expect(ids.has(k.category), k.kanji).toBe(true)
    warn.mockRestore()
  })
  it('casi prima sbagliati', () => {
    expect(['寺', '旅', '古', '飯'].map((k) => kanjiCategory(k))).toEqual(['luoghi', 'azioni', 'altro', 'cibo'])
  })
  it('un kanji sconosciuto finisce in Altro con un solo avviso', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(kanjiCategory('鬱')).toBe('altro')
    kanjiCategory('鬱')
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})

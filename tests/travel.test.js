import { describe, expect, it } from 'vitest'
import phrases from '../src/data/travel_phrases.json' with { type: 'json' }
import { toRomaji } from '../src/lib/conjugate.js'
import { hasKanji, rubyReading } from '../src/lib/japanese.js'
import { searchPhrases, TRAVEL_CATEGORIES } from '../src/lib/travel.js'

// Romaji written by hand must match the furigana; は, へ, を may be particles.
const PARTICLE = { は: '(ha|wa)', へ: '(he|e)', を: 'wo' }
function romajiPattern(jp) {
  const reading = rubyReading(jp).replace(/[。、！？\s]/g, '')
  return new RegExp(`^${reading.split(/([はへを])/).map((p) => PARTICLE[p] || toRomaji(p).toLowerCase()).join('')}$`)
}

describe('frasi di viaggio', () => {
  it('almeno 60 frasi complete in tutte le categorie', () => {
    expect(phrases.length).toBeGreaterThanOrEqual(60)
    expect(new Set(phrases.map((p) => p.id)).size).toBe(phrases.length)
    expect(new Set(phrases.map((p) => p.cat))).toEqual(new Set(TRAVEL_CATEGORIES.map((c) => c.id)))
    for (const p of phrases) {
      expect(p.it && p.romaji).toBeTruthy()
      expect(hasKanji(p.jp.replace(/[一-鿿々]+\[[^\]]+\]/g, '')), `kanji senza furigana: ${p.jp}`).toBe(false)
    }
  })
  it('il romaji corrisponde alla lettura', () => {
    for (const p of phrases) expect(p.romaji.toLowerCase().replace(/[\s,]/g, ''), p.jp).toMatch(romajiPattern(p.jp))
  })
  it('ricerca in italiano, romaji, kana e kanji, senza accenti', () => {
    const ids = (q, c) => searchPhrases(phrases, q, c).map((p) => p.it)
    expect(ids('bagno')).toContain("Dov'è il bagno?")
    expect(ids('toire')).toContain("Dov'è il bagno?")
    expect(ids('えき')).toContain("Dov'è la stazione?")
    expect(ids('駅は')).toContain("Dov'è la stazione?")
    expect(ids('menu')).toContain('Il menù, per favore.')
    expect(searchPhrases(phrases, '', 'hotel').every((p) => p.cat === 'hotel')).toBe(true)
  })
})

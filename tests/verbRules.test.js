import { describe, expect, it } from 'vitest'
import { hasKanji, rubyPlain } from '../src/lib/japanese.js'
import { conjugate, toRomaji } from '../src/lib/conjugate.js'
import { BUNDLED_VERBS } from '../src/lib/verbs.js'
import { buildStructures, EXAMPLES, FORM_ROWS, G1_EXCEPTIONS, GROUPS, IRREGULAR_TE, SOUND_ROWS, STRUCTURES } from '../src/lib/verbRules.js'

const find = (kana) => BUNDLED_VERBS.find((v) => v.kana === kana)

describe('pagina "Regole dei verbi"', () => {
  it('ogni verbo citato ha gruppo e lettura uguali al JSON', () => {
    const cited = [...Object.values(EXAMPLES), ...GROUPS.flatMap((g) => g.verbs), ...G1_EXCEPTIONS, ...SOUND_ROWS.flatMap((r) => r.verbs), ...IRREGULAR_TE]
    let checked = 0
    for (const v of cited) {
      const j = find(v.kana)
      if (!j) continue // ある, 死ぬ, 要る, 減る non sono nel JSON
      expect([v.hiragana, v.gruppo], v.kana).toEqual([j.hiragana, j.gruppo])
      checked++
    }
    expect(checked).toBeGreaterThan(20)
    expect(new Set(cited.filter((v) => !find(v.kana)).map((v) => v.kana))).toEqual(new Set(['ある', '死ぬ', '要る', '減る']))
  })
  it('la tabella delle forme mostra le stesse parole del JSON', () => {
    const verbs = ['書く', '飲む', '食べる', 'する', '来る'].map(find)
    for (const row of FORM_ROWS) {
      if (!(row.key in verbs[0].forme)) continue
      const shown = row.cells.flatMap((c) => c.examples.map((e) => toRomaji(e.reading)))
      expect(shown, row.key).toEqual(verbs.map((v) => v.forme[row.key].replace(/\s/g, '')))
    }
  })
  it('le strutture richieste ci sono tutte e gli esempi contengono la forma calcolata', () => {
    expect(STRUCTURES.length).toBe(18)
    for (const s of buildStructures(find)) {
      expect(rubyPlain(s.q), s.pattern).toContain(s.head + s.tail)
      expect(hasKanji(s.q.replace(/[一-鿿々]+\[[^\]]+\]/g, '')), s.q).toBe(false)
      expect(conjugate(find(s.verb), s.base).text.startsWith(s.head)).toBe(true)
    }
  })
})

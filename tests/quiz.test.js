import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildIndex, buildSession, GRAMMAR, misreadings, similarKanji } from '../src/lib/quiz.js'
import { hasKanji, rubyPlain, segmentFurigana } from '../src/lib/japanese.js'
import { assignLessons } from '../src/lib/lessons.js'
import { parseCsv } from '../src/lib/parseCsv.js'

// Deterministic random numbers (mulberry32).
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const deck = assignLessons(parseCsv(readFileSync('data/anki_nihongo_con_mayu.csv', 'utf8')), [])
const index = buildIndex(deck)
const all = (type, seed = 1) => buildSession({ types: [type], cards: deck, index, size: 5000, rng: seeded(seed) })

const checkShape = (q) => {
  expect(q.options.length, q.prompt).toBe(4)
  expect(new Set(q.options).size, q.prompt).toBe(4)
  expect(q.options, q.prompt).toContain(q.answer)
}

describe('distrattori del quiz sul CSV reale', () => {
  it('A: 4 letture diverse, mai un’altra lettura valida, stessi okurigana', () => {
    const qs = all('A')
    expect(qs.length).toBeGreaterThan(700)
    for (const q of qs) {
      checkShape(q)
      const valid = index.readingsOf.get(q.prompt)
      for (const o of q.options) {
        expect(o).toMatch(/^[ぁ-ゖー]+$/)
        if (o !== q.answer) expect(valid.has(o), `${q.prompt} ${o}`).toBe(false)
      }
      const tail = /[ぁ-ゖ]*$/.exec(q.prompt)[0]
      for (const o of q.options) expect(o.endsWith(tail), `${q.prompt} ${o}`).toBe(true)
    }
  })
  it('B: grafie diverse, mai un omofono reale; quasi sempre kanji simili', () => {
    const qs = all('B')
    expect(qs.length).toBeGreaterThan(700)
    let lookalike = 0
    let total = 0
    for (const q of qs) {
      checkShape(q)
      const homophones = new Set(index.words.filter((w) => w.reading === q.prompt).map((w) => w.word))
      for (const o of q.options) {
        if (o === q.answer) continue
        expect(homophones.has(o), `${q.prompt} ${o}`).toBe(false)
        expect([...o].length).toBe([...q.answer].length)
        total++
        const diff = [...o].map((c, i) => [c, [...q.answer][i]]).filter(([a, b]) => a !== b)
        if (diff.every(([a, b]) => similarKanji(b).includes(a))) lookalike++
      }
    }
    expect(lookalike / total).toBeGreaterThan(0.8)
  })
  it('kanji simili: coppie classiche', () => {
    expect(similarKanji('本')).toContain('木')
    expect(similarKanji('買')).toContain('売')
    expect(similarKanji('社')).toContain('杜')
    expect(similarKanji('校')).toContain('交')
    expect(similarKanji('王')).toEqual(expect.arrayContaining(['玉', '国']))
  })
  it('C: nessun distrattore con lo stesso significato', () => {
    const clean = (s) => s.toLowerCase().replace(/\(.*?\)/g, '').split(/[/,;]/).map((x) => x.trim()).filter(Boolean)
    const qs = all('C')
    expect(qs.length).toBeGreaterThan(1000)
    for (const q of qs) {
      checkShape(q)
      const mine = clean(q.prompt)
      for (const o of q.options) if (o !== q.answer) expect(clean(q.cards[o].italiano).some((s) => mine.includes(s))).toBe(false)
    }
  })
  it('errori di lettura plausibili', () => {
    expect(misreadings('がっこう')).toEqual(expect.arrayContaining(['がこう', 'がっこ', 'かっこう']))
    expect(misreadings('え')).not.toContain('え')
  })
})

describe('grammatica (D)', () => {
  it('almeno 40 domande complete, id unici, 4 opzioni diverse', () => {
    expect(GRAMMAR.length).toBeGreaterThanOrEqual(40)
    expect(new Set(GRAMMAR.map((g) => g.id)).size).toBe(GRAMMAR.length)
    for (const g of GRAMMAR) {
      expect(g.q.split('＿').length, g.q).toBe(2)
      expect(new Set([g.answer, ...g.wrong].map(rubyPlain)).size, g.q).toBe(4)
      expect(g.it && g.why).toBeTruthy()
      expect(hasKanji(g.q.replace(/[一-鿿々]+\[[^\]]+\]/g, '')), `kanji senza furigana: ${g.q}`).toBe(false)
    }
  })
})

describe('sessioni', () => {
  it('10 domande miste, senza ripetizioni', () => {
    for (let s = 0; s < 20; s++) {
      const qs = buildSession({ types: ['A', 'B', 'C', 'D'], cards: deck, index, rng: seeded(s) })
      expect(qs.length).toBe(10)
      expect(new Set(qs.map((q) => q.errorId)).size).toBe(10)
      expect(new Set(qs.map((q) => q.type)).size).toBe(4)
    }
  })
  it('usa solo le carte filtrate e, per la grammatica, solo gli errori', () => {
    const cards = deck.filter((c) => c.lessonNum === 27)
    const keys = new Set(cards.map((c) => c.key))
    const qs = buildSession({ types: ['A', 'B', 'C', 'D'], cards, index, errors: { 'g:p1': {} }, size: 30, rng: seeded(3) })
    expect(qs.every((q) => (q.type === 'D' ? q.errorId === 'g:p1' : keys.has(q.key)))).toBe(true)
  })
})

describe('furigana', () => {
  it('okurigana che ripete la lettura', () => {
    expect(segmentFurigana('聞き手', 'ききて')).toEqual([{ text: '聞', rt: 'き' }, { text: 'き' }, { text: '手', rt: 'て' }])
    expect(segmentFurigana('大きい', 'おおきい')).toEqual([{ text: '大', rt: 'おお' }, { text: 'きい' }])
  })
})

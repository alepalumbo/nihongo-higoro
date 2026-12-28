// JLPT-style quiz, generated from the deck.
//   A  word with kanji → hiragana reading
//   B  reading (+ meaning) → right spelling, look-alike kanji as distractors
//   C  meaning → word
//   D  grammar, from src/data/grammar_quiz.json
// Question: { type, key?, errorId, topic, prompt, hint?, options, answer, cards?, explain }

import grammar from '../data/grammar_quiz.json' with { type: 'json' }
import similarGroups from '../data/similar_kanji.json' with { type: 'json' }
import { hasKanji, segmentFurigana } from './japanese.js'
import { parseKanjiCard } from './kanji.js'

export const GRAMMAR = grammar
export const SESSION_SIZE = 10
export const QUIZ_TYPES = [
  { id: 'A', label: 'Lettura', desc: 'Come si legge la parola in kanji?' },
  { id: 'B', label: 'Kanji', desc: 'Qual è la grafia corretta?' },
  { id: 'C', label: 'Significato', desc: 'Dall’italiano al giapponese' },
  { id: 'D', label: 'Grammatica', desc: 'Particelle, forme verbali, strutture' },
]

const KANA_ONLY = /^[ぁ-ゖー]+$/

// Other correct readings of common words: never offered as wrong answers.
const ALSO_READ = {
  明日: ['あす', 'みょうにち'], 昨日: ['さくじつ'], 今日: ['こんにち'], 私: ['わたくし', 'あたし'], 日本: ['にっぽん'],
  何: ['なん', 'なに'], 家: ['うち', 'いえ', 'や'], 他: ['た', 'ほか'], 後: ['あと', 'うしろ', 'ご', 'のち'],
  行く: ['ゆく'], 良い: ['いい', 'よい'], 辛い: ['つらい', 'からい'], 開く: ['ひらく', 'あく'], 入る: ['いる'],
  一日: ['ついたち', 'いちにち'], 一昨日: ['いっさくじつ'], 今朝: ['こんちょう'], 一人: ['いちにん'], 上手: ['うわて'],
  三階: ['さんかい', 'さんがい'], 夜: ['よ', 'よる'], 傍: ['そば'], 額: ['がく', 'ひたい'], 大人: ['だいにん'],
}

export function shuffle(arr, rng = Math.random) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ---- words ---------------------------------------------------------------

// Quiz words of a card: the card itself, or for kanji cards their keywords.
function wordsOfCard(card) {
  if (card.topic === 'kanji') {
    const k = parseKanjiCard(card)
    return k.keywords
      .filter((w) => hasKanji(w.word) && KANA_ONLY.test(w.reading))
      .map((w) => ({ card, word: w.word, reading: w.reading, hint: `${k.kanji} = ${k.meaning}` }))
  }
  if (card.topic === 'frase' || !hasKanji(card.kana) || !KANA_ONLY.test(card.hiragana) || card.kana.length > 7) return []
  return [{ card, word: card.kana, reading: card.hiragana, hint: card.italiano }]
}

// Everything the generators look up, computed once per deck.
export function buildIndex(deck) {
  const words = deck.flatMap(wordsOfCard)
  const readingsOf = new Map(Object.entries(ALSO_READ).map(([w, r]) => [w, new Set(r)]))
  const kanjiReadings = new Map()
  const chunks = new Map() // readings of single kanji chunks, by length
  for (const w of words) {
    if (!readingsOf.has(w.word)) readingsOf.set(w.word, new Set())
    readingsOf.get(w.word).add(w.reading)
    for (const s of segmentFurigana(w.word, w.reading)) {
      if (!s.rt) continue
      if (!chunks.has(s.rt.length)) chunks.set(s.rt.length, new Set())
      chunks.get(s.rt.length).add(s.rt)
    }
  }
  for (const c of deck) {
    if (c.topic !== 'kanji') continue
    const k = parseKanjiCard(c)
    kanjiReadings.set(k.kanji, new Set([...k.on, ...k.kun].flatMap((r) => [r.split('.')[0], r.replace('.', '')])))
  }
  return { deck, words, readingsOf, kanjiReadings, chunks }
}

// ---- type A: wrong readings ------------------------------------------------

const VOICED = Object.fromEntries(
  ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'てで', 'とど', 'はば', 'ひび', 'ふぶ', 'へべ', 'ほぼ'].flatMap(
    ([a, b]) => [[a, b], [b, a]],
  ),
)

// Typical slips on one reading: long/short vowel, voiced/unvoiced, small っ.
export function misreadings(r) {
  const out = new Set()
  for (let i = 0; i < r.length; i++) {
    const [a, c, d] = [r.slice(0, i), r[i], r.slice(i + 1)]
    if (i > 0 && c === 'う' && /[おこそとのほもよろごぞどぼょゅうくすつぬふむゆるぐずぶ]/.test(r[i - 1])) out.add(a + d)
    if (i > 0 && c === 'い' && /[えけせてねめれげぜでべ]/.test(r[i - 1])) out.add(a + d)
    if (c === 'っ') out.add(a + d)
    if (/[ょゅこそとほもろごどよゆ]/.test(c) && d[0] !== 'う' && d[0] !== 'っ' && !/[ゃゅょ]/.test(d[0] || '')) out.add(a + c + 'う' + d)
    if (i > 0 && /[かきくけこさしすせそたちつてとぱぴぷぺぽ]/.test(c) && !/[っん]/.test(r[i - 1])) out.add(a + 'っ' + c + d)
    if (VOICED[c]) out.add(a + VOICED[c] + d)
  }
  out.delete(r)
  out.delete('')
  return [...out]
}

function questionA(w, ix, rng) {
  const segs = segmentFurigana(w.word, w.reading)
  if (!segs.some((s) => s.rt) || segs.map((s) => s.rt || s.text).join('') !== w.reading) return null
  const valid = new Set(ix.readingsOf.get(w.word))
  if ([...w.word].length === 1) ix.kanjiReadings.get(w.word)?.forEach((r) => valid.add(r))

  // Only the kanji part changes: okurigana would give the answer away.
  const variant = (i, rt) => segs.map((s, j) => (j === i ? rt : s.rt || s.text)).join('')
  const ok = (r) => !valid.has(r)
  const idx = segs.flatMap((s, i) => (s.rt ? [i] : []))
  const slips = idx.flatMap((i) => misreadings(segs[i].rt).map((rt) => variant(i, rt)))
  const others = idx.flatMap((i) =>
    [0, 1, -1].flatMap((d) => shuffle([...(ix.chunks.get(segs[i].rt.length + d) || [])], rng).slice(0, 6).map((rt) => variant(i, rt))),
  )
  const wrong = [...new Set([...shuffle(slips, rng).slice(0, 2), ...others, ...slips])].filter(ok).slice(0, 3)
  if (wrong.length < 3) return null
  return base('A', w, { prompt: w.word, answer: w.reading, options: shuffle([w.reading, ...wrong], rng) })
}

// ---- type B: look-alike kanji ----------------------------------------------

const SIMILAR = new Map()
for (const group of similarGroups)
  for (const a of group) {
    if (!SIMILAR.has(a)) SIMILAR.set(a, new Set())
    for (const b of group) if (b !== a) SIMILAR.get(a).add(b)
  }
export const similarKanji = (k) => [...(SIMILAR.get(k) || [])]

function questionB(w, ix, rng) {
  const chars = [...w.word]
  const at = chars.flatMap((c, i) => (hasKanji(c) ? [i] : []))
  const swap = (word, i, k) => word.map((c, j) => (j === i ? k : c))
  const one = at.flatMap((i) => similarKanji(chars[i]).map((k) => swap(chars, i, k)))
  const two = at.length < 2 ? [] : one.flatMap((v) => at.filter((i) => v[i] === chars[i]).flatMap((i) => similarKanji(chars[i]).map((k) => swap(v, i, k))))
  // Real words with the same reading would be right answers too.
  const homophones = new Set(ix.words.filter((x) => x.reading === w.reading).map((x) => x.word))
  const wrong = [...new Set([...shuffle(one, rng), ...shuffle(two, rng)].map((v) => v.join('')))].filter((v) => !homophones.has(v)).slice(0, 3)
  if (wrong.length < 3) {
    // Few look-alikes: complete with other kanji of the deck in the same place.
    const pool = shuffle([...ix.kanjiReadings.keys()], rng).filter((k) => !chars.includes(k))
    for (const k of pool) {
      if (wrong.length === 3) break
      const v = swap(chars, at[0], k).join('')
      if (!homophones.has(v) && !wrong.includes(v)) wrong.push(v)
    }
  }
  if (wrong.length < 3) return null
  return base('B', w, { prompt: w.reading, hint: w.hint, answer: w.word, options: shuffle([w.word, ...wrong], rng) })
}

// ---- type C: meaning → word --------------------------------------------------

// "andare (forma base)" and "andare / partire" share a sense: too close.
const senses = (it) =>
  it
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .split(/[/,;]/)
    .map((s) => s.trim())
    .filter(Boolean)

function questionC(card, ix, rng) {
  const mine = new Set(senses(card.italiano))
  const readings = new Set([card.hiragana])
  const taken = new Set([card.kana])
  const wrong = []
  const near = (c) => Math.abs((c.lessonNum || 0) - (card.lessonNum || 0))
  const pool = shuffle(ix.deck.filter((c) => c.topic === card.topic), rng).slice(0, 60).sort((a, b) => near(a) - near(b))
  for (const c of [...pool, ...shuffle(ix.deck, rng).slice(0, 60)]) {
    if (wrong.length === 3) break
    if (taken.has(c.kana) || readings.has(c.hiragana) || c.topic === 'frase' !== (card.topic === 'frase')) continue
    if (senses(c.italiano).some((s) => mine.has(s))) continue
    taken.add(c.kana)
    wrong.push(c)
  }
  if (wrong.length < 3) return null
  const cards = Object.fromEntries([card, ...wrong].map((c) => [c.kana, c]))
  return base('C', { card, word: card.kana, reading: card.hiragana }, {
    prompt: card.italiano, answer: card.kana, cards, options: shuffle(Object.keys(cards), rng),
  })
}

function base(type, w, q) {
  return { type, key: w.card.key, errorId: w.card.key, topic: w.card.topic, word: w.word, reading: w.reading, explain: w.hint || w.card.italiano, ...q }
}

// ---- type D: grammar -----------------------------------------------------------

function questionD(item, rng) {
  return {
    type: 'D', errorId: `g:${item.id}`, topic: 'grammatica', prompt: item.q, hint: item.it,
    answer: item.answer, options: shuffle([item.answer, ...item.wrong], rng), explain: item.why,
  }
}

// ---- session ---------------------------------------------------------------------

// Up to `size` different questions, spread over the chosen types.
//   cards   what to ask about (deck after the filters)
//   index   buildIndex(whole deck): where the distractors come from
//   errors  when given, only questions in "I miei errori"
export function buildSession({ types, cards, index, errors = null, size = SESSION_SIZE, rng = Math.random }) {
  const words = cards.flatMap(wordsOfCard)
  const make = {
    A: shuffle(words, rng).map((w) => () => questionA(w, index, rng)),
    B: shuffle(words, rng).map((w) => () => questionB(w, index, rng)),
    C: shuffle(cards.filter((c) => c.topic !== 'frase' && c.kana && c.italiano), rng).map((c) => () => questionC(c, index, rng)),
    D: shuffle(GRAMMAR.filter((g) => !errors || errors[`g:${g.id}`]), rng).map((g) => () => questionD(g, rng)),
  }
  const queues = types.map((t) => make[t])
  const used = new Set()
  const out = []
  while (out.length < size && queues.some((q) => q.length)) {
    for (const queue of queues) {
      if (out.length >= size) break
      while (queue.length) {
        const q = queue.pop()()
        if (!q || used.has(q.errorId)) continue
        used.add(q.errorId)
        out.push(q)
        break
      }
    }
  }
  return shuffle(out, rng)
}

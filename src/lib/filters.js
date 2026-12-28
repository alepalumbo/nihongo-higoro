// Study filter shared by Oggi, Flashcard, Quiz and the verb gym (persisted):
//   { lessons: null (all) | [numbers], kind: 'all'|'kanji'|'verbo', errorsOnly }
// Cards whose lesson is unknown count as lesson 0.

export const DEFAULT_FILTERS = { lessons: null, kind: 'all', errorsOnly: false }

const numOf = (card) => card.lessonNum ?? 0

export function lessonNumbers(deck) {
  return [...new Set(deck.map(numOf))].sort((a, b) => a - b)
}

export function lastLessons(all, n = 3) {
  return all.filter((x) => x > 0).slice(-n)
}

// Drop lessons that no longer exist; nothing left (or everything) means "all".
export function normalizeFilters(filters, all) {
  const f = { ...DEFAULT_FILTERS, ...(filters || {}) }
  if (!Array.isArray(f.lessons)) return { ...f, lessons: null }
  const lessons = f.lessons.filter((n) => all.includes(n))
  return { ...f, lessons: lessons.length && lessons.length < all.length ? lessons : null }
}

export function matchesLesson(filters, num) {
  return !filters.lessons || filters.lessons.includes(num ?? 0)
}

export function filterDeck(deck, filters, errors) {
  return deck.filter(
    (c) =>
      matchesLesson(filters, c.lessonNum) &&
      (filters.kind === 'all' || c.topic === filters.kind) &&
      (!filters.errorsOnly || errors[c.key]),
  )
}

export const verbId = (verb) => `${verb.romaji}|${verb.kana}`
export const verbErrorId = (verb, formKey) => `v:${verbId(verb)}|${formKey}`

// The verbs JSON has no lesson: take the first card of the deck that teaches
// the verb (any form of it), else the first notes page that mentions it
// (0 when it is nowhere: such a verb shows up only with "Tutte le lezioni").
export function verbLessons(verbs, deck, lessons) {
  const first = new Map()
  const note = (k, num) => {
    if (num && !(first.get(k) <= num)) first.set(k, num)
  }
  for (const c of deck) {
    note(`noun|${c.kana}`, c.lessonNum)
    if (c.topic !== 'verbo') continue
    note(c.kana, c.lessonNum)
    note(`${c.romaji}|${c.kana[0]}`, c.lessonNum)
  }
  const pages = lessons.filter((l) => l.num).sort((a, b) => a.num - b.num)
  const out = new Map()
  for (const v of verbs) {
    const nums = [
      first.get(v.kana),
      v.kana.length > 2 && v.kana.endsWith('する') && first.get(`noun|${v.kana.slice(0, -2)}`), // 練習 → 練習する
      ...[v.romaji, ...Object.values(v.forme)].map((r) => first.get(`${r}|${v.kana[0]}`)),
    ].filter(Boolean)
    if (!nums.length) {
      const romaji = new RegExp(`\\b(${[v.romaji, ...Object.values(v.forme)].map((r) => r.replace(/[^a-z ]/g, '')).join('|')})\\b`, 'i')
      const page = pages.find((p) => p.content.includes(v.kana) || romaji.test(p.content))
      if (page) nums.push(page.num)
    }
    out.set(verbId(v), nums.length ? Math.min(...nums) : 0)
  }
  return out
}

// Travel phrasebook (src/data/travel_phrases.json), always available offline.
import phrases from '../data/travel_phrases.json' with { type: 'json' }
import { rubyPlain, rubyReading } from './japanese.js'

export const PHRASES = phrases
export const TRAVEL_CATEGORIES = [
  { id: 'treni', label: 'Stazione e treni', icon: '🚆' },
  { id: 'ristorante', label: 'Ristorante', icon: '🍜' },
  { id: 'hotel', label: 'Hotel', icon: '🏨' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'emergenze', label: 'Emergenze', icon: '🚑' },
  { id: 'indicazioni', label: 'Indicazioni', icon: '🧭' },
  { id: 'saluti', label: 'Saluti', icon: '👋' },
]

const plain = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

// Phrases of a category ('all' = every one) matching the text in any script.
export function searchPhrases(list, query, category = 'all') {
  const q = plain(query.trim())
  return list.filter(
    (p) =>
      (category === 'all' || p.cat === category) &&
      (!q || [p.it, p.romaji, p.romaji.replace(/\s/g, ''), rubyPlain(p.jp), rubyReading(p.jp)].some((s) => plain(s).includes(q))),
  )
}

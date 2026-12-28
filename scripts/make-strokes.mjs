// Stroke-order data for the writing practice: public/strokes.json with every
// kanji of the CSV that animCJK knows, plus the list used to show the button.
//   npm run strokes                (downloads animCJK's graphicsJa.txt, 23 MB)
//   npm run strokes -- <file>      (uses a copy already on disk)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const URL_JA = 'https://raw.githubusercontent.com/parsimonhi/animCJK/master/graphicsJa.txt'
const local = process.argv[2]
const text = local ? readFileSync(local, 'utf8') : await (await fetch(URL_JA)).text()

const wanted = new Set(
  readFileSync('data/anki_nihongo_con_mayu.csv', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.startsWith('kanji;'))
    .flatMap((l) => [...l.split(';')[2]]),
)
const out = {}
for (const line of text.split('\n')) {
  if (!line.trim()) continue
  const { character, strokes, medians } = JSON.parse(line)
  if (wanted.has(character)) out[character] = { strokes, medians }
}
const missing = [...wanted].filter((k) => !out[k])
mkdirSync('public', { recursive: true })
writeFileSync('public/strokes.json', JSON.stringify(out))
writeFileSync('src/data/stroke_kanji.json', JSON.stringify(Object.keys(out).join('')) + '\n')
console.log(`${Object.keys(out).length} kanji con ordine dei tratti.`, missing.length ? `Mancano: ${missing.join('')}` : '')

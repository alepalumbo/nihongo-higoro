// Notebook colours for the lesson list. Pseudo-random but deterministic: the
// seed is the lesson number (or its title), so a colour never changes between
// renders, and neighbours never share one.

// `ink` is the text colour with enough contrast on `bg` (see the tests).
export const NOTEBOOK_COLORS = [
  { name: 'rosso', bg: '#c62828', ink: '#ffffff' },
  { name: 'blu', bg: '#1565c0', ink: '#ffffff' },
  { name: 'giallo', bg: '#fbc02d', ink: '#1a1a1a' },
  { name: 'verde', bg: '#2e7d32', ink: '#ffffff' },
  { name: 'viola', bg: '#7b1fa2', ink: '#ffffff' },
  { name: 'arancio', bg: '#f57c00', ink: '#1a1a1a' },
  { name: 'petrolio', bg: '#00796b', ink: '#ffffff' },
  { name: 'magenta', bg: '#c2185b', ink: '#ffffff' },
  { name: 'marrone', bg: '#795548', ink: '#ffffff' },
  { name: 'celeste', bg: '#4fc3f7', ink: '#1a1a1a' },
  { name: 'lime', bg: '#9ccc65', ink: '#1a1a1a' },
  { name: 'rosa', bg: '#f48fb1', ink: '#1a1a1a' },
]

// Small integer hash (FNV-1a + final mix) of the seed.
export function hashSeed(seed) {
  let h = 0x811c9dc5
  for (const ch of String(seed)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  return h >>> 0
}

// Colour index for each seed, in display order. Each item takes the colour of
// its hash unless the previous item (or, in a grid, the one above) already has
// it; then the next free colour. Appending lessons never recolours old ones.
export function assignNotebookColors(seeds, columns = 1) {
  const n = NOTEBOOK_COLORS.length
  const out = []
  seeds.forEach((seed, i) => {
    let c = hashSeed(seed) % n
    while ((i > 0 && out[i - 1] === c) || (columns > 1 && i >= columns && out[i - columns] === c)) c = (c + 1) % n
    out.push(c)
  })
  return out
}

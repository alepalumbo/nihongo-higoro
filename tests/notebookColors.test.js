import { describe, expect, it } from 'vitest'
import { assignNotebookColors, NOTEBOOK_COLORS } from '../src/lib/notebookColors.js'
import { cleanTitle } from '../src/lib/merge.js'

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const range = (n) => Array.from({ length: n }, (_, i) => i + 1)

describe('colori dei quaderni', () => {
  it('nessun adiacente uguale in lista e in griglia', () => {
    for (const cols of [1, 2, 3, 4, 5]) {
      const c = assignNotebookColors(range(500), cols)
      c.forEach((v, i) => {
        if (i > 0) expect(v).not.toBe(c[i - 1])
        if (cols > 1 && i >= cols) expect(v).not.toBe(c[i - cols])
      })
    }
  })
  it('deterministici e stabili quando si aggiungono lezioni', () => {
    expect(assignNotebookColors(range(27))).toEqual(assignNotebookColors(range(27)))
    expect(assignNotebookColors(range(40)).slice(0, 27)).toEqual(assignNotebookColors(range(27)))
  })
  it('da L15 in poi i colori sono vari', () => {
    expect(new Set(assignNotebookColors(range(27)).slice(14)).size).toBeGreaterThanOrEqual(6)
  })
  it('10-12 colori con testo leggibile (≥4.5:1)', () => {
    expect(NOTEBOOK_COLORS.length).toBeGreaterThanOrEqual(10)
    expect(new Set(NOTEBOOK_COLORS.map((c) => c.bg)).size).toBe(NOTEBOOK_COLORS.length)
    for (const c of NOTEBOOK_COLORS) expect(contrast(c.bg, c.ink), c.name).toBeGreaterThanOrEqual(4.5)
  })
  it("toglie l'emoji del quaderno dal titolo", () => {
    expect(cleanTitle('📗 Lezione 15 — 25 settembre 2026')).toBe('Lezione 15 — 25 settembre 2026')
    expect(cleanTitle('Lezione 3')).toBe('Lezione 3')
  })
})

import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import list from '../src/data/stroke_kanji.json' with { type: 'json' }

it('ogni kanji con il pulsante di scrittura ha tratti e linee mediane', () => {
  const data = JSON.parse(readFileSync('public/strokes.json', 'utf8'))
  expect([...list].sort()).toEqual(Object.keys(data).sort())
  for (const [k, d] of Object.entries(data)) {
    expect(d.strokes.length, k).toBeGreaterThan(0)
    expect(d.medians.length, k).toBe(d.strokes.length)
  }
  expect(data['山'].strokes.length).toBe(3)
  expect(data['食'].strokes.length).toBe(9)
  expect(existsSync('public/strokes-LICENSE.txt')).toBe(true)
})

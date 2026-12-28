import { describe, expect, it } from 'vitest'
import { conjugate, explainForm, FORMS, G1_FINALS, toRomaji, verifiedForm } from '../src/lib/conjugate.js'
import { BUNDLED_VERBS } from '../src/lib/verbs.js'

const V = (kana) => BUNDLED_VERBS.find((v) => v.kana === kana)
const compact = (s) => s.replace(/\s/g, '')

describe('coniugazioni di "Regole dei verbi" contro verbi_studiati.json', () => {
  it('tutte le 13 forme di tutti i verbi coincidono', () => {
    const diff = []
    let n = 0
    for (const v of BUNDLED_VERBS)
      for (const [key, romaji] of Object.entries(v.forme)) {
        n++
        const got = toRomaji(conjugate(v, key).reading)
        if (got !== compact(romaji)) diff.push(`${v.kana} ${key}: ${got} ≠ ${romaji}`)
      }
    expect(diff).toEqual([])
    expect(n).toBe(BUNDLED_VERBS.length * 13)
  })
  it('esempi chiave in giapponese', () => {
    const t = (v, k) => conjugate(V(v), k).text
    expect(t('書く', 'presente_formale')).toBe('書きます')
    expect(t('書く', 'forma_te')).toBe('書いて')
    expect(t('書く', 'plain_past')).toBe('書いた')
    expect(t('飲む', 'forma_te')).toBe('飲んで')
    expect(t('食べる', 'forma_te')).toBe('食べて')
    expect(t('行く', 'forma_te')).toBe('行って')
    expect(t('する', 'forma_te')).toBe('して')
    expect(t('来る', 'forma_te')).toBe('来て')
    expect(t('買う', 'neg_informale')).toBe('買わない')
    expect(t('勉強する', 'takunakatta')).toBe('勉強したくなかった')
    expect(conjugate(V('来る'), 'neg_informale').reading).toBe('こない')
    expect(conjugate(V('来る'), 'presente_formale').reading).toBe('きます')
  })
  it('casi non presenti nel JSON: ある e i verbi in ぬ', () => {
    const aru = { kana: 'ある', hiragana: 'ある', gruppo: 1 }
    expect(conjugate(aru, 'neg_informale').text).toBe('ない')
    expect(conjugate(aru, 'neg_informale_passato').text).toBe('なかった')
    expect(conjugate(aru, 'presente_formale').text).toBe('あります')
    expect(conjugate({ kana: '死ぬ', hiragana: 'しぬ', gruppo: 1 }, 'forma_te').text).toBe('死んで')
  })
  it('ogni finale G1 presente nel JSON segue la tabella て/た', () => {
    for (const [last, r] of Object.entries(G1_FINALS)) {
      for (const v of BUNDLED_VERBS.filter((x) => x.gruppo === 1 && x.kana.endsWith(last) && x.kana !== '行く')) {
        expect(toRomaji(v.hiragana.slice(0, -1) + r.te), v.kana).toBe(compact(v.forme.forma_te))
        expect(toRomaji(v.hiragana.slice(0, -1) + r.ta), v.kana).toBe(compact(v.forme.plain_past))
      }
    }
  })
  it('se il JSON dice altro, la forma in kana non viene mostrata', () => {
    const v = V('書く')
    expect(verifiedForm(v, 'forma_te').text).toBe('書いて')
    expect(verifiedForm({ ...v, forme: { ...v.forme, forma_te: 'kakite' } }, 'forma_te')).toBeNull()
    expect(verifiedForm({ ...v, hiragana: '' }, 'forma_te')).toBeNull()
  })
  it('la regola spiegata porta alla forma giusta', () => {
    expect(explainForm(V('書く'), 'forma_te')).toMatchObject({ rule: 'Gruppo 1: finale く → いて', steps: '書く → 書いて' })
    expect(explainForm(V('行く'), 'plain_past').rule).toMatch(/eccezione/)
    expect(explainForm(V('買う'), 'neg_informale').rule).toMatch(/う → わ/)
    expect(explainForm(V('食べる'), 'tai').rule).toBe('Gruppo 2: togli る e aggiungi たい')
    expect(explainForm(V('来る'), 'neg_informale').rule).toMatch(/si legge こ/)
    expect(explainForm(V('する'), 'presente_formale').rule).toBe('する è irregolare: する → し, poi + ます')
    for (const v of BUNDLED_VERBS) for (const f of FORMS) if (f.key !== 'dizionario') expect(explainForm(v, f.key).steps).toContain(conjugate(v, f.key).text)
  })
})

// Content of "Regole dei verbi" that is built from the conjugation module, so
// every example on the page is computed (and tested), not typed by hand.

import structures from '../data/verb_structures.json' with { type: 'json' }
import { conjugate, FORMS, G1_FINALS, groupRule, KURU, SURU } from './conjugate.js'

const v = (kana, hiragana, gruppo, italiano) => ({ kana, hiragana, gruppo, italiano })

export const EXAMPLES = {
  kaku: v('書く', 'かく', 1, 'scrivere'),
  nomu: v('飲む', 'のむ', 1, 'bere'),
  taberu: v('食べる', 'たべる', 2, 'mangiare'),
  miru: v('見る', 'みる', 2, 'vedere'),
  suru: { ...SURU, italiano: 'fare' },
  kuru: { ...KURU, italiano: 'venire' },
  aru: v('ある', 'ある', 1, "esserci (cose)"),
}

export const GROUPS = [
  {
    n: 1,
    name: 'Gruppo 1 · godan',
    verbs: [EXAMPLES.kaku, EXAMPLES.nomu, v('話す', 'はなす', 1, 'parlare'), v('待つ', 'まつ', 1, 'aspettare'), v('買う', 'かう', 1, 'comprare'), v('帰る', 'かえる', 1, 'tornare a casa')],
    how: 'Tutti i verbi che non finiscono in る, più quelli in -aru, -uru, -oru (分かる, 降る, 乗る).',
    change: "L'ultima sillaba cambia riga: く → か / き / く / け / こ.",
  },
  {
    n: 2,
    name: 'Gruppo 2 · ichidan',
    verbs: [EXAMPLES.taberu, EXAMPLES.miru, v('起きる', 'おきる', 2, 'alzarsi'), v('寝る', 'ねる', 2, 'dormire')],
    how: 'Finiscono in る preceduta da un suono in -e o -i: 食べる (be), 見る (mi).',
    change: 'Basta togliere る: la radice non cambia mai.',
  },
  {
    n: 3,
    name: 'Gruppo 3 · irregolari',
    verbs: [EXAMPLES.suru, EXAMPLES.kuru, v('勉強する', 'べんきょうする', 3, 'studiare')],
    how: 'Solo する, 来る e i verbi in 〜する (勉強する, 旅行する).',
    change: 'Vanno imparati a memoria: する → し, 来る → き / こ.',
  },
]

// Look like Group 2 (-eru / -iru) but are Group 1.
export const G1_EXCEPTIONS = [
  v('帰る', 'かえる', 1, 'tornare a casa'), v('入る', 'はいる', 1, 'entrare'), v('走る', 'はしる', 1, 'correre'), v('知る', 'しる', 1, 'sapere'),
  v('切る', 'きる', 1, 'tagliare'), v('要る', 'いる', 1, 'servire'), v('減る', 'へる', 1, 'diminuire'),
]

// て / た by final kana, one example each, grouped by result.
export const SOUND_ROWS = [
  { finals: ['う', 'つ', 'る'], verbs: [v('買う', 'かう', 1, 'comprare'), v('待つ', 'まつ', 1, 'aspettare'), v('帰る', 'かえる', 1, 'tornare')] },
  { finals: ['む', 'ぶ', 'ぬ'], verbs: [EXAMPLES.nomu, v('遊ぶ', 'あそぶ', 1, 'giocare'), v('死ぬ', 'しぬ', 1, 'morire')] },
  { finals: ['く'], verbs: [EXAMPLES.kaku] },
  { finals: ['ぐ'], verbs: [v('泳ぐ', 'およぐ', 1, 'nuotare')] },
  { finals: ['す'], verbs: [v('話す', 'はなす', 1, 'parlare')] },
].map((r) => ({ ...r, te: G1_FINALS[r.finals[0]].te, ta: G1_FINALS[r.finals[0]].ta }))

export const IRREGULAR_TE = [v('行く', 'いく', 1, 'andare'), EXAMPLES.kuru, EXAMPLES.suru]

// One row per form: rule and example for each group.
export const FORM_ROWS = FORMS.map((f) => ({
  ...f,
  cells: [
    { group: 1, rule: groupRule(1, f.key), examples: [EXAMPLES.kaku, EXAMPLES.nomu].map((x) => conjugate(x, f.key)) },
    { group: 2, rule: groupRule(2, f.key), examples: [conjugate(EXAMPLES.taberu, f.key)] },
    { group: 3, rule: null, examples: [EXAMPLES.suru, EXAMPLES.kuru].map((x) => conjugate(x, f.key)) },
  ],
}))

const BASE_LABEL = {
  forma_te: 'forma て', plain_past: 'passato informale (た)', neg_informale: 'negativo (ない)', forma_te_neg: 'なくて',
  dizionario: 'forma dizionario', radice: 'radice (ます senza ます)', tai: 'forma たい',
}

// The structures with their example verb conjugated: 書いて + ください.
export const buildStructures = (findVerb) =>
  structures.map((s) => {
    const base = conjugate(findVerb(s.verb), s.base).text
    return { ...s, baseLabel: BASE_LABEL[s.base], head: s.cut ? base.slice(0, -s.cut) : base }
  })
export const STRUCTURES = structures

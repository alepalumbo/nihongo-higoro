// Japanese verb conjugation in kana, used to SHOW the rules ("Regole dei
// verbi") and explain gym answers. The answers themselves always come from
// verbi_studiati.json; the tests check this module against every form there.

// How each form is built: which base of the verb, then what is added.
//   i  = base in -i (書き)   a = base in -a (書か)   te / ta = sound change
//   dict = dictionary form
export const FORMS = [
  { key: 'dizionario', label: 'Forma dizionario', base: 'dict', tail: '', it: 'scrivere / scrivo' },
  { key: 'presente_formale', label: 'Presente formale', base: 'i', tail: 'ます', it: 'scrivo' },
  { key: 'negativo_formale', label: 'Negativo formale', base: 'i', tail: 'ません', it: 'non scrivo' },
  { key: 'passato_formale', label: 'Passato formale', base: 'i', tail: 'ました', it: 'ho scritto' },
  { key: 'passato_neg_formale', label: 'Passato negativo formale', base: 'i', tail: 'ませんでした', it: 'non ho scritto' },
  { key: 'neg_informale', label: 'Negativo informale', base: 'a', tail: 'ない', it: 'non scrivo' },
  { key: 'plain_past', label: 'Passato informale', base: 'ta', tail: '', it: 'ho scritto' },
  { key: 'neg_informale_passato', label: 'Passato negativo informale', base: 'a', tail: 'なかった', it: 'non ho scritto' },
  { key: 'forma_te', label: 'Forma て', base: 'te', tail: '', it: 'scrivendo / e poi…' },
  { key: 'naide', label: 'て negativa: ないで', base: 'a', tail: 'ないで', it: 'senza scrivere' },
  { key: 'forma_te_neg', label: 'て negativa: なくて', base: 'a', tail: 'なくて', it: 'non scrivendo, quindi…' },
  { key: 'tai', label: 'Voglio fare', base: 'i', tail: 'たい', it: 'voglio scrivere' },
  { key: 'takunai', label: 'Non voglio fare', base: 'i', tail: 'たくない', it: 'non voglio scrivere' },
  { key: 'takatta', label: 'Volevo fare', base: 'i', tail: 'たかった', it: 'volevo scrivere' },
  { key: 'takunakatta', label: 'Non volevo fare', base: 'i', tail: 'たくなかった', it: 'non volevo scrivere' },
]
const FORM = Object.fromEntries(FORMS.map((f) => [f.key, f]))
FORM.radice = { key: 'radice', base: 'i', tail: '' } // 書き, for 〜ながら, 〜に行く…

// Final kana of Group 1 verbs → its -i and -a rows, て form, た form.
export const G1_FINALS = {
  う: { i: 'い', a: 'わ', te: 'って', ta: 'った' },
  つ: { i: 'ち', a: 'た', te: 'って', ta: 'った' },
  る: { i: 'り', a: 'ら', te: 'って', ta: 'った' },
  む: { i: 'み', a: 'ま', te: 'んで', ta: 'んだ' },
  ぶ: { i: 'び', a: 'ば', te: 'んで', ta: 'んだ' },
  ぬ: { i: 'に', a: 'な', te: 'んで', ta: 'んだ' },
  く: { i: 'き', a: 'か', te: 'いて', ta: 'いた' },
  ぐ: { i: 'ぎ', a: 'が', te: 'いで', ta: 'いだ' },
  す: { i: 'し', a: 'さ', te: 'して', ta: 'した' },
}

const isKuru = (v) => /(来る|くる)$/.test(v.kana) && Number(v.gruppo) === 3
const isIku = (v) => /(行く|いく)$/.test(v.kana) && v.hiragana.endsWith('いく')
const isAru = (v) => v.hiragana === 'ある' && Number(v.gruppo) === 1

// [part that stays, part that changes] for one spelling of the verb.
function build(verb, word, form) {
  const { base, tail } = form
  if (base === 'dict') return [word, '']
  const last = word.slice(-1)
  switch (Number(verb.gruppo)) {
    case 1: {
      if (base === 'a' && isAru(verb)) return ['', tail] // ある → ない
      const row = { ...G1_FINALS[last], ...(isIku(verb) ? { te: 'って', ta: 'った' } : {}) }
      return [word.slice(0, -1), row[base] + tail]
    }
    case 2:
      return [word.slice(0, -1), (base === 'te' ? 'て' : base === 'ta' ? 'た' : '') + tail]
    default: {
      const end = (base === 'te' ? 'て' : base === 'ta' ? 'た' : '') + tail
      if (isKuru(verb)) {
        // 来る keeps its kanji but the reading moves: き (ます, て, た), こ (ない).
        const head = word.slice(0, -2)
        return [head, (word.endsWith('来る') ? '来' : base === 'a' ? 'こ' : 'き') + end]
      }
      return [word.slice(0, -2), 'し' + end] // する → し
    }
  }
}

// Conjugated verb: { stem, ending } as written, { rStem, rEnding } in kana.
export function conjugate(verb, formKey) {
  const form = FORM[formKey]
  const [stem, ending] = build(verb, verb.kana, form)
  const [rStem, rEnding] = build(verb, verb.hiragana, form)
  return { stem, ending, text: stem + ending, rStem, rEnding, reading: rStem + rEnding }
}

// ---- rules in words --------------------------------------------------------

export function groupRule(group, formKey) {
  const { base, tail } = FORM[formKey]
  if (base === 'dict') return group === 1 ? 'finisce in -u (う, く, す, つ, む…)' : group === 2 ? 'finisce in -eru / -iru' : 'する, 来る'
  if (group === 1) {
    if (base === 'i') return `ultima sillaba in -i + ${tail}`
    if (base === 'a') return `ultima sillaba in -a + ${tail}`
    return `cambia secondo la finale (${base === 'te' ? 'って・んで・いて・いで・して' : 'った・んだ・いた・いだ・した'})`
  }
  if (group === 2) return `togli る + ${tail || (base === 'te' ? 'て' : 'た')}`
  return `する → ${conjugate(SURU, formKey).text}, 来る → ${conjugate(KURU, formKey).text}（${conjugate(KURU, formKey).reading}）`
}

export const SURU = { kana: 'する', hiragana: 'する', romaji: 'suru', gruppo: 3 }
export const KURU = { kana: '来る', hiragana: 'くる', romaji: 'kuru', gruppo: 3 }

// Why this verb takes this form: shown after a gym answer.
//   { group, rule, steps: '書く → 書き → 書きます' }
export function explainForm(verb, formKey) {
  const { base, tail } = FORM[formKey]
  const c = conjugate(verb, formKey)
  const g = Number(verb.gruppo)
  const last = verb.kana.slice(-1)
  const steps = `${verb.kana} → ${c.text}`
  if (g === 1) {
    if (base === 'a' && isAru(verb)) return { group: 1, rule: `ある è un'eccezione: il negativo è ${c.text}`, steps }
    if (base === 'te' || base === 'ta') {
      const rule = isIku(verb)
        ? `行く è un'eccezione: く → ${c.ending} (non ${base === 'te' ? 'いて' : 'いた'})`
        : `finale ${last} → ${c.ending}`
      return { group: 1, rule: `Gruppo 1: ${rule}`, steps }
    }
    const kana = G1_FINALS[last][base]
    const note = base === 'a' && last === 'う' ? ' (う diventa わ, non あ)' : ''
    return { group: 1, rule: `Gruppo 1: ${last} → ${kana}${note}, poi + ${tail}`, steps }
  }
  if (g === 2) return { group: 2, rule: `Gruppo 2: togli る e aggiungi ${c.ending}`, steps }
  if (isKuru(verb)) return { group: 3, rule: `来る è irregolare: qui 来 si legge ${c.rEnding[0]}`, steps: `${steps}（${c.reading}）` }
  return { group: 3, rule: `する è irregolare: する → し, poi + ${c.ending.slice(1)}`, steps }
}

// ---- kana → romaji (same spelling as the data files) -------------------------

const ROMAJI = Object.fromEntries(
  `あa いi うu えe おo かka きki くku けke こko がga ぎgi ぐgu げge ごgo さsa しshi すsu せse そso ざza じji ずzu ぜze ぞzo
   たta ちchi つtsu てte とto だda ぢji づzu でde どdo なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho ばba びbi ぶbu べbe ぼbo
   ぱpa ぴpi ぷpu ぺpe ぽpo まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をwo んn ゔvu
   ぁa ぃi ぅu ぇe ぉo`
    .split(/\s+/)
    .map((s) => [s[0], s.slice(1)]),
)
const SMALL = { ゃ: 'a', ゅ: 'u', ょ: 'o' }
const SMALL_VOWEL = { ぁ: 'a', ぃ: 'i', ぇ: 'e', ぉ: 'o' } // チェ che, フィ fi, ウィ wi

export function toRomaji(text) {
  // Katakana → hiragana first.
  const kana = [...text].map((ch) => (ch >= 'ァ' && ch <= 'ヶ' ? String.fromCharCode(ch.charCodeAt(0) - 0x60) : ch))
  let out = ''
  let double = false
  for (let i = 0; i < kana.length; i++) {
    const ch = kana[i]
    if (ch === 'っ') {
      double = true
      continue
    }
    let r = ROMAJI[ch] ?? ch
    if (ch === 'ー') r = out.slice(-1)
    const small = SMALL[kana[i + 1]]
    if (small) {
      r = r.slice(0, -1) + (/^(sh|ch|j)/.test(r) ? '' : 'y') + small
      i++
    }
    const vowel = SMALL_VOWEL[kana[i + 1]]
    if (vowel) {
      r = (r === 'u' ? 'w' : r.slice(0, -1)) + vowel
      i++
    }
    out += double ? r[0] + r : r
    double = false
  }
  return out
}

// Kana form of a verb of the JSON, or null when it doesn't match the romaji
// written there: the JSON is the authority, so nothing doubtful is shown.
export function verifiedForm(verb, formKey) {
  try {
    const c = conjugate(verb, formKey)
    return toRomaji(c.reading) === verb.forme[formKey].replace(/\s/g, '') ? c : null
  } catch {
    return null
  }
}

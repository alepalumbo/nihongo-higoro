import { useCallback, useMemo, useState } from 'react'
import { conjugate, FORMS, toRomaji, verifiedForm } from '../../lib/conjugate.js'
import { verbId } from '../../lib/filters.js'
import { buildStructures, EXAMPLES, FORM_ROWS, G1_EXCEPTIONS, GROUPS, IRREGULAR_TE, SOUND_ROWS } from '../../lib/verbRules.js'
import { BUNDLED_VERBS } from '../../lib/verbs.js'
import Ruby from '../Ruby.jsx'
import CheatSheet from './CheatSheet.jsx'
import Conjugated from './Conjugated.jsx'

const SECTIONS = [
  { id: 'groups', label: 'I 3 gruppi' },
  { id: 'forms', label: 'Tutte le forme' },
  { id: 'te', label: 'Forma て / た' },
  { id: 'structures', label: 'Strutture' },
  { id: 'try', label: 'Provalo' },
  { id: 'sheet', label: 'Cheat sheet' },
]
const GROUP_BG = { 1: 'bg-blue-700', 2: 'bg-green-700', 3: 'bg-amber-700' }

// "Regole dei verbi". `verbs` = verbi_studiati.json, `onOpenGym(verb)` jumps
// to the gym on that verb.
export default function VerbRules({ verbs, onOpenGym, onError }) {
  const [section, setSection] = useState('groups')
  // Examples use verbs of the JSON; a sync could drop one, the bundle has all.
  const findVerb = useCallback((kana) => verbs.find((v) => v.kana === kana) || BUNDLED_VERBS.find((v) => v.kana === kana), [verbs])

  return (
    <div className="space-y-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Regole dei verbi">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={[
              'tap shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
              section === s.id ? 'bg-accent-600 text-white ring-accent-600' : 'bg-surface text-muted ring-line hover:text-txt',
            ].join(' ')}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div key={section} className="tab-enter" role="tabpanel">
        {section === 'groups' && <Groups />}
        {section === 'forms' && <Forms />}
        {section === 'te' && <TeForm />}
        {section === 'structures' && <Structures findVerb={findVerb} />}
        {section === 'try' && <TryIt verbs={verbs} onOpenGym={onOpenGym} />}
        {section === 'sheet' && <CheatSheet findVerb={findVerb} onError={onError} />}
      </div>
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-line">
      {title && <h3 className="mb-3 font-semibold text-txt">{title}</h3>}
      {children}
    </section>
  )
}

function GroupBadge({ n }) {
  return <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${GROUP_BG[n]}`}>G{n}</span>
}

function VerbChip({ v }) {
  return (
    <span className="rounded-xl bg-bg px-3 py-1.5 text-center ring-1 ring-line">
      <span className="block font-jp text-base font-semibold text-txt">{v.kana}</span>
      <span className="block text-[11px] text-muted">
        {toRomaji(v.hiragana)} · {v.italiano}
      </span>
    </span>
  )
}

function Groups() {
  return (
    <div className="space-y-4">
      {GROUPS.map((g) => (
        <Panel key={g.n}>
          <div className="mb-2 flex items-center gap-2">
            <GroupBadge n={g.n} />
            <h3 className="font-semibold text-txt">{g.name.split(' · ')[1]}</h3>
          </div>
          <p className="text-sm text-txt">
            <strong>Come riconoscerlo:</strong> {g.how}
          </p>
          <p className="mt-1 text-sm text-txt">
            <strong>Come cambia:</strong> {g.change}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.verbs.map((v) => (
              <VerbChip key={v.kana} v={v} />
            ))}
          </div>
        </Panel>
      ))}
      <Panel title="Il trucco per i verbi in る">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-txt">
          <li>
            Suono prima di る = <strong>a, u, o</strong> → sempre Gruppo 1 (分かる, 降る, 乗る), tranne する e 来る.
          </li>
          <li>
            Suono prima di る = <strong>e, i</strong> → quasi sempre Gruppo 2 (食べる, 見る).
          </li>
          <li>Eccezioni da ricordare: sembrano Gruppo 2 ma sono Gruppo 1.</li>
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {G1_EXCEPTIONS.map((v) => (
            <VerbChip key={v.kana} v={v} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          Attenzione alle coppie con lo stesso suono: 帰る (G1, tornare: 帰ります) e 変える (G2, cambiare: 変えます); 切る (G1, tagliare: 切ります)
          e 着る (G2, indossare: 着ます).
        </p>
      </Panel>
    </div>
  )
}

function Forms() {
  return (
    <div className="space-y-3">
      <p className="px-1 text-sm text-muted">
        La parte <span className="verb-ending font-semibold">colorata</span> è quella che cambia, il resto è la radice.
      </p>
      {FORM_ROWS.map((r) => (
        <details key={r.key} open className="group rounded-2xl bg-surface shadow-soft ring-1 ring-line">
          <summary className="tap flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3">
            <span className="font-semibold text-txt">
              {r.label} {r.tail && <span className="font-jp font-normal text-muted">〜{r.tail}</span>}
            </span>
            <span className="flex items-center gap-3 text-xs text-muted">
              “{r.it}”
              <span className="text-accent-500 transition-transform group-open:rotate-180" aria-hidden>
                ▾
              </span>
            </span>
          </summary>
          <ul className="divide-y divide-line border-t border-line px-5">
            {r.cells.map((c) => (
              <li key={c.group} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <GroupBadge n={c.group} />
                <span className="flex gap-5">
                  {c.examples.map((e, i) => (
                    <Conjugated key={i} c={e} />
                  ))}
                </span>
                {c.rule && <span className="text-xs text-muted sm:ml-auto">{c.rule}</span>}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}

function TeForm() {
  return (
    <div className="space-y-4">
      <Panel title="Gruppo 1: dipende dall'ultima sillaba">
        <ul className="divide-y divide-line">
          {SOUND_ROWS.map((r) => (
            <li key={r.finals[0]} className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 py-3">
              <span className="font-jp text-xl font-bold text-txt">
                {r.finals.join('・')}
                <span className="verb-ending block text-base">
                  → {r.te} / {r.ta}
                </span>
              </span>
              <span className="flex flex-wrap gap-x-5 gap-y-2">
                {r.verbs.map((v) => (
                  <Pair key={v.kana} v={v} />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Gruppo 2">
        <p className="mb-2 text-sm text-txt">Togli る e aggiungi て / た, senza cambi di suono.</p>
        <div className="flex gap-6">
          <Pair v={EXAMPLES.taberu} />
          <Pair v={EXAMPLES.miru} />
        </div>
      </Panel>
      <Panel title="Eccezioni">
        <div className="flex flex-wrap gap-6">
          {IRREGULAR_TE.map((v) => (
            <Pair key={v.kana} v={v} />
          ))}
        </div>
        <p className="mt-3 text-sm text-txt">
          <span className="font-jp">行く</span> finisce in く ma fa <strong className="font-jp">行って / 行った</strong>, non 行いて.
        </p>
      </Panel>
      <Panel title="ある: il negativo è ない">
        <p className="mb-3 text-sm text-txt">ある (esserci, per le cose) è un Gruppo 1 regolare, tranne nel negativo informale: non esiste あらない.</p>
        <div className="flex flex-wrap gap-6">
          {['presente_formale', 'forma_te', 'neg_informale', 'neg_informale_passato'].map((k) => (
            <Conjugated key={k} c={conjugate(EXAMPLES.aru, k)} />
          ))}
        </div>
      </Panel>
    </div>
  )
}

function Pair({ v }) {
  return (
    <span className="text-sm">
      <span className="font-jp text-muted">{v.kana} →</span>
      <span className="mt-0.5 flex gap-3">
        <Conjugated c={conjugate(v, 'forma_te')} />
        <Conjugated c={conjugate(v, 'plain_past')} />
      </span>
    </span>
  )
}

function Structures({ findVerb }) {
  const list = useMemo(() => buildStructures(findVerb), [findVerb])
  return (
    <ul className="space-y-3">
      {list.map((s) => (
        <li key={s.pattern}>
          <Panel>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-jp text-lg font-bold text-txt">{s.pattern}</h3>
              <span className="text-sm text-muted">{s.meaning}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {s.baseLabel}: <span className="font-jp text-txt">{s.head}</span> + <span className="verb-ending font-jp">{s.tail}</span>
            </p>
            <p className="mt-3 text-lg leading-loose text-txt">
              <Ruby text={s.q} />
            </p>
            <p className="text-sm text-txt">{s.it}</p>
            {s.note && <p className="mt-2 text-xs text-muted">💡 {s.note}</p>}
          </Panel>
        </li>
      ))}
    </ul>
  )
}

function TryIt({ verbs, onOpenGym }) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const verb = picked || verbs[0]
  const q = query.trim().toLowerCase()
  const found = useMemo(
    () => (q ? verbs.filter((v) => [v.kana, v.hiragana, v.romaji, v.italiano, v.forme.presente_formale].some((s) => s.toLowerCase().includes(q))) : verbs),
    [verbs, q],
  )

  return (
    <div className="space-y-4">
      <Panel>
        <label className="text-sm font-semibold text-txt" htmlFor="verb-search">
          Scegli un verbo ({verbs.length})
        </label>
        <input
          id="verb-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="romaji, kana, kanji o italiano…"
          className="mt-2 w-full rounded-xl bg-bg px-4 py-3 text-base text-txt ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-accent-400"
        />
        <div className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto p-0.5">
          {found.map((v) => (
            <button
              key={verbId(v)}
              onClick={() => setPicked(v)}
              aria-pressed={v === verb}
              className={[
                'tap rounded-xl px-3 font-jp text-sm font-semibold ring-1 transition',
                v === verb ? 'bg-accent-600 text-white ring-accent-600' : 'bg-bg text-txt ring-line hover:ring-accent-400',
              ].join(' ')}
            >
              {v.kana}
            </button>
          ))}
          {!found.length && <p className="text-sm text-muted">Nessun verbo trovato.</p>}
        </div>
      </Panel>

      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-jp text-3xl font-bold text-txt">{verb.kana}</p>
            <p className="text-sm text-muted">
              {verb.hiragana} · {verb.romaji} · {verb.italiano}
            </p>
            {verb.nota && <p className="mt-1 text-xs text-muted">{verb.nota}</p>}
          </div>
          <GroupBadge n={verb.gruppo} />
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {FORMS.filter((f) => verb.forme[f.key]).map((f) => {
            const c = verifiedForm(verb, f.key)
            return (
            <li key={f.key} className="flex items-center justify-between gap-4 py-2">
              <span className="text-xs text-muted">{f.label}</span>
              <span className="text-right">
                {c && <Conjugated c={c} />}
                <span className="block text-xs text-muted">{verb.forme[f.key]}</span>
              </span>
            </li>
            )
          })}
        </ul>
        <button
          onClick={() => onOpenGym(verb)}
          className="tap mt-4 w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700"
        >
          🏋️ Allenati su {verb.kana}
        </button>
      </Panel>
    </div>
  )
}

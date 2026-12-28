import { useMemo, useRef } from 'react'
import { isNative, saveTextFile } from '../../lib/files.js'
import { buildStructures, FORM_ROWS, G1_EXCEPTIONS, SOUND_ROWS } from '../../lib/verbRules.js'

// Self-contained style: the same markup is shown here, printed and exported.
const CSS = `
.cheat{background:#fff;color:#1a1a1a;font:11px/1.35 "Segoe UI",system-ui,"Noto Sans JP","Yu Gothic",sans-serif;padding:10px;min-width:726px}
.cheat h2{font-size:17px;margin:0 0 5px;font-weight:700}.cheat h3{font-size:12.5px;margin:9px 0 4px;font-weight:700;color:#3730a3}
.cheat table{border-collapse:collapse;width:100%}.cheat th,.cheat td{border:1px solid #c9c9d2;padding:3px 4px;text-align:left;vertical-align:top}
.cheat th{background:#eef2ff;font-weight:600}.cheat b{color:#b91c1c;font-weight:600}.cheat .jp{font-size:11.5px;white-space:nowrap}
.cheat small{color:#55555f;font-size:10px}.cheat .cols{columns:2;column-gap:14px;margin:0;padding:0;list-style:none}.cheat .cols li{break-inside:avoid;padding:1.5px 0}
@media print{@page{size:A4 portrait;margin:9mm}body{margin:0}.cheat{padding:0;min-width:0}.cheat th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`

const JP = ({ c }) => (
  <span className="jp">
    {c.stem}
    <b>{c.ending}</b>
  </span>
)

export default function CheatSheet({ findVerb, onError }) {
  const ref = useRef(null)
  const structures = useMemo(() => buildStructures(findVerb), [findVerb])

  const html = () =>
    `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Verbi giapponesi — cheat sheet</title><style>${CSS}</style></head><body>${ref.current.outerHTML}</body></html>`

  // Print only the sheet, through an off-screen frame. The Android WebView has
  // no print dialog: there the sheet is shared as an HTML file instead.
  const print = async () => {
    if (isNative()) {
      await saveTextFile('verbi-cheat-sheet.html', html(), 'text/html').catch(() => onError('Non sono riuscito a condividere il foglio.'))
      return
    }
    const frame = document.createElement('iframe')
    frame.style.cssText = 'position:fixed;right:100%;width:210mm;height:297mm'
    frame.srcdoc = html()
    frame.onload = () => {
      frame.contentWindow.onafterprint = () => frame.remove()
      frame.contentWindow.print()
    }
    document.body.append(frame)
  }

  return (
    <div className="space-y-3">
      <button
        onClick={print}
        className="tap w-full rounded-xl bg-accent-600 py-3 text-sm font-semibold text-white shadow-soft hover:bg-accent-700"
      >
        {isNative() ? 'Condividi il foglio (HTML da stampare)' : '🖨️ Stampa (una pagina A4)'}
      </button>
      <style>{CSS}</style>
      <div className="overflow-x-auto rounded-2xl shadow-soft ring-1 ring-line">
        <div className="cheat" ref={ref}>
          <h2>Verbi giapponesi — tutto in una pagina</h2>
          <table>
            <thead>
              <tr>
                <th>Forma</th>
                <th>Gruppo 1 (書く, 飲む)</th>
                <th>Gruppo 2 (食べる)</th>
                <th>する</th>
                <th>来る</th>
              </tr>
            </thead>
            <tbody>
              {FORM_ROWS.map((r) => (
                <tr key={r.key}>
                  <td>{r.label}</td>
                  <td>
                    <JP c={r.cells[0].examples[0]} />, <JP c={r.cells[0].examples[1]} /> <small>{r.cells[0].rule}</small>
                  </td>
                  <td>
                    <JP c={r.cells[1].examples[0]} /> <small>{r.cells[1].rule}</small>
                  </td>
                  <td>
                    <JP c={r.cells[2].examples[0]} />
                  </td>
                  <td>
                    <JP c={r.cells[2].examples[1]} /> <small>{r.cells[2].examples[1].reading}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Forma て / た del Gruppo 1</h3>
          <table>
            <tbody>
              <tr>
                {SOUND_ROWS.map((r) => (
                  <td key={r.te + r.finals[0]}>
                    <span className="jp">
                      {r.finals.join('・')} → <b>{r.te}</b> / <b>{r.ta}</b>
                    </span>
                  </td>
                ))}
                <td>
                  <span className="jp">
                    行く → 行<b>って</b> / 行<b>った</b>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <h3>Attenzione</h3>
          <div>
            Sembrano Gruppo 2 ma sono Gruppo 1: <span className="jp">{G1_EXCEPTIONS.map((v) => v.kana).join('・')}</span>. Negativo di ある:{' '}
            <span className="jp">ない</span>. Verbi in う: 買う → 買<b>わ</b>ない.
          </div>
          <h3>Strutture</h3>
          <ul className="cols">
            {structures.map((s) => (
              <li key={s.pattern}>
                <span className="jp">
                  {s.head}
                  <b>{s.tail}</b>
                </span>{' '}
                <small>
                  {s.meaning} · {s.baseLabel}
                </small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

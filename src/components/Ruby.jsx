import { parseRuby } from '../lib/japanese.js'

// Sentence with inline furigana ("駅[えき]へ行[い]きます") as <ruby>.
export default function Ruby({ text, className = '' }) {
  return (
    <span className={`font-jp ${className}`}>
      {parseRuby(text).map((s, i) =>
        s.rt ? (
          <ruby key={i}>
            {s.text}
            <rt>{s.rt}</rt>
          </ruby>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </span>
  )
}

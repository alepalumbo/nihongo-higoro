// A conjugated verb (see lib/conjugate.js) with the part that changes in
// colour, and its reading underneath when it is written with kanji.
export default function Conjugated({ c, className = 'text-lg', reading = true }) {
  return (
    <span className="inline-block whitespace-nowrap font-jp leading-tight">
      <span className={`font-semibold text-txt ${className}`}>
        {c.stem}
        <span className="verb-ending">{c.ending}</span>
      </span>
      {reading && c.reading !== c.text && (
        <span className="block text-[11px] text-muted">
          {c.rStem}
          <span className="verb-ending">{c.rEnding}</span>
        </span>
      )}
    </span>
  )
}

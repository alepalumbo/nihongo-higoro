// App sections — shared by the top tabs (tablet/desktop) and BottomNav.
// `main` sections have a slot in the mobile bar, the others are under "Altro".
export const TABS = [
  { id: 'today', label: 'Oggi', icon: '📅', main: true },
  { id: 'lessons', label: 'Lezioni', icon: '📖', main: true },
  { id: 'flashcards', label: 'Flashcard', icon: '🃏' },
  { id: 'quiz', label: 'Quiz', icon: '📝', main: true },
  { id: 'verbs', label: 'Verbi', icon: '🏋️', main: true },
  { id: 'kanji', label: 'Kanji', icon: '漢' },
  { id: 'travel', label: 'Viaggio', icon: '✈️' },
  { id: 'stats', label: 'Statistiche', icon: '📊' },
]

export default function Tabs({ active, onChange }) {
  return (
    <nav
      className="flex items-center gap-1 overflow-x-auto rounded-full bg-surface p-1 shadow-soft ring-1 ring-line"
      aria-label="Sezioni"
    >
      {TABS.map((t) => {
        const on = active === t.id
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            aria-current={on ? 'page' : undefined}
            className={[
              'tap relative flex-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-all duration-300',
              on ? 'bg-accent-600 text-white shadow' : 'text-muted hover:text-accent-500',
            ].join(' ')}
          >
            {t.label}
          </button>
        )
      })}
    </nav>
  )
}

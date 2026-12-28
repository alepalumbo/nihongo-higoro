# Nihongo Higoro 🎴

App offline per imparare il giapponese: ripasso dilazionato, quiz stile JLPT, palestra e regole dei verbi, kanji con ordine dei tratti, frasi di viaggio e gli appunti delle lezioni. React + Vite + Tailwind + Capacitor, tutto in `localStorage`, nessun backend.

## Avvio

```bash
npm install
npm run dev
```

Per l'uso normale: `Nihongo.bat` (serve la build su `http://localhost:5173`); dopo un aggiornamento del codice, prima `Nihongo-aggiorna.bat`.

| Comando | Cosa fa |
|---|---|
| `npm run build` | build di produzione in `dist/` |
| `npm test` | test (Vitest), anche sui file reali di `data/` |
| `npm run icons` | rigenera favicon, icone PWA/Windows/Android e splash da `resources/icon.png` |
| `npm run strokes` | rigenera i dati dei tratti per i kanji del CSV (scarica animCJK, 23 MB) |

## Funzioni

- **Oggi** — ripasso dilazionato (SM-2): Di nuovo / Difficile / Bene / Facile, schede in scadenza e limite giornaliero di schede nuove (predefinito 20).
- **Lezioni** — gli appunti `.md`, un quaderno colorato per lezione, con indice e ricerca.
- **Flashcard** — JP→IT / IT→JP, ✓/✗, punteggio, mescola, filtro per topic.
- **Quiz** — 10 domande stile JLPT: lettura, grafia (kanji simili), significato, grammatica (`src/data/grammar_quiz.json`). A fine quiz si ripassano gli errori.
- **Verbi → Palestra** — 13 forme, scelta multipla o scrittura in romaji; dopo la risposta mostra la regola applicata.
- **Verbi → Regole** — i 3 gruppi, tutte le forme, forma て/た, 18 strutture, "Provalo" su ogni verbo, cheat sheet stampabile in una pagina (nell'APK si condivide come HTML).
- **Kanji** — griglia per categoria, dettaglio on/kun, ordine dei tratti ("Guarda" / "Scrivi tu"), quiz.
- **Viaggio** — frasario con furigana, romaji e italiano; ricerca e categorie.
- **Statistiche** — viste/imparate, accuratezza, serie di giorni (≥10 risposte), ultimi 7 giorni, kanji verso N4 (~300), avanzamento per lezione, **backup JSON** dei progressi.
- **Filtri condivisi** — lezioni (anche più di una), "ultime 3 lezioni", "solo i miei errori", "solo kanji", "solo verbi": valgono per Oggi, Flashcard, Quiz e palestra verbi (qui solo lezioni ed errori).
- **Furigana** — 漢字＋ふりがな → ひらがな → Romaji. **Tema** chiaro/scuro.

### Come funzionano i progressi

- Ogni scheda è riconosciuta da `topic + romaji + kana`: un sync o un CSV nuovo non tocca i progressi (cambiano solo se cambia uno di quei tre campi).
- **Imparata** = intervallo di ripasso di almeno 21 giorni.
- **I miei errori**: ci entra ogni risposta sbagliata, ne esce dopo due risposte giuste di fila.

## Sincronizzazione da GitHub

Il pulsante **☁️ Sincronizza** scarica da `alepalumbo/nihongo-higoro` (cartella `data/`):

- `anki_nihongo_con_mayu.csv` → flashcard (sostituisce il mazzo)
- `giapponese_con_mayu.md` → appunti (aggiunti/aggiornati, mai cancellati)
- `verbi_studiati.json` → palestra verbi

I tre file vengono scaricati e validati **prima** di scrivere: se uno manca (404), non è valido o non c'è rete, i dati locali restano intatti e compare un messaggio d'errore. Offline il pulsante è disabilitato: resta l'upload manuale (⬆️).

## Formato CSV

```
topic;romaji;kana;italiano;hiragana[;tag]
```

- Niente header. Separatore `;`. L'upload **sostituisce** tutto il mazzo (con anteprima e conferma).
- `tag` (6ª colonna, opzionale): `L16`, `16` o `Lezione 16`. **Se manca, la lezione viene dedotta**: le righe del CSV sono in ordine di lezione, e ogni carta viene abbinata alla lezione del file `.md` in cui compare la parola (sequenza sempre non decrescente). Senza l'`.md` queste carte restano "Senza lezione".
- Topic: `sostantivo, aggettivo, verbo, frase, espressione, ora, mese, giorno, colore, numero, saluto, kanji, altro`.

### Card kanji

```
kanji;yama / san;山;montagna;kun: やま | on: さん — 富士山(ふじさん)・山にのぼる;L18
```

- `hiragana` = letture, poi `—`, poi parole chiave `parola(lettura)` (la lettura è facoltativa).
- Le colonne kanji/romaji possono anche essere scambiate: l'app riconosce da sola quale campo è il kanji.
- Letture tutte in hiragana: l'ordine atteso è **prima kun'yomi, poi on'yomi** (`やま・さん`).
- **Scrivi l'on'yomi in katakana** (サン) e il kun'yomi in hiragana (やま): così le letture vengono etichettate con certezza. In alternativa: `訓: やま / 音: さん`. Se è tutto in hiragana, l'app deduce on/kun dalle parole chiave (best effort).
- Okurigana col punto: `た.べる`.
- La categoria viene da `src/data/kanji_categories.json`: un kanji nuovo va in "Altro" (con un avviso in console) finché non lo aggiungi lì. Il pulsante di scrittura compare dopo `npm run strokes` e una nuova build.

## Verbi

Le risposte della palestra vengono **solo** da `verbi_studiati.json`: la versione scaricata con **Sincronizza** se presente, altrimenti la copia inclusa nella build ([data/verbi_studiati.json](data/verbi_studiati.json)). `src/lib/conjugate.js` serve a mostrare forme in kana e regole: i test lo confrontano con tutte le forme del JSON e, se una non coincide, l'app mostra solo quella del JSON.

## Android (APK offline)

Vedi [BUILDING.md](BUILDING.md). In breve:

```bash
npm run build
npx cap sync android
npx cap open android   # poi Build → Build APK in Android Studio
```

## Storage (localStorage)

| Chiave | Contenuto |
|--------|-----------|
| `mayu_lessons` | `[{ title, content }]` |
| `mayu_cards` | `[{ topic, romaji, kana, furigana, hiragana, italiano, lessonRef? }]` |
| `mayu_stats` | `{ studiedDates, correctDates, seen, correct, sessions, lastStudyAt, topicSeen, topicErrors }` |
| `mayu_progress` | `{ srs, seen, errors, newLog, prefs }` |
| `mayu_filters` | `{ lessons, kind, errorsOnly }` |
| `mayu_verbi_prefs` | impostazioni della palestra verbi |
| `mayu_verbi` | `verbi_studiati.json` dall'ultima sincronizzazione |
| `mayu_darkmode` | `true` / `false` |

## Crediti

Ordine dei tratti: [animCJK](https://github.com/parsimonhi/animCJK) (Arphic Public License, vedi `public/strokes-LICENSE.txt`), disegnato con [hanzi-writer](https://hanziwriter.org) (MIT).

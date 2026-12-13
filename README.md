# Baderegeln mit Quappi 🐸💦

Interaktive Lern-App für Kinder (ab ca. 5 Jahren), mit der sie die Baderegeln der **Schwimmschule Quappi** lernen und vor allem verstehen, **warum** es jede Regel gibt.

- 10 Baderegeln + 6 Stationen „Selbstrettung“ in vier Kategorien wie die PDF-Seiten, jeweils mit animierter Szene, Frage und Begründung. Selbstrettungs-Stationen haben mehrere kleine Lernschritte (`schritte` in `rules.json`), jede Kategorie endet mit einer Wiederholung.
- Die Trainer Mehrshad und Lilly führen als Comicfiguren durch die App, Linus, Lina und Laura helfen in einzelnen Stationen
- Alle Texte werden vorgelesen, jede Figur mit eigener Stimme
- Großes Quiz, Sticker-Album und Urkunde zum Ausdrucken
- Elternbereich (hinter einer Rechenaufgabe) mit allen Originaltexten und Begründungen
- Keine Werbung, kein Login, keine Daten nach außen, funktioniert offline

**Quelle der Inhalte:** ausschließlich [Baderegeln_Silber_Gold.pdf](https://schwimmschule-quappi.de/Baderegeln_Silber_Gold.pdf).

## App benutzen

Die App läuft unter **https://lukasr05.github.io/baderegeln-lernapp/** (sobald GitHub Pages aktiviert ist, siehe unten).

Auf Tablet oder Handy zum Home-Bildschirm hinzufügen, dann sieht sie aus wie eine normale App und läuft auch ohne Internet:

- **iPad / iPhone (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“

Tipp: Damit das Vorlesen offline klappt, sollte auf dem Gerät eine deutsche Stimme installiert sein (iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch).

## Lokal starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm start
```

Dann im Browser die angezeigte Adresse öffnen (z. B. http://localhost:5173). Über die „Network“-Adresse geht das auch vom Tablet im selben WLAN.

## Texte ändern

Alle Texte stehen in zwei Dateien, Programmieren ist dafür nicht nötig:

| Datei | Inhalt |
| --- | --- |
| `src/content/rules.json` | Alle Stationen: Originaltext aus dem PDF, kindgerechte Fassung, Begründung, Geschichte, Frage, Antworten, Sticker |
| `src/content/characters.json` | Quappi, Flossi und die Trainer: Namen, Vorstellung, Lob-Sätze und Aussehen (Haarfarbe, Frisur, Bart, Brille) |

Wichtige Felder einer Station in `rules.json`:

- `original`: wörtlicher Text aus dem PDF (wird im Elternbereich gezeigt)
- `kindgerecht`: kurze Fassung für Kinder
- `grund.kind`: der „…, weil …“-Satz, den der Trainer vorliest
- `grund.herkunft`: `"pdf"`, wenn das PDF den Grund nennt, sonst `"abgeleitet"`
- `geschichte.falsch` / `geschichte.folge` / `geschichte.richtig`: was in den Szenen passiert
- `antworten`: 2–3 Antworten mit Emoji-Bild, genau eine mit `"richtig": true`
- `erzaehler` / `helfer`: welche Trainer in der Station sprechen (`mehrshad`, `lilly`, `linus`, `lina`, `laura`)

Nach einer Änderung prüfen:

```bash
npm run check
```

Auf GitHub kann man die Dateien auch direkt im Browser bearbeiten (Stift-Symbol). Nach dem Speichern auf `main` wird die App automatisch neu veröffentlicht.

Die Animationen selbst stehen in `src/scenes.js` (Szenen) und `src/art.js` (gezeichnete Figuren).

## Stimmen (natürliches Vorlesen)

Jede Figur hat eine eigene Stimme. Die Sätze werden **einmalig** mit [ElevenLabs](https://elevenlabs.io) als MP3 erzeugt und liegen dann in `public/audio/`. Die App spielt sie offline ab. Fehlt eine Datei, liest die Gerätestimme vor (mit eigener Tonhöhe pro Figur).

**Einrichten (einmalig):**

1. Bei ElevenLabs ein **kostenloses** Konto anlegen. Der Gratis-Tarif hat 10.000 Credits im Monat (1 Credit pro Zeichen), die App braucht insgesamt etwa 11.200. Die Stimmen werden in der Reihenfolge der Stationen erzeugt: Im ersten Monat bekommen alle Stationen echte Stimmen, nur ein paar Sätze (Trainer-Team, Quiz-Ausrufe) kommen im nächsten Monat dazu. Bis dahin liest dort die Gerätestimme. Bereits erzeugte Sätze kosten nie wieder etwas.
2. In ElevenLabs unter **Developers → API Keys** einen Schlüssel erstellen. Am besten nur die Berechtigungen „Text to Speech“ und „Voices: Read“ geben (damit Stimmen wie Quappis „Snippy Bamboozle“ per Name gefunden werden) und ein Credit-Limit setzen.
3. Den Schlüssel **nicht** in eine Datei oder einen Chat kopieren, sondern im Repository unter **Settings → Secrets and variables → Actions → New repository secret** speichern: Name `ELEVENLABS_API_KEY`, Wert = der Schlüssel.
4. Unter **Actions → „Auf GitHub Pages veröffentlichen“ → Run workflow** starten. Der Workflow erzeugt die fehlenden Stimmen, speichert sie im Repository und veröffentlicht die App.

Danach passiert das automatisch: Änderst du einen Text, wird beim nächsten Veröffentlichen nur dieser Satz neu erzeugt. Am 2. jedes Monats holt der Workflow außerdem fehlende Stimmen nach.

**Stimme einer Figur ändern:** In `src/content/characters.json` bei der Figur `stimme.elevenlabs` auf eine andere Voice-ID setzen (in ElevenLabs bei der Stimme über „ID kopieren“) oder `name:Stimmenname` für eine Stimme aus „Meine Stimmen“. Natürlich klingende deutsche Stimmen findest du in der ElevenLabs *Voice Library*. `stimme.tonhoehe` und `stimme.tempo` gelten nur für die Gerätestimme.

Wie viele Credits noch nötig sind, zeigt: `node scripts/generate-voices.mjs --dry-run`

**Falls der Workflow meldet, dass ElevenLabs den Gratis-Tarif blockiert** („unusual activity“, kommt bei Servern manchmal vor): Die Stimmen einmal am eigenen Computer erzeugen. Dazu im Projektordner eine Datei `.env` anlegen mit der Zeile `ELEVENLABS_API_KEY=dein-schlüssel` (die Datei wird nie hochgeladen), dann `npm install` und `npm run stimmen` ausführen und den Ordner `public/audio` committen und pushen.

Hinweis: Beim Gratis-Tarif verlangt ElevenLabs eine Namensnennung. Sie steht im Elternbereich der App.

## Veröffentlichen (GitHub Pages)

Einmalig einrichten: Im Repository **Settings → Pages → Build and deployment → Source: „GitHub Actions“** wählen.

Danach wird die App bei jedem Push auf `main` automatisch gebaut und unter https://lukasr05.github.io/baderegeln-lernapp/ veröffentlicht (Workflow `.github/workflows/deploy.yml`).

## Technik

- [Vite](https://vite.dev) + reines JavaScript, kein Backend
- Animationen: SVG + CSS
- Offline/PWA: [vite-plugin-pwa](https://vite-pwa-org.netlify.app) (Service Worker)
- Fortschritt: `localStorage` im Gerät
- Vorlesen: MP3-Dateien von ElevenLabs (erzeugt im GitHub-Workflow), sonst Web Speech API
- Icons neu erzeugen: `node scripts/make-icons.mjs` (braucht Playwright)

Die Trainer sind eigene Comic-Zeichnungen, es werden keine Fotos verwendet.

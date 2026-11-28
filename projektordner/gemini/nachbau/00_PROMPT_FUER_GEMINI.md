# Prompt für Gemini (Teil 1 – in den Chat kopieren, dazu die 4 Dateien anhängen)

Anhängen: `code_alles.txt`, `story.txt`, `regeln_und_ziele.md` (und optional die Bilderbögen, siehe unten).

---

Du bist erfahrener Spieleentwickler, Lektor und Lernspiel-Designer. Ich zeige dir mein fertiges Projekt „Du verpasst was.“ – eine Visual Novel im Browser (reines HTML/JS/CSS, kein Framework) als Lernbaustein zum Thema FoMO (Fear of Missing Out) für eine Hochschulabgabe. Abgabe ist Montag, 30.11.2026, die Inhalte sind weitgehend fertig.

**Dateien:**
- `story.txt` – das komplette Spielskript in einer eigenen Skriptsprache (Erklärung im Kopf der Datei). Das ist der Spieltext.
- `code_alles.txt` – der ganze Code (engine.js, phone.js, audio.js, bilder.js, Styles, build.py), jede Datei mit „#### DATEI:“-Trennzeile.
- `regeln_und_ziele.md` – meine Arbeitsregeln, Ziele, Textentscheidungen, Liste der Töne.
- `bilderbogen_1…9.jpg` (optional) – Übersichtsbögen aller Spielbilder mit Code-Namen, damit du die Optik kennst.

**Deine Aufgabe in zwei Schritten (erst Schritt 1, dann warte auf mein „weiter“):**

1. **Prüfen.** Finde Schwächen. Sortiere nach Wichtigkeit (🔴 kritisch / 🟠 wichtig / 🟡 klein). Schau auf: Dramaturgie und Tempo, ob FoMO als Lerninhalt wirklich spürbar und erklärt wird (nicht nur erzählt), ob die Wahlmöglichkeiten echte Folgen haben, Logikfehler und tote Wege im Skript (Sprungmarken, Variablen, Bedingungen), Fehler und Risiken im Code (Speicher, Mobile/Safari, Audio-Laden, Ladezeiten, Barrierefreiheit, Lesbarkeit), Sprache und Figurenstimmen, Länge. Nenne bei jedem Punkt die Stelle (Szene bzw. Datei/Funktion) und einen konkreten Verbesserungsvorschlag. Keine Allgemeinplätze.
2. **Nachbauen (nur nach meinem „weiter“).** Baue eine verbesserte Version bzw. liefere die konkreten Änderungen als Diff/Code-Blöcke pro Datei. Am Ende eine Liste: **was hast du geändert und warum**, getrennt nach (a) Code, (b) Spieltext, (c) Ablauf/Design. Ich übernehme nur, was ich gut finde.

**Harte Regeln:**
- Spieltext (Dialoge, Erzählung) **nicht stillschweigend ändern.** Textvorschläge nur als Vorschlag mit Begründung (alt → neu), nie unmarkiert.
- Erfundene Figuren, Namen und Handlung behalten. Antworten auf Deutsch.
- Keine Weichzeichner über Bildern; Bilder und Töne nicht neu erfinden, die vorhandenen Dateinamen/Codes weiterverwenden. Wenn du neue Bilder oder Töne bräuchtest, beschreibe sie nur.
- Das Spiel muss weiterhin als statischer Ordner im Browser laufen (Build: `build.py` → `dist/index.html`).
- Keine Behauptungen über Dinge, die du nicht in den Dateien siehst – sag „sehe ich nicht“, statt zu raten.

Fang mit Schritt 1 an.

---

# Teil 2 (optional, zweiter Chat oder zweite Nachricht)
Nur die 9 `bilderbogen_*.jpg` anhängen und fragen: „Bewerte Bildstil, Konsistenz der Figuren (Lynn, Mia, Tim …) und Lücken. Welche Szenen wirken optisch schwach?“

# Hinweis zur Dateianzahl
Ein Gemini-Prompt nimmt in der App meist bis zu 10 Dateien an. Darum: Teil 1 = 3 Textdateien, Teil 2 = 9 Bilderbögen. `spiel_spielbar_komplett.zip` (78 MB, enthält das fertige, spielbare Spiel mit allen Bildern und Tönen) ist nur zum Selbst-Ausprobieren und für AI Studio / Entwickler-Werkzeuge gedacht, nicht für den normalen Chat.

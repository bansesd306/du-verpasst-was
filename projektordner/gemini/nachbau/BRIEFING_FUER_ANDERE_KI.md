# Übergabe-Briefing: „Du verpasst was.“ (Stand 27.11.2026, Zweig `v8-9-etappe5`)

Visual Novel im Browser (FoMO-Lernbaustein, KSH München, Abgabe Mo 30.11.). Reines HTML/JS/CSS, kein Framework, kein Server nötig. Ziel der Aufgabe: technisch optimierte **Testversion**, Medien und Story laufen **1:1 weiter** (gleiche Dateinamen, gleiche Codes). Alle Angaben stammen aus dem Code, nichts geschätzt, außer wo „sehe ich nicht“ steht.

## 1. Dateistruktur und Pfade

**Quelle ist modular, das Ergebnis eine einzige HTML-Datei.** `spiel/build.py` klebt alles zu `spiel/dist/index.html` (ca. 590 KB) zusammen:

| Datei (in `spiel/`) | Inhalt |
|---|---|
| `story.txt` (4494 Zeilen, 113 KB, 178 Szenen `== NAME`) | gesamtes Skript in eigener DSL, wird als `<script type="text/plain" id="story">` eingebettet |
| `bilder.js` | `BILDER` (Code → Datei + Eigenschaften), `OVERLAYS` (Gesichts-Overlays mit Box), `ZWISCHEN`, `TOENE` (Ton-Liste), `ABZ_STIL` (Abzeichen), `FILME`, Konstante `TESTMODUS` |
| `engine.js` (95 KB) | Skript-Parser, Ablauf, Bild/Übergänge, Effekte, Speicher, Endbildschirme-Logik |
| `phone.js` + `phone.css` | komplettes Handy (Samsung-Look, Chats, Storys, Benachrichtigungen), alles HTML, keine Bilder nötig |
| `audio.js` | `Ton` (Web Audio) |
| `rahmen.js`, `rahmen.html`, `rahmen_src.css`, `rahmen_build.py` | Startmenü, Abzeichen, Mitwirkende, Endbildschirme, Vollbild/Hochformat-Hinweis |
| `style.css` | Bühne, Textbox, Übergänge, Effekte |
| `sprung.js`, `protokoll.js` | nur Testversion (Sprungmenü, ⚑-Fehlerprotokoll) |

Reihenfolge der Skripte in `index.html`: story → bilder → audio → phone → rahmen → engine → sprung → protokoll. Alles hängt an globalen Objekten (`Spiel`, `Ton`, `Handy`, `BILDER`, `TOENE`, `OVERLAYS`, `TESTMODUS`), kein Modul-System.

**Medien liegen NICHT in der HTML**, sondern daneben in `spiel/dist/` (relative Pfade, Ordner muss neben `index.html` liegen):
- `dist/img/*.webp` (341 Dateien, 38 MB). Beispiele aus dem Code: `"img/N09.webp"` (`BILDER.N09.datei`), Overlay `img/${k}.webp` (engine.js), Fensterlichter `img/K12_fa.webp`.
- `dist/ton/*.mp3` (73 Dateien, 45 MB). Beispiele: `"ton/kerze.mp3"`, `"ton/treppenhaus_runter.mp3"` (Schlüssel `treppe`), `"ton/Outro.mp3"`.
- `dist/vid/` (4,3 MB): `vid/N34v.mp4` (Balkonboden-Schleife über `video:` in `BILDER.N34v`), `vid/N14_haar.mp4` (eingetragen, aber laut Kommentar in bilder.js „raus“, nicht aktiv), `vid/weg.mp4` (`FILME.weg`) plus `weg_start.jpg`/`weg_ende.jpg`.
- `dist/fonts/*.woff2` (8 Dateien, 0,4 MB: bricolage, caveat, hand, marker, reenie).

Die Originalquellen der Bilder/Töne liegen in `spiel/bilder_neu/`, `spiel/ton_neu/`, `spiel/figuren/`, `quellen/uploads/` und gehören nicht zum Spiel-Lauf. **Zum Weiterlaufen reicht `dist/` unverändert.**

Build: `cd spiel && python3 build.py` (Testfassung, `TESTMODUS=true`: Stoppuhr, Sprungmenü, ⚑) bzw. `ABGABE=1 python3 build.py` (öffentliche Fassung, `TESTMODUS=false`, Build ersetzt den String `const TESTMODUS = true;` in der HTML). Lokal testen: `cd spiel/dist && python3 -m http.server 8765`. Öffnen per `file://` ist wegen `fetch()` für Töne **nicht** gedacht, immer über HTTP.

## 2. Kern-Architektur

**Skript-DSL (`story.txt`, Syntax-Kopf steht oben in der Datei, Zeilen 1–27):**
- `== NAME` Szene/Sprungmarke, `-> ZIEL` Sprung, `# …` Kommentar. Bei doppelt definierter Marke gewinnt die **letzte** (so entstand früher ein totes Ende).
- Text: normale Zeile = Ich-Stimme; `Name: „…“` Sprecher; `Name!: „…“` schreit; `~ …` Gedanke; `~~ …` ganz leise; `…` ruhig; `Text !3` 3 s nicht wegtippbar; `Text >>` geht ohne Tippen weiter; `{haken}` Geräusch mitten im Text.
- Wahl: `? „Option“ -> ZIEL [+handy] [wenn BEDINGUNG]`, untereinander = eine Wahl. `??` = wird getippt, dann Senden/Löschen. `+handy` = 1 Handy-Punkt.
- Variablen und Logik: `@setze X = …`, `@wenn …` / `@sonst` / `@ende` (Ausdrücke mit Uhrzeiten wie `Sa 10:00` werden in Minuten umgerechnet, Bezeichner werden zu `V["…"]`), Unterstücke `@rufe NAME` / `@zurueck`.
- Technik-Befehle `@…` (Auswahl, Liste steht in `befehl()` ab engine.js ~Z. 877): `@bild CODE [modus]` (Modi: schnitt, langsam, sehrlangsam, ran, zoom, schock, ruck, dunkel, traum, gesicht, pose …), `@ton`, `@loop`, `@raum`, `@musik`, `@effekt` (traum, waermer, heranzoomen, lebendig, wackeln, ruck, schlummer, tunnel, tanzen, blitz …), `@uhr`, `@warte`, `@schwarz`, `@karte`, `@kapitel`, `@abzeichen`, `@montage`, `@zeitraffer`, `@stempel`, `@klausur`, `@leer`, `@film`, und alle Handy-Befehle `@handy …`, `@nachricht`, `@tippe`, `@schreibt`, `@foto`, `@benachrichtigung`, `@vibrieren`.
- Texte des Rahmens: `@text name = …` (Menü, Endbildschirm, Abzeichentexte).

**Ablauf:** `engine.js` parst `story.txt` zu `prog[]` (Befehle, Texte, Labels), `pc` = Programmzähler, `labels`, `stack` für `@rufe`. Jeder Ablauf trägt eine Generation `gen`; beim Springen/Neustart wirft `pruef()` ein `ABBRUCH`-Symbol, das laufende Befehle sauber abbricht (kein Fehler).

**Variablen/Speicher:** Laufzeitvariablen im Objekt `V` (z. B. `uhr` in Minuten ab Freitag 00:00, `lernstand`, `knopf`, `mama`, Handy-Punkte, Flags). **Nur Meta-Daten werden gespeichert**: `localStorage['duverpasstwas_v1']` = `{abz, enden, entsch, durchgaenge}` (Abzeichen, gefundene Enden, getroffene Entscheidungen, Durchgänge). Es gibt **keinen Spielstand im Spiel** (kein Speichern/Laden mitten drin). Weitere localStorage-Keys nur im Sprungmenü (`dvw-sprung-weg`, `dvw-sprung-tab`). Alle localStorage-Zugriffe sind in try/catch.

**Zeit:** `V.uhr` Minuten, Tage Fr/Sa/So/Mo, Prüfung = Mo 09:00. Akku-Anzeige im Handy wird aus der Uhr berechnet.

**Bilder:** `bilder.js` `BILDER[CODE] = {datei, text, stimmung, handy:[…], fensterLichter, video, blinzeln, …}`. Übergänge in `zeigeBild()` (engine.js ~Z. 380–440); Gesichtswechsel überblenden 0,45 s, bei bestimmten Paaren kommt ein Zwischenbild (`ZWISCHEN`, z. B. `'N14s>N14b': 'N14lb'`). Gesichter (Blinzeln, Sprechen, Mimik) sind **Overlays** auf Basisbildern: `OVERLAYS[name] = {basis, box:[x,y,w,h]}` in Bruchteilen der Bildgröße; Overlay-Datei `img/<name>.webp`. `vorladenAlle()` lädt nur Bilder, die das Skript nennt, plus alle Overlays, 6 parallel.

**Audio (`audio.js`, Web Audio):** `Ton.init()` beim ersten Tippen (iOS-Freischaltung), baut Master → sfx/loopsBus/Musik-Bus (Tiefpass + Gain + Analyser). `TOENE[name] = {datei, vol, …}` in bilder.js. Lädt **alle** Töne bei `init` in einer Warteschlange (3 parallel, Geräusche vor Musik). Musikstücke: `Ton.musik*` mit Arten `party`, `spaet`, `club`, `flow`, `lofi`, `fern`, `mia` usw.; Skript: `@musik NAME [stufe]`, `@loop`, `@ton NAME [lp1400] [vol1.7] [ausN]`. Bei App-Wechsel `ctx.suspend()/resume()` (visibilitychange). iPhone: `navigator.audioSession.type='playback'` plus zusätzliches Audio-Element in rahmen.js.

**Übergänge/Effekte:** CSS-Klassen auf `#buehne`/`#kamera` (`traum`, `waermer`, `kurz`, `wackeln`, `ruck`, `tanzen`), Overlay-Ebenen `#fenster`, `#handylicht`, `#autolicht`, `#partikel` (canvas), `#licht`, `#blitz`, `#weiss`, `#strobo`, `#vignette`, `#koernung`, `#schwarz`, `#grossuhr`, `#analoguhr`; Lichterkette (Birnen-Takt), Autolicht, Fensterlichter (K12). `#welt` hat `isolation:isolate` (siehe 3.).

**Spezielle UI:** Handy (Chats, Gruppen, Storys mit Aufrufen, Umfrage, Sprachnachricht, Notifications gestapelt wie Android, Anruf), „Handy-Knopf“ (`blickKnopf`, jeder zweite Blick = 1 Handy-Punkt, max. 3; Blick kostet Spielminuten), Zettel, Klausur mit Stempel `5,0`, Lernplan mit Haken, Schema (§ 823), Abzeichen-Toast, Banner, Ladebalken `#sperre`, Stoppuhr/Sprungmenü/⚑ (nur Test). Start/Endbildschirme in `rahmen.js` (drei Enden: „Leiser“, „Blaues Licht“, „Montagabend“; Gefühlsfrage; Verpasst-Liste; Abzeichen).

## 3. Nicht kaputtmachen

1. **Mediencodes/Dateinamen:** Skript nennt nur Codes (`@bild N14`, `@ton bzzz`); Änderungen an Codes brechen die Story. `vorladenAlle()` und der Prüf-Regex suchen Codes im Rohtext der Story.
2. **Overlays hängen an Pixelboxen** (`OVERLAYS.box`) des jeweiligen Basisbildes. Basisbild neu skalieren/beschneiden = Gesichter sitzen falsch. Overlays erst einblenden, wenn auch das Bild geladen ist (Patrick-Fix 26.11.), und mit Bild vorladen.
3. **Bildwechsel-Logik:** altes Bild bleibt deckend, bis das neue geladen ist (Wartezeit bis 9 s), Überblenden **ohne Abdunkeln** (sonst schwarze Blitze auf Samsung); bei ganz Schwarz wird `#welt` unsichtbar (Linie am Rand). `#welt{isolation:isolate}` nicht entfernen (sonst liegen Textbox/Klausur hinter dem Bild).
4. **Abbruch-Mechanik** (`gen`, `pruef()`, `ABBRUCH`, `unhandledrejection`-Filter) trägt Sprungmenü, Neustart und Wegwechsel. Jeder neue `await` in Befehlen muss `pruef` bzw. `warte()` benutzen.
5. **`@zurueck` ohne Stack** springt hinter das erste `@rufe` (sonst hängt das Sprungmenü); Sprungmenü setzt `mama`, `lernstand` usw. vor dem Start (`Spiel._debug.neustart(LABEL, V => {...})`).
6. **Zeit-Trigger:** feste `@uhr`/`@warte`-Zeiten (z. B. 22:45 Anruf, 00:12 Straße, 23:40 Flow) werden vom Handy-Knopf-Aufschlag (+2 Min, +1 je 20 s) nicht zurückgedreht; `storyMin` sorgt dafür, dass die erste Story ≥ 2,5 s bleibt. Uhr darf nicht rückwärts springen.
7. **Lernstand/Handy-Punkte:** `lernstand` (Schwellen `LERN_MITTEL=3`, `LERN_HOCH=5`) und Handy-Punkte (`+handy`, Knopf, Grenze `HIER_ODER_DA_BIS`/`LEISER_BIS`) bestimmen Montag-Musik, Enden und Sätze (z. B. „Klingt nach ’nem guten Abend.“ nur bei `LERN_HOCH`). Nicht ändern ohne Rücksprache mit Patrick.
8. **Textboxen:** `!3` (Sperrzeit), `>>` (Auto-Weiter), `{haken}` (Ton mitten im Satz), `⌫ynn`-Verschreiber mitten im Tippen. Der Spieltext darf **nie ohne Patricks Okay** geändert werden.
9. **Musik/Ton-Feinheiten:** `@ton …ausN` blendet weich aus (Straßenleute 5 s), Bass zuhause klingt im Flow aus, Flow-Lied `lernflow` vol .5, einblenden 7 s; Uhrticken −5 dB, vor Flashback aus; Handy-Vibration reißt aus dem Laserpointer-Flashback (Bzzz bricht hart ab). Jubel/Party darf beim Handy-Blick nicht abgeschnitten werden (soll ausklingen).
10. **Mobile-Workarounds:** iOS `audioSession`; Web Audio erst nach Tipp; `ctx.suspend()` bei Tab-Wechsel; Vollbild-Knopf (iPhone: Hinweis statt Vollbild); Hinweis „Querformat“ im Hochformat; feste Bühne im Seitenverhältnis (Laptop, Tablet, Handy quer) mit eigener Skalierung in `style.css`/`rahmen_src.css`.
11. **Lokal gestellte Konstanten:** `Spiel.setze`-Defaults am Skriptanfang (`@setze LEISER_BIS=3` usw.), `OPTION_LYNN_UND=1`, `ZEIT_LYNN`; ungenutzt sind `ZEIT_A/B/PARTY`.
12. **Abgabe-Fassung:** `TESTMODUS=false` entfernt Stoppuhr, ⏭, ⚑, Sprungmenü, Protokoll. Das Protokoll schreibt in die Artefakt-Datenbank des Claude-Links; **ohne diese Umgebung** (andere Hosting-Umgebung) bleibt es still bzw. muss ersetzt werden (`protokoll.js`).

## 4. Bekannte Baustellen

**Performance/Handy (aus Code und Audit vom 23.11.):**
- **Erststart schwer:** `Ton.init` lädt alle 73 Töne (45 MB, Musik je ~4 MB) und dekodiert sie komplett; Bilder 38 MB. Am Handy über Mobilfunk spürbar. Besser: Musik erst bei Bedarf laden, Geräusche mono/96 kbit/s kodieren, Bilder in Spielreihenfolge nachladen (teilweise schon so).
- Auf Samsung (Test quer 833×385) gab es: schwarze Blitze, Bilder zu spät (Netzlast), Tisch verschwindet im Start-/Endbildschirm (nicht reproduzierbar, vermutlich Browser), Linie rechts bei Schwarz. Die ersten drei sind per Fix behandelt, der Rest bitte auf einem echten Gerät prüfen.
- Chrome-Speicher: parallel zu Hochskalieren stürzte der Testlauf ab (nur Test-Umgebung).
- 341 Bilder + 73 Töne im Browser-Speicher (Web Audio Buffer): iPhone/Low-End-Android kann bei vielen Dekodierten knapp werden. **Nicht gemessen**, nur Vermutung.

**Funktional/Altlasten (Audit 23.11., danach teils erledigt):**
- Lernstand unterscheidet wenig (Wege A hoch, B/C immer 0), alle B-Wege enden „Blaues Licht“. Gewollt? Patrick entscheidet.
- `S4_LIVE_LOESCHEN`, `SN_UMDREHEN` werden von `t8.py` nie getestet (Testliste meidet sie); `B_LAEHM_*` ist totes Erbe.
- Mehrfach dasselbe Bild direkt nacheinander gesetzt = unnötige Überblendung und kurz weg Textbox.
- Story-Herz in Handy-Story bleibt rot, Oma-Chat-Tagesmarke „Sonntag“ missverständlich, „Galerie“-Notification ohne Symbol, Suchfeld-Platzhalter wechselt.
- `buegel` leer; ungenutzte Dateien in `dist/` (B15, B15b, N11, N12, `vid/weg_*.jpg`).
- Antwort auf „Wie hast du dich gerade gefühlt?“ wird nicht gespeichert.
- Testknöpfe überdecken auf 4:3-Tablet die Bühne (nur Test).
- Mehrere Dateien sind **sehr lang** (engine.js 95 KB, phone.js 61 KB, `bilder.js` mit einer einzigen riesigen `OVERLAYS`-Zeile); keine Tests außer Playwright-Skripte (`spiel/t8.py` spielt alle 23+ Wege (Liste `SZ` in t8.py) durch, `t_echt.py` Echtzeit).

**Offen aus Patricks Sicht (Stand 27.11.):** Zwischenbilder-Blöcke D (N26) und E (Bett Tag) fehlen, Lampe 00:12 ungeprüft, Gesichtswechsel „natürlicher“ nur mit Zwischenbildern lösbar, Homescreen-Animation (eigener Zweig `claude/project-thread-isw35c`) kommt erst in die **nächste** Version, nicht in diesen Stand. Abgabe-Fassung ist noch nicht veröffentlicht. Zweig `claude/project-thread-l4uhxt` (⚑-Fixes) ist laut Notiz in diesem Stand teilweise noch nicht gemerged: **prüfen, welche Fixes in `v8-9-etappe5` wirklich stecken**, ich habe das nicht abgeglichen.

## 5. Dateien, die Patrick hochladen muss

Alles liegt im Projektordner `gemini/nachbau/` (neu erzeugt am 27.11. aus `v8-9-etappe5`):
1. **`code_alles.txt`** (476 KB): gesamter Code in einer Datei, getrennt durch Zeilen `################ DATEI: spiel/NAME ################` (build.py, engine.js, phone.js, audio.js, bilder.js, sprung.js, protokoll.js, rahmen.js, rahmen.html, rahmen_build.py, rahmen_src.css, style.css, phone.css).
2. **`story.txt`** (113 KB): voller Spieltext/Skript (die Wahrheit für alle gebauten Texte).
3. **`regeln_und_ziele.md`**: Arbeitsregeln und Ziele. **Achtung, ältere Kopie** (CLAUDE.md + Docs), teils veraltet: die Regel „nur erfundene Namen“ gilt seit 24.11. nicht mehr, echte Namen und Marken sind erlaubt. Dieses Briefing gilt im Zweifel vorrangig.
4. **Dieses Briefing** `BRIEFING_FUER_ANDERE_KI.md`.
5. Optional: `bilderbogen_1…9.jpg` (Optik-Überblick, **ich habe nicht geprüft, ob sie die neuen V9.x-Bilder enthalten**).
6. Nur wenn die andere KI wirklich lauffähig bauen/testen soll: **`spiel_spielbar_komplett.zip`** (75 MB, Spiel mit Medien, **nicht neu gepackt, vermutlich älterer Stand als der Code hier**). Aktuelles `dist/` (87 MB mit allen Medien) liegt nur im Repo `bansesd306/du-verpasst-was`, Zweig `v8-9-etappe5`, Ordner `spiel/dist/`. Für ein 1:1-Weiterlaufen bekommt die andere KI am besten **Zugriff auf diesen Repo-Zweig oder einen frischen ZIP von `spiel/dist/` + `spiel/`**, ein Chat-Upload schafft 87 MB meist nicht.

**Nicht hochladen/nicht nötig:** `quellen/`, `spiel/bilder_neu/`, `hq_img`, `figuren` (nur Rohmaterial), Gemini-Prüfdateien.

**Wichtig für die andere KI:** keine Änderung am Spieltext ohne Patricks Okay; keine Weichzeichner über Bildern; vorhandene Medien-Codes weiterverwenden; neue Bilder/Töne nur beschreiben; Antworten auf Deutsch.

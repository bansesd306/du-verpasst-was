
################ ../CLAUDE.md ################
# „Du verpasst was.“ – Visual Novel zu FoMO (Philip, KSH München, Abgabe Mo 30.11.)

**Neuer Chat/Account? Zuerst `docs/00_START_HIER.md` lesen** (Bauliste V8.9, Entscheidungen, Bilder, Arbeitsweise).
## ÜBERGABE: zuerst `docs/UEBERGABE.md` lesen (Stand, offene Punkte, Regeln)

## Einrichten in einer neuen Sitzung
`bash setup.sh` → verlinkt `spiel/` nach `/home/claude/game` und `tools/` nach `/home/claude/tools` (alle Skripte nutzen diese Pfade).

## Aufbau
- `spiel/story.txt` – das komplette Spielskript (DSL, Syntax-Kopf oben in der Datei). Text nur mit Philips Okay ändern; Textquelle ist das Story-Dokument (Claude-Doc `Bj4VSNpgg2gtWiQDKXZPvv`).
- `spiel/engine.js, phone.js, audio.js, bilder.js` – Engine, Handy, Ton, Bild-/Tonliste. `style.css, phone.css`, `rahmen_*` = Menü/Endbildschirme.
- `spiel/build.py` → `spiel/dist/index.html` (+ `dist/img`, `dist/ton`, `dist/fonts`, `dist/vid`).
- `spiel/bilder_neu/`, `spiel/ton_neu/`, `spiel/figuren/` – Quellen. `quellen/uploads/` – alle Originaldateien, die Philip hochgeladen hat.
- `spiel/proc/` – Bildbearbeitung (Gesichts-Overlays, Grading, Handyfotos, Montage).
- `tools/galerie.py` – Bildergalerie neu erzeugen; `tools/upscale*.py` – Hochskalieren (4x-UltraSharp, ncnn, CPU; Modelle: Real-ESRGAN-Release bzw. upscayl/upscayl resources/models).

## Testen
`cd spiel/dist && python3 -m http.server 8765`, dann `python3 spiel/t8.py` (alle Wege, Spielzeit `vz`; `K=1` wenn nebenbei hochskaliert wird, sonst stürzt Chrome wegen Speicher ab) bzw. `t_echt.py WEG` (Echtzeit). Szenen sichtbar prüfen: `t_film.py LABEL '{"typ":"zuhause"}' SCHRITTE /tmp/x` + `t_sheet.py /tmp/x 1,2,3 /tmp/bogen.jpg`; Endbildschirme `t_ende.py`.

## Veröffentlichen
- Test-Link (privat): Artefakt-Slug `5d6f857a-23db-4da8-8501-add017b70699`. Alle Dateien aus `dist/` hochladen (Overlay-Bilder werden dynamisch geladen!). Öffentlicher Link V5 nur mit Philips Okay ersetzen.
- Galerie: Artefakt-Slug `26fa13a7-d8e2-4e18-b7fb-15d961d90eaf`, Projekt-Doc `claude/bilder-liste.md`.

## Story-Datei (Philips Textquelle, seit 20.11. abends)
- Artefakt „Du verpasst was – Story“, Slug `9d2f17e7-d9d1-4e6e-ab48-6fecf368d0d8`: zeigt das ganze Skript lesbar nach Kapiteln und Szenen, Philip ändert Texte direkt darin.
- Philips Änderungen liegen in der Artefakt-Datenbank: Sammlung `aenderungen` (Dokument `z<Zeile>`: original, originalText, neu, geloescht, danach) und `notizen` (pro Szene ein Auftrag in seinen Worten). Lesen mit db_list.
- Beim Bau: Änderungen nach /tmp/aenderungen.json, `python3 tools/story_uebernehmen.py /tmp/aenderungen.json`, Bericht prüfen, Notizen umsetzen. Danach übernommene Dokumente nach `erledigt/…` verschieben und aus `aenderungen` löschen, `python3 tools/storydatei.py` und `story.json` neu ins Artefakt laden (Zeilennummern ändern sich).
- Diese Änderungen sind Philips Okay. Zusätzlich ins Story-Dokument (Claude-Doc) eintragen, wenn sie dort vorkommen.

## Bilder V8 (Pipeline)
`proc/v8_prep.py [ABSCHNITT]` → `bilder_neu/v8_src/` → `tools/upscale_v8_lauf.sh CODES…` (ein Prozess pro Bild, ncnn hält sonst Speicher) → `bilder_neu/v8_hq/` → `proc/v8_finish.py` (Spielbilder + Gesichts-Overlays, schreibt OVERLAYS in bilder.js). v8_src/v8_hq sind nicht im Repo.

## Regeln (Philip)
- Antworten auf Deutsch. ~~Nur erfundene Namen~~ (gilt nicht mehr, Philip 24.11.: echte Namen wie „drachenlordofficial“ erlaubt). Feedback zu Philips Texten fair, aber relativ hart.
- ElevenLabs nur nach Rückfrage. Keine Weichzeichner über Bilder. Mia in Montagen nie verkleinern.
- Stand: V8.8 gebaut (22.11. abends), siehe Projekt-Doc `claude/v8-8-stand-bau.md`; davor `claude/v8-7-stand-bau.md`. Ziele: `claude/ziele.md`.
- V8.8-Bildwerkzeug: `proc/v88_bilder.py [a1|a2|neu|tim|handy|balkon|ov]` (wiederholbar; Originale vor dem Aufhellen in `bilder_neu/v88_vorhell/`). Balkonboden: N34/N34a1/N34a2/N34b auf den Bildausschnitt des Videos `dist/vid/N34v.mp4` gebracht (4-s-Schleife, Ton aus).
- V8.8-Technik: Bildliste kennt `video:` (bewegter Hintergrund über dem Standbild), Bildmodus `sehrlangsam` (8 s), `@handy laut`, `@handy livesprich A B SEK`, `@handy story NAME CODE ZEIT | AUFRUFE | TEXT` (Text auf der Story), `@handy storys name=CODE …`, `@effekt heranzoomen 3.5`. Verschreiber `⌫ynn` passiert jetzt mitten im Tippen. `lernstand` (G27, Schwellen LERN_MITTEL/LERN_HOCH). Lena heißt im Handy „Lena 🌻“ (KONTAKTE.name).
- Test-Protokoll (`protokoll.js`, nur TESTMODUS): schreibt in die Artefakt-Datenbank des Test-Links, Sammlung `protokoll` (Dokumente `protokoll/<sitzung>_<nr>`), Knopf ⚑ = Fehler markieren. Lesen: db_list slug 5d6f857a…, collection `protokoll`.
- Öffentliche Fassung bauen: `ABGABE=1 python3 build.py` (TESTMODUS aus: keine Stoppuhr, kein Sprungmenü, kein Protokoll).
- Sprünge/Tests: `Spiel._debug.neustart(LABEL, V => {...})` setzt Variablen vor dem Start (G61); `t_film.py` nutzt das.
- V8.7-Bildwerkzeug: `proc/v87_bilder.py [mia|mia35|lena|dunkel|einzeln]` (wiederholbar: Originale vor dem Abdunkeln in `bilder_neu/v87_vordunkel/`, vor dem Entfernen der Person links in `bilder_neu/v87_vorlinks/`). Mias Text-Story: `proc/v87_mia_story.py`.
- Neue Skript-Befehle (V8.7): `@leer` (Textbox weg), `@effekt lebendig` (Fensterblick), `@handy ungelesen NAME | ZAHL | VORSCHAU`, `@handy story NAME CODE ZEIT | AUFRUFE`, `@ton NAME lp1400 vol1.7`, Musikstufe `mittel`. Erste Story einer Person bleibt mind. 2,5 s. Jeder zweite Handy-Knopf-Blick = 1 Handy-Punkt (max. 3).
- Offen nach V8.7: D10, D26, „MORITZ!“-Aufnahme, N38c-Ausschnitt (Vorschau `quellen/vorschau/N38c_ausschnitte.jpg`), Bilder von Tims Feier (A7), „Umarmung trotzdem“-Bild (A5), BR neu (A4), Gedanken zu den Fotos, Fokuslicht, Lernkarten Sonntag.
- V8.5-Bildwerkzeuge: `proc/v85_prep.py` (Gemini-Uploads → v8_src, KI-Hinweis übermalen) → **NICHT mehr `tools/upscale_sanft.py`** (baut Kachel-Streifen ins Bild, V8.6 entdeckt) – stattdessen Lanczos + leichtes Nachschärfen nach `bilder_neu/v8_hq/` (siehe v8-6-stand-bau.md) → `proc/v85_finish.py` (dist/img + Handyfoto-Fassungen `*_h.webp`, Eintrag `imHandy` in bilder.js). Personenfilter mild: `proc/v85_personen.py` (Originale in `bilder_neu/v85_vorfilter/`, zurück mit `--zurueck`).

################ ../docs/UEBERGABE.md ################
# ÜBERGABE (Stand 23.11., 23:15) – für einen neuen Chat/Account HIER ANFANGEN
Repo `bansesd306/du-verpasst-was`, Zweig `v8-9-etappe5` (enthält alles; `main` ist älter, Merge nur auf Philips Go). Zuerst `bash setup.sh`, dann CLAUDE.md lesen.
Hinweis: Die Projekt-Docs (`claude/…`) und Artefakte (Test-Link, Story-Datei, Galerie, Protokoll-DB) gehören dem ALTEN Account und sind im neuen Account nicht sichtbar. Alles Nötige steht deshalb hier. `spiel/story.txt` ist die Wahrheit für alle bereits gebauten Texte.

## Regeln (Philip)
Antworten auf Deutsch, kurz. Bei jeder Option sagen, welche am wenigsten Limit kostet. Bei Bildthemen immer Referenzbilder mitschicken. Gemini-Bildaufträge im festen Format (Pakete à 2–4 Bilder, Ablauf-Text „I attached N reference images …“, Anhänge nach Nummer, „Speichern als: CODE.jpg“, Referenzbilder vorher als Dateien schicken; Lena hellblond, Mia pinke Haare, Lynn dunkel mit Pony; Stil-Absatz: semi-realistic 3D render, polished visual novel CG style, 16:9, no text). Texte nur mit Philips Okay, ~~nur erfundene Namen~~ (gilt nicht mehr, 24.11.), keine Weichzeichner über Bildern, Mia in Montagen nie verkleinern, ElevenLabs nur nach Rückfrage. Feedback zu Philips Texten fair, aber relativ hart; Ideen bewerten: schwach / geht so / gut / sehr gut / hervorragend / Meisterwerk (mit Hinweis, was zur nächsten Stufe fehlt). Modell: Philip nutzt Sonnet Mittel zum Besprechen; Hoch nur für die großen Blöcke – sag Bescheid, wann umzustellen. VOR dem Veröffentlichen immer ansagen (lädt offene Seiten neu, bricht seinen Testlauf ab). Öffentlicher Link (zeigt noch V5) nur mit Philips Okay ersetzen. Abgabe: Mo 30.11. Inhaltsstopp Do 26.11. Danach nur noch Fehler.

## Stand Etappe 5b (Commit 4bc785c + Folgecommit)
Gebaut: Mama einmal vor dem Haus (W4, Flag `mama`); Lynn-Posen neu (`proc/v90_lynn.py`); Lynn-Blinzeln nur Augen-Overlay `N14zo`; Mia-Lichtshow ohne Spiegeln; Mia „Wow. Wie nett.“ + Pause, N35n → N35s langsam; Mia zwinkert nur kurz (N35fz → N35f); Ladebalken bei Pausen ausgeblendet (CSS `#sperre.an{opacity:0!important}`); Sprungmenü mit Reitern + lesbaren Titeln (159 Szenen); Fehlerfeld mit Mikrofon-Knopf; Overlays werden vorgeladen. t8 (alle 23 Wege) ohne Fehler.
Test-Link (Slug `5d6f857a-23db-4da8-8501-add017b70699`, ALTER Account) zuletzt veröffentlicht 23.11. 23:05 = Version 1795471401-20a0 = dieser Stand. Lena-Blinzeln (N13L) ist jetzt nur die Augenpartie (Haarfarbe/Kopf springen nicht mehr).
Philip entschied: KEIN zusätzlicher Dialog nach „Wow. Wie nett.“ (zu offensichtlich).

## Noch offen – Fragen an Philip
- Zweites Lena-Selfie (LENA_SELFIE kommt in S3 und in der Paul-Szene auf demselben Weg doppelt; Code/Datei von Philip oder neu generieren; B07 nicht nehmen).
- „Doch noch mal rein“ an der Tür bei Ausgängen vor ca. 23:30?
- N15 (leerer Balkon nach Lynns Gehen) bleibt (Empfehlung) oder streichen.
- Gemini-Bilder Mia-Mund (N35n, N35s, N35d, N35be, N35t, evtl. MIA_GRINST_c) – erst Mundanimation testen. Lampe taucht in N35d plötzlich im Hintergrund auf (Gemini-Edit: Lampe entfernen).

## Noch offen – bauen
- ⚑ z163 Stempel: 5,0 zuerst nicht sichtbar, Stempel auf genau die Stelle, dann 5,0 unten rechts.
- Anruf-Bildschirm (z803): echter Anruf-Screen, grün = Rangehen, rot = Ablehnen, kleiner Knopf oben = wegdrücken (Ton läuft aus, Weg wie „Ablehnen“, kein neuer Text); Klingelton penetranter.
- Handy-Knopf: beim Blick immer genaue Zahl der Benachrichtigungen (alle Apps); ungelesene bleiben auf dem Sperrbildschirm (Android-Vorlage: gestapelte abgerundete Karten, Uhrzeit groß, unten „Löschen“; `quellen/vorschau/ref_sperrbildschirm_android.jpg`). Instagram-Sperrbildschirm: bessere Benachrichtigungen, Statusleisten-Icons, Sperrbild (Gruppenfoto oder Nacht-Hintergrund, Philip wählt).
- Storys laden zu spät (Weiterscrollen, Samstag), etwas länger zeigen. Weg B Shutdown (Z. ~900): Nachrichten langsam beginnen, immer schneller, Vibrieren lauter. Lichter im Haus gegenüber (K12N → N02D; K12 dunkel heller, Hauslichter aus, bleiben aus).
- Schreibsound läuft ins nächste Bild (Sonntag); Uhr Sonntagnacht schnell mitlaufen (09:00 → 22:40 nicht springen); Jubel/Party-Sound bricht beim Handy-Blick ab (ausklingen lassen); Vibrieren vor der Nachricht (bekannt, Sonntag); Montag: Pause vor dem Wecker länger; Lied `lied_neu_tuer.mp3` an der Tür.
- Torte/Becher-Video (Becher hochwerfen sieht komisch aus); z1386 „Musik aus nur wegen Test-Skip?“ prüfen; z511 Instagram zeigt oben anderes Bild; N38c Ausschnitt zu nah (Vorschau `quellen/vorschau/N38c_ausschnitte.jpg`); LP3z-Blinzeln; `@einmal`-Block; t8-Prüfung auf Doppelbilder und doppelte Chat-Nachrichten; Mama-Chat-Reihenfolge visuell prüfen.
- Moritz-Aufnahme, Lernkarten Sonntag, optional Katerfrühstück-Story (siehe CLAUDE.md „Offen nach V8.7“).

## Veröffentlichen/Abgabe (NEUER Account)
Die alten Artefakte (Test-Link `5d6f857a…`, öffentlicher Link V5, Story-Datei, Galerie) gehören dem alten Account; der neue Account kann sie nicht ändern. Deshalb: im neuen Account ein NEUES Artefakt aus `spiel/dist/` veröffentlichen (Test-Fassung: `python3 build.py`; alle Dateien hochladen, Overlay-Bilder werden dynamisch geladen). Das Fehlerprotokoll (⚑, Sammlung `protokoll`) schreibt in die Datenbank des Artefakts: dafür `describe_capabilities`/`declare_capabilities` des Artefakt-Werkzeugs lesen und die Datenbank deklarieren (beim alten Artefakt stand `capabilities: {db: {}}`); Protokoll beginnt leer. Sichtbarkeit (öffentlich teilen) stellt Philip selbst in der App ein, das kann Claude nicht. Abgabe: ein öffentliches Artefakt mit `ABGABE=1 python3 build.py` (ohne Test-Werkzeuge), Link gibt Philip ab; der alte V5-Link muss dann nicht mehr ersetzt werden. Vor jedem Veröffentlichen Philip warnen (lädt offene Seiten neu).
Textänderungen kommen ab jetzt direkt von Philip im Chat (die Story-Datei im alten Account entfällt).

################ ../docs/09_ziele.md ################
# Ziele – „Du verpasst was.“

## Endziel
Bis **Mo 30.11.** eine fertige, stabile Visual Novel als Web-Link, die man auf dem Handy und am Laptop ohne Hilfe von Anfang bis Ende spielen kann. Man soll FoMO **spüren**, nicht nur darüber lesen. Das Spiel ist der Kern des Lernbausteins (KSH, Psychologie der Digitalisierung).

## Abnahme
1. **Läuft:** Alle Wege laufen im automatischen Test (t8.py) bis zum Ende, ohne Fehler. Philip hat am eigenen Handy mindestens je einen Weg A, B, C und Spät komplett gespielt, ohne Hänger.
2. **Keine Platzhalter:** Jedes Bild und jeder Ton ist echt.
3. **Text final:** Texte von Philip freigegeben; das Spiel zeigt sie wörtlich.
4. **Gefühl:** Philip sagt bei den Kernstellen „passt“ (Chats, Lynn, „Zehn Minuten. Beide Male.“, Ende, Abzeichen).
5. **Stil einheitlich:** Visual-Novel-Look, kein KI-Glanz, nichts wirkt fake; Figuren mit Blinzeln und weichen Übergängen.
6. **Länge:** ein Durchgang um die 20 Minuten, kein Weg unter etwa 14 Minuten (echte Lesegeschwindigkeit).
7. **Abgabe:** Link funktioniert öffentlich (öffentlicher Link zeigt noch V5, nur mit Philips Okay ersetzen). Zusätzlich macht Philip ein theoretisches Video.

## Nicht mehr vor der Abgabe
Wege-Karte, Blender/3D, ganz neue Handlungsstränge.

################ ../docs/FOMO_EFFEKTE.md ################
# FoMO-Wirkung über Effekte, Ton und Layout (Stand 24.11. abends)

Nur Vorschläge, nichts gebaut. Grundlage: alle `@musik`, `@loop`, `@effekt`, `@stille` und Handy-Momente in `spiel/story.txt` (Stand 8a2ffe6) und der Rahmen (Menü/Ende). Nicht gespielt, nur gelesen. Ton und Bild im echten Durchgang konnte ich nicht beurteilen.

## Was schon stark ist (lassen)
- **Happy Birthday als roter Faden:** Das Lied hört man fast nur gedämpft, je nach Weg übers Telefon (Jonas-Anruf), durch die Balkontür, durch die Küchentür. Nur wer in der Küche ist, hört es richtig und singt mit. Das ist FoMO über den Ton, **sehr gut**.
- **Weg zur Party:** Die Musik wird mit jedem Schritt lauter (W1–W4). **Sehr gut.**
- **Handy-Knopf mit Zahl, der bei Neuem pulsiert:** ein ständiger Sog, genau das Gefühl. **Sehr gut.**
- **Weg B:** Tunnel, Shutdown, Lähmung (Knöpfe werden grau). **Hervorragend**, die stärkste Stelle im Spiel ohne Worte.
- **Feuerlöscher:** Man sieht nur Fetzen im Schnittgewitter und kommt zu spät. **Sehr gut.**
- **Herzschlag:** Bereicherungsrecht (Sonntagnacht) und beim Aufbruch. Sparsam eingesetzt, **gut**.
- **Ab Samstag fast keine Musik:** Stille, Regen, Raumton. Nach der Party ist die Leere hörbar. **Gut**, so lassen.
- **Balkon-Uhr (neu):** leise weg, hart zurück. **Sehr gut.**
- **Ende:** Bilanz („{n}-mal aufs Handy geschaut, {m}-mal war nichts Neues“) und „du verpasst was“. **Sehr gut.**

## Was es noch verstärken würde (nach Aufwand sortiert)

| # | Idee | Wo | Aufwand | Bewertung |
|---|---|---|---|---|
| 1 | **Die Uhr läuft beim Scrollen sichtbar los.** Beim Weiterscrollen nach der Party springt sie bisher (`@uhr springe Sa 01:52`). Stattdessen soll sie oben schnell hochlaufen, während man Storys schaut. Man sieht, wie das Handy Zeit frisst. | NP_SCROLL (Z. ~2623) | 1 Zeile, Sonnet Mittel | **sehr gut** |
| 2 | **Leiser Bass zu Hause am Freitag.** Zu Hause ist es zwischen 21:20 und 22:45 meist still. Ein kaum hörbarer, gedämpfter Party-Bass (gibt es schon: `oben`/`party_fern`), der nachts leiser wird und bei „Licht aus“ endet. Man hört die ganze Zeit, was man verpasst. | L2–L4, S2–S4 | 4–6 Zeilen, Sonnet Mittel | **sehr gut** |
| 3 | **Die Handy-Zahl steigt still auf dem Balkon.** Während Lynn redet, zählt der Knopf langsam hoch (ohne Pulsieren, ohne Ton). Der Spieler sieht die Versuchung, der Ich-Erzähler ignoriert sie. | GM_START | 3–5 Zeilen, Sonnet Mittel | **sehr gut** (nur ohne Pulsieren, sonst stört es „Gar nicht gemerkt“) |
| 4 | **„Das hast du verpasst“ am Ende.** Auf dem Endbildschirm eine kurze Liste, was es auf *diesem* Weg gab, ohne dass man dabei war: „Das Lied. Den Feuerlöscher. Tims Afterparty. Lynn.“ Die Variablen dafür gibt es schon. Das ist der stärkste Hebel für das Nochmal-Spielen und für den Lernbaustein. | Endbildschirm | mittel (neuer Text, braucht dein Okay), Sonnet Hoch | **hervorragend** |
| 5 | **Zimmer wird kälter, wenn man Party-Storys schaut.** Hinter dem Handy wird das Zimmer etwas dunkler und blasser, solange Party-Bilder laufen. Nach dem Zumachen wird es wieder normal. | alle Story-Blicke zu Hause | mittel (Technik), Sonnet Hoch | **gut** |
| 6 | **Jeder eigene Handy-Blick kostet sichtbar 1–2 Minuten.** | überall | Risiko: verschiebt Uhrzeiten, die Wege bestimmen | **gut**, vor der Abgabe **nicht** machen |

## Musik: Braucht es andere?
Ehrlich: **kaum.** Die Musik ist durchdacht (laut, gedämpft, durchs Telefon, durch Türen). Neue Musik würde ich nur an einer Stelle prüfen:
- **Tims Afterparty** (`spaet`, Late Night Breeze): Das wurde schon im Testfeedback vom 22.11. als unpassend markiert. Sie sollte sich wie die *andere*, fremdere Party anfühlen, ein unbekannter Song und gedämpft, weil er nicht dazugehört. Wenn du einen findest: rein damit. Sonst `party dumpf` statt `spaet` (kostet nichts). **Gut.**
- Samstag bis Montag **keine** neue Musik. Die Stille ist richtig.

## Meine Empfehlung
1 + 2 + 3 zusammen kosten wenig und machen das Spiel spürbar dichter. 4 ist die beste Idee, aber neuer Text, also nur mit deinem Okay vor dem Inhaltsstopp (Do 26.11.).

################ ../docs/04_textentscheidungen-22-11-nacht.md ################
# Textentscheidungen 22.11. nachts (Philip, für V8.9 – noch nicht gebaut; Stand 23.11. 04:00)

Zusammen mit `03_testfeedback-23-11-nacht.md`, `05_laserpointer-flashback.md`, `06_textentwurf-heimweg-tuer.md` und den Technik-Punkten aus `02_testfeedback-22-11-abend.md` umsetzen. Zeilenangaben = story.txt V8.8.

## Bewertungsskala
Philips Ideen/Sätze bewerten mit: schwach / geht so / gut / sehr gut / hervorragend / Meisterwerk. Bei „gut“ sagen, was zur nächsten Stufe fehlt; ehrlich sagen, wenn eine Funktionszeile nur „gut“ sein muss.

## Entschieden
- **Abschied (ABSCHIED_O, Z. ~2052):** nach „Umarmung trotzdem.“ kurz schwarz, Musik dumpf → `~ … Langweiler.` (er wiederholt Jonas im Kopf) → Musik laut, Bild TV0 (Tim zeigt auf sich; `quellen/uploads/v89/03_*.jpg`) → Tim: „Ey, warte. Schon vergessen? Afterparty. Bei mir.“ → altes „Komm einfach mit zu mir!“ STREICHEN → weiter mit „Alle Wege führen nach –“.
- **Lena Sonntagnacht (Z. ~3014):** nach „du kannst das eh ❤️“ → `~ Wie die letzten zwei Male.` → er tippt „Danke, bedeutet mir v“ und löscht alles → keine Antwort. (Ihre Nachricht ist lieb, weil sie nach zwei Fehlversuchen dasselbe schreibt; das Nicht-Antworten soll traurig wirken.)
- **Samstag → Sonntag:** Bettbild N1, Handy leuchtet, er dreht es um; `~ Ein Tag.` … `~ Ein Tag reicht.` … `~ Muss reichen.` → schwarz, Uhr läuft schnell 00:40 → 09:00, Regen → Sonntag-Karte.
- **Kater Samstag (SAMSTAG_1420, Z. ~2689):** „Wieso bin ich so dumm?“ streichen → `~ … mein Kopf …` … „Perfekter Zustand zum Lernen.“ … „Irgendwas ist halt immer.“ (statt „war“).
- **Z. 966 (Weg A, N34 traum):** `~ Was, wenn …` `~ … wir reden.` → Bild N34b (Leute verschwinden) erzählt den Rest; Halbsatz „und gar nicht merken, dass die anderen schon weg sind“ streichen.
- **Tür-Szene Abschied ohne Lynn:** `06_textentwurf-heimweg-tuer.md`.
- **Kleine Änderungen (übernehmen):** Mia „Bist du nicht der Jura-Typ …“; zweites „Wo war ich?“ (Weg A Z. 550) → „Maaan.“; Z. 953 „Wieder auf ein dummes Gefühl hören?“; Z. 1023 „Blau.“ im Chat streichen; Lynn Z. 1603 „Und? … Wie geht’s meinem Heiligtum?“.
- **Samstag:** bleibt Handy-Tag; beim Bau prüfen, dass nicht zu viele Handy-Szenen am Stück kommen, sonst echte Schreibtisch-Szene dazwischen.

### Nachtrag 23:45 (die vier offenen Punkte)
- **Tims Afterparty (L5, Z. 940–947):** Tims Nachricht stand schon im Benachrichtigungs-Stapel (Z. 944), geht dort aber unter. → Aus dem Stapel nehmen; Stapel zeigt nur Jonas-Anrufe, 47 Nachrichten, Jonas „lynn hat nach dir gefragt btw“ → `… !1.5` → bzzz, Tims Nachricht kommt live oben dazu („afterparty bei mir später?? 🔥“) → „Natürlich.“ wie bisher.
- **Fotograf-Abzeichen (SO4, Zuhause-Zweig, Z. ~2936–2938):** nach den Story-Fotos, statt „… !2 / Ich tipp aufs Herz. / … !2“: `… !2` → `~ Nen Award kriegt sie dafür wahrscheinlich nicht.` → im selben Moment `@abzeichen Fotograf des Jahres` (Witz: sie kriegt keinen Award, er schon) → `… !2` → `~ Naja.` → er liked (Herz wird rot + kleiner Pop, OHNE Text; „Ich tipp aufs Herz.“ STREICHEN) → `… !2`. „Zwei halbe Gesichter / Ist auch eins“ NICHT nehmen. Abzeichen: „Fotograf des Jahres“ 📷, Text „Kein einziges Foto gemacht. Warst ja nicht da.“, Hinweis „Ein Preis für Bilder, die andere gemacht haben.“ (in ABZ_STIL + abzeichenliste eintragen; Farben selbst wählen).
- **Balkon Z. 1692/1693:** Lynn: „Wichtig?“ – Ich: „Nah.“ (statt „Musst du nicht schauen?“).
- **Lynn-Ende Restaurant Z. 3476/3478 (Rückgriff):** Lynn: „Unwichtig?“ – Ich: „Ja.“ (er dreht das Handy um, ohne draufzuschauen, wie bisher).
- **Weg A Z. 793:** bleibt, keine neue Wahl (Flow-Moment; „Jetzt noch hin.“ kommt in Z. 972).

### Nachtrag 00:05
- **Prolog Z. 157–164 (Philips Fassung):** Klausur-Bilder wie bisher dazu. „Der erste Versuch war schon lustig.“ → „Beim zweiten konnte ich mich gar nicht mehr einkriegen vor Lachen.“ → „Besonders nach dem Ergebnis.“ → `… !2` → `… !2` → `~ Zeit.` → `~ Kausalität.` → `~ Partys.` → „Irgendwas war halt immer.“ → „Aber klar.“ → „Alle guten Dinge sind drei.“ → `… !2` → „Wer’s glaubt.“ (5,0-Stempel siehe `03_…` Nr. 1)

### Nachtrag 04:00 (Philip: alles übernehmen)
- **Ben, leiser Tease:** Hub Z. 1345 („Ben erzählt Lynn irgendwas. Sie lacht.“): Musik 2 s dumpf + 2 leise Herzschläge (Ton `herzschlag`), dann normal, kein Text. Abschied Z. 2000 („… Und Ben.“): 1 leiser Herzschlag in der vorhandenen Pause. Nicht öfter.
- **Jonas fragt nach Lynn (Küche, nur wenn lynn == "", nach dem Jonas-Gespräch):** Jonas: „Und, schon mit ihr geredet?“ → Ich: „Klar, dass du das direkt fragst.“ → … → Jonas: „Junge.“ → … → Jonas: „Weißt du, wie oft ich den Namen in den letzten Tagen hören musste?“ → Jonas: „Mach mal.“ → Ich: „Wenn’s so leicht wäre.“ → Ich: „Sorry, dass ich mir noch nicht die halbe Bar hinter den Schädel gekippt hab.“
- **Monolog „Gar nicht gemerkt“:** bleibt vorerst unverändert.

## Noch offen
nichts.

################ TÖNE (Datei, Dauer, Größe) ################
M1_party.mp3 184s 2159KB
M3_spaet.mp3 171s 2004KB
Outro.mp3 204s 2393KB
PR3_stift.mp3 5s 62KB
abzeichen.mp3 0s 5KB
anruf.mp3 29s 219KB
aufbau_lang.mp3 8s 157KB
aufbau_shutdown.mp3 12s 237KB
ausatmen.mp3 1s 24KB
badtuer.mp3 11s 88KB
blaettern.mp3 0s 6KB
bzzz.mp3 1s 10KB
bzzz_tisch.mp3 1s 10KB
crowd_cheers.mp3 8s 251KB
decke1.mp3 1s 14KB
decke2.mp3 1s 11KB
ende_warm.mp3 124s 3881KB
feuerloescher.mp3 4s 65KB
flashback.mp3 1s 13KB
frauen.mp3 19s 193KB
gelaechter.mp3 10s 103KB
gemurmel.mp3 51s 394KB
gemurmel2.mp3 60s 454KB
glas.mp3 1s 14KB
haken.mp3 5s 43KB
halle.mp3 120s 1088KB
handy_ablegen.mp3 0s 4KB
haustuer.mp3 1s 7KB
herzschlag.mp3 11s 48KB
ich_koennt_kotzen.mp3 2s 83KB
johlen.mp3 7s 69KB
kerze.mp3 2s 32KB
klopfen.mp3 1s 48KB
lichtschalter.mp3 0s 4KB
lied.mp3 29s 568KB
lofi_melancholy.mp3 130s 4093KB
lynn_lacht1.mp3 1s 11KB
lynn_lacht2.mp3 1s 9KB
man_screaming.mp3 3s 94KB
mia_lied.mp3 80s 1251KB
muffled_party.mp3 101s 3177KB
muffled_party_start.mp3 101s 1589KB
party_club2.mp3 41s 1291KB
party_fern.mp3 60s 337KB
raum_tag.mp3 120s 915KB
regen_strasse.mp3 50s 995KB
reissverschluss.mp3 3s 41KB
restaurant_lofi.mp3 127s 3971KB
schloss.mp3 1s 10KB
schritte.mp3 2s 34KB
schritte_holz.mp3 4s 29KB
schritte_lauf.mp3 9s 118KB
senden.mp3 0s 3KB
stift.mp3 0s 5KB
strasse_betrunken.mp3 51s 1007KB
teller_abstellen.mp3 36s 706KB
tim_party.mp3 204s 3199KB
tinnitus.mp3 4s 53KB
tipp.mp3 2s 12KB
tippen_laptop.mp3 35s 685KB
tipplauf.mp3 7s 60KB
treppenhaus_runter.mp3 29s 576KB
tuer_auf.mp3 2s 25KB
tuerklingel.mp3 3s 39KB
uhr.mp3 8s 55KB
umarmung.mp3 0s 19KB
voegel.mp3 22s 178KB
wecker.mp3 7s 138KB
whoosh_aufbau.mp3 2s 17KB
whoosh_kurz.mp3 1s 6KB
wind.mp3 100s 843KB

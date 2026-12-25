# STAND 24.12.2026 (Nachtprüfung) – das hier zuerst
- Zweig `verbesserungen` (von `claude/project-thread-g85lg1` = dcf5d71 = Abgabestand). **Nichts** davon ist auf main, gh-pages oder g85lg1; die Abgabe-Seite https://bansesd306.github.io/du-verpasst-was/ bleibt, wie sie ist.
- Was behoben ist: `docs/FEHLERLISTE.md`, Abschnitt „NEU 24.12.2026“ (N01–N42, seit 25.12. mit N32–N42), jeweils mit Ursache und Beweis.
- Bericht für Philip mit Textliste, „würde ich ändern / lasse ich“ und Ideen: https://claude.ai/artifact/QabuRDdx6mjd5k1VdaBtGZ. Nichts aus diesen Listen einbauen, bevor Philip es angekreuzt hat.
- Privater Test-Link: https://claude.ai/artifact/6Y9goB1Fy4CK6xmFc9CYCH (Slug `2cd71a6a-e2f5-4b81-8b9a-7a7a887c6582`, `db` an). Zum Aktualisieren nur die geänderten Dateien aus `spiel/dist/` nachladen, nie `testversion.html`.
- Fertig vorbereitet, aber aus: Sonntagsbilder mit Regen (`proc/v103_sonntagsregen.py` → `bilder_neu/v103_regen/`; einschalten = beide Dateien nach `dist/img/` kopieren, Regel L02 danach neu prüfen).
- Fallen: `Ton`, `Handy`, `Spiel`, `Rahmen` liegen nicht auf `window`. Handys laufen im Sparmodus, deshalb Tests auch mit `GERAET=android`. Wird eine Musikdatei getauscht, `MUSIK_PUNKTE`/`WEICH` in `audio.js` anpassen und `t_naht.py` laufen lassen.
- Warten im Spiel nie mit nacktem `setTimeout`, sondern `Spiel.spielWarte` (steht auch bei Verlauf, Zurück und Handy-Blick) oder `Spiel.sichtWarte` (steht bei App-Wechsel und Hochformat). Prüfen: `t_pause.py`, `t_pause_ende.py`.
- Weitere Prüfwerkzeuge von heute: `t_zweimal.py` (zweiter Durchgang = frische Seite?), `t_affe.py` (wildes Tippen), `t_weiter.py` (Neuladen), `t_mitschnitt.py` + `_aus.py` (Echtzeit mit Pegel), `t_chats.py`, `t_naht.py`, `t_anim.py` (eingebaute Bewegungen, die von anderen verdeckt werden), `t_tasten.py` (Tastatur am Laptop), `t_passt.py` (Texte, die aus Bild oder Kasten ragen), `t_verschluckt.py` (Fehler, die in try/catch verschwinden).

---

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

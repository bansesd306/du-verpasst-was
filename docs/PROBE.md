# Probefassung (24.12.)

Zweig `claude/project-thread-a9tinu`, abgezweigt von `verbesserungen` (cbe66f7). Hier stecken alle Vorschläge und Ideen aus dem Bericht, jede mit eigenem Schalter.
Nichts davon ist entschieden. Was Philip nimmt, kommt einzeln in `verbesserungen`, der Rest fliegt raus. Alle neuen Texte sind Entwürfe.

**Schalter:** Knopf „Probe“ rechts am Rand (nur Testversion) · Adresse `?probe=aus` (alles aus, Spiel wie bisher), `?probe=an`, `?probe=name,regen` (nur diese) · Speicher `duverpasstwas_probe`.
Im Code steht an jeder Stelle `PROBE <kürzel>`; `grep -rn "PROBE" spiel/*.js spiel/*.html spiel/*.py` zeigt alles, was zu einem Vorschlag gehört.

| Kürzel | Was | Wo |
|---|---|---|
| regen | Regen im Sonntagsbild, Tropfen auf der Scheibe | probe.js, `dist/img/SO1a_regen.webp`, `SO1b_regen.webp` |
| name | Name mittig über dem Satz im Schwarz | probe.css |
| weich | zwei harte Schnitte blenden kurz über (L4b, N35be) | probe.js `WEICH` |
| mund | Lynns Mund leicht offen in 13 Bildern, beim Laserpointer in Pausen zu (LP7b), dazu drei Bilder von Mia | probe.js `MUND`, `proc/v104_muender.py`, `dist/img/*p.webp` |
| blinzeln | zwölf Bilder mehr, in denen Mia und Lynn blinzeln | probe.js `AUGEN`, `proc/v104_muender.py --augen`, `dist/img/*pz.webp` |
| zittern | Handy ruckelt beim Vibrieren | probe.css |
| blitzhinweis | Zeile zu Lichtblitzen im Vorspann | build.py, probe.css |
| rascheln | Decke statt Schritte beim Wegnicken | engine.js `wegnicken` |
| schnellstart | Laden wartet nur auf den Anfang | engine.js `ersteDateien` |
| uhrzeit | echte Uhrzeit und Spielzeit nach der Bilanz | rahmen.js `echtzeitZeigen` |
| woanders | zählt App-Wechsel mitten im Spiel, „Und? Was verpasst?“, Zeile am Ende | engine.js (bei `szeneJetzt`), rahmen.js `echtzeitZeigen` |
| (ohne Schalter) | Vorschaubild und Text beim Teilen des Links, Symbol im Browser-Tab | build.py `og:`, `proc/v104_linkbild.py`, `dist/app/vorschau.jpg` |
| hinter | „Hinter der Geschichte“ | hinter.js |
| fenster | „Was du verpasst hast“, Haus mit 24 Fenstern | fenster.js |
| vorspulen | Gelesenes vorspulen (▶▶) | engine.js `spul…` |
| storykarte | „Als Story“, Bild mit den eigenen Zahlen | storykarte.js |
| lynnhandy | Epilog „Lynns Handy“ | story.txt `EPILOG_LYNN`, phone.js `besitzer` |
| raumklang | Vibrieren kommt aus der Richtung des Handys | audio.js `raumOrt` |
| leben | Fernseher, Schatten, Nebel im Fenster gegenüber | probe.js |
| lesen | „Lesen und Hören“: Tempo, Schrift, Geräusche als Text, Blitze aus | lesen.js, Hooks in audio.js (`Lesen.ton/schleife/musik`) und engine.js (`Lesen.faktor/sofort`) |
| offline | installierbar, läuft ohne Netz | sw_vorlage.js, offline.js, build.py (nur github.io, lokal `?offline=an`) |

**Bauen, während ein Test läuft:** `DIST=/anderer/ordner python3 build.py` (dort `img`, `ton`, `vid`, `fonts`, `app` verlinken).

**Hinweise**
- Neuer Ton in bilder.js? Dann auch in lesen.js `TON` bzw. `SCHLEIFE` eintragen, sonst fehlt er bei „Geräusche als Text“.
- `EPILOG_LYNN` und `PROBE_…` in story.txt werden nur über das Menü angesprungen, kein Weg im Spiel führt dorthin.
- „Hinter der Geschichte“: Quellen sind am 24.12. einzeln nachgeprüft (Links im Bericht).
- Vorspulen merkt sich je Skript-Zeile ein Bit (`S.gelesen`). Ändert sich story.txt, fängt das Merken neu an.
- Vor dem Übernehmen von `offline`: Notausgang steht oben in `sw_vorlage.js`.

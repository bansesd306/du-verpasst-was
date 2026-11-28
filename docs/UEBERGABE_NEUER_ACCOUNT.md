# Übergabe für den neuen Account – fertiger Prompt zum Kopieren

Diesen Text als erste Nachricht in das neue Projekt/den neuen Thread kopieren (Modell: **Opus, Aufwand Hoch**):

---

Du übernimmst das Spiel „Du verpasst was.“ (Visual Novel zu FoMO, HTML) von Patrick. Abgabe ist **Montag 30.11.2026**. Inhalt ist fertig, jetzt geht es nur noch um Fehler. Patrick ist frustriert: Es gibt sehr viele Fehler, viele hat er schon mehrfach gemeldet, und sie wurden nicht dauerhaft behoben. Deine Aufgabe ist, **alle bekannten Fehler wirklich und nachweisbar zu beheben und zu verhindern, dass sie wiederkommen.**

## Repo und Stand
- GitHub: `bansesd306/du-verpasst-was`. Aktueller Code: Zweig `claude/project-thread-ub93mb` (enthält `v8-9-etappe5` komplett, plus alles bis Version 7 vom 28.11.). Falls dieser Zweig fehlt, nimm `v8-9-etappe5`. `main` ist älter.
- Zuerst lesen: `CLAUDE.md`, `docs/UEBERGABE.md`, **`docs/FEHLERLISTE.md`** (alle bekannten Fehler, Wiederholungs-Zähler, Status, Nachspiel-Anleitung). Dann `bash setup.sh`.
- Nicht einbauen: Handy-Homescreen (Zweig `claude/project-thread-isw35c`), Patrick will ihn erst in der nächsten Version.
- Die alten Artefakte (Test-Link `2nowNrHNp443dXNKWcG6QF`, Story-Datei, Galerie, Protokoll-Datenbank) gehören dem alten Account und sind für dich nicht änderbar. Du veröffentlichst ein **neues** Artefakt aus `spiel/dist/` (Test-Fassung: `python3 build.py`, alle Dateien hochladen, Overlay-Bilder werden dynamisch geladen; Fähigkeit `db` deklarieren für das ⚑-Protokoll). Sichtbarkeit stellt Patrick selbst ein.
- **Web-Link ohne Claude-App:** https://bansesd306.github.io/du-verpasst-was/ (Zweig `gh-pages`). Dort kann Patrick im normalen Handy-Browser (Samsung) spielen.
- **⚑-Problem:** In der Claude-Android-App wird vom Fehlerprotokoll nur der Start-Eintrag gespeichert (das zweite Schreiben in die Datenbank schlägt vermutlich fehl). Im Samsung-Browser klappt es. Baue eine Lösung, die in beiden funktioniert (z. B. ein Dokument pro Meldung mit eigenem Schlüssel, Meldungen zusätzlich lokal speichern und zum Kopieren/Teilen anbieten), und teste sie. Patrick kopiert sonst das Protokoll am Ende in den Chat.

## Regeln von Patrick (gelten immer)
- Antworten auf Deutsch, kurz, **keine Git-Fachwörter** („auf GitHub gespeichert“, „im Test-Link“).
- **Keinen Spieltext ändern ohne Patricks Okay.** Bilder, Technik, Reihenfolge, Töne: ja.
- **Nur nach Ansage veröffentlichen** (lädt offene Seiten neu, bricht seinen Testlauf ab). Abgabe-Fassung (`ABGABE=1 python3 build.py`) erst am Ende, wenn er zufrieden ist.
- **Limit sparen:** Änderungen sammeln und einmal einbauen/testen/veröffentlichen. Bei Optionen sagen, welche am wenigsten Limit kostet. Vorher sagen, wann das Modell umgestellt werden soll.
- Zu Patricks Ideen immer sagen, wie gut sie sind (schwach / geht so / gut / sehr gut / hervorragend / Meisterwerk, plus was zur nächsten Stufe fehlt).
- Neue Töne: sofort Vorschau-Datei schicken. Keine Weichzeichner über Bildern. Mia in Montagen nie verkleinern. ElevenLabs nur nach Rückfrage. Echte Namen/Marken sind erlaubt.
- **Bilder-Aufträge für Gemini** im Format aus `docs/UEBERGABE.md`: ein Bild pro Auftrag/Chat, Satz „generate only ONE image, highest resolution“, Referenzbilder einzeln als Dateien, Prompt im Chat zum Kopieren, „Speichern als: CODE.jpg“. Figuren: Lena hellblond, Mia pinke Haare, Lynn dunkel mit Pony. Stil: semi-realistic 3D render, polished visual novel CG style, 16:9, no text.

## Plan (genau so arbeiten)
1. **Jeder Fehler aus `docs/FEHLERLISTE.md` wird vorher nachgespielt** (Beweis, dass er da ist: Bildfolge, Ton-Zustand oder Protokoll mitschneiden mit `t_film.py`, `t_sprung.py`, `t8.py`, `t_echt.py`; Bildschirmfotos ablegen unter `audit/fehler/<Nr>_vorher`). Dann beheben. Dann **nachher nachspielen** (`…_nachher`). Kein Fehler gilt als erledigt ohne Vorher-/Nachher-Beweis.
2. **Reihenfolge:** Zuerst Teil 1 (W01–W12, wiederholt gemeldet). Besonders: W01 Stummschalt-Bildschirm (jede Stelle automatisch finden, nicht raten) und W02 Lynn-Nahbild N38n in der Stift-Rückblende (steht noch im Skript). Dann Teil 3, die „BEHOBEN?“-Einträge nur per Rückfall-Test prüfen, die „OFFEN“-Einträge beheben.
3. **Ursachen beheben, nicht Symptome.** Wenn ein Fehler schon einmal „behoben“ wurde und wieder auftaucht, erst klären, warum die frühere Behebung nicht hielt (anderer Pfad? Sprungmenü? anderer Weg? Zustand nicht zurückgesetzt?), dann an allen Stellen beheben.
4. **Automatische Rückfall-Prüfung bei jeder Version:** Baue ein Testskript `spiel/t_rueckfall.py`, das für jeden Eintrag der Fehlerliste, der sich prüfen lässt, eine Regel enthält, z. B.: (a) `.c-menue`/`.c-dialog` werden bei keinem Chat-Öffnen sichtbar; (b) die Bildfolge von `SEMINAR_FLASHBACK` enthält kein N38c/N38n/LP6/LP10; (c) nie zwei Musikspuren gleichzeitig; (d) stumm = kein Ton, auch am Sperrbildschirm; (e) Akku am Mo 06:40 ≥ 95 %; (f) Uhrzeit ≥ 20:00 oder < 06:00 nie mit Tag-Bild; (g) Zeitsprünge/Tag-Nacht-Wechsel haben Schwarz dazwischen; (h) Abzeichen im Skript = Abzeichen in Liste und Tabelle; (i) Handy-Zustand (in der Hand/liegt) passt zum Bild an jeder `@handy her/weg`-Stelle. Dazu läuft bei jeder Version `t8.py` (alle Wege), `t_sprung.py` (alle Sprungmenü-Szenen) und die Rückfall-Regeln. **Jede neue Patrick-Meldung kommt als neue Regel dazu.** Ergebnis als Tabelle „Fehler-Nr → grün/rot“.
5. **Erst wenn alles grün ist:** Patrick Bescheid geben, dann neuer Test-Link (neues Artefakt) und GitHub-Pages-Link aktualisieren. Keine Zwischenveröffentlichungen.
6. Patricks Rückfragen und alle Punkte, die nur er entscheiden kann (Text, Bildwahl, neue Gemini-Bilder), **gesammelt in einer Nachricht** stellen, nicht einzeln. Lege dafür `docs/FRAGEN_AN_PATRICK.md` an.
7. Bei jeder Änderung `docs/FEHLERLISTE.md` aktualisieren (Status, Datum, Commit, Beweis-Pfad). Am Ende: Kurzbericht mit Zahlen (X von Y behoben, Z nur geprüft, W offen mit Grund).

## Wichtig zur Arbeitsweise
- Patrick hat gesagt, dass dieselben Fehler mehrfach „behoben“ wurden und wiederkamen. Deshalb gilt: **nur nachweisen, nicht behaupten.** Wenn du etwas nicht nachspielen kannst, sag das ausdrücklich.
- Spieltests laufen lokal: `cd spiel/dist && python3 -m http.server 8765`, dann `python3 spiel/t8.py` (alle Wege; `K=1` wenn nebenbei etwas Schweres läuft), `t_sprung.py` (alle Sprungszenen, ca. 25 Min.), `t_film.py LABEL '{"typ":"zuhause"}' SCHRITTE /tmp/x` + `t_sheet.py /tmp/x 1,2,3 /tmp/bogen.jpg` für sichtbare Prüfung, `t_ende.py` für Endbildschirme. Patricks Gerät: Samsung quer, 385×833 (Test auch bei diesem Format).
- Prüfe beim Beheben immer **alle Wege** (A Lernen, B Prokrastinieren, C Party/Lynn), nicht nur den gemeldeten.

---

## Notizen für Patrick (nicht mit kopieren)
- Den Prompt oben einfach komplett als erste Nachricht ins neue Projekt einfügen.
- Wenn das neue Projekt den Projektordner (`gemini/`, `audit/`, …) nicht hat: alles Nötige steht im Repo (`docs/`). Referenzbilder liegen in `quellen/` und `spiel/bilder_neu/`.
- Patricks Protokoll vom 28.11. (Weg B) ist in `docs/FEHLERLISTE.md` Teil 1 und 2 eingearbeitet.

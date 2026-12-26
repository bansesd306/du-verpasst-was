# FEHLERLISTE – alle jemals gemeldeten Fehler (Stand 28.11.2026 abends; Meldungen aus Test-Link Version 7)

Zweck: Ein einziger Thread arbeitet diese Liste ab. Jeder Fehler wird **vorher nachgespielt (Beweis, dass er da ist)**, behoben und **nachher nachgespielt (Beweis, dass er weg ist)**. Danach läuft bei jeder neuen Version eine automatische Rückfall-Prüfung über alle alten Fehler (siehe `UEBERGABE_NEUER_ACCOUNT.md`).

**Wichtig zum Stand:** Der aktuelle Code liegt auf Zweig `claude/project-thread-ub93mb` (enthält `v8-9-etappe5` komplett, plus alles bis Version 7 vom 28.11.). Nicht in diesem Stand: Handy-Homescreen (`claude/project-thread-isw35c`, Patrick: kommt erst in die nächste Version).

**Zeilennummern** (z…) beziehen sich auf die jeweilige Story-Version, nicht auf die heutige. Nachspielen deshalb immer über Uhrzeit/Szene/Bildcode.

Legende Status:
- **OFFEN** – gemeldet, nie behoben
- **WIEDER GEMELDET** – laut Bericht behoben, Patrick hat es danach wieder gemeldet (= die Behebung hat nicht gehalten oder war unvollständig)
- **BEHOBEN?** – laut Bericht gebaut, danach nicht wieder gemeldet. **Nicht verifiziert** (auch kein Beweis, dass es hält) → muss in der Rückfall-Prüfung geprüft werden
- **ENTSCHIEDEN** – war eine Text-/Bildfrage, Patrick hat entschieden (kein Bug mehr)

Spielwege: A = Lernweg, B = Prokrastinierweg, C = Party/Lynn-Weg (Bezeichnungen wie in `t8.py`; Patricks heutiger Durchlauf war Weg B → „Blaues Licht“, 20:04 Fr bis Mo 11:50, Samsung quer 385×833).

---

# NEU 24.12.2026 – Nachtprüfung (Zweig `verbesserungen`, von g85lg1 = dcf5d71)

Philips Auftrag vor dem Schlafen: Spiel komplett durchprüfen, Fehler beheben, Geschmacksfragen nur sammeln. Nichts davon ist veröffentlicht.

| Nr | Fehler | Ursache → Behebung | Beweis |
|---|---|---|---|
| N01 | Weg-Film: Schrittgeräusche nicht auf den Schritten | Schleife im 0,6-s-Takt → 9 Schritte einzeln auf die Auftritte gelegt, 3 Schritte auf dem Standbild raus | `audit/schritte_weg/` (max. 36 ms Abweichung) |
| N02 | Spiel lief weiter, wenn die App im Hintergrund oder das Handy hochkant war | Pause bei verborgenem Tab/Hochformat | `t_mitschnitt.py` |
| N03 | Menü-Töne (Vibrieren, Abzeichen, Lichtschalter) nie zu hören | `window.Ton` gibt es nicht (`const`) → `typeof Ton` | Mitschnitt |
| N04 | Treppe, Tasse, Aufräumen, Straße stumm auf Android, iPhone, Tablet, Safari | Sparmodus lädt Dateien > 300 KB nicht vor → kurze Ausschnitte + Nachladen | Regel L01 |
| N05 | Abzeichen und Enden nach Neuladen weg | zwei Funktionen `lade()` → umbenannt; dazu Zwischenstand je Kapitel („Weiter: Samstag“, abschaltbar: `HALTEPUNKTE = {}`) | `t_weiter.py` |
| N06 | Stoppuhr im Spiel über 5× Uhr-Tippen erreichbar, auch in der Abgabefassung | nur noch im TESTMODUS | ABGABE=1-Bau |
| N07 | Pizza-Ende 22 s ohne jeden Ton, Prüfungsende 8 s ohne Ton | Raumton bleibt leise stehen (`pruefung_raum`) | Mitschnitt |
| N08 | „Check“-Haken und doppeltes Vibrieren übersteuert | −2,5 dB; neues Vibrieren löst das alte ab | Mitschnitt, Motor-Test |
| N09 | So 09:00: Lampe an, Nachtstück im linken Fenster (⚑ 30.11.) | `proc/v102_so1a.py` | Regel L02 |
| N10 | Lernmusik zu kurz (⚑ 29.11.) | läuft 22:20 bis zum Vibrieren 23:40 | Regel L03 |
| N11 | Crashout: Jonas’ „lynn hat nach dir gefragt“ zu kurz (⚑) | 1,2 → 2,3 s | Zeitmessung |
| N12 | Textkasten bleibt beim Einschlafen stehen (⚑) | `@leer` vorher | Bildfolge |
| N13 | Partymusik verstummt alle 3 Minuten für rund 9 s, auch der ferne Bass im Zimmer | Lied blendet am Dateiende aus und die Schleife lief über die ganze Datei → Schleifenpunkte im Takt (`MUSIK_PUNKTE`) | `/tmp/w/seam.py`: Schlagabstand über die Naht ±3 ms |
| N14 | Regen, Stimmengewirr, Wind, Raumton: 50–100 ms Lücke bei jedem Durchlauf; Uhr und Herzschlag stolpern | Ende und Anfang ineinander geblendet (`WEICH`) | Pegel über die Naht ohne Einbruch |
| N15 | Gruppenchat „214 neue Nachrichten“: Uhrzeiten springen beim Hochscrollen zurück (nach 0:47 kam 00:10) | Flut begann immer um 00:10 → beginnt nach der letzten Nachricht des Tages (`flut()`) | `t_chats.py` |
| N16 | Handy dunkelt ab oder sperrt sich, wenn eine Szene länger von selbst läuft (nirgends eine Wachhalte-Sperre) | Screen Wake Lock bis 3 Minuten nach dem letzten Tippen (`wachBleiben()`) | `an` nach dem ersten Tippen, `aus` nach 3 min, wieder `an` |
| N17 | iPhone: nach Anruf, Wecker oder Siri kann der Ton wegbleiben (Zustand „interrupted“ wurde nicht behandelt) | nächstes Tippen weckt den Ton in jedem Fall (`wecke()` in audio.js) | Ton von außen angehalten → nach dem Tippen `running`; echtes iPhone nicht getestet |
| N18 | „Lena fegt Konfetti zusammen“ klang nach Geschirr (stand als „Datei falsch“ in bilder.js) | Besen auf Holzboden, je zwei Striche (ElevenLabs, gratis erzeugt; Original `ton_neu/besen_elevenlabs.mp3`) | Pegel in der Szene −16 dB, Musik darunter −20 dB |
| N19 | „Alter, singt der schief.“ – es sang niemand (Ton fehlte) | schiefer Gesang aus dem Fenster (`ton_neu/schief_elevenlabs.mp3`); Quellenangabe im Abspann ergänzt (Pflicht im Gratis-Tarif, nur nicht-kommerziell) | Pegelmessung W3 |
| N20 | Haustür: der Knall bricht mitten im Nachhall ab (die Aufnahme ist abgeschnitten), danach Totenstille | klingt jetzt im Hausflur aus (`proc/v103_haustuer.py`, Original `ton_neu/haustuer_original.mp3`) | Pegelverlauf: −20 → −35 → −50 → −65 dB statt −24 → nichts |
| N21 | „Jonas lacht.“ am Telefon war stumm (Platzhalter „fehlt noch“) | Lachen mit Telefonklang (`ton_neu/jonas_lacht_elevenlabs.mp3`) | Pegel rund 6 dB über der Telefonmusik |
| N22 | Nach App-Wechsel, Drehen, Verlauf oder Handy-Blick war ein laufender Text (und jede Pause) sofort vorbei | `warte` zählte die Zeit weiter → zwei Uhren in engine.js (`sichtUhr`, `spielUhr`), Rest der Pause läuft danach weiter | 2 s Pause mit 3 s Unterbrechung: 5,0 s in allen drei Fällen; `t_pause.py` |
| N23 | Hochformat: Musik, Weg-Film, Tippen und Mias Tanzszene liefen hinter „Bitte drehen“ weiter | Ton anhalten (`Ton.schlaf`), Film pausiert und läuft weiter, Tippgeräusch und Buchstaben auf derselben Uhr | `t_pause.py`: 11 Szenen, Ton-Uhr, Bild, Text, Chat und Film bleiben stehen |
| N24 | Endbildschirm: „Du hast verpasst: …“ lief beim App-Wechsel ungesehen durch | `plan()` in rahmen.js zählt nur sichtbare Zeit | `t_pause_ende.py`: 26 von 26 Unterbrechungen unverändert |
| N25 | Langsames Netz (1,6 Mbit), „trotzdem starten“ nach 45 s: erste Bilder je 12 s zu spät | Vorladen (74 MB) teilte sich die Leitung mit dem gebrauchten Bild → `dringend` (Vorladen macht Platz), `vorausschau` (nächste Bilder aller möglichen Wege zuerst), Lieder nacheinander, letzte 12 Bilder festhalten | dieselbe Messung vorher/nachher: 12,0 / 12,0 / 12,0 s → 3,8 / 1,9 / unter 0,9 s |
| N26 | Zweites Spielen ohne Neuladen: allererstes Bild als harter Schnitt | `transition: none` blieb vom Endbildschirm an `#schwarz` stehen → in `grundzustand` gelöscht | `t_zweimal.py` |
| N27 | Vorbeugend: Wischen nach unten/seitlich (Seite neu laden, zurückblättern), langes Drücken (Bildmenü) | `overscroll-behavior: none`, `contextmenu` auf Touch-Geräten aus | im Browser geprüft, kein echtes Handy |
| N28 | Ton übersteuert kurz (Spitzen 1,05–1,28), wenn Herzschlag, Umarmung, Vibrieren oder zwei Lern-Haken auf Musik treffen | Summe lief ungebremst in den Ausgang → `spitzenschutz()` in audio.js: bis 0,85 unverändert, darüber weich begrenzt | Kennlinie nachgerechnet (Abweichung unter 0,85: 0; Höchstwert 0,9998), Mitschnitte KUECHE/ABSCHIED_A/ABSCHIED_O/HUB_BEN |
| N29 | Herzschlag in der Küche/beim Hinschauen und Vögel am Samstagmorgen etwa doppelt so laut wie im Skript eingetragen | `vol.4`, `vol.45`, `vol.55` ohne Null davor wurden von `@ton` nicht erkannt und still übergangen → Muster in engine.js erweitert | neue Regel L04 in `t_rueckfall.py` (jede Angabe hinter `@ton` muss verstanden werden), Mitschnitt HUB_BEN: 0,41/0,36 statt 0,9 |
| N30 | „Kurzer Ruck“ (Patrick 27.11., Mia genervt), „Wieso Sorgen?“ und Einsatz von Mias Lied: Ruck nie zu sehen | `#buehne.tanzflaeche #kamera{animation:wippen}` hat `#kamera.ruck` überschrieben → eigene Regel mit beiden Bewegungen | `t_anim.py` (neu: findet verdeckte Bewegungen), im Browser gemessen: 14 px Ausschlag, Wippen läuft weiter |
| N31 | Laptop: nach Mausklick auf Vollbild, ⏪ oder Verlauf löste die Leertaste den Knopf noch einmal aus; bei offenem Verlauf oder Handy-Blick lief die Szene dahinter unsichtbar weiter | geklickter Knopf behielt den Fokus → `blur()` nach echtem Klick (Tab-Bedienung bleibt); Tasten-Handler schließt jetzt zuerst Verlauf bzw. Handy | `t_tasten.py` (neu), Handy-Blick + Leertaste im Browser geprüft |
| N32 | Schwarzblenden waren harte Schnitte: auf allen Wegen ab Sonntagabend fast alle, mit Lynn schon ab dem Balkon am Freitag (11 von 18), auch in der Abgabe-Fassung | `@effekt farbe` ließ seinen eigenen Übergang am Bild stehen, dadurch verschwand das Bild bei `@schwarz` sofort statt nach 2 s → Wartezeit in `--schwarzzeit` mit festem Vorrang (style.css, engine.js) | Helligkeit gemessen: vorher 45 → 4 auf einen Schlag, jetzt gleichmäßig 45 → 1 in rund 1,8 s; Regel L07 |
| N33 | Kapitelkarten: Das unscharfe Hintergrundbild endete nach zwei Dritteln mit einer senkrechten Kante | `#karte div{max-width:1400px}` galt auch für das Hintergrundbild → ausgenommen | Regel L06 |
| N34 | ⚑2 vom 29.11. war nur in drei Tanzbildern behoben: In 23 weiteren mit Mias Gesicht vorn lief der dunkle Fleck alle elf Sekunden durch | `tanznah` galt nur für N35f, MM, MK → jetzt für alle außer den drei weiten Bildern | Regel L05 |
| N35 | Handytastatur: Die zuletzt gedrückte Taste blieb hell | `.k.pop` ohne Ende → kurze Animation `ktaste` | im Browser angesehen |
| N36 | Verlauf: Auf kleinen 16:9-Handys lag der Vollbild-Knopf über dem ✕ | fester Knopf über skalierter Bühne → Platz rechts nach Bildschirmgröße (`--px`) | fünf Bildschirmgrößen, ✕ überall frei |
| N37 | Nach dem Treppenhaus war es vor dem Haus drei Sekunden völlig still | Wind begann erst eine Szene später → beginnt jetzt mit dem Haus | story.txt, nur Ton |
| N38 | Eine Anfrage nach einer Tondatei „undefined“ (404) bei jedem Start | drei Tonlader griffen gleichzeitig hinter das Listenende | audio.js `naechste` |
| N39 | Das Bild zitterte beim Vibrieren (G62) und wackelte bei `@effekt wackeln` nur bis zum ersten Ruck, danach nie mehr: Freitagabend zu Hause, auf dem Balkon („Bzzz. Nochmal.“), in der Nacht | Klasse `ruck`/`wackeln` blieb nach der Bewegung an `#kamera` stehen und verdeckte jede spätere → `animationend` räumt sie weg (engine.js, Anfang) | neue Regel L08: alte Fassung 21 Verstöße auf zwei Wegen, neue 0 |
| N40 | Beim Verlassen der Tanzfläche blitzte es noch einmal weiß, ohne Auslöser | Klasse `an kurz` blieb an `#weiss`; ohne `tanzflaeche` heißt die Bewegung anders und startet neu → gleiche Stelle | Regel L08 |
| N41 | Handy ruckelte beim Weglegen, wenn es vorher in der Hand vibriert hatte | Klasse `zittert` blieb an `#handy`; erst ohne `.an` kam ihre Bewegung zum Zug → nach 620 ms weg | Startzeiten gemessen: vorher `hzittern` 59 ms nach dem Weglegen, jetzt nicht mehr |
| N42 | Köpfe rutschten nach einigen Sekunden oben aus dem Bild: bei Lynn auf dem Balkon bis 25 px Scheitel, bei Mia und auf der Tanzfläche bis 34 px (rund 100 Bilder) | Der langsame Zoom (`drift`, `drift2`, `schwenk`) ging von der Bildmitte aus → er wächst jetzt vom Kopf aus nach unten (`transform-origin:50% 14%`) | Alle 123 Bilder am Ende der Bewegung gemessen: vorher bis −34 px, jetzt überall mindestens 6 px Luft; Regel L09 (alt rot, neu grün) |
| N43 | Anfangsscreen: Bei wenig Grafikspeicher fehlten Tisch, Bücher, Fensterrahmen oder Wand, immer wieder andere Teile (Philip meldete am 25.12. für die Probefassung „manche Bereiche schwarz“, „manches verschwindet einfach immer wieder“; der Abgabe-Stand hat dasselbe, nur später) | Zu viele bildschirmgroße Ebenen: Hinter dem Menü wurde das Spiel mitgezeichnet, dazu lagen Korn, Randabdunklung und zwei Lichtscheine als ganze Bildschirme übereinander → Spiel hinter dem Menü unsichtbar, Lichtscheine nur so groß wie ihr Licht, auf Handys Korn still in der Wand und Randabdunklung als kleines, großgezogenes Bild | `t_startknapp.py`: bei 12 MB vorher 110 von 117 Bildern unvollständig, jetzt 2 von 150; bei 18 MB jetzt 0. Aussehen verglichen: im Mittel 1,7 von 255 Helligkeitsstufen Unterschied |
| N44 | Auf Handys mit 120 Bildern pro Sekunde (Philips Gerät) liefen Feuerwerk, Konfetti, Regen, Staub und das Pulsieren zur Musik doppelt so schnell | Feste Schritte je Bild → Schritt nach vergangener Zeit | Regel L11 |
| N45 | Nach einer Schwarzblende schimmerte bis zu 0,2 s das alte Bild durch (Lynn im Seminarraum) | Schwarz ging auf, bevor das neue Bild ausgepackt war → bleibt, bis das neue liegt, auch vor dem Film | Regel L12 (alt rot, neu grün) |
| N46 | Die Lernkarte (Prüfungsschema) erschien eine halbe Breite zu weit rechts und sprang nach 0,5 s; Zettel und Handy in der Tasche kippten nach. Beim Weggehen verschwand sie hart | `@keyframes rein`/`hops` überschrieben das eigene `transform` → nehmen jetzt `translate`; Karte blendet in 0,35 s aus | Regel L13 |
| N48 | Wer den Text schnell weitertippt, traf mit demselben Tipp schon die Antwort oder den Knopf, der gerade erst erschien (89 und 208 ms danach gemessen) | Antworten zählen erst nach 0,6 s (bei weiterem Tippen im Takt nach einer kurzen Pause, spätestens 1,5 s), Knöpfe auf Schlussseiten nach 0,45 s | mit echten Berührungen, `t_gesten.py` im Zweig der Probefassung |
| N53 | Nach „Weiter: Samstag“ fehlte der Raumton bis zum nächsten Ortswechsel | Er beginnt vor dem Kapitel → der Zwischenstand merkt sich, was gerade läuft (`Ton.stand`/`wieder`) | `t_weiter.py` |
| N60 | Beim Blick durch die Balkontür (Lynn allein am Geländer) blitzte das lila Partylicht über Himmel und Stadt | Licht hing am Ort „Party“, nicht am Bild → auf Balkonbildern aus | Regel L15 (alt rot, neu grün) |
| N61 | Storys öffneten sich 0,1 bis 0,8 s schwarz (zwei am Samstag, acht nachts hintereinander, die eigene aus dem Bad) | Bild wurde erst beim Öffnen ausgepackt → jetzt vorher | Regel L14 (alt rot, neu grün) |
| N63 | Allererster Start bei schlechtem Netz: mehrere Sekunden Schwarz mit Knöpfen, die noch nichts tun | Nachtblau mit dem Titel (`#erst`), bis alles zu sehen ist, höchstens 4 s; bei schnellem Start sieht man ihn nicht | bei 2,5 Mbit/s angesehen |
| N64 | Lenas Live, die Videos im Handy und der Insta-Feed gingen auf, bevor ihr Bild da war (0,1 bis 0,2 s schwarz oder grau) | Bilder werden vorher geholt und ausgepackt (`_vor`, `feedVor`), der Feed zählt jetzt auch beim Vorausladen mit | Regel L14, `t_fertig.py` |
| N65 | Flur vor der Partytür (FL1/FL2): Das zweite Bild sprang beim ersten Mal hart hinein, statt über 3 s überzublenden | Bild war neu und bekam im selben Moment die Endstufe → erst auspacken, dann blenden | Regel L16 (alt rot, neu grün) |
| N66 | Auswertung am Ende: „Verpasst“ mit der ersten Zeile sprang hinein, alle anderen Zeilen blenden ein | Zeile wurde im selben Moment sichtbar und auf Endstufe gesetzt → erst messen, dann blenden | gemessen: vorher sofort 1,00, jetzt 0,00 bis 1,00 in 1 s |

Neue Werkzeuge: `t_mitschnitt.py` + `t_mitschnitt_aus.py` (ein Weg in Echtzeit mit Pegel, Tönen, Bildern), `t_weiter.py`, `t_affe.py`, `t_naht.py`, `t_chats.py`.

---

# NEU 29.11.2026 NACHTS – Philips 4 neue ⚑ + gesprochene Wünsche (Zweig claude/project-thread-2z33yw)

| Nr | Meldung | Behebung | Beweis | Status |
|---|---|---|---|---|
| ⚑1 | Pause nach „Und bestimmt nicht nur wild.“ | `… !2` vor den Lynn-Gedanken (lynn=="gm") | – | BEHOBEN |
| ⚑2/6 | Insta-Story vom Sperrbildschirm/Banner direkt | `phone.js story()`: Meldung/Banner angetippt → Story ohne Homescreen-Animation (`direktVonSperr`) | – | BEHOBEN |
| ⚑3 | Sonntag-Zeitraffer: gleiches Licht, er verschwindet | Kein leeres Freitagszimmer N31b mehr; Nachmittag/Abend Ich-Sicht TAG1 → K10P (sehrlangsam), Uhr läuft, dann SO1d; Weg B ohne Schwarz | Bildfolge `/tmp/claude-0/so` | BEHOBEN |
| ⚑4/7 | Story-Ringe in Insta | Leiste zeigt Ringe nur bei Storys, grau wenn gesehen; Antippen = Story, rechts weiter/links zurück (`Handy.storySelbst/storyBlaettern`); selbst geöffneter Feed rollt nicht | Playwright-Test | BEHOBEN |
| 11 | Chat vom Sperrbildschirm über Homescreen | `chat()` vom Sperrbildschirm direkt, ohne Animation | Bildfolge | BEHOBEN |
| F | Flashback-Rand bleibt auf Schwarz / Bild „nochmal“ | traum aus mit dem Schwarz; „Ja.“ im Schwarz, dann N34ZA + Vorstellungsrand zusammen | Bildfolge `/tmp/claude-0/fl` | BEHOBEN |
| R | Übergang ins Restaurant | `@uebergang_lynn fliessend|weiss` (Schalter `LYNN_UEBERGANG`), „Und?“ steht schon da (`@sofort`) | Demos in Projektordner `demos/` | GEBAUT, Philip wählt |
| T | Titel über Lynns Lächeln | `@titel durchbild` | Bildfolge | BEHOBEN |
| M | Lynn-Mund zu breit / Schwester-Geschichte ohne Blinzeln/Mund | Gemini-Bilder *_mund (`proc/v99_lynnmund_neu.py`, alte Overlays in `quellen/vorher_v99/`), Blinzeln LNS*zz (`proc/v98_lns_blinzeln.py`, seltener/langsamer) | Kontaktbogen | BEHOBEN |

---

# NEU 28.11.2026 SPÄTABENDS – Philips 20 ⚑-Meldungen (Test-Link v4)

| ⚑ | Meldung (kurz) | Ursache / Behebung | Beweis | Status |
|---|---|---|---|---|
| 1 | Zeitraffer-Ton zu früh/spät | Bilder waren beim Wechsel noch nicht geladen → Ton lief vorweg. Zeitraffer lädt jetzt erst alle Bilder (max. 6 s), dann Ton + Bild im Takt (`engine.js zeitraffer`). | Bildfolge SO1-Zeitraffer | BEHOBEN |
| 2 | Mia mal mit, mal ohne Handy | geprüft: N35be, MIA_HAND, N35d, MIA_GEN ohne Handy, alle anderen mit | Kontaktbogen | Gemini-Paket F |
| 3 | Mia: Übergang zur Nahaufnahme zu schnell | `@bild N35f langsam` | – | BEHOBEN (kurzer Doppelschatten beim Überblenden bleibt) |
| 4 | Farben hinter Lynn springen | Pro Bild Hintergrund gemessen (mit `hell:`-Filter), N14t/N14s/N14k/N14zg/N14zs angeglichen an N14 (`proc/v95_lynnfarben.py`, Originale in `bilder_neu/v95_vorfarbe/`) | `audit/fehler/LYNN_FARBEN/` | BEHOBEN |
| 5/7 | Lynns Mund bewegt sich nicht / nur offen | Totalen hatten keinen Mund, offene Posen (N14m/t/r) blieben ganze Zeile offen. Neue Mund-Ebenen N14ms/N14hs/N14ss/N14ks (`proc/v95_lynnmund.py`), Mund geht beim Tippen auf/zu (`KLAPPMUND`, nur Lynn), Redeposen nur noch mit geschlossenem Mund | `audit/fehler/LYNN_MUND/` + Mitschnitt Klassen | BEHOBEN |
| 5 | Lynn lacht zu lange | nach dem Lacher 1,1 s, dann N14la (klingt aus) statt bis zum Klick | – | BEHOBEN |
| 6 | N14rz sieht anders aus | aus dem Posenwechsel genommen | – | BEHOBEN |
| 8 | Boden: Hand runter, dann drehen | fehlen Zwischenbilder | – | Gemini-Paket C |
| 9 | Reingehen: zu wenig Zwischenbilder | fehlen Zwischenbilder | – | Gemini-Paket D |
| 10 | Afterparty → Bett zu abrupt | Schwarz, drei Sätze mit Pausen (Philips Okay 28.11.), N07 sehr langsam | Bildfolge `/tmp/v10` | BEHOBEN |
| 11/12 | Erst WhatsApp-Liste, dann Chat; Ton in der Liste | auch neue Chats über die Liste; in der Liste kurzer leiser Ton | – | BEHOBEN |
| 13 | Lenas Nachricht kommt zu spät, ohne Ton | Nachricht nach dem Vibrieren sofort da (`nachBzzz`) | – | BEHOBEN |
| 14 | Einschlafen am Schreibtisch unlogisch | Abend wird dunkel (TAG1 → K10P), er nickt weg (`@effekt wegnicken`), „Ich pack’s nicht mehr.“, Bett N1L → N02D, Schwarz (Philips Okay) | Bildfolge | BEHOBEN |
| 15 | Bettbild mit Handy nur Übergang | UEBER_SONNTAG: N02D statt N1 | – | BEHOBEN |
| 16 | 12:40 Lampe an | SO1b/SO1c Lampe aus | – | Gemini-Paket E |
| 17 | Altes Bild blitzt nach Schwarz | `@handy zu` vor Schwarz geht erst schwarz (`naechsterSichtbarer`) | `/tmp/v17n` Bildfolge | BEHOBEN |
| 18 | Nach „Lesen“ später | Feed + Uhr springt auf 03:04, „Noch dreieinhalb Stunden.“ (Philips Okay) | Bildfolge | BEHOBEN |
| 19 | Mitwirkende raus | Knopf ausgeblendet | – | BEHOBEN |
| 20 | Endmusik läuft im Menü weiter | `typeof Ton` statt `window.Ton` | `audit/fehler/ENDMUSIK/` | BEHOBEN |

Rückfall-Prüfung: `audit/rueckfall/nachher_20meldungen/`.

---

# STAND 28.11.2026 ABENDS – nach der Behebung (neuer Account)

Prüfprogramm: `spiel/t_rueckfall.py` (Regeln, alle 28 Wege inkl. selten gespielter Stellen, Samsung quer 833×385, Handy-Übergänge animiert) + `spiel/t_rueckfall_rec.js` (Mitschreiber). Ergebnis-Tabellen: `audit/rueckfall/vorher_version7/` (alte Version 7) und `audit/rueckfall/nachher_final/` (neue Version). Einzelbeweise: `audit/fehler/<Nr>_vorher|_nachher/`.

| Nr | Ursache (gefunden) | Behebung | Beweis | Status |
|---|---|---|---|---|
| W01 | Seit dem Homescreen (26.11.) wurde beim App-Öffnen jedes Kind des App-Fensters per CSS-Animation eingeblendet. Eine Animation auf `opacity` überschreibt das eigene `opacity:0` → das versteckte Stumm-Menü/-Dialog blitzte bei **jedem** Chat-Öffnen auf. Die Schnelltests (t8) sahen es nie, weil dort Animationen aus sind. | Statt der Kinder wird jetzt eine Deckschicht über dem Fenster ausgeblendet (`phone.css`, W01-Kommentar). Prüfregel läuft mit echten Animationen in allen Wegen. | Bild für Bild: `audit/fehler/W01_vorher/` (Dialog sichtbar 19,08–19,17 s) · `W01_nachher/` (kein Dialog) | BEHOBEN, Regel grün |
| W02 | `@bild N38n weich` stand nie gelöscht im Skript (gelöscht wurden nur N38c und LP6). | Zeile raus (N38b bleibt bis LP2). Regel prüft Skript und gespielte Bildfolge. | Tabelle vorher/nachher | BEHOBEN, Regel grün |
| W03 | Kapitelkarte blendete erst zurück ins alte Bild, dann harter Schnitt ins neue (Sa 23:10, So 22:40, Mo 08:40); dazu Weg B Sa→So `N1 schnitt`. | Karte geht jetzt direkt in Schwarz, wenn danach ein anderes Bild kommt (`engine.js bildVorText`); Sa→So langsam überblenden. | Tabelle vorher (rot, viele Stellen) / nachher (grün) | BEHOBEN, Regel grün |
| W04 | – | nur geprüft (nie 3× Blinzeln in 1,5 s, alle Wege) | Tabelle | GEPRÜFT, grün |
| W05 | Lenas Live-Mund wechselte alle 0,28 s. | 0,64 s pro Phase, weich überblendet (`phone.js liveSprich`). | Tabelle | BEHOBEN, Regel grün |
| W06/W07/W11 | Weg B/Afterparty benutzte am ganzen Sonntag das Bett-/Tagbild `SO` (auch um 22:31, Handy liegt sichtbar im Bild). | So 09:00 Schreibtisch `SO1a`, Zeitraffer `SO1b`, abends Schwarz + Nachtbild `SO1d` (`story.txt`, kein Text geändert). | Tabelle | BEHOBEN, Regeln grün |
| W08 | (1) „oben“, „bass_fern“, „bass_leiser“ sind dasselbe Lied und liefen teils gleichzeitig; (2) `@musik party` lief über den Bass; (3) lud die Datei langsam (Handy!), startete eine schon ausgeschaltete Schleife trotzdem und lief unabschaltbar weiter. | Partybass hat einen eigenen Kanal mit höchstens einer Quelle (Stufen = nur lauter/leiser), schweigt bei Party-Musik; späte Schleifen starten nicht mehr nach dem Ausschalten (`audio.js`). | Tabelle; Nachspiel mit künstlich langsamem Laden | BEHOBEN, Regel grün |
| W09 | Bei Handy in der Hand vibrierte/klingelte es bei jeder neuen Nachricht/Meldung (Banner, Liste, Wegwischen-Nachschub) – auch noch kurz nach dem Stummschalten. Der genaue Ton Fr 22:20 ließ sich am Rechner **nicht** nachspielen. | Handy in der Hand → kein Ton pro Nachricht (`phone.js meldeBzzz`). Skript-Vibration bleibt. | Tabelle (vorher rot: Ton trotz stumm) | BEHOBEN soweit nachspielbar – Patrick bitte Fr 22:20 hören |
| W10 | Akku-Formel lief über die Nacht weiter runter (Mo 06:40 = 5 %). | Ab So-Nacht geladen: Mo 06:40 = 100 %, danach langsam runter. | Tabelle | BEHOBEN, Regel grün |
| W12 | – | geprüft: 21 in Liste = 21 vergeben = 21 mit Symbol | Tabelle | KEIN FEHLER (Frage an Patrick) |
| ⚑ | Claude-Android-App: zweites Schreiben in dieselbe Datenbank-Sitzung scheiterte. | Jede Meldung eigenes Dokument (`meldungen/<sitzung>_<nr>`), strikt nacheinander, bei Fehler neu verbinden und später nachreichen; immer auch auf dem Gerät; Knopf „Meldungen kopieren“. Dazu: Ton-/Handy-Ereignisse landen jetzt wirklich im Protokoll (lief vorher nie). | `spiel/t_protokoll.py` (Samsung/Android/Wackeln/ohne Datenbank) → `audit/fehler/PROTOKOLL_nachher/` | BEHOBEN, Test grün |
| iPhone | Safari stürzte wegen zu viel vorgeladenem Ton/Bild ab. | Reparatur vom Web-Link (gh-pages) steckt vollständig im Stand. | `spiel/t_iphone.py`: vorher 322 MB Ton + 264 Bilder (1,7 GB) dekodiert, nachher 123 MB, 0 Bilder → `audit/fehler/IPHONE_*` | BEHOBEN (nur nachgebildet, kein echtes iPhone) |
| Abzeichen quer | Am Handy quer war die Schrift ~8 px. | Ab Bildschirmhöhe ≤ 520 px größere Schrift, breiteres Feld (`rahmen_src.css`). | `audit/fehler/ABZ_vorher|_nachher` | BEHOBEN |

Neu beim Prüfen gefunden und behoben: **H26** Uhr lief auf dem Balkon-Weg zurück (00:20 → 23:25, `@analoguhr zuletzt`) · **H30** „Löschen.“ beim Live-Kommentar und „Augen zu.“ laufen jetzt in eigenen Prüfwegen · **H32** Laufweg doppelt nach Umdrehen → beim zweiten Aufbruch ohne Wiederholung · **T23/DATEIEN** Bügel-Ton war leer → Stoffrascheln (Frage an Patrick) · Prüfweg X1 hing (Prüfprogramm, nicht Spiel).

Teil 3 kurz: **T08, T21, T23, B09, H05, H11, H20, H25, H26, H30, H31, H32** per Regel/Code geprüft bzw. behoben. **T22/B30** gemessen: ~26 MB werden im Hintergrund in Spielreihenfolge nachgeladen, der Start wartet nicht darauf. **B22** gezählt: K10P/SO werden mit `langsam` erneut gesetzt; identische Bilder baut die Engine nicht neu auf (kein Flackern sichtbar) → kein Handlungsbedarf. **H27** Galerie-Symbol vorhanden. Offen mit Grund: **B25, B29** (bräuchten neue Gemini-Bilder), **B03** (Rückfrage), **B17** (nur auf Samsung, nicht nachstellbar), **T04/H08/B27** (Wunsch/Geschmack, nicht automatisch prüfbar). Fragen gesammelt in `docs/FRAGEN_AN_PATRICK.md`.

**Gesamt (38 Meldungen):** 16 behoben mit Beweis · 15 nur geprüft (kein Fehler) · 7 offen mit Grund. Schlussprüfung: `t_rueckfall` 19/19 grün (`audit/rueckfall/nachher_final/`), `t8` alle Wege bis zum Ende, `t_sprung` 178 Szenen × 5 Wege ohne Spielfehler. Gleiche Regeln auf der alten Version 7 (30 Wege): **7 von 19 grün** (`audit/rueckfall/vorher_version7_final/`) – rot waren W01, W02, W03, W05, W07, W08, W09, W10, W11, DATEIEN, H26, H32. **Neuer Test-Link (28.11. abends):** https://claude.ai/artifact/KAznwqctWjqKjc6YKAURw2 (441 Dateien, ⚑-Protokoll an).

---

# TEIL 1 – WIEDERHOLT GEMELDET (zuerst abarbeiten)

Zähler = wie oft Patrick es gemeldet hat (ähnliche Meldungen zusammengelegt). Sortiert nach Zähler.

## W01 · Stummschalt-Bildschirm der Gruppe blitzt beim Chat-Öffnen · **Zähler: 4+** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** Fr 21:07 (Jonas, nach „… große Liebe aus.“); Sa 23:10 (Chat geöffnet nach „Ich leg das Handy weg“); So 12:40 („Nachschauen.“); heute zusätzlich „schon wieder“ → mindestens 4 Meldungen insgesamt.
- **Patricks Sätze:** „Hier geht er in den chat und dann wird kurz der screen gezeigt wo man Benachrichtigungen stumm schalten kann das muss weg“ · „…man sieht schon wieder den stumsschalte Bildschirm von der gruppe“ · „Ok hier wieder der stumm schalte Bildschirm du musst dringend das beheben und **jede stelle finden wo das problem auftritt** mit dem zwischenbild“
- **Nachspielen:** Weg B → Fr 21:07 Handy nehmen → Chat öffnen (Protokoll-Zeile z255). Dann Sa 23:10 und So 12:40 genauso. Auf Samsung/Handy quer (385×833).
- **Hinweise zur Ursache (Verdacht, nicht geprüft):** In `spiel/phone.js` gibt es das Gruppen-Menü `.c-menue` und den Dialog `.c-dialog` („Benachr. stummschalten“, Z. ~71–72, Animation `gruppeStumm` Z. ~627–641). Die CSS-Zustände `menue`/`dialog` auf `[data-app=chat]` werden nur am Ende der Animation und im `reset` (Z. ~641) entfernt. Prüfen: Wird beim normalen Chat-Öffnen (Funktion `chat()`) der Zustand nicht zurückgesetzt, oder blitzt das Menü kurz durch den Übergang beim Öffnen (Überblenden)?
- **Pflicht-Prüfung:** Automatischer Test, der bei **jedem** Chat-Öffnen (alle Chats, alle Wege, Sprungmenü-Szenen via `t_sprung.py`) prüft, ob `.c-menue`/`.c-dialog` je sichtbar werden (Opacity/Visibility per Frame-Aufnahme oder `MutationObserver`). Ergebnis als Liste aller Fundstellen, dann beheben, dann Test grün.

## W02 · Lynn-Nahbild in der Stift-/Laserpointer-Rückblende (Seminar) · **Zähler: 4+** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** Fr 21:07, Rückblende Seminar (`SEMINAR_FLASHBACK`). Im Protokoll: N38a traum → N38b gesicht → **N38n weich** → LP2 → N38 pose → LP11 → LP3 → LP5 → LP7 → …
- **Patricks Sätze:** 25.11. „Bild zu nah, sie soll weiter weg sein und zu ihm schauen“ (N38c) · 26.11. Gesichter Schritt für Schritt, nie springen · 28.11. „LP6 (Nahbild) raus“ · heute: „…es gibt immer noch dieses Zwischenbild, wo sie **näher an ihm dran** ist bei der Stiftszene, wo ich gesagt habe, das soll behoben werden.“
- **Befund:** `N38n` = „Lynn ganz nah, Grinsen hinter den Fingern“ (`bilder.js` Z. ~180) steht noch in `story.txt` (`@bild N38n weich`, direkt nach `@bild N38b gesicht` / `@gesicht N38bl`). LP6 wurde am 28.11. entfernt, N38c am 25.11. – **N38n wurde nie rausgenommen.** Auch prüfen: LP10, N38c, N14c/N14d (ebenfalls Nahbilder in anderen Szenen, siehe W06) und ob irgendein anderer Pfad (`@rufe`, Sprungmenü) ein Nahbild nachlädt.
- **Fix-Vorschlag (kleinster Eingriff, kein Text):** `@bild N38n weich` streichen; dort bleibt N38b (kichern) bis LP2. Danach mit Patrick klären, ob der Gesichtswechsel N38b → LP2 ohne Zwischenbild natürlich genug wirkt (sonst Gemini-Zwischenbild „Lynn weit, Grinsen“).
- **Nachspielen:** Weg B (oder jeder Weg, der die Rückblende hat) Fr 21:07 → Bildfolge mitschneiden (`t_film.py SEMINAR_FLASHBACK`). Nachher-Beweis: Bildliste der Szene enthält weder N38c, N38n noch LP6.

## W03 · Schwarzbild fehlt / Bildwechsel zu abrupt / Schwarzblitze zwischen Bildern · **Zähler: 6+** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo (alle gemeldeten Stellen):**
  - Sa 23:10 → (Bett N02 schnitt) „Er spannt schon wieder im Bett“ – heute
  - So Anfang und vor „Check. Check. Check.“ kurzes Schwarz (26.11. A2-4)
  - Sa/So Zeitraffer: Schwarzbilder zwischendurch (22.11.)
  - Abschied nach Feuerlöscher: zu schnell (26.11. A2-20)
  - Abschied Musikwechsel zu abrupt (22.11.)
  - Schwarzblitze zwischen Bildern, „nur Mund auf Schwarz“, dunkler werden zwischen Gesichtern, Helligkeit springt (26.11. abends, 6 Meldungen)
  - nach Schwarzbild kurz das alte Bild (26.11.)
- **Patricks Satz heute:** „Er spannt schon wieder im Bett hier. Wenn es so schlagartig wechselt muss dazwischen ein schwarzbild sein“
- **Status:** 26.11. „Überblenden ohne Abdunkeln“ gebaut; heute trotzdem wieder abrupter Wechsel Tag-Bild (SO langsam) → Nacht-Bett (N02 schnitt) bei Sa 19:30 → 23:10. Regel (Patrick): **Wechsel zwischen sehr verschiedenen Bildern (Tag ↔ Nacht, Ort ↔ Ort, Zeitsprung) = kurzes Schwarz dazwischen; Wechsel zwischen ähnlichen Bildern (Gesicht ↔ Gesicht) = weich ohne Schwarz.**
- **Pflicht-Prüfung:** Automatisch alle `@karte`-/`@raum`-/`@uhr`-Zeitsprünge und alle Bildwechsel mit `schnitt` zwischen verschiedener Stimmung (`stimmung:` in `bilder.js`) finden, Liste ausgeben, entscheiden (Schwarz ja/nein), beheben.

## W04 · Lynn blinzelt/Mundbewegung zu schnell, Animation ruckt · **Zähler: 5** · WIEDER GEMELDET → **GEPRÜFT grün** (Regel W04)
- **Wo:** Balkon (N14d/N14c „Schon alle vier Farben durch?“), Flur N19, Küchenfoto; 22.11.: Z. 1611, 1728, 1742, 1771 „Mund wird größer/verschiebt sich, Hintergrund/Stoff ruckartig hell, Augen ruckartig“.
- **Patricks Sätze:** 22.11. „langsameres Blinzeln/Mund“ · 25.11. Lynn blinzelt 3× in unter 1 s · 26.11. „Lynn blinzelt zu schnell (Flur)“ · 26.11. „Gesichter springen (Lächeln → schlagartig neutral, Mia nah 1 → 2, Augen ruckartig)“.
- **Status:** 25.11. ein Blinzel-Zeitgeber + 2,5 s Abstand gebaut; 26.11. Gesichtswechsel 0,45 s; 28.11. Lynn mit Stift blinzelt (Overlay N38z). Heute nicht explizit wieder bei Lynn gemeldet, aber bei Lena (W05) → Rückfall-Prüfung nötig.

## W05 · Lena: Mundbewegung zu schnell / Blinzeln ruckt · **Zähler: 2** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** Weg B, Sa/Fr 22:20, Lena „Leute, gleich kommt die Torte!“ (z881). Früher: Lena N13L, Z. 1427 „beim Blinzeln ruckt der Kopf, Haarfarbe ändert sich“ (22.11.).
- **Patricks Satz:** „Zu schnelle mundbewegungen bei Lena ganz langsam“
- **Hinweis:** 23.11. „Lena-Blinzeln (N13L) ist jetzt nur die Augenpartie“ gebaut. Mund-Overlay: Geschwindigkeit/Takt der `@gesicht`-/`rede`-Wechsel in `engine.js` prüfen; Patrick will sehr langsam (mind. doppelt so lang pro Phase).

## W06 · Sonntagabend: Handy „in der Hand“ obwohl es im Bett liegt, Figur sollte am Tisch sitzen · **Zähler: 4** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** So 22:31 („… Ich krieg das hin.“, z3844) und So 22:40; früher So 12:40 „Liegen lassen“.
- **Patricks Sätze:** heute „Er hat das handy in der hand aber es liegt im bett. Er sollte am tisch sitzen hier“ · 25.11. „‚Liegen lassen‘ gedrückt und trotzdem Handy genommen“ · 26.11. „So 22:40: Handy ist schon in der Hand, bevor es vibriert“ · 26.11. „Sonntag ‚Liegen lassen‘: er nimmt es sofort in die Hand“.
- **Status:** 26.11. „SO4 Liegen lassen ohne Handy in der Hand“ und „erst Bzzz, dann Handy“ gebaut, trotzdem heute wieder (auf Weg B). Betrifft den Bild-/Handy-Zustand pro Weg (B: Bett/Handy; A/C: Tisch). Prüfen: Bildcode und `@handy her`/`@handy weg` an allen So-Stellen, alle Wege.

## W07 · Uhrzeit-Anzeige passt nicht zu Tageslicht / springt · **Zähler: 4** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** So 22:31/22:40 (heute), So 12:40/Abend (26.11.), So 09:00 → 22:40 (22.11.), Sa 14:20 bei dunklem Zimmer (26.11.).
- **Patricks Satz heute:** „Außer dem war es davor schon wieder 22 30 obwohl es hell war was soll das“ (vor der Karte „Sonntag. 22:40“, z3854, Bild noch hell).
- **Hinweis:** Bild-`stimmung` und Uhrzeit (`@uhr`/`@karte`) müssen zusammenpassen: automatische Prüfung „Uhr ≥ 20:00 oder < 06:00 ⇒ Bild nicht `tag`“ und umgekehrt.

## W08 · Musik läuft doppelt / übereinander · **Zähler: 3** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** Weg B Fr 21:58 nach „Noch fünf Minuten.“ (schlummer 20, z683). Früher: Endmusik läuft nach „Zurück ins Menü“ weiter + zweite startet (22.11.); Lern-Lied über Partymusik (26.11.).
- **Patricks Satz:** „Die Musik ist doppelt die ganze zeit“
- **Nachspielen:** Weg B bis 21:58, Ton-Zustand mitschreiben (alle laufenden Tracks, `Ton`-Objekt in `audio.js`). Prüfung: nie zwei Musik-Spuren gleichzeitig (außer bewusst Überblendung ≤ 2 s).

## W09 · Nachrichtenton / Display-Klick trotz stumm bzw. ohne Hand am Handy · **Zähler: 3** · WIEDER GEMELDET → **BEHOBEN soweit nachspielbar** (Fr 22:20 bitte nachhören)
- **Wo:** Fr 22:20 Sperrbildschirm bei Weg B (z825); 22:38/23:38 Tippton vor Meldung (26.11.); Chat „kleiner Nachrichtenton manchmal“ (26.11.).
- **Patricks Satz heute:** „Hier kann man den Nachrichten ton trotzdem hören bei jeder Nachricht im sperrbildschirm“
- **Regel:** stumm = kein Ton, keine Benachrichtigung (`phone.js` Z. ~297, `meta[k].stumm`). Prüfen, ob der Ton an einer anderen Stelle als im Banner (z. B. `Spiel.bzzz` / `Ton.spiele('msg')` im Chat-Tippen) gespielt wird.

## W10 · Handy-Akku-Anzeige unplausibel · **Zähler: 2** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** Mo 06:40 (nach „einschlafen“ → Wecker). Früher: „Akku immer 34 %“ (26.11. A2-16).
- **Patricks Satz heute:** „Um 6:40 sollte sein Handy wieder voll sein“ (Handy lädt über Nacht; z4118). Verlauf soll sein: morgens fast voll, über den Tag weniger, nachts nach Party niedrig, **nach der Nacht (Ladegerät) voll**.

## W11 · Schreibtisch/Bett: falsche Perspektive bei Tag/Nacht · **Zähler: 3** · WIEDER GEMELDET → **BEHOBEN 28.11. abends** (Beweis: siehe Stand oben)
- **Wo:** So 09:00 (Bild `SO`, z3767) – Patrick heute: „Hier müsste er doch am Schreibtisch sitzen oder nicht? Wieso ist er hier und schaut aufs Bett?“. Früher: So 12:40 „sollte er tagsüber nicht in Ich-Sicht am Tisch sitzen“ (25.11., Gemini E → K10P_tag) und Samstagmorgen „Hintergrund komisch, er sollte im Bett liegen“ (26.11.).
- **Hinweis:** `SO` ist die Ich-Sicht aus dem Bett bei Tag (Gemini 26.11.). Für So 09:00 beim Lernen braucht es Schreibtisch-Ich-Sicht bei Tag (K10P_tag / Zimmer-Tag) – Bildwahl pro Szene prüfen. Evtl. neues Gemini-Bild (Format siehe `UEBERGABE.md`).

## W12 · Abzeichen: „Hatten wir immer nur 21?“ · **Zähler: 1 (Frage)** · OFFEN (Frage, kein Bug?)
- **Wo:** Endbildschirm Weg B „Blaues Licht“ (z4556).
- **Befund:** Die Abzeichenliste (`@abzeichenliste`, `story.txt` Z. 89) hat **21 Einträge** (Leiser, Blaues Licht, Montagabend, Mal schauen, Find’s raus, Senden?, Stumm, Eine Stunde, Zwischen den Jacken, Musst du dabei gewesen sein, § 827, Gar nicht gemerkt, Planen gehört dazu, Ich lern., Rot ist fast leer, Das tut weh, MORITZ!, Laucharm, Konfetti, Außer Reichweite, Fotograf des Jahres). „Hier oder da“ ist nicht mehr in der Liste. Älterer Stand (V8.8) hatte ebenfalls 21 (mit „Hier oder da“, ohne „Fotograf des Jahres“). Zu prüfen: Gibt es Abzeichen im Skript, die vergeben, aber nicht gelistet werden (z. B. `@abzeichen!`-Varianten, Endkarten-Abzeichen)? Patrick fragen, ob mehr erwartet werden. Pflicht-Prüfung: alle `@abzeichen`-Namen in `story.txt` gegen die Liste und gegen `bilder.js` (Abzeichen-Tabelle) abgleichen.

---

# TEIL 2 – NEUE MELDUNGEN VOM 28.11. (Weg B → Blaues Licht, Sitzung 20261128153527_ci3c)

Nicht schon in Teil 1 enthalten:

| Nr | Wo / Zeit | Patricks Satz | Status | Nachspielen |
|---|---|---|---|---|
| N-A | Fr 22:20, z825 | siehe W09 (Sperrbildschirm-Ton) | WIEDER GEMELDET | Weg B bis 22:20 |
| N-B | Fr 22:20, Lena „Torte“ | siehe W05 (Lena-Mund) | WIEDER GEMELDET | Weg B bis 22:20 |
| N-C | Sa 23:10 | siehe W03 (Bett abrupt) und W01 (Stumm-Schirm) | WIEDER GEMELDET | Weg B bis Sa 23:10 |
| N-D | So 09:00 | siehe W11 | WIEDER GEMELDET | Weg B bis So 09:00 |
| N-E | So 22:31/22:40 | siehe W06, W07 | WIEDER GEMELDET | Weg B bis So 22:31 |
| N-F | Mo 06:40 | siehe W10 | WIEDER GEMELDET | Weg B bis Mo 06:40 |
| N-G | Ende | siehe W12 | OFFEN | Ende Weg B |
| N-H | Rückblende Seminar | siehe W02 | WIEDER GEMELDET | Fr 21:07 |

(Alle 12 Protokoll-Flaggen des 28.11. sind damit in W01–W12 untergebracht: Stumm-Schirm ×3 → W01; Musik doppelt → W08; Sperrbildschirm-Ton → W09; Lena-Mund → W05; Bett abrupt → W03; So 09:00 → W11; So 22:31 → W06; 22:30 hell → W07; 6:40 Akku → W10; 21 Abzeichen → W12. Plus Patricks Zusatz Stiftszene → W02.)

---

# TEIL 3 – ÄLTERE MELDUNGEN, EINMAL GEMELDET (Status laut Berichten, NICHT verifiziert)

Quellen: **[22.11.]** `02_testfeedback-22-11-abend.md` · **[23.11.]** `03_testfeedback-23-11-nacht.md` (ENTSCHIEDEN) · **[AUDIT]** `AUDIT.md` (23.11.) · **[25.11.]** `FEHLER_DURCHLAUF_25-11.md` (31 Flaggen) · **[26.11.]** `ENTSCHEIDUNGEN_26-11.md` (47 Flaggen, A2 = Fehler ohne Text) · **[26.11 ab.]** `DURCHLAUF_26-11-ABEND.md` (49 Flaggen/40 Punkte).
Status: B? = BEHOBEN? (laut Bericht gebaut, nach Meldung nicht wieder aufgetaucht, bitte in Rückfall-Prüfung), E = ENTSCHIEDEN/Text/Bild eingebaut, O = OFFEN.
Nachspielen: Szene laut „Wo“ über Sprungmenü (`t_sprung.py`/`t_film.py LABEL`).

## 3a – Ton / Musik
| Nr | Quelle | Wo | Fehler | St |
|---|---|---|---|---|
| T01 | 22.11. | Weg zur Party z1106 | Schritte am Ende zu schnell, Ton läuft weiter wenn er steht | B? |
| T02 | 22.11. | Party z1281 | Jubel/Party-Sound bricht beim Handy-Blick ab → ausklingen | B? |
| T03 | 22.11. | So z2906 | Schreibsound läuft ins nächste Bild | B? |
| T04 | 22.11. | Prüfung z645/796 | Tipp-Geräusch ohne Sinn | O |
| T05 | 22.11. | Mo, Wecker z2576 | Wecker „piept sehr“; letzter Wecker darf aggressiv sein | E |
| T06 | 25.11. | Abschied Lynn | Umarmungs-Ton klingt nach Klatschen | B? |
| T07 | 25.11. | Heimweg Treppe | Treppenstufen laufen ewig, dazu Türton (29 s) | B? (4 s) |
| T08 | AUDIT | alle Wege | `@ton treppenhaus_runter` stumm (Schlüssel `treppe`) | B? |
| T09 | 25.11. | Mo 06:40 Küche, Prüfungsraum | Raumton rauscht zu laut | B? |
| T10 | 25.11. | Mo nach Prüfung | Dreimal vibriert bei einer Nachricht | B? |
| T11 | 26.11 ab. | Lern-Lied über Partymusik | Bass klingt aus, Lied 7 s | B? |
| T12 | 26.11 ab. | Uhrticken | zu laut, vor Flashback ausklingen | B? |
| T13 | 26.11 ab. | Durchstreichen | Check-Ton statt Schreib-Ton | B? |
| T14 | 26.11 ab. | Nacht 00:12 | Partyleute unten brechen ab → ausklingen | B? |
| T15 | 26.11. A2 | Nacht 00:12 | Schrittgeräusche raus | B? |
| T16 | 26.11. A2 | Tims Afterparty | Lied klingt gedämpft | B? |
| T17 | 26.11. A2 | Mo 11:50 | Musik plötzlich weg | B? |
| T18 | 26.11 ab. | Laserpointer-Ende | Vibrieren reißt ihn aus Flashback (gewollt, gebaut) | E |
| T19 | 28.11. | Lynn-Flashback „Ja.“ | Endsong zu laut → leise, im Restaurant aus | B? |
| T20 | 26.11. A2 | Mo 11:50→Abschied | Pause + Schwarz nach Feuerlöscher („Ich verabschiede mich“) | B? (siehe W03) |
| T21 | 22.11. | Ende → Menü | Endmusik läuft nach „Zurück ins Menü“ weiter + zweite startet | B? (siehe W08) |
| T22 | AUDIT | Laden | 37,8 MB Töne beim Start (Ladezeit auf Mobilfunk) | O |
| T23 | AUDIT | AUFBRUCH | `buegel` leer | O |

## 3b – Bild / Übergänge / Overlays
| Nr | Quelle | Wo | Fehler | St |
|---|---|---|---|---|
| B01 | 25.11. | Küchenfoto Lynn Fr | Lynns Gesicht komisch (Zoom, später Gemini D2) | B? |
| B02 | 25.11. | LP4 → LP10 | Umschwung passt nicht, LP10 näher dran → LP10 raus | B? |
| B03 | 25.11. | Fr 21:26 | „riesiges Haus“ nach Haustür ergibt keinen Sinn | O (Rückfrage) |
| B04 | 25.11. | Balkon N14 | Haar-Video verzerrt → raus | B? |
| B05 | 25.11. | Balkon „Geht schon mal.“ | neues Bild (Winken, N14w2) | E |
| B06 | 25.11. | Balkonboden „Ich frag.“ | Lächelbild (N34Ll2) | E |
| B07 | 26.11 ab. | Schwester-Geschichte | Lynn immer gleicher Ausdruck (LNS-Serie, Gemini) | E |
| B08 | 26.11 ab. | Lenas Story | Lynn im Hintergrund gruselig (B07 ohne Lynn) | E |
| B09 | 26.11 ab. | Sa morgens | Hintergrund komisch, Bett leer (SO) | B? (siehe W11) |
| B10 | 26.11. A2 | Prolog „5,0“-Stempel | zu groß, ragt über Blatt; Stempel auf genau die Stelle | B? |
| B11 | 26.11. A2 | Flur N19 | Lynn lacht übertrieben bei „Du kommst doch noch mit zu Tim“ → N19n | B? |
| B12 | 26.11. A2 | Mia N35n | Nasenring (Retusche) | B? |
| B13 | 26.11. A2 | „TIM! DAS IST MEIN LIED!“ | schwarzer Streifen rechts (833 px) | B? |
| B14 | 26.11 ab. | Schwarz-Szenen | Linie rechts bei Schwarz | B? (Samsung prüfen) |
| B15 | 26.11 ab. | Lynn-Ende | Bild springt vor Titel | B? |
| B16 | 26.11. A2 | Chat unten | Bildrahmen im WhatsApp-Chat zu dick | B? |
| B17 | 26.11 ab. | Start-/Endbildschirm | Tisch verschwindet (konnte nicht nachgestellt werden) | O (Samsung) |
| B18 | 22.11. | K12 / So 12:40 SO1c/d | Bilder zu dunkel | B? |
| B19 | 22.11. | N14-Posen | Overlays aus abgedunkelten V8.7-Bildern | B? |
| B20 | 22.11./23.11. | Haus gegenüber K12N→N02D | Lichter gehen aus und bleiben aus; K12 dunkel heller | B? |
| B21 | 22.11. | Balkon-Schleife | Vor/zurück statt Schleife | B? (erledigt 22.11.) |
| B22 | AUDIT | Bild doppelt gesetzt | dasselbe Bild direkt hintereinander (N02, N36, N02D, SO, K10P) → Flackern | O |
| B23 | AUDIT | Overlays | LP3z kein Blinzel-Overlay; TV1/TV3 heller Strich Schläfe | O |
| B24 | 28.11. | Lichterkette Balkon | ein Viertel langsamer | B? |
| B25 | 23.11. | Torte/Live z747 | Becher-Hochwerfen sieht komisch aus | O |
| B26 | 25.11. | Mia N35s/N35d | Lampe im Hintergrund / Mund-Zwischenbilder | E (Gemini 27.11.) |
| B27 | 22.11. | Lampe | richtig leuchten, Fenster animieren, Tisch unlogisch | O? |
| B28 | 22.11. | Abzeichen | Formen/Farben zurück zur Vorlage; Text abgeschnitten | B? |
| B29 | 22.11. | Prüfung N25 | Lynns Stift liegt noch auf dem Tisch obwohl er schreibt | O |
| B30 | AUDIT | Laden | 28,9 MB Bilder + 4,3 MB Videos beim Start | O |

## 3c – Handy / Chat / Uhr / Logik
| Nr | Quelle | Wo | Fehler | St |
|---|---|---|---|---|
| H01 | 25.11. | Fr 21:07 | Besser erst „vor einer Stunde“, dann Bzzz, Handy kommt hoch | B? |
| H02 | 22.11. | Bad z1872 | Vibration vor Nachricht (Nachricht noch nicht da); So z2986 ebenso | B? |
| H03 | 22.11. | Storys | laden zu spät (Weiterscrollen, Samstag) | B? |
| H04 | 22.11. | Blaue Haken Lynn L8 z1026 verschwinden | B? |
| H05 | 26.11 ab. | Gruppen | blaue Haken in Gruppen → grau | B? |
| H06 | 22.11. | Sa „214 neue Nachrichten“ | stimmt nicht mit Liste (Patrick: lassen) | E |
| H07 | 22.11. | „Ich tipp aufs Herz“ z2938 | Satz streichen, Herz rot + Pop | B? |
| H08 | 22.11. | Handy-Knopf | fällt zu wenig auf; Zahl der Benachrichtigungen; Sperrbildschirm-Vorlage | O |
| H09 | 26.11. A2 | Sperrbildschirm → Chat | Chat antippen lädt kurz | B? |
| H10 | 26.11 ab. | Sperr-/Banner | Abzeichen hinter dem Handy (So) | B? |
| H11 | 25.11. | So 12:40 | „Liegen lassen“ gedrückt, trotzdem Handy genommen | WIEDER GEMELDET → W06 |
| H12 | 25.11. | So 22:40 | „Wie die letzten zwei Male.“ zu früh | B? |
| H13 | 25.11. | So 01:47 | Mamas Nachricht fehlt im Verzeichnis | B? |
| H14 | 25.11. | Mo 08:40 | zu wenig Pause zwischen zwei Nachrichten | B? |
| H15 | 25.11. | Mo Prüfung | Fall drei fehlt obwohl alles gelernt (Lernstand-Logik) | B? |
| H16 | 26.11. A2 | So Lernplan | Fall 3/5 werden nie abgehakt | B? |
| H17 | 22.11. | Lernplan So z2897 | drittes Recht leuchtet auf statt durchgestrichen | B? |
| H18 | 26.11. A2 | Abzeichen „Fotograf des Jahres“ | kommt zu spät | B? |
| H19 | 26.11. A2 | Sa 10:32 | Mia: „ich weiß nicht mehr was gestern war“ + „DER FORSTER MORITZ“ widerspricht sich → Jonas schreibt | B? |
| H20 | 26.11. A2 | Akku | siehe W10 | WIEDER GEMELDET |
| H21 | 26.11. A2 | Sperrbildschirm | Doppel-Bzzz, 3× vibriert | B? |
| H22 | 26.11 ab. | Sprungmenü | hängt in Unter-Szenen (`@zurueck` ohne Stack) | B? (t_sprung 0 Fehler) |
| H23 | 26.11 ab. | Mama kommt in der Küche statt vor dem Haus | B? |
| H24 | 26.11 ab. | Prolog „Handy liegen lassen“ | liegt schon im Bett, vibriert (neue Mikrowahl) | E |
| H25 | AUDIT | Story-Herz | bleibt rot nach SO4/2. Durchgang | O |
| H26 | AUDIT | Uhr S3 | springt 23:51 → 23:50 | O |
| H27 | AUDIT | WhatsApp-Suche | Platzhalter wechselt, Lupe weg; Oma-Chat „Sonntag“-Marke; Galerie-Benachrichtigung ohne Symbol | O |
| H28 | AUDIT | Lernstand | A-Wege alle lern=6, B/C immer 0 (Schwellen) | B? |
| H29 | AUDIT | Alle B-Wege enden „Blaues Licht“ | gewollt? | E? |
| H30 | AUDIT | `S4_LIVE_LOESCHEN`, `SN_UMDREHEN` | nie getestet (t8 meidet „Löschen“/„Umdrehen“) | O |
| H31 | AUDIT | Antworten „Wie hast du dich gefühlt?“ | nirgends gespeichert | O |
| H32 | AUDIT | C5 | „Kalt…“ / „Ich hör schon die Musik.“ doppelt | O |

## 3d – Text/Logik, Patrick hat entschieden (nur prüfen, dass eingebaut)
Aus den Entscheidungslisten: „Ich freu mich so drauf“ streichen · „war ich nicht. war woanders“ streichen · Lynn „schreibt …“ im Verzeichnis · 3–4 stille Meldungen · „… easy.“ statt „die trollt doch“ · „Du nicht.“ · Endsatz „Handy-Knopf kein einziges Mal …“ · „Die Party läuft noch.“ · Balkon: Lynn geht rein während er aufs Handy starrt · „… Nicht morgen.“ · Lerngruppe-Sprüche (ayrton senner/broo/penner senner) · So 00:04 erst hinlegen · Tim schläft auf Sofa (B5) · „Fickt euch einfach“ mit Senden/Löschen · Karteikarte-Satz · Warten-Weg G · Pizza-Ende „Glaub ich nicht“ · Endbildschirm F · D3 „Hm.“ → **Prüfung:** je Punkt `grep` in `story.txt` + Sprungszene.

---

# ZÄHLUNG

- **Teil 1 (wiederholt gemeldet / sicher noch offen): 12 Einträge (W01–W12).** Davon **11 wiederholt gemeldet** (W01–W11; W12 ist die Abzeichen-Frage, einmal) – davon 8 mit Status „laut Bericht behoben, wieder gemeldet“.
- **Teil 3 (einmal gemeldet): 23 Ton + 30 Bild + 32 Handy/Logik = 85 Einträge**, plus ca. 17 Text-/Bildentscheidungen in 3d (gebündelt).
- **Gesamt: 97 einzeln nachzuspielende Einträge + 3d-Block.** Die Berichte nennen insgesamt weit über 200 Einzelmeldungen; viele sind Duplikate (zusammengelegt), manche reine Text-/Bildentscheidungen von Patrick.

# Offene Lücken in dieser Liste
- **24.11.-Testbericht** (Thread „Fehler aus Testbericht“) liegt nur als Zusammenfassung im Projektgedächtnis vor (Sperrbildschirm, Wecker, 214-Flut, Shutdown, Stift, Stempel, Fenster K12, Karussell, LIVE3z = „umgesetzt“). Falls Patrick den Originaltext hat: nachtragen.
- **Protokoll-Flaggen aus der Claude-App** (nur Start-Eintrag gespeichert) fehlen komplett; nur Samsung-Browser-Sitzungen sind vollständig.
- Mehrere „B?“ sind nie vom Fehler-Entdecker erneut geprüft worden. Genau dafür die Rückfall-Prüfung.

### Nachtrag 28.11. ~23:30 (Philip): Lynn-Hintergrund, Mund, Stil
- Hintergrund: alle Lynn-Totalen bekommen exakt denselben Hintergrund (leerer Balkon N15), nur Lynn selbst wird eingesetzt (`proc/v97_lynnhintergrund.py`). Im Spiel gemessen: Himmel/Geländer zwischen 10 Posen ≤ 1,5 Tonwerte. Beweis `audit/fehler/LYNN_HINTERGRUND/im_spiel_v97.jpg`.
- Mund: kein Auf-zu-Klappen mehr, wie bei Mia offen beim Reden, in Pausen weich zu (0,2 s). Beweis `audit/fehler/LYNN_HINTERGRUND/mund_im_video.jpg`.
- Standard `lynnStil` = B (Zuhör-Mimik, kein Ranzoomen, keine automatischen Nahaufnahmen).
- Rückfall-Prüfung `audit/rueckfall/nachher_lynn_v97/`: 19/19 grün. Test-Link Version 6.

### Gemini-Prüfung Lynn-Szene (28.11. ~24 Uhr)
Geminis 14 Punkte am Video geprüft: umgesetzt 1 (N34v-Überblendung raus), 2 (A1W statt A1, wenn Lynn schon drin), 3 (kein Grinsen beim Becher, LNSl1 statt LNSl2), 4 (Totale↔Nahaufnahme bei Lynn immer Schnitt, engine.js), 5 (Badtür 2 s statt 11 s, N18 1,5 s), 8 (LNSe direkt nach „Letzter.“), 9 (Winkehand runter), 10 (Schwarz nach „Ich geh mal rein.“), 14 (0,7 s Ankommen). Teilweise: 6 (Nahaufnahmen ohne Mund), 7 (1 s kürzer), 11 (Philips kurze Lacher bleiben). Nicht: 12, 13. Beweis `audit/fehler/LYNN_HINTERGRUND/gemini_punkte_nachher.jpg`, Rückfall `audit/rueckfall/nachher_gemini_lynn/` 19/19 grün. Prüfpakete: `tools/gemini_pruefszene.py`, Dateien in `/mnt/project-files/gemini/pruefung/`.

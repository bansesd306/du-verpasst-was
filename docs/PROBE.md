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
| aufhoeren | „Aufhören“ oben im Verlauf, Rückfrage „Klar. Leg’s weg.“, dann Hauptmenü mit „Weiter: …“ | aufhoeren.js, engine.js (verlaufknopf), Label `AUFHOEREN` in story.txt, zurueck.js |
| zurueck | Zurück-Taste schließt erst, was offen ist, und fragt vor dem Verlassen nach | zurueck.js, `zurueck()` in engine.js und rahmen.js |
| schnellstart | Laden wartet nur auf den Anfang | engine.js `ersteDateien` |
| eilig | Chats, die von selbst laufen (außer mit Lynn, `WARTEN`): ein Tipp (auch Leertaste) überspringt Lese- und Schreibpause vor der nächsten Nachricht. `eilAn`/`eilAus` um die Pausen in `nachricht()` und `foto()`, `warte()` gibt dann beim Tipp frei, `Handy.eile()` in `aufTippen`. Danach bleiben die 450 ms. Eigene Nachrichten werden erst gelesen (blaue Haken), `@schreibt` läuft immer ganz | phone.js, engine.js `aufTippen`, probe.css `.c-runter`, Vorführung `PROBE_EILIG` |
| texte | drei Textstellen aus der Textliste (Schuldrecht BT, 30 Minuten, Punkt bei zwei Auswahltexten) | probe.js `WORTE` |
| feed | Insta-Feed ohne die sieben selbst gebauten Beiträge | phone.js `feed`, `FREMD` |
| live | „marv.zockt.nachts“ statt „drachenlordofficial“ | probe.js `WORTE` |
| abspann | Abspann ohne „Perchance“ | probe.js `WORTE` |
| leicht | sechs Musikdateien mit 128 statt 256 kbit/s, gleich laut, gleich lang (19 → 9,5 MB) | probe.js `Probe.ton`, audio.js `lade`, `proc/v104_leichter.sh`, `dist/ton/l_*.mp3` |
| uhrzeit | echte Uhrzeit und Spielzeit nach der Bilanz | rahmen.js `echtzeitZeigen` |
| woanders | zählt App-Wechsel mitten im Spiel, „Und? Was verpasst?“, Zeile am Ende | engine.js (bei `szeneJetzt`), rahmen.js `echtzeitZeigen` |
| `folgen` | Prolog nach „Alles hängt an Montag.“: zwei Sätze, was beim dritten Durchfallen passiert | story.txt `probe_folgen` |
| `kreis` | Prüfung, nur wer Deliktsrecht sonntags durchgestrichen hat: drei Gedanken, dass genau das drankommt | story.txt `probe_kreis` |
| `nachhall` | Drei Echos: Lynn neben ihm bei Tim (nach „Okay. Ich komm mit.“), Sophie kommt heim und „Ich lern.“, „Auf keinem bin ich.“ bei Lenas Fotos | story.txt `probe_nachhall` |
| `linkbild` | Vorschaubild und Text beim Teilen des Links, Symbol im Browser-Tab (kein An/Aus, nur Nehmen/Weglassen) | build.py `og:`, `proc/v104_linkbild.py`, `dist/app/vorschau.jpg` |
| hinter | „Hinter der Geschichte“: zwölf Karten (mit Seminartext Elhai 2016), Selbsttest, fünf Fragen zum Weiterreden, Quellen | hinter.js |
| fenster | „Was du verpasst hast“, Haus mit 24 Fenstern | fenster.js |
| vorspulen | Gelesenes vorspulen (▶▶) | engine.js `spul…` |
| abhier | „Noch mal ab der Party“ im Haus: Kapitelstände bleiben einzeln gespeichert | fenster.js `ab`/`haltFuer`, engine.js `haltDa`/`haltName`, rahmen.js `abHier`, Marke `S18` in story.txt |
| alle | „Der Freitag von allen“: Code aus `S.spur` (`Alle.code`), viele Codes einfügen, elf Uhrzeiten mit einem Punkt je Mensch. Einstieg in „Hinter der Geschichte“ (Seite „Zum Weiterreden“) und am Ende von „Zur selben Zeit“ | alle.js, rahmen.js `alleZeigen`, hinter.js, probe.css |
| storykarte | „Als Story“, Bild mit den eigenen Zahlen | storykarte.js |
| lynnhandy | Epilog „Lynns Handy“ | story.txt `EPILOG_LYNN`, phone.js `besitzer` |
| raumklang | Vibrieren kommt aus der Richtung des Handys | audio.js `raumOrt` |
| leben | Fernseher, Schatten, Nebel im Fenster gegenüber | probe.js |
| lesen | „Lesen und Hören“: Tempo, Schrift, Geräusche als Text, Blitze aus | lesen.js, Hooks in audio.js (`Lesen.ton/schleife/musik`) und engine.js (`Lesen.faktor/sofort`) |
| tiefe | Bilder mit Tiefe: Kamerafahrt, Neigen, wanderndes Partylicht. Rechnet hinter Schwarz nicht, wird auf langsamen Geräten gröber und schaltet sich dann ab | tiefe.js, `proc/v105_tiefe.py`, `dist/app/tiefe.json` (Depth Anything V2 Small, Apache 2.0) |
| breit | Nur die Ränder neben dem Spiel werden gefüllt: Bildkante gespiegelt, sofort weich, nach außen dunkler (`Breit.lege` für Szenen, `Breit.saeume` für Titelkarten und „Bild lädt“). Philip, 25.12.: Bilder **nie** vergrößern („sieht kacke aus“, „geht viel verloren“). `breit_koepfe.json` sagt nur noch, wo auf Tablets der obere Rand schnell dunkel wird | breit.js, probe.css, band.js (Rücklauf) |
| doppelpunkt | Nach „Spielen“ blinkt im leeren Bild schon der Doppelpunkt der Uhr (der Song läuft dort 5,5 s allein) | bewegung.js, engine.js `karte` |
| uhrwerk | Uhr rollt auf den Kapitelkarten, Wochenend-Leiste | bewegung.js, engine.js `karte` |
| zerfall | nicht gewählte Antwort zerfällt in Buchstaben | bewegung.js `zerfall`, engine.js `knoepfe` |
| textspiel | GROSSES, laaange Wörter, Gedanken; kein Zeilensprung beim Tippen | bewegung.js `satz` |
| spuren | am Ende alle Tipps des Durchgangs als Fingerabdrücke auf schwarzem Glas (nur auf dem Gerät gespeichert, `duverpasstwas_spuren`; mit Maus: Klicks) | glas.js, rahmen.js `spurenZeigen` |
| hochkant | Echtes Handy hochkant = sein Display füllt den Bildschirm; mitten in der Szene hochdrehen = er schaut aufs Handy, zurückdrehen legt es weg. Einladung „Hochkant“ neben dem Handy (höchstens dreimal). Bei Drehsperre oder im Vollbild kippt ein Tipp auf die Einladung nur das Bild (`kippen`: Bühne um 90° gedreht, `clientX/Y` und `getBoundingClientRect` rechnen solange aufrecht), danach folgt es dem Lagesensor (gemerkt in `dvw-hochkant`) | hochkant.js (`passe`, `kippen`, `achsen`), engine.js `unsichtbar`, `blickAuf(gedreht)`, `#buehne.hoch`; Test: `HOCH=1 python3 t_rueckfall.py …` dreht das Handy beim Spielen dauernd |
| nurdu | Titel am Ende (alle vier Arten von `@titel`): „verpasst was“ und der rote Strich gehen aus, „Du“ rückt in die Mitte, drumherum reines Schwarz (Körnung, Leiste und Vollbild-Knopf aus), damit das Glas spiegelt. Ab dem zweiten Ende kürzer | nurdu.js, engine.js `titel`, probe.css, Vorführung `PROBE_NURDU` |
| tuerauf | Balkontür an drei Stellen: `BALKON` (Ankunft, Tür fällt hinter ihm zu), `BALKON_SCHAUEN` (Lynn geht rein), „Lynn! Wir gehen!“ (Tür auf, Tims Schatten, Tür zu). `@balkontuer auf [schatten] [offen] [still]` / `zu`; Licht über die Lampe der Tiefe, ohne Tiefe ein Farbschein; Musikstufe `tueroffen` | tuerauf.js, tiefe.js (`tuer`, `s4`), audio.js, engine.js `balkontuer`, story.txt |
| schein | Das Display beleuchtet das dunkle Zimmer in den Farben von Story, Feed oder Video (links/rechts getrennt, im Takt bei Party-Storys) | schein.js, `#schein`; hell/dunkel wird am Zimmerbild gemessen, aus bei „Daneben“ |
| sog | Raum wird bei Story/Feed/Video langsam dunkel und dumpf | glas.js `sog`, audio.js `raumFilter`, `#sogrand` |
| band | „Nochmal“ spult das eigene Wochenende rückwärts (`V.band` = welche Bilder wann, kleine Kopien entstehen auf den Endseiten) | band.js, engine.js `Band.merke`, rahmen.js `nochmal` |
| ganzda | Auf dem Balkon bei Lynn gehen nach fünf Sätzen Uhr und Knöpfe aus, bis es vibriert | engine.js `ganzDa`, probe.css `.ganzda` |
| glanz | Lichtstreifen über den Abzeichen, folgt Neigung oder Maus | glas.js `glanz`, probe.css |
| zugleich | Knopf „Zur selben Zeit“ im Haus: Freitag 21:00 bis Sa 02:30 als Regler, eigene Bilder gegen das, was woanders lief (`V.spur`, am Ende `S.spur`) | zugleich.js, engine.js `Zugleich.merke/griff`, rahmen.js `zugleichZeigen`, probe.css |
| falle | „Geheime Szene, nur noch 10 Minuten“ im Hauptmenü nach dem ersten Ende, einmalig (`S.falle`) | falle.js, rahmen.js `Falle.menue`, probe.css |
| hinein | Vom Foto in die Szene: `@handy hinein` (vor `@handy zu`) bei Tims Wohnzimmer und Lenas Story, `@handy hinein lang` am Anfang bei Lynn | hinein.js `los`, story.txt |
| handyzeit | „Davon 13 an einem Handy, das es nicht gibt.“ (Zeile unter `uhrzeit`, braucht diesen Schalter) | phone.js `hzeit`, rahmen.js `echtzeitZeigen` |
| reaktion | Reaktionen unter Nachrichten: `@handy reaktion 😂 5 ❤️ 2`, zählen beim Hinschauen hoch, antippen setzt die eigene dazu | sprachi.js `reagiere`, phone.js `bubble`, `flut` |
| atem | Atem in der Kälte: Lynn (und er) atmen auf dem Balkon sichtbar aus, Mundstellen je Bild in `MUND` | atem.js, engine.js `Atem.redet` in `text`, `Atem.schritt` in `pSchritt` |
| lenahandy | Epilog „Lenas Handy“ und die Seite mit den Handys auf dem Tisch (Menüpunkt „Andere Handys“, nach jedem Ende; ist nur eins der vier Handys eingebaut, heißt der Punkt z. B. „Jonas’ Handy“ und startet direkt, `Handys.einziges`). Schluss je nach `S.warDa` (letzter Durchgang auf der Party?) | story.txt `EPILOG_LENA`, handys.js, rahmen.js `handysZeigen`, phone.js `BESITZER` |
| selbst | `@handy selbst` vor `@tippe`/`@entwurf`: die nächste Nachricht tippt der Spieler selbst (K1 Absage an Jonas, M4B alle Entwürfe an Lynn, dreimal „lern grad“). Ohne Tippen schreibt es sich nach 5 s von allein | selbst.js, phone.js `tippeUndSende`/`entwurf`, engine.js `aufTippen` |
| tanzen | „Mittanzen.“ (`V.mittanzen`): im Aufbau vor der Lichtshow (Mias Lied 29,2 bis 36,6 s) macht jeder Tipp einen Schritt, Ringe im Takt | tanzen.js, engine.js `montage` und `aufTippen`, probe.css |
| zimmer | Das Zimmer im Hauptmenü merkt sich alles: je Ende ein Foto an der Wand (`S.wand` = schon entwickelt), Lynns Stift (SEMINAR_FLASHBACK), Becher (KUECHE, zweiter: GM_STECKEN), Pizzakarton (Leiser). Das Angebot aus `falle` rückt dann ans Fenster | zimmer.js, rahmen.js `startZeigen`/`zumMenue`, probe.css |
| ueberlauf | Freitag 22:45 (`B_UEBER`): Meldungen fliegen aus dem Handy über den ganzen Bildschirm, immer schneller, bis `@shutdown`. Start in `@effekt tunnel`, Dauer = Rest von `aufbau_shutdown`. Lynns Nachricht und der Klausurtermin liegen kurz frei, dann zugedeckt. Bei stummem Gruppenchat nur Instagram und halb so viele | ueberlauf.js, engine.js `tunnel`/`benachrichtigung`/`shutdown`, probe.css |
| buch | Schreibtischbilder K10P, K10H, K10O, TAG1, L7: Angestrichenes wächst mit `lernstand` (`V.buch`), dazu acht Striche im Flow (`@buch mehr 8 3.4`). `@buch flow an/aus` (`ANRUF_FLOW` bis zum Vibrieren in `L5`) macht alles um das Buch dunkel. Lagen in Bildpunkten 1920 × 1080 | buch.js, engine.js `buch`/`setze`, tiefe.js (wandert mit), probe.css, Vorführung `PROBE_BUCH` |
| saal | Prüfung: `@saal 10 Mo 11:50` statt `@uhr laufen Mo 11:50`. Neun Ausschnitte aus N25LS blenden nacheinander über N25S, eigene Zeiger auf der Wanduhr, leise Schritte und Tür. Lagen in Bildpunkten 1920 × 1080; N25S liegt 0,75 % breiter (`scaleX`) | saal.js, engine.js `saal`/`setze`, probe.css, story.txt (MONTAG), Vorführung `PROBE_SAAL` |
| suche | Nach der Party, vor „Ich bin auf keinem Foto.“: `@handy suche` macht die letzten drei Fotos im Chat groß und fährt die Gesichter ab (Orte je Bild in `ORTE`, Anteile des Bildes), `@handy suche aus` schließt. Letzter Halt ist der freie Platz neben Lynn auf N27 | suche.js, phone.js `suche`/`zu`, probe.css, story.txt (NACHT_PARTY), Vorführung `PROBE_SUCHE` |
| beide | Bad, „Schauen, wer gerade wo ist“: `@beide an N28 N32e` … `@beide aus`. Zwei Bilder mit `clip-path`, die Grenze schwankt immer weiter, dazwischen ein Streifen vom Szenenbild. Musik solange auf `mittel` | beide.js, engine.js `beide`, probe.css, story.txt (BAD_SCHAUEN), Vorführung `PROBE_BEIDE` |
| chatlog | Verlauf als Gruppenchat: `merke()` in engine.js schreibt zu jeder Zeile Uhrzeit und Bild mit, dazu die Entscheidungen (`w`, `i`) und die Nachrichten vom Handy (`h`); der alte Verlauf blendet beides aus. Bis 240 Zeilen statt 60. Unten tippt, wer als Nächstes redet (`naechsterSprecher`) | chatlog.js, engine.js `merke`/`wahl`/`verlaufknopf`, phone.js `fremd`, probe.css, Vorführung `PROBE_CHATLOG` |
| flur | Montag, Gang vor der Prüfung (N25V): `@hefte an` nach „Kommt bestimmt Bereicherungsrecht.“, `@hefte aus` vor „Bitte reinkommen.“. Was er kann, rechnet `kann(V)` aus `lernstand`, Weg und `lp3` (Themen wie auf dem Lernplan vom Sonntag). `--f` am Behälter dunkelt den Gang ab, je mehr fehlt. Schrift, Heft und Endplatz je Wort stehen in WORTE/HEFTE, Lage in Bildpunkten von N25V | flur.js, story.txt MONTAG, probe.css `.fl-w`, Vorführung `PROBE_FLUR` |
| hinterdir | Tims Feier (AFTERPARTY), zwischen „Hinter mir lachen alle über irgendwas.“ und „Ich scroll weiter.“: `@hinterdir`. Display wird dunkel, geht aus, im Glas spiegelt sich TIM_FEIER_2 gespiegelt hinter seinem Umriss (SVG). Jeder Tipp (`Hinterdir.tipp()` in `aufTippen`) weckt das Display, sonst nach 8,2 s Spielzeit. Neigung über `Glas.folge`. Der Feed steht so lange (`#handy.glasaus`) | hinterdir.js, story.txt AFTERPARTY, engine.js, probe.css `.pr-hd`, Vorführung `PROBE_HINTERDIR` |
| nachbild | Handy weglegen im dunklen Zimmer (nur N02D): `Handy.zu` ruft `Nachbild.knips`, das hält fest, was gerade hell auf dem Display ist (Schrift, Blasen, Fotos), in 1/5 Größe, erst grünlich, dann violett, 7,5 s. Vor Lynns Bettmonolog wird es weggenommen | nachbild.js, phone.js `zu`/`oeffne`, engine.js, probe.css, Vorführung `PROBE_NACHBILD` |
| spalt | Bad, Feuerlöscher: `@spalt hin/loeschen/rennen/lachen/zurueck`. Zwei Leinwände `.pr-spalt` im Bild N16 (Licht und Füße in 62 %, Nebel in 25 % Größe, sonst zu langsam), das Bad drumherum dunkelt `.pr-spaltd` ab (bis 26.12. fuhr die Kamera hin; Philip will keine vergrößerten Bilder) | spalt.js, engine.js, probe.css, story.txt (BAD), Vorführung `PROBE_SPALT` |
| daneben | Balkon, „Nur kurz schauen“: `@daneben an/aus` rückt das Bild nach rechts (Klasse `pr-daneben`, es wird nicht größer: `Breit.mehr` macht den linken Rand breiter; nur auf Tablets und ohne `breit` noch 126 %). Lynns Bilder wechseln, während das Handy oben ist; zwischen N14g und N14g2 kurz N15, da ist sie hinter dem Handy. Dazu bei jedem eigenen Blick aufs Handy im Gespräch auf dem Balkon (`blickAuf`): nach 1,9 s N14ru, nach weiteren 4,2 s N14dw | daneben.js, engine.js `daneben`/`blickAuf`/`blickZu`, probe.css, story.txt (BALKON_SCHAUEN), Vorführung `PROBE_DANEBEN` |
| tuerlicht | Licht unter der Zimmertür (Bilder N02, N02D) bis Sophie geht, ihre Füße beim Klopfen (`S3_SCHLUMMER`), nachts kommt sie noch einmal vorbei (`NACHT_ZUHAUSE`, nur nach „Ich lern.“). Skript: `@flur an/aus`, `@flur fuesse von-rechts`, `@flur weg nach-links`, Stand `V.flur` | tuer.js, engine.js `flur`, probe.css, Vorführung `PROBE_TUER` |
| vormittag | Samstag (`SAMSTAG`, `M4`, `M5`, `M5_LENA`): Die Uhr läuft mit, solange er am Handy ist (10:32 → etwa 11:40, Afterparty 14:20 → 15:01), dann Blick auf die Uhr und ein Satz (Entwurf von Claude). Skript: `@handy flut 214 +20`, `@uhr +N`, `@uhr blick` | engine.js `uhrPlus`, phone.js `flut`/`zeigeZeit`, probe.css, Vorführung `PROBE_VORMITTAG` |
| gehen | Weg zur Party (W0 bis W4): Finger halten = gehen. Das Bild fährt auf den gemessenen Fluchtpunkt zu und schließt an das nächste an (`WEG` in gehen.js), Tiefe über `Tiefe.geh`, Schritte über `Ton.filmSchritt`, Musik stufenlos über `Ton.naeher`. Skript unverändert: Am Bildende drückt gehen.js den versteckten Knopf „Nach vorne gehen“. Neue Straßenbilder: Maße neu nehmen | gehen.js, engine.js `knoepfe`, `zeigeBild`, `@ton schritte` |
| kraft | Handy selbst aus dem Bild ziehen, Gummiband nach Handy-Punkten (`@handy wehrt`, `@handy wehrt zurueck` = rutscht wieder hoch). Stellen: L5, B_SCHLUSS2, NP_WEG, SN_LESEN (2× zurück). Läuft nicht im Schnelldurchlauf, einzeln prüfen: Ansehen → PROBE_KRAFT | kraft.js, engine.js `case 'wehrt'`, story.txt, probe.css |
| dran | Prüfung (MONTAG): `@schema 5 dran`, `@schema 2 phantom dran`. Zeilen leer, sieben Zettel (fünf richtige, zwei falsche, `PLATZ` fest), falsch = wackelt, nach zwei Fehlern in einer Zeile leuchtet der richtige. `V.dran` = Fehler (0 → „Sitzt.“ nur auf den guten Wegen, ab 4 → „Geraten.“), ohne Einfluss auf Lernstand und Ende. Im Schnelldurchlauf und beim Vorspulen läuft das alte Schema | dran.js, engine.js `schema`, probe.css, story.txt, Vorführung `PROBE_DRAN` |
| englisch | Das ganze Spiel auf Englisch, Knopf „English“/„Deutsch“ im Menü oder `?sprache=en`. `englisch.txt` ersetzt beim Einlesen ganze Zeilen von story.txt (Paare „= deutsche Zeile“ / englische Zeile). Ändert sich eine deutsche Zeile, meldet build.py sie als verwaist, und sie bleibt deutsch, bis das Paar nachgezogen ist. `englisch_ui.txt` und die Regeln in sprache.js übersetzen alles andere, sobald es auf der Seite steht. Ohne den Punkt kommt nichts davon in den Bau (rund 110 KB). Prüfen: `SPRACHE=en PROBE=an t_passt.py WEG`, übrig Gebliebenes steht in `Sprache.offen`. Übersetzung = Entwurf von Claude, auch der Bettmonolog; Memes, Stimmen und Schrift in Bildern bleiben deutsch | sprache.js, englisch.txt, englisch_ui.txt, build.py, rahmen.html/.js, probe.css |
| schon | Antworten aus früheren Durchgängen bekommen zwei blaue Haken (`button.schon::before`, damit der Knopftext gleich bleibt). `entschVor` in engine.js ist der Stand von `S.entsch` beim Start, Entscheidungen aus demselben Durchgang zählen also nicht. Beim ersten Mal je Durchgang steht darunter „Das hattest du schon.“ (`#wahl.schonneu`) | engine.js `wahl`, `knoepfe`, probe.css, Vorführung `PROBE_SCHON` |
| endlos | Nach „Weiterscrollen.“ (NP_SCROLL) nach den Storys: `@endlos`. Der Feed rastet Beitrag für Beitrag ein, jeder kostet 1 bis 3 Minuten (`uhrPlus`), ab dem dritten steht „Handy weglegen.“ da (`knoepfe`), nach 13 Beiträgen der Haken „Du bist auf dem neuesten Stand“ und „Vorgeschlagene Beiträge“, bei 40 fallen ihm die Augen zu. `V.endlos` = Zahl der Beiträge. Schnelldurchlauf: +35 Minuten, 12 Beiträge | endlos.js, engine.js `endlos`, probe.css, story.txt (NP_SCROLL), Vorführung `PROBE_ENDLOS` |
| groesser | „Eine Antwort war immer größer“: engine.js `groesser(opts)`, Klasse `.mehr` mit `--mehr` (1,05 bis 1,17) an allen Antworten mit `+handy` (nicht „Noch fünf Minuten.“, nicht „Mit zu Tim.“); `V.mehr` zählt Fragen und Treffer. Nach der Bilanz `Rahmen.mehrZeigen` (erst ab drei Fragen, rund 17 s, nur einmal je Gerät: `S.verraten`, danach sind alle Antworten gleich groß; in diesem Durchgang entfallen dafür die Fingerabdrücke, sonst werden es mit allen Ideen 80 s Endseiten). „Art. 25 DSA“: Digital Services Act, Abs. 3 nennt das stärkere Hervorheben einer Auswahl als Beispiel (nachgelesen auf dejure.org/gesetze/DSA/25.html). Er gilt für Online-Plattformen, darum „eigentlich“ |
| herz | Herzschlag als echtes Vibrieren (`Ton.puls`, überdeckt nie eine Meldung) und Pochen im Bild, im Takt der Schleife `herzschlag` (L10, SONNTAGNACHT). Schlagabstand in ton/herzschlag.mp3 gemessen: neue Datei = Zahlen in herz.js anpassen | herz.js, audio.js `loopEcht`/`puls`, probe.css |
| strom | Zeile „Und 9 % von deinem echten Akku.“ in der echten Uhrzeit (nur mit `uhrzeit`; `navigator.getBattery`, nie geladen, mind. 1 %) | strom.js, engine.js `neustart`/`stromWeg`, rahmen.js `echtzeitZeigen` |
| bescheid | „Was hast du verpasst?“ mit zwei Antworten statt „Weiter“ (nur mit `uhrzeit`, nur einmal: `S.bescheid`). Bei „Sag mir Bescheid.“ genau eine echte Browser-Meldung, 45 s nachdem das Spiel im Hintergrund ist; eigener Dienst `dist/melden.js` mit Bereich `./melden/`. Ohne Erlaubnis/Dienst (Vorschau, iPhone) als Meldung im Hauptmenü | bescheid.js, melden_vorlage.js, build.py, rahmen.js `echtzeitZeigen`/`imMenue`, rahmen.html, probe.css |
| hinlegen | Sonntagabend nach „Liegen lassen.“ (Label SO4, Befehl `@handy hinlegen`): das echte Handy mit dem Display nach unten auf den Tisch, vier echte Vibrationen, nach 20 s klingelt es. Nur mit Lagesensor, sonst übersprungen. iPhones geben ihn erst nach `DeviceOrientationEvent.requestPermission()` her (nur auf Tippen, nicht im eingebetteten Fenster): davor eine Seite mit „Hinlegen“/„Lieber nicht“, nach einem Nein nie wieder. Vorführung ohne Sensor: Laptop mit gedrückter Leertaste, Handy mit dem Finger auf dem Bildschirm | hinlegen.js, story.txt, engine.js, probe.css |
| album | Fotowand mit allen Szenenbildern (82 Fotos aus 175 Bildern, Gesichtsfassungen zusammengelegt). `S.bilder` = gesehene Codes, `proc/v105_album.py` erzeugt `dist/img/album.webp` und `album_liste.js` (nach neuen Bildern neu laufen lassen). Eingänge: Fotos im Zimmer, Knopf bei den Abzeichen | album.js, engine.js `zeigeBild`, rahmen.js, zimmer.js, probe.css |
| licht | Rand von Textkasten und Antworten in den Farben des Bildes (drei Farben aus dem unteren Bildteil, `--licht1…3`). Die Farben stehen vorher fest (`licht_farben.json`, nach neuen Szenenbildern `proc/v107_licht.py` laufen lassen), sonst wird jedes Bild zweimal entpackt und der Wechsel ruckelt | licht.js, engine.js `zeigeBild`, probe.css |
| akku | Nacht nach „Gar nicht gemerkt“: Handy ist leer (`@handy leer`, `@handy laden`), löst „Akku geht so.“ ein | story.txt `AKKU_LEER` in `NACHT_PARTY`, phone.js `leer`/`aufladen`, engine.js `akku()` |
| serie | Sonntag 22:41: das Handyspiel vom Donnerstag meldet sich (`@handy bonus`, `@handy bonusauf`), Nachspiel nachts, wenn man die Serie reißen lässt (`serieRiss`) | serie.js, story.txt `SERIE…` in `SONNTAGNACHT` und `SN_BETT` |
| jonashandy | Epilog „Jonas’ Handy“: gesendet wird wörtlich, was man im Spiel bekommt, dazu gelöschte Entwürfe. Frei nach dem Ende „Leiser“. `S.jonaslag` = Sonntag bis 22:31 liegen gelassen (eigene Fassung) | story.txt `EPILOG_JONAS`, handys.js, phone.js `BESITZER.Jonas` |
| freitag | „Nächster Freitag“: Nachricht von Jonas im Hauptmenü, erst mit allen drei Enden. Label `FREITAG_NEU`, zwei Antworten, beide enden mit „Ich weiß.“ Danach `S.still` (= Menü ohne Nachrichten, „Keine neuen Nachrichten“; `@zum_menue still`) | story.txt, rahmen.js `echteNachricht`/`istStill`, phone.js `BESITZER.Er` |
| miahandy | Epilog „Mias Handy“, frei, sobald man `TANZ` gesehen hat | story.txt `EPILOG_MIA`, sonst wie lenahandy |
| `keiner` | Inhalt: Gruppenchat am Samstag, „Und keiner war überall.“ | story.txt `KEINER` |
| `zuletzt` | Inhalt: „Zuletzt geschaut: gerade eben“ auf dem Sperrbildschirm (Spielzeit) | engine.js `blickEnde`, phone.js `zuletzt` |
| `nudeln` | Inhalt: Sophie kocht (nur nach „Ich lern.“) | story.txt `NUDELN` |
| `ergebnis` | Inhalt: „Sechs Wochen später“, Nachricht im Menü ab dem ersten Ende | story.txt `ERGEBNIS`, rahmen.js `echteNachricht`, engine.js `V.datum` |
| `sprachi` | Inhalt: Jonas’ Sprachnachricht nach dem weggedrückten Anruf (`@handy sprachi NAME SEK TON`, setzt `V.gehoert`) | story.txt `ANRUF_AB`, sprachi.js, `ton_neu/sprachi_jonas.mp3` |
| `zuspaet` | Inhalt: Wahl mit Frist beim Geburtstagslied (`@wahlzeit SEK ZIEL`, im Schnelldurchlauf ohne Frist); „Filmen.“ öffnet den Sucher (`@effekt sucher`, setzt `V.film`) | story.txt `LIED_…`, engine.js `wahlFrist`, hinein.js `filmen` |
| `umdrehen` | Inhalt: Heimweg allein selbst gehen, „Zurückschauen.“ bis zu dreimal (Haus nah, weiter, fern; Musik kurz lauter). Nur vor Sa 01:15 und nicht nach dem Abend mit Lynn. Geht über `gehen.js` (`WEG.B14`, `V.heimw` = wie weit schon), Drehung über Bildmodus `dreh`/`drehz` | story.txt `HEIM_UM…`, gehen.js, engine.js `zeigeBild` |
| `neid` | Inhalt: Auf „Beste Party 🎉“ (Bad) antwortet Paul, der zu Hause lernt; Wahl wird getippt (`??`), setzt `V.neid` = beste/bad, Montag kommt es zurück (nur ohne `paulGeholfen`/`gefickt`). `@handy dm NAME` = Nachricht in Instagram, `↪ Story: CODE ⏎ Text` = Antwort auf eine Story | story.txt `BAD_NEID`, `BN_…`, `MO_NEID`, phone.js `dm`, probe.css `.dm` |
| `volumen` | Inhalt: Nach „95 % deines Datenvolumens verbraucht“ (`B_UEBER`, setzt `V.volumen`) ist es nachts bei „Nachschauen.“ leer. Das Gruppenfoto lädt auf der ganzen Bühne in Klötzchen (Mittelwerte, kein Weichzeichner) von links nach rechts, bleibt bei 64 % vor Lynn stehen; „Warten.“ = 24 Minuten, Display mit Tippen wach halten, Lynns Gesicht zuletzt. `@foto CODE NAME klotz`, `@volumen an CODE`/`bis 64 SEK`/`halt`/`warten MIN`/`aus`, `@handy geladen` (Samstag: Foto im Chat scharf). Punkte und Enden unverändert | volumen.js, story.txt `N_VOLUMEN`, `NV_…`, phone.js `geladen`, probe.css `#volumen` |
| `zwei` | Inhalt: Mamas zwei Nachrichten vom Freitag (W4 oder Flur, `V.mama`) stehen am Montag unbeantwortet über „Viel Erfolg heute“. `@handy offene Mama` zählt die ungelesenen in `V.offene` (<3 = am Freitag gelesen, anderer Satz). „danke mama ❤️“ (getippt) = Herzen nach vier Sekunden; „Nach der Prüfung.“ = sie schreibt und hört auf. Punkte und Enden unverändert | story.txt `MO_ZWEI`, `MZ_…`, phone.js `offene` |
| `zehn` | Inhalt: Prüfung, nach „Noch zehn Minuten.“ (story.txt `MO_ZEHN_HOCH/_MITTEL/_NIEDRIG`, je nach `lernstand`). `abgegeben` überspringt „Die Zeit ist um.“, `hingelegt` das „Schreib einfach irgendwas.“ `lernstand` und Ende bleiben gleich. Vorführung `PROBE_ZEHN` zeigt reihum viel, mittel, wenig |
| `balken` | Inhalt: Montag 06:40 (story.txt `EN2` → `WOCHENBERICHT`): Der Wochenbericht lässt sich antippen („Anschauen.“ / „Wegwischen.“). `@handy balken` baut sieben Balken; Fr bis So rechnet `woche(V)` aus typ, weg, lernstand und punkte, `V.frMin` wählt den Satz. Balken antippbar. balken.js, phone.js, probe.css `.bk-`, Vorführung `PROBE_BALKEN` (fünf Fassungen nacheinander) |
| `dienstag` | Inhalt: Lynn-Ende (story.txt `EL_BEREUST`): „Bereust du’s?“ ist eine Frage an den Spieler, „Nein.“ (wie bisher) oder „Frag mich Dienstag.“ Danach läuft ENDE_LYNN unverändert weiter |
| `erinnerung` | Inhalt: Rückblick „Heute vor einem Jahr“ am Sonntag | story.txt `ERINNERUNG`, phone.js `rueck`, `proc/v106_rueckblick.py` |
| spielstand | Acht eigene Plätze (Verlauf → „Speichern“, Menü → „Spielstände“) und eine Sicherung von selbst; „Weiter“ geht an genau die Stelle zurück. Einzelheiten unten bei „Spielstände“ | platz.js, zeitraffer.js, engine.js `platzJetzt`/`platzLaden`/`flug…`/`landen` |
| einstellungen | Aus „Lesen und Hören“ wird „Einstellungen“ (Lesen, Ton, Bild): dazu Musik, Geräusche, Vibration, Text von selbst weiter, Bild wackelt mit, Fortschritt löschen. Braucht `lesen` | lesen.js `FRAGEN`, audio.js `regler`, engine.js `tippOder`, rahmen.js `leiser` |
| offline | installierbar, läuft ohne Netz | sw_vorlage.js, offline.js, build.py (nur github.io, lokal `?offline=an`) |

**Bauen, während ein Test läuft:** `DIST=/anderer/ordner python3 build.py` (dort `img`, `ton`, `vid`, `fonts`, `app` verlinken).

**Hinweise**
- In story.txt fragt `@wenn probe_<kürzel>` einen Schalter ab (engine.js `ausdruck`), auch zusammen mit anderen Bedingungen.
- Die drei Textideen `folgen`, `kreis`, `nachhall` stammen aus `STORYCHECK_1.md` (H1, H3) und `STORYCHECK_2A.md` (C1, C2, C3, C5) und waren nie entschieden.
- Neuer Ton in bilder.js? Dann auch in lesen.js `TON` bzw. `SCHLEIFE` eintragen, sonst fehlt er bei „Geräusche als Text“.
- `EPILOG_LYNN` und `PROBE_…` in story.txt werden nur über das Menü angesprungen, kein Weg im Spiel führt dorthin.
- „Hinter der Geschichte“: Quellen sind am 24.12. einzeln nachgeprüft (Links im Bericht).
- Vorspulen merkt sich je Skript-Zeile ein Bit (`S.gelesen`). Ändert sich story.txt, fängt das Merken neu an.
- Vor dem Übernehmen von `offline`: Notausgang steht oben in `sw_vorlage.js`.

## Philip hat abgehakt: so kommt es ins Spiel
Entscheidungen fallen im Probe-Menü (Test-Link) mit „Nehmen“/„Weglassen“ oder im Bericht. „Alle empfohlenen nehmen“ gilt für Zeilen mit `rat: 1` in probe.js, außer `art: 'Inhalt'` (neue Szenen nimmt er einzeln). Lesen: `db_list`, Sammlung `entscheidung` (Dokument je Kürzel: `wahl` = `ja`, `nein` oder leer; `entscheidung/notiz` = freier Text).
`PROBE_FEST=regen,name,linkbild ABGABE=1 NOTIZEN=aus python3 build.py` baut eine Fassung, in der genau diese Vorschläge fest an sind. Knopf, Adresse und Speicher zählen dann nicht mehr. `linkbild` ist die Vorschau beim Teilen.
Mit `ABGABE=1` fehlen im Quelltext auch das Probe-Menü, seine Begründungen und die Vorführszenen; übernommene Namen (`live`, `abspann`) stehen gleich fest im Skript.
Alle Empfehlungen auf einmal: `PROBE_FEST=empfohlen ABGABE=1 NOTIZEN=aus python3 build.py` (alles mit `rat: 1` außer den neuen Szenen, wie der Knopf im Menü), jeder Punkt: `PROBE_FEST=alles`.
Ohne `PROBE_FEST` ist in der öffentlichen Fassung (`ABGABE=1`) alles aus: Unentschiedenes kommt nie aus Versehen mit.
Geprüft wird danach wie immer mit `t_rueckfall.py`, dazu `t_netz.py PORT` (Downloadgröße, nichts doppelt).

## Fassung ohne interne Notizen
`NOTIZEN=aus ABGABE=1 python3 build.py` baut die öffentliche Fassung ohne Kommentare im Quelltext (`ohne_notizen.py`: Skript, JS, CSS, HTML, Bildbeschreibungen). Programm und Texte bleiben Zeichen für Zeichen gleich, geprüft mit einem JavaScript-Parser. Standard ist: Notizen bleiben drin.
Mit `DIST=/pfad` baut `build.py` in einen anderen Ordner (dort `img`, `ton`, `vid`, `fonts`, `app` verlinken).

## Test-Link
Speichern der Story-Karte läuft dort über die Fähigkeit `downloads` (normale Downloads sind in Artefakten gesperrt).

## Trailer
`tools/trailer/` (Reihenfolge: `fang.py`, `texte.py`, `ton.py`, `film.py`; hochkant mit `HOCH=1` und `texte.py hoch`). Fertige Videos im Projektordner unter `trailer/`.

## Rundgang im Probe-Menü
Zwei kurze Rundgänge („Die zwölf stärksten“, „Die zehn neuen“, Listen in `TOUR`) und einer durch alles.
Knopf „Rundgang starten“: Karte lesen, ansehen (mit Vorher/Neu, Liste `VERGLEICH` in probe_menue.js), nehmen oder weglassen, nächste Karte. Zeigt nur, was noch nicht entschieden ist. Stand in `sessionStorage` (`dvw-rundgang`), weil manche Vorführungen neu laden. Neue Schalter mit sinnvollem Vorher in `VERGLEICH` eintragen.

Oben im Menü „So spielt es gerade“: fünf Fassungen auf einen Tipp (wie bisher, mit den fünf wichtigsten = die fünf aus dem Berichtskopf, mit den empfohlenen, mit allem, mit meiner Auswahl = alles mit „Nehmen“). Am Ende des Rundgangs führt „Mit meiner Auswahl spielen“ direkt dorthin.

## Reste nach einem Neustart
`spiel/t_reste.py [--teil 0/3] [KÜRZEL …]` bricht jede Vorführung mittendrin ab, startet neu und vergleicht mit einer frischen Seite. Neue Punkte dort einmal laufen lassen. `lesen` meldet sich immer (das Fenster schließt nur der Spieler). Verzögerte Schritte in Vorführungen (`VOR` in probe_menue.js) mit `dann(f, ms)` statt `setTimeout`, dann verfallen sie beim Weiterklicken.

## Fehler, die hier ohne Schalter behoben sind
Seit 25.12. (9a590c7) stehen Schwarzblende, Kapitelkarten, dunkler Fleck, Handytaste, ✕ im Verlauf, Wind vor dem Haus und Tonlader auch in `verbesserungen` (N32–N38 in FEHLERLISTE.md dort). Die übrigen Punkte betreffen nur Teile der Probefassung.
- 25.12.: Bewegungsklassen an `#kamera` und `#weiss` werden nach der Bewegung weggeräumt (`animationend`, engine.js oben). Vorher verdeckte der erste Ruck jedes spätere Zittern und Wackeln, und beim Verlassen der Tanzfläche blitzte es noch einmal. Regel L08, auch in `verbesserungen` (N39, N40).
- 25.12.: Harte Schnitte statt Schwarzblende. `@effekt farbe` ließ seinen Übergang am Bild stehen, danach verschwand das Bild bei jedem `@schwarz` sofort, statt unter dem Schwarz auszulaufen (auf allen Wegen ab Sonntagabend, mit Lynn schon ab dem Balkon am Freitag, 11 von 18 Stellen). Jetzt steht die Wartezeit in `--schwarzzeit` und hat Vorrang (style.css, engine.js), Regel L07. Steckt auch in der Abgabe-Fassung.
- 25.12.: `atem.js`: Beim Bildwechsel blieb eine alte Wolke an der falschen Stelle stehen (vor Lynns Auge) und im Schwarz hing sie allein in der Luft. Jetzt verfliegt sie mit dem Bild.
- 25.12.: Dunkler Fleck über Mias Gesicht beim Tanzen (⚑2 vom 29.11.). War nur in N35f, MM und MK abgestellt, lief aber in 23 weiteren Bildern mit ihrem Gesicht vorn alle elf Sekunden durch. `tanznah` in engine.js, Regel L05.
- 25.12.: Auf allen Kapitelkarten endete das unscharfe Hintergrundbild nach zwei Dritteln mit einer senkrechten Kante (`#karte div{max-width:1400px}` galt auch für `.k-hg`, auch hinter der Uhr vor dem Restaurant). style.css, Regel L06
- 25.12., Philips Rückmeldung am Handy: Vergrößern (`breit`) und Kamerafahrt im Menü (`auftakt`) sind raus. Neue Werkzeuge: `t_knapp.py` (Szenen mit wenig Grafikspeicher filmen, findet schwarze Kacheln; vor jedem Zoom laufen lassen), `t_kante.py` (misst eine sichtbare Linie zwischen Bild und Rand), Regel L10 in `t_rueckfall.py` (kein Bild größer als die Bühne).
- 25.12., Anfangsscreen (N43, auch in `verbesserungen`): halb so viel Grafikspeicher, Prüfung `t_startknapp.py`. Im Menü keine neuen bildschirmgroßen Ebenen (Animation von opacity/transform/filter auf `inset:0`).
- 25.12.: Der Rand liegt 5 px über dem Bild (`SAUM` in breit.js), weil viele Bilder vom Hochrechnen außen drei hellere Spalten haben. Licht aus der Tiefenkarte läuft zum Bildrand hin aus (`rd` in tiefe.js), sonst hörte es dort wie abgeschnitten auf. Die leuchtende Kastenkante (`licht`) lief quer durch den Namen: `#name{z-index:1}`.
- 25.12.: `breit.js` holt den gespiegelten Rand nach, wenn ein Bild erst nach dem Einblenden geladen ist (langsames Netz: links und rechts blieb es schwarz).
- 25.12.: `tiefe.js` gibt den Grafikspeicher unbenutzter Flächen nach vier Sekunden zurück (`ruhen`).
- 25.12.: `atem.js` atmet erst, wenn das Bild zu sehen ist (vorher hing beim Aufblenden eine Wolke im Schwarz); `tiefe.js` übersetzt sein Grafikprogramm schon im Menü (`vorwaermen`), das erste Bild stockte sonst rund 0,4 s.
- 26.12. (N44): Feuerwerk, Konfetti, Staub, Regen und Funken liefen auf Handys mit 120 Bildern pro Sekunde doppelt so schnell. Bewegungen in `requestAnimationFrame` immer mit der vergangenen Zeit rechnen, nie pro Bild. Regel L11, Prüfung `t_hz.py`.
- 26.12. (N45): Nach `@schwarz` ging das Schwarz weg, bevor das neue Bild lag, das alte blitzte auf. Schwarz bleibt jetzt, bis das Bild da ist. Regel L12.
- 26.12. (N46): `@schema` sprang beim Einblenden zur Seite, weil die Bewegung `rein` das `transform` der Mitte überschrieb. `rein` und `hops` benutzen jetzt `translate`. Regel L13.
- 26.12. (N47): Ziehen und Wischen brach mit echtem Finger ab (Chrome macht daraus Scrollen, `pointercancel`), beim Runterziehen des Handys hing man fest. Alles, was man zieht, braucht `touch-action:none`; `kraft` gibt nach dem dritten Versuch oder nach 9 s von selbst nach. Prüfen mit echten Berührungen: `t_gesten.py`. `page.mouse` findet das nicht.
- 26.12. (N48, N49): Wer schnell weitertippt, traf Antworten, Knöpfe auf neuen Seiten und die Fotowand, bevor er sie sah. Antworten gelten erst nach 600 ms (im Tipptakt bis 1,5 s), neue Seiten nach 450 ms, ein Foto schließt frühestens nach 400 ms.
- 26.12. (N50): `nachbild` lag am Montagmorgen 7 s über der hellen Küche. Im Hellen verschwindet es jetzt in 0,4 s.
- 26.12. (N51): „Das hattest du schon.“ blieb nach der Antwort im Bild stehen, bis zur nächsten Frage.
- 26.12. (N52): `atem` lag in N34S5 auf Lynns Gesicht (sie ist dort klein), dort atmet jetzt niemand sichtbar.
- 26.12. (N53): Nach „Weiter“ fehlte der Raumton (`raum_nacht`), weil nur Musik neu gestartet wurde. Der Kapitelstand merkt sich jetzt `Ton.stand()`.
- 26.12. (N54): „Fortschritt löschen“ wirkte in der App nicht: Dort heißen die Einträge `probe:duverpasstwas_…`. Code, der den Speicher durchsucht, muss die Vorsilbe abziehen.
- 26.12. (N55): `zugleich` brauchte mit großen Masken so viel Grafikspeicher, dass am Handy Flächen schwarz wurden (22 Mal knapp in einem Lauf). Jetzt zwei schräge Kästen und eine schmale Naht, kein einziges Mal knapp. `--n` ist mit `@property` als Prozent registriert, Pixelwerte dort sind ungültig.
- 26.12. (N56): Die Zurück-Taste verließ bei offenem Spielstand-Fenster über dem Menü gleich das Spiel. Jetzt schließt sie zuerst das Fenster.
- 26.12. (N57): In der englischen Fassung stand auf dem Rückweg noch „Zurück“.
- 26.12. (N58): Nach der Vorführung „Englisch“ im Probe-Menü blieb das Spiel englisch.
- 26.12. (N59): `hochkant`: Der Blick aufs Handy ließ sich mit dem Knopf nicht beenden, der Tipp zählte zugleich als Weitertippen.
- 26.12. (N60): Partylicht blitzte auch über den Blick durch die Balkontür (N36Z). Auf Balkonbildern ist es jetzt aus (`hinaus`). Regel L15, auch in `verbesserungen`.
- 26.12. (N61): Storys öffneten sich gut 0,1 s schwarz. `Handy.bereit(code)` packt das Bild vorher aus, auch zwischen den acht Storys nachts (NP_SCROLL, jede öffnete schwarz) und vor der eigenen Story aus dem Bad. Regel L14, auch in `verbesserungen`.
- 26.12. (N62): Das Handy in der Tasche (`@effekt tasche`) war ein leeres hellblaues Rechteck, jetzt mit Uhr und Meldungen.
- 26.12. (N63): Allererster Start bei schlechtem Netz: Titel auf Nachtblau (`#erst`) statt Schwarz mit Knöpfen, die noch nichts tun. Auch in `verbesserungen`.
- 26.12. (N64): Lenas Live, die Videos im Handy, der Insta-Feed und Fotos im Chat gingen auf, bevor ihr Bild da war. Jetzt vorher geholt und ausgepackt (`_vor`, `feedVor` in phone.js). Neuer Test `t_fertig.py PORT SEK [LABEL …]`: zählt nur „NICHT DA“ als sicheren Treffer, die Millisekunden sind unter Last zu hoch. Auch in `verbesserungen`.
- 26.12. (N65): Flur vor der Partytür (FL1/FL2): Das zweite Bild sprang beim ersten Mal hart hinein, statt weich überzublenden. Regel L16. Auch in `verbesserungen`.
- 26.12. (N66): Auswertung am Ende: „Verpasst“ mit der ersten Zeile sprang hinein, blendet jetzt wie die anderen Zeilen ein. Auch in `verbesserungen`.
- 26.12.: Ein neues Spiel überschrieb die weiter fortgeschrittene Sicherung. Der alte Stand steht jetzt als „Letzter Durchgang“ oben im Fenster „Spielstände“ (`duverpasstwas_platz_davor`; `laufNr` unterscheidet Durchgänge, `s…` = in eine Szene gesprungen, wird nie gerettet).
- 26.12.: `griff.js` (nur Testversion): ⏭, ⚑ und „Probe“ fahren beim Spielen nach 3 s zur Seite, ein Tipp auf den Strich am rechten Rand holt sie für 5 s zurück. Tests, die diese Knöpfe antippen, gehen über `Geraet.triff`.
- 26.12.: `breit.js` füllt auch die Ränder neben dem Film „weg“ (10 Mal pro Sekunde). `tiefe.js` zeichnet nicht, solange das Handy das ganze Bild füllt.
- 26.12.: „Ansehen“ bei „Was du verpasst hast“ und „Noch mal ab hier“ zeigt ein Haus mit Beispieldaten, solange es keinen eigenen Durchgang gibt.
- 26.12.: Reißt das Netz mitten in der Seite ab, blieb die App schwarz. Der Dienst liest die Seite erst ganz, sonst nimmt er die gespeicherte. Prüfung `t_app_netz.py`.
- Früher: Tonlader fragt am Listenende eine Datei an, die es nicht gibt (404); gedrückte Handytaste bleibt hell; ✕ im Verlauf liegt bei 16:9-Handys unter dem Vollbild-Knopf.

## Ideenfilm
`tools/ideenfilm/` zeigt die zwölf stärksten Ideen in gut anderthalb Minuten. `film.py bild NAME…` spielt jede Vorführung Bild für Bild (die Seite bekommt mit `uhr.js` eine eigene Uhr, deshalb ruckelt nichts, egal wie langsam der Rechner ist), `film.py ton NAME…` nimmt dieselben Handgriffe in Echtzeit mit Ton auf. `schnitt.py texte|bogen|film` schneidet, `tonspur.py` mischt. Was gezeigt wird, steht in `szenen.py`, die Reihenfolge in `schnitt.py` (`FILME`; mit `FILM=neu` entsteht der zweite Film „Sieben neue Ideen“, ohne Angabe der erste). Vorschau mit `NUR=.5 DT=100`.

## Vorführungen hintereinander (Runde 71)
`vorfuehren(k)` in probe_menue.js ruft vor jeder Vorführung `Rahmen.vorRaeumen()`. Neue Vorführungen, die eine eigene Seite oder ein eigenes Element im Rahmen öffnen, müssen dort mit abgeräumt werden, sonst liegen zwei Seiten übereinander. Vorführungen mit `await` prüfen danach `nr !== vorNr`. Gefunden beim Filmen aller Vorführungen in 1920×1080 in einem Rutsch, nicht einzeln auf frischer Seite: Einzeln war alles in Ordnung.

## Wo entscheidet man wie oft (Runde 72)
`spiel/t_takt.py` misst auf allen Wegen aus t8.py, wann eine Entscheidung kommt. Stand 25.12. (`verbesserungen`, 25 Wege): 16 bis 33 Entscheidungen, Spielzeit 18 bis 28 Minuten. Nach der letzten Entscheidung am Sonntag spät oder in der Nacht laufen immer noch 174 bis 306 s ohne eine. Die längste Strecke davor ist der Balkon mit Lynn (rund 190 s), die ist gewollt.

## Spielstände (26.12.)
Ein Stand ist kein Abbild des Bildschirms, sondern: letzter Kapitelanfang (`ab`), alles, was seitdem entschieden wurde (`w`: Antworten und Ergebnisse von `@wenn`) und der letzte Satz davor (`z`: Text, wievielte Wiederholung, Variablen, Verlauf). Beim Laden spielt das Spiel vom Kapitelanfang im Zeitraffer hinter „Laden …“ bis zu diesem Satz nach (1,5 bis 3 s) und baut dann das Bild wirklich auf.
- Deshalb übersteht er Updates: Es zählen Texte und Labels, keine Zeilennummern. Gibt es den Satz nicht mehr, geht es am Kapitelanfang weiter, mit Hinweis.
- Neue Befehle mit eigener Uhr (`setTimeout`, `requestAnimationFrame`) laufen im Zeitraffer mit, solange sie `Spiel.warte`/`setTimeout` benutzen. Wartet ein neuer Befehl auf einen Finger, muss er im Flug (`Spiel.flug`) von selbst fertig werden.
- Speicher: `duverpasstwas_platz_1` bis `_8` und `_auto`; größter Stand rund 75 KB.
- Prüfen: `t_stand.py [--alle 18] WEG…` spielt einen Weg und lädt unterwegs in einem zweiten Browser, danach muss alles gleich sein (Text, Bild, Uhr, Variablen, Verlauf, Handy, Ton). `--skript PORT` = der zweite Browser hat eine andere Fassung (Update-Test). `t_platz.py` macht dasselbe mit echtem Finger, `t_einst.py` prüft die Einstellungen.

## Probe-App für den Startbildschirm (26.12.)
Philips Wunsch: einmal tippen, direkt im Vollbild, immer dasselbe Symbol, immer die neueste Fassung. Die Abgabe-Seite bleibt, wie sie ist.
- Bauen: `cd spiel && python3 build.py && python3 app_bauen.py /home/user/dvw-probe`. Ziel ist ein Klon des eigenen Repos `bansesd306/dvw-probe` (Zweig `gh-pages`, Adresse https://bansesd306.github.io/dvw-probe/). Anlegen und Seiten einschalten kann nur Philip. Danach dort committen und pushen, immer zusammen mit dem Test-Link.
- `spiel/app_teile/`: `kopf.js` (Speicher mit Vorsilbe `probe:`, weil Abgabe und App dieselbe Herkunft haben; erkennt den Start vom Symbol), `app.js` (Installationsseite, Prüfung auf neue Fassungen über `fassung.json`, „Für Claude kopieren“ statt Datenbank), `app.css`, Symbole.
- Neue Fassung: Beim Start kommt die Seite aus dem Netz (hängt es, nach 4 s die gespeicherte). Lag die App nur im Hintergrund, vergleicht sie beim Zurückkommen die Nummer. Neu geladen wird nur im Menü, nie in einer Szene. `~neu` in `sw_vorlage.js`: Ist die Seite schon neuer als der Dienst, fragt er bei jedem Bild beim Server nach, deshalb reicht einmal laden.
- Prüfen: `python3 spiel/t_app_server.py 8850` (zwei Fassungen, Pfade oben in `O` und `/_/v1`, `/_/v2`), dann `t_app.py 8850 start|update|offline|seite`. An einem echten Handy noch nicht geprüft.

## Andere Browser
`spiel/t_webkit.py WEG…` spielt in WebKitGTK (Engine von Safari und jedem iPhone-Browser), mit `--motor ff` in Firefox. Einrichten: Kopf von `wk.py` und `ff.py`. Beide melden Skriptfehler; falsch gezeichnete Bilder melden sie nicht, darum mit `--bild 3` Bilder machen und ansehen.
Fallen in WebKit (24.12.): `mix-blend-mode` auf einer WebGL-Fläche und `preserve-3d` mit Animation stehen riesig in der Ecke. Deshalb rechnet das Partylicht dort selbst (`SUMME` in tiefe.js) und die zwei Seiten des Handys bei `hinlegen` drehen sich einzeln.
- 25.12.: Idee `auftakt` (Kamerafahrt vom Fenster an den Schreibtisch nach „Spielen“) ausgebaut. Philip am echten Handy: Bereiche schwarz, Dinge verschwinden. Ursache: Das Zimmer besteht aus über 100 Ebenen, auf 1,95-fache Größe gezogen braucht das fast das Vierfache an Grafikspeicher, leere Kacheln bleiben schwarz. Nachgestellt und ab jetzt prüfbar mit `t_knapp.py`. Regel: Im Menü nie das ganze Zimmer zoomen.

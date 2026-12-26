# Rückfall-Prüfung 26.12.2026 12:57

| Fehler | Ergebnis | Regel | Befund |
|---|---|---|---|
| W01 | 🟢 GRÜN | Stumm-Menü/-Dialog der Gruppe blitzt bei keinem Chat-Öffnen auf; keine versteckte Handy-Ebene wird durch eine Animation sichtbar | – |
| W02 | 🟢 GRÜN | Stift-Rückblende: kein Lynn-Nahbild (N38c, N38n, LP6, LP10) – im Skript und beim Spielen | Bildfolge: N38a → N38b → LP2 → N38 → LP11 → LP3 → LP5 → LP7 → LP8 → LP9 → LP4 → LP3 → LP11 |
| W03 | 🟢 GRÜN | Tag↔Nacht-Wechsel und Zeitsprünge (≥ 1,5 h) nie als harter Schnitt: Schwarz/Karte dazwischen oder langsame Blende | – |
| W04 | 🟢 GRÜN | Nie dreimal Blinzeln innerhalb 1,5 s | – |
| W05 | 🟢 GRÜN | Lenas Live-Mund wechselt höchstens alle 0,56 s (vorher 0,28 s) | Lenas Live-Mund: 640 ms pro Phase |
| W06 | 🟢 GRÜN | Handy in der Hand → im Bild liegt es nicht noch sichtbar (Bett/Tisch) | – |
| W07 | 🟢 GRÜN | Uhr ab 20:00 oder vor 06:00 → kein Tag-Bild | – |
| W08 | 🟢 GRÜN | Nie dieselbe Musik doppelt, nie zwei Musikstücke länger als 3 s übereinander | – |
| W09 | 🟢 GRÜN | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 38×, Chatliste/andere Apps 167× (alle Wege) |
| W10 | 🟢 GRÜN | Akku Montag 06:40 ≥ 95 % (lädt über Nacht) | Akku Mo 06:40 = 100 % |
| W11 | 🟢 GRÜN | Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett | So 09:00 Weg B/Afterparty: erstes Bild SO1a (Schreibtisch) |
| W12 | 🟢 GRÜN | Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle | 21 in der Liste, 21 vergeben, 21 mit Symbol |
| G01 | 🟢 GRÜN | Gemini-Prüfung 29.11.: kein @ton! hält das Spiel länger als 5 s an (Badtür 11 s, Gelächter 11 s); kein @bild … sehrlangsam, das vor dem nächsten Schnitt/Sprung keine 5 s stehen darf; „scroll“-Text nie auf dem Sperrbildschirm | 0 Stellen |
| L01 | 🟢 GRÜN | Handy, Tablet und Safari (Sparmodus): jeder Ton, den das Skript oder der Code mit spiele() abspielt, ist höchstens 300 KB groß – größere lädt der Sparmodus nicht vor, sie bleiben dort stumm (24.12.: Treppe, Teller, Aufräumen, Straße) | 54 Einzeltöne geprüft, alle ≤ 300 KB |
| L06 | 🟢 GRÜN | Kapitelkarten: das unscharfe Bild dahinter füllt die ganze Karte, ohne Kante (25.12.: „#karte div“ begrenzte auch das Hintergrundbild auf 1400 von 2000 px, rechts blieb ein Drittel leer) | Hintergrundbild ohne Breitengrenze |
| L07 | 🟢 GRÜN | Schwarzblende: das Bild bleibt stehen, bis das Schwarz ganz da ist, auch nach „@effekt farbe“ (25.12.: dessen Übergang blieb am Bild stehen, danach war jedes @schwarz ein harter Schnitt, ab dem Balkon mit Lynn 11 von 18) | Bild wartet 2 s unter dem Schwarz, fester Vorrang |
| L08 | 🟢 GRÜN | Ruck, Wackeln und Zittern sind jedes Mal zu sehen, und kein Lichtblitz kommt von selbst (25.12.: Die Klassen blieben nach der Bewegung stehen. Nach dem ersten Ruck war jedes Zittern beim Vibrieren unsichtbar, und beim Verlassen der Tanzfläche blitzte es noch einmal weiß) | – |
| L09 | 🟢 GRÜN | Der langsame Zoom schiebt keinen Kopf oben aus dem Bild (Philip 24.12.: „keine abgeschnittenen Köpfe“; 25.12.: Er ging von der Bildmitte aus, bei rund 100 Bildern verschwanden am Ende bis 34 px Scheitel, am stärksten bei Lynn auf dem Balkon) | Scheitel am Ende der Bewegung, px unter der Oberkante: drift 11.1, drift2 8.3, schwenk 11.3 |
| L10 | 🟢 GRÜN | Kein Bild wird vergrößert, um den Bildschirm zu füllen: Es liegt genau auf der Bühne, daneben gehen nur die Ränder weiter (Philip 25.12.: „das sieht einfach so vergrößert komisch aus. Da geht viel verloren vom Bild“) | Bild weicht 0.0 px von der Bühne ab, 2 gefüllte Ränder, links 74 px frei; neben dem Handy 1.00-fach |
| L11 | 🟢 GRÜN | Handys mit 120 Bildern pro Sekunde: Feuerwerk, Konfetti, Regen, Staub, Fotowand und Glas rechnen nach vergangener Zeit, nicht je Bild (26.12., N44: Philips Handy zeigt 120, alles lief doppelt so schnell). Nachmessen: t_hz.py | vier Schleifen nach Zeit |
| L12 | 🟢 GRÜN | Nach einem Schwarz ist das alte Bild nie noch einmal zu sehen, auch wenn das neue lange zum Auspacken braucht (26.12., N45: Lynn im Seminarraum blitzte bis zu 0,2 s auf) | altes Bild weg, bevor es hell wird |
| L13 | 🟢 GRÜN | Keine Einblendung endet an einer anderen Stelle als das Element selbst (26.12., N46: Die Lernkarte erschien eine halbe Breite zu weit rechts und sprang nach 0,5 s; Zettel und Handy in der Tasche kippten) | 156 Bewegungen geprüft |
| L14 | 🟢 GRÜN | Eine Story öffnet sich mit fertigem Bild, nie erst schwarz (26.12., N61: „Rückblick“ und zwei Storys am Samstag waren zuerst schwarz, ebenso acht nachts hintereinander und die eigene aus dem Bad; N64: Lenas Live, die Videos im Handy, der Insta-Feed und Fotos im Chat) | Bild ist ausgepackt, bevor die Story aufgeht |
| L15 | 🟢 GRÜN | Auf dem Balkon liegt kein Partylicht über dem Bild (26.12., N60: beim Blick durch die Balkontür blitzte es lila über die Stadt) | Partylicht über N36Z: 0 |
| L16 | 🟢 GRÜN | Leute hinter der Partytür (Flur, FL1/FL2) blenden auch beim ersten Mal weich ineinander (26.12., N65: sprang hart) | Deckkraft kurz nach dem Start der Überblendung 0.01 |
| L04 | 🟢 GRÜN | Jede Angabe hinter @ton wird verstanden (vol.4, lp800, ein4 …) – was die Engine nicht kennt, übergeht sie still (24.12.: „vol.4“ ohne Null davor, Herzschlag und Vögel spielten in voller Lautstärke) | 7 Muster aus engine.js, alle Angaben verstanden |
| L05 | 🟢 GRÜN | Tanzfläche: in keinem Bild mit Mias Gesicht vorn läuft die dunkle Gestalt durchs Bild (⚑2 Philip 29.11.; am 25.12. auf alle Bilder erweitert, vorher nur N35f, MM, MK) | 26 Tanzbilder im Skript, Gestalt nur in N35M1, N35M2, N35w |
| L02 | 🟢 GRÜN | So 09:00 und 12:40 brennt keine Lampe, im Fenster ist überall Tag (⚑ Philip 29.11.: SO1a hatte Lampe an und ein Stück Nacht im Fenster) | SO1a: Lampe -25 gegen Wand, Dach/Himmel 0.48, SO1b: Lampe -30 gegen Wand, Dach/Himmel 0.49 |
| L03 | 🟢 GRÜN | Lern-Flow (Weg A): das Lern-Lied beginnt um 22:20 (L4) und endet erst mit dem Vibrieren um 23:40 (L5); der Partybass bleibt so lange aus (⚑ Philip 30.11.) | L4 startet das Lied: True, L5 Folge Vibrieren→Lied aus→Bass: [9]→[11]→[16] |
| DATEIEN | 🟢 GRÜN | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 0 Probleme |
| H26 | 🟢 GRÜN | Die Uhr läuft nie rückwärts (23:51 → 23:50) | – |
| H30 | 🟢 GRÜN | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | – |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H32 | 🟢 GRÜN | Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt) | – |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🟢 GRÜN | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | – |

## Wege (30)
- A1_flow_zuhause: bis zum Ende (117 s, 0 Verstöße, 2836 Bildschirm-Frames geprüft, 81 Bildwechsel, 582 Töne)
- A2_flow_handyweg: bis zum Ende (112 s, 0 Verstöße, 2696 Bildschirm-Frames geprüft, 80 Bildwechsel, 541 Töne)
- A3_ohneflow_zuhause: bis zum Ende (124 s, 0 Verstöße, 3057 Bildschirm-Frames geprüft, 93 Bildwechsel, 669 Töne)
- A4_fenster_jacke: bis zum Ende (136 s, 0 Verstöße, 3246 Bildschirm-Frames geprüft, 177 Bildwechsel, 596 Töne)
- A5_anruf_hin: bis zum Ende (127 s, 0 Verstöße, 3093 Bildschirm-Frames geprüft, 177 Bildwechsel, 514 Töne)
- A6_spaet_heim: bis zum Ende (119 s, 0 Verstöße, 2732 Bildschirm-Frames geprüft, 94 Bildwechsel, 501 Töne)
- B1_bleiben_senden: bis zum Ende (124 s, 0 Verstöße, 3075 Bildschirm-Frames geprüft, 65 Bildwechsel, 711 Töne)
- B2_bleiben_loeschen: bis zum Ende (123 s, 0 Verstöße, 3077 Bildschirm-Frames geprüft, 67 Bildwechsel, 728 Töne)
- B3_bleiben_spaeter: bis zum Ende (119 s, 0 Verstöße, 2528 Bildschirm-Frames geprüft, 65 Bildwechsel, 613 Töne)
- B4_frueh_hin: bis zum Ende (114 s, 0 Verstöße, 2489 Bildschirm-Frames geprüft, 81 Bildwechsel, 549 Töne)
- B5_s4_hin: bis zum Ende (138 s, 0 Verstöße, 2876 Bildschirm-Frames geprüft, 161 Bildwechsel, 647 Töne)
- C1_kueche_balkon_mit: bis zum Ende (120 s, 0 Verstöße, 2692 Bildschirm-Frames geprüft, 151 Bildwechsel, 400 Töne)
- C2_gluecklich: bis zum Ende (137 s, 0 Verstöße, 3122 Bildschirm-Frames geprüft, 253 Bildwechsel, 378 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (116 s, 0 Verstöße, 2692 Bildschirm-Frames geprüft, 157 Bildwechsel, 379 Töne)
- C4_bad_handyweg: bis zum Ende (129 s, 0 Verstöße, 2948 Bildschirm-Frames geprüft, 200 Bildwechsel, 505 Töne)
- C5_umdrehen_bett: bis zum Ende (146 s, 0 Verstöße, 3298 Bildschirm-Frames geprüft, 221 Bildwechsel, 648 Töne)
- C6_doch_bleiben: bis zum Ende (116 s, 0 Verstöße, 2191 Bildschirm-Frames geprüft, 85 Bildwechsel, 532 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (131 s, 0 Verstöße, 3139 Bildschirm-Frames geprüft, 204 Bildwechsel, 504 Töne)
- C8_warten_stecken: bis zum Ende (119 s, 0 Verstöße, 2667 Bildschirm-Frames geprüft, 171 Bildwechsel, 346 Töne)
- C9_warten_drauf: bis zum Ende (127 s, 0 Verstöße, 2802 Bildschirm-Frames geprüft, 161 Bildwechsel, 440 Töne)
- S1_spaet_heim: bis zum Ende (118 s, 0 Verstöße, 2596 Bildschirm-Frames geprüft, 94 Bildwechsel, 498 Töne)
- S2_spaet_bleiben: bis zum Ende (119 s, 0 Verstöße, 2567 Bildschirm-Frames geprüft, 95 Bildwechsel, 555 Töne)
- S3_spaet_tim: bis zum Ende (115 s, 0 Verstöße, 2460 Bildschirm-Frames geprüft, 99 Bildwechsel, 485 Töne)
- S4_spaet_umdrehen: bis zum Ende (119 s, 0 Verstöße, 2510 Bildschirm-Frames geprüft, 93 Bildwechsel, 654 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (115 s, 0 Verstöße, 2474 Bildschirm-Frames geprüft, 85 Bildwechsel, 562 Töne)
- X1_live_loeschen: bis zum Ende (125 s, 0 Verstöße, 2931 Bildschirm-Frames geprüft, 65 Bildwechsel, 725 Töne)
- X2_augen_zu: bis zum Ende (120 s, 0 Verstöße, 4966 Bildschirm-Frames geprüft, 64 Bildwechsel, 611 Töne)
- X3_umdrehen_hin: bis zum Ende (112 s, 0 Verstöße, 5318 Bildschirm-Frames geprüft, 81 Bildwechsel, 549 Töne)
- X4_selten_b: bis zum Ende (122 s, 0 Verstöße, 2740 Bildschirm-Frames geprüft, 65 Bildwechsel, 589 Töne)
- X5_selten_c: bis zum Ende (137 s, 0 Verstöße, 3229 Bildschirm-Frames geprüft, 253 Bildwechsel, 380 Töne)

## Zähler (Hinweise, kein Fehler)
{"bewegt": 820, "B22 K10P": 39, "blinzeln": 20, "B22 N02D": 5, "B22 SO_ICH": 6, "B22 N02": 6}

# Rückfall-Prüfung 29.11.2026 04:39

| Fehler | Ergebnis | Regel | Befund |
|---|---|---|---|
| W01 | 🟢 GRÜN | Stumm-Menü/-Dialog der Gruppe blitzt bei keinem Chat-Öffnen auf; keine versteckte Handy-Ebene wird durch eine Animation sichtbar | – |
| W02 | 🟢 GRÜN | Stift-Rückblende: kein Lynn-Nahbild (N38c, N38n, LP6, LP10) – im Skript und beim Spielen | Bildfolge: N38a → N38b → LP2 → N38 → LP11 → LP3 → LP5 → LP7 → LP8 → LP9 → LP4 → LP3 → LP11 → N02 |
| W03 | 🟢 GRÜN | Tag↔Nacht-Wechsel und Zeitsprünge (≥ 1,5 h) nie als harter Schnitt: Schwarz/Karte dazwischen oder langsame Blende | – |
| W04 | 🟢 GRÜN | Nie dreimal Blinzeln innerhalb 1,5 s | – |
| W05 | 🟢 GRÜN | Lenas Live-Mund wechselt höchstens alle 0,56 s (vorher 0,28 s) | Lenas Live-Mund: 640 ms pro Phase |
| W06 | 🟢 GRÜN | Handy in der Hand → im Bild liegt es nicht noch sichtbar (Bett/Tisch) | – |
| W07 | 🟢 GRÜN | Uhr ab 20:00 oder vor 06:00 → kein Tag-Bild | – |
| W08 | 🟢 GRÜN | Nie dieselbe Musik doppelt, nie zwei Musikstücke länger als 3 s übereinander | – |
| W09 | 🟢 GRÜN | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 48×, Chatliste/andere Apps 174× (alle Wege) |
| W10 | 🟢 GRÜN | Akku Montag 06:40 ≥ 95 % (lädt über Nacht) | Akku Mo 06:40 = 100 % |
| W11 | 🟢 GRÜN | Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett | So 09:00 Weg B/Afterparty: erstes Bild SO1a (Schreibtisch) |
| W12 | 🟢 GRÜN | Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle | 21 in der Liste, 21 vergeben, 21 mit Symbol |
| G01 | 🟢 GRÜN | Gemini-Prüfung 29.11.: kein @ton! hält das Spiel länger als 5 s an (Badtür 11 s, Gelächter 11 s); kein @bild … sehrlangsam, das vor dem nächsten Schnitt/Sprung keine 5 s stehen darf; „scroll“-Text nie auf dem Sperrbildschirm | 0 Stellen |
| DATEIEN | 🟢 GRÜN | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 0 Probleme |
| H26 | 🟢 GRÜN | Die Uhr läuft nie rückwärts (23:51 → 23:50) | – |
| H30 | 🟢 GRÜN | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | – |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H32 | 🟢 GRÜN | Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt) | – |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🟢 GRÜN | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | – |

## Wege (30)
- A1_flow_zuhause: bis zum Ende (78 s, 0 Verstöße, 2669 Bildschirm-Frames geprüft, 72 Bildwechsel, 568 Töne)
- A2_flow_handyweg: bis zum Ende (76 s, 0 Verstöße, 2591 Bildschirm-Frames geprüft, 72 Bildwechsel, 535 Töne)
- A3_ohneflow_zuhause: bis zum Ende (88 s, 0 Verstöße, 2970 Bildschirm-Frames geprüft, 84 Bildwechsel, 657 Töne)
- A4_fenster_jacke: bis zum Ende (100 s, 0 Verstöße, 3127 Bildschirm-Frames geprüft, 167 Bildwechsel, 641 Töne)
- A5_anruf_hin: bis zum Ende (92 s, 0 Verstöße, 2822 Bildschirm-Frames geprüft, 182 Bildwechsel, 516 Töne)
- A6_spaet_heim: bis zum Ende (80 s, 0 Verstöße, 2512 Bildschirm-Frames geprüft, 90 Bildwechsel, 500 Töne)
- B1_bleiben_senden: bis zum Ende (85 s, 0 Verstöße, 2734 Bildschirm-Frames geprüft, 59 Bildwechsel, 684 Töne)
- B2_bleiben_loeschen: bis zum Ende (87 s, 0 Verstöße, 2804 Bildschirm-Frames geprüft, 61 Bildwechsel, 706 Töne)
- B3_bleiben_spaeter: bis zum Ende (82 s, 0 Verstöße, 2609 Bildschirm-Frames geprüft, 59 Bildwechsel, 575 Töne)
- B4_frueh_hin: bis zum Ende (77 s, 0 Verstöße, 2344 Bildschirm-Frames geprüft, 77 Bildwechsel, 541 Töne)
- B5_s4_hin: bis zum Ende (99 s, 0 Verstöße, 2920 Bildschirm-Frames geprüft, 154 Bildwechsel, 700 Töne)
- C1_kueche_balkon_mit: bis zum Ende (79 s, 0 Verstöße, 2549 Bildschirm-Frames geprüft, 146 Bildwechsel, 342 Töne)
- C2_gluecklich: bis zum Ende (94 s, 0 Verstöße, 2973 Bildschirm-Frames geprüft, 254 Bildwechsel, 377 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (80 s, 0 Verstöße, 2431 Bildschirm-Frames geprüft, 154 Bildwechsel, 338 Töne)
- C4_bad_handyweg: bis zum Ende (88 s, 0 Verstöße, 2657 Bildschirm-Frames geprüft, 196 Bildwechsel, 498 Töne)
- C5_umdrehen_bett: bis zum Ende (104 s, 0 Verstöße, 3158 Bildschirm-Frames geprüft, 221 Bildwechsel, 635 Töne)
- C6_doch_bleiben: bis zum Ende (78 s, 0 Verstöße, 2599 Bildschirm-Frames geprüft, 81 Bildwechsel, 546 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (90 s, 0 Verstöße, 2727 Bildschirm-Frames geprüft, 198 Bildwechsel, 485 Töne)
- C8_warten_stecken: bis zum Ende (80 s, 0 Verstöße, 2603 Bildschirm-Frames geprüft, 175 Bildwechsel, 329 Töne)
- C9_warten_drauf: bis zum Ende (87 s, 0 Verstöße, 2819 Bildschirm-Frames geprüft, 157 Bildwechsel, 487 Töne)
- S1_spaet_heim: bis zum Ende (81 s, 0 Verstöße, 2498 Bildschirm-Frames geprüft, 90 Bildwechsel, 497 Töne)
- S2_spaet_bleiben: bis zum Ende (80 s, 0 Verstöße, 2572 Bildschirm-Frames geprüft, 91 Bildwechsel, 535 Töne)
- S3_spaet_tim: bis zum Ende (78 s, 0 Verstöße, 2524 Bildschirm-Frames geprüft, 95 Bildwechsel, 465 Töne)
- S4_spaet_umdrehen: bis zum Ende (82 s, 0 Verstöße, 2628 Bildschirm-Frames geprüft, 89 Bildwechsel, 648 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (78 s, 0 Verstöße, 2511 Bildschirm-Frames geprüft, 82 Bildwechsel, 558 Töne)
- X1_live_loeschen: bis zum Ende (86 s, 0 Verstöße, 2789 Bildschirm-Frames geprüft, 59 Bildwechsel, 696 Töne)
- X2_augen_zu: bis zum Ende (80 s, 0 Verstöße, 3715 Bildschirm-Frames geprüft, 59 Bildwechsel, 578 Töne)
- X3_umdrehen_hin: bis zum Ende (76 s, 0 Verstöße, 2522 Bildschirm-Frames geprüft, 77 Bildwechsel, 541 Töne)
- X4_selten_b: bis zum Ende (81 s, 0 Verstöße, 2539 Bildschirm-Frames geprüft, 59 Bildwechsel, 574 Töne)
- X5_selten_c: bis zum Ende (95 s, 0 Verstöße, 2780 Bildschirm-Frames geprüft, 254 Bildwechsel, 376 Töne)

## Zähler (Hinweise, kein Fehler)
{"B22 K10P": 38, "B22 N02D": 5, "blinzeln": 17, "B22 SO": 6}

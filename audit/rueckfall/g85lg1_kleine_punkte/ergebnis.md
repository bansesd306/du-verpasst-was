# Rückfall-Prüfung 30.11.2026 12:46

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
| W09 | 🟢 GRÜN | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 45×, Chatliste/andere Apps 164× (alle Wege) |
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
- A1_flow_zuhause: bis zum Ende (87 s, 0 Verstöße, 2328 Bildschirm-Frames geprüft, 73 Bildwechsel, 564 Töne)
- A2_flow_handyweg: bis zum Ende (85 s, 0 Verstöße, 2236 Bildschirm-Frames geprüft, 74 Bildwechsel, 531 Töne)
- A3_ohneflow_zuhause: bis zum Ende (95 s, 0 Verstöße, 2573 Bildschirm-Frames geprüft, 85 Bildwechsel, 653 Töne)
- A4_fenster_jacke: bis zum Ende (103 s, 0 Verstöße, 2779 Bildschirm-Frames geprüft, 165 Bildwechsel, 591 Töne)
- A5_anruf_hin: bis zum Ende (97 s, 0 Verstöße, 2633 Bildschirm-Frames geprüft, 176 Bildwechsel, 515 Töne)
- A6_spaet_heim: bis zum Ende (84 s, 0 Verstöße, 2335 Bildschirm-Frames geprüft, 91 Bildwechsel, 499 Töne)
- B1_bleiben_senden: bis zum Ende (89 s, 0 Verstöße, 2485 Bildschirm-Frames geprüft, 61 Bildwechsel, 674 Töne)
- B2_bleiben_loeschen: bis zum Ende (89 s, 0 Verstöße, 2480 Bildschirm-Frames geprüft, 63 Bildwechsel, 690 Töne)
- B3_bleiben_spaeter: bis zum Ende (86 s, 0 Verstöße, 2395 Bildschirm-Frames geprüft, 61 Bildwechsel, 575 Töne)
- B4_frueh_hin: bis zum Ende (80 s, 0 Verstöße, 2180 Bildschirm-Frames geprüft, 78 Bildwechsel, 539 Töne)
- B5_s4_hin: bis zum Ende (100 s, 0 Verstöße, 2694 Bildschirm-Frames geprüft, 155 Bildwechsel, 647 Töne)
- C1_kueche_balkon_mit: bis zum Ende (83 s, 0 Verstöße, 2224 Bildschirm-Frames geprüft, 145 Bildwechsel, 340 Töne)
- C2_gluecklich: bis zum Ende (99 s, 0 Verstöße, 2631 Bildschirm-Frames geprüft, 250 Bildwechsel, 380 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (83 s, 0 Verstöße, 2039 Bildschirm-Frames geprüft, 153 Bildwechsel, 337 Töne)
- C4_bad_handyweg: bis zum Ende (93 s, 0 Verstöße, 2309 Bildschirm-Frames geprüft, 198 Bildwechsel, 495 Töne)
- C5_umdrehen_bett: bis zum Ende (110 s, 0 Verstöße, 2734 Bildschirm-Frames geprüft, 218 Bildwechsel, 634 Töne)
- C6_doch_bleiben: bis zum Ende (83 s, 0 Verstöße, 2222 Bildschirm-Frames geprüft, 82 Bildwechsel, 546 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (95 s, 0 Verstöße, 2484 Bildschirm-Frames geprüft, 201 Bildwechsel, 483 Töne)
- C8_warten_stecken: bis zum Ende (85 s, 0 Verstöße, 2210 Bildschirm-Frames geprüft, 167 Bildwechsel, 329 Töne)
- C9_warten_drauf: bis zum Ende (90 s, 0 Verstöße, 2312 Bildschirm-Frames geprüft, 154 Bildwechsel, 441 Töne)
- S1_spaet_heim: bis zum Ende (83 s, 0 Verstöße, 2256 Bildschirm-Frames geprüft, 91 Bildwechsel, 496 Töne)
- S2_spaet_bleiben: bis zum Ende (85 s, 0 Verstöße, 2364 Bildschirm-Frames geprüft, 94 Bildwechsel, 538 Töne)
- S3_spaet_tim: bis zum Ende (81 s, 0 Verstöße, 2292 Bildschirm-Frames geprüft, 96 Bildwechsel, 464 Töne)
- S4_spaet_umdrehen: bis zum Ende (85 s, 0 Verstöße, 2422 Bildschirm-Frames geprüft, 90 Bildwechsel, 644 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (81 s, 0 Verstöße, 2162 Bildschirm-Frames geprüft, 84 Bildwechsel, 560 Töne)
- X1_live_loeschen: bis zum Ende (88 s, 0 Verstöße, 2665 Bildschirm-Frames geprüft, 61 Bildwechsel, 689 Töne)
- X2_augen_zu: bis zum Ende (81 s, 0 Verstöße, 3602 Bildschirm-Frames geprüft, 61 Bildwechsel, 578 Töne)
- X3_umdrehen_hin: bis zum Ende (79 s, 0 Verstöße, 2341 Bildschirm-Frames geprüft, 78 Bildwechsel, 538 Töne)
- X4_selten_b: bis zum Ende (84 s, 0 Verstöße, 2237 Bildschirm-Frames geprüft, 61 Bildwechsel, 574 Töne)
- X5_selten_c: bis zum Ende (98 s, 0 Verstöße, 2609 Bildschirm-Frames geprüft, 250 Bildwechsel, 380 Töne)

## Zähler (Hinweise, kein Fehler)
{"B22 K10P": 38, "blinzeln": 16, "B22 N02D": 5, "B22 SO": 6}

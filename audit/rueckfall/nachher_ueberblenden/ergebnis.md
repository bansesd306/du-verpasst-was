# Rückfall-Prüfung 29.11.2026 00:06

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
| W09 | 🟢 GRÜN | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 48×, Chatliste/andere Apps 173× (alle Wege) |
| W10 | 🟢 GRÜN | Akku Montag 06:40 ≥ 95 % (lädt über Nacht) | Akku Mo 06:40 = 100 % |
| W11 | 🟢 GRÜN | Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett | So 09:00 Weg B/Afterparty: erstes Bild SO1a (Schreibtisch) |
| W12 | 🟢 GRÜN | Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle | 21 in der Liste, 21 vergeben, 21 mit Symbol |
| DATEIEN | 🟢 GRÜN | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 0 Probleme |
| H26 | 🟢 GRÜN | Die Uhr läuft nie rückwärts (23:51 → 23:50) | – |
| H30 | 🟢 GRÜN | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | – |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H32 | 🟢 GRÜN | Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt) | – |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🟢 GRÜN | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | – |

## Wege (30)
- A1_flow_zuhause: bis zum Ende (76 s, 0 Verstöße, 2480 Bildschirm-Frames geprüft, 72 Bildwechsel, 569 Töne)
- A2_flow_handyweg: bis zum Ende (72 s, 0 Verstöße, 2399 Bildschirm-Frames geprüft, 72 Bildwechsel, 532 Töne)
- A3_ohneflow_zuhause: bis zum Ende (83 s, 0 Verstöße, 2766 Bildschirm-Frames geprüft, 84 Bildwechsel, 656 Töne)
- A4_fenster_jacke: bis zum Ende (95 s, 0 Verstöße, 3066 Bildschirm-Frames geprüft, 166 Bildwechsel, 642 Töne)
- A5_anruf_hin: bis zum Ende (87 s, 0 Verstöße, 2789 Bildschirm-Frames geprüft, 175 Bildwechsel, 517 Töne)
- A6_spaet_heim: bis zum Ende (77 s, 0 Verstöße, 2443 Bildschirm-Frames geprüft, 88 Bildwechsel, 501 Töne)
- B1_bleiben_senden: bis zum Ende (83 s, 0 Verstöße, 2668 Bildschirm-Frames geprüft, 56 Bildwechsel, 683 Töne)
- B2_bleiben_loeschen: bis zum Ende (83 s, 0 Verstöße, 2724 Bildschirm-Frames geprüft, 58 Bildwechsel, 707 Töne)
- B3_bleiben_spaeter: bis zum Ende (79 s, 0 Verstöße, 2591 Bildschirm-Frames geprüft, 56 Bildwechsel, 575 Töne)
- B4_frueh_hin: bis zum Ende (72 s, 0 Verstöße, 2428 Bildschirm-Frames geprüft, 77 Bildwechsel, 541 Töne)
- B5_s4_hin: bis zum Ende (94 s, 0 Verstöße, 3012 Bildschirm-Frames geprüft, 153 Bildwechsel, 702 Töne)
- C1_kueche_balkon_mit: bis zum Ende (76 s, 0 Verstöße, 2410 Bildschirm-Frames geprüft, 142 Bildwechsel, 340 Töne)
- C2_gluecklich: bis zum Ende (90 s, 0 Verstöße, 2801 Bildschirm-Frames geprüft, 252 Bildwechsel, 379 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (76 s, 0 Verstöße, 2303 Bildschirm-Frames geprüft, 149 Bildwechsel, 337 Töne)
- C4_bad_handyweg: bis zum Ende (85 s, 0 Verstöße, 2500 Bildschirm-Frames geprüft, 195 Bildwechsel, 499 Töne)
- C5_umdrehen_bett: bis zum Ende (100 s, 0 Verstöße, 3032 Bildschirm-Frames geprüft, 220 Bildwechsel, 637 Töne)
- C6_doch_bleiben: bis zum Ende (75 s, 0 Verstöße, 2474 Bildschirm-Frames geprüft, 81 Bildwechsel, 548 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (87 s, 0 Verstöße, 2405 Bildschirm-Frames geprüft, 197 Bildwechsel, 486 Töne)
- C8_warten_stecken: bis zum Ende (77 s, 0 Verstöße, 2416 Bildschirm-Frames geprüft, 168 Bildwechsel, 328 Töne)
- C9_warten_drauf: bis zum Ende (84 s, 0 Verstöße, 2539 Bildschirm-Frames geprüft, 155 Bildwechsel, 487 Töne)
- S1_spaet_heim: bis zum Ende (76 s, 0 Verstöße, 2419 Bildschirm-Frames geprüft, 88 Bildwechsel, 498 Töne)
- S2_spaet_bleiben: bis zum Ende (76 s, 0 Verstöße, 2423 Bildschirm-Frames geprüft, 89 Bildwechsel, 536 Töne)
- S3_spaet_tim: bis zum Ende (75 s, 0 Verstöße, 2440 Bildschirm-Frames geprüft, 90 Bildwechsel, 465 Töne)
- S4_spaet_umdrehen: bis zum Ende (77 s, 0 Verstöße, 2569 Bildschirm-Frames geprüft, 89 Bildwechsel, 648 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (73 s, 0 Verstöße, 2339 Bildschirm-Frames geprüft, 82 Bildwechsel, 560 Töne)
- X1_live_loeschen: bis zum Ende (83 s, 0 Verstöße, 2732 Bildschirm-Frames geprüft, 56 Bildwechsel, 696 Töne)
- X2_augen_zu: bis zum Ende (77 s, 0 Verstöße, 3471 Bildschirm-Frames geprüft, 56 Bildwechsel, 577 Töne)
- X3_umdrehen_hin: bis zum Ende (73 s, 0 Verstöße, 2489 Bildschirm-Frames geprüft, 77 Bildwechsel, 541 Töne)
- X4_selten_b: bis zum Ende (79 s, 0 Verstöße, 2309 Bildschirm-Frames geprüft, 56 Bildwechsel, 575 Töne)
- X5_selten_c: bis zum Ende (89 s, 0 Verstöße, 2613 Bildschirm-Frames geprüft, 252 Bildwechsel, 377 Töne)

## Zähler (Hinweise, kein Fehler)
{"blinzeln": 16, "B22 K10P": 19, "B22 SO": 6}

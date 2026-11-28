# Rückfall-Prüfung 28.11.2026 18:05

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
| W09 | 🟢 GRÜN | Handy stumm → kein Melde-/Vibrationston; Handy schon in der Hand → kein Vibrieren/Meldeton bei jeder neuen Nachricht | – |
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

## Wege (28)
- A1_flow_zuhause: bis zum Ende (83 s, 0 Verstöße, 2383 Bildschirm-Frames geprüft, 69 Bildwechsel, 558 Töne)
- A2_flow_handyweg: bis zum Ende (79 s, 0 Verstöße, 2241 Bildschirm-Frames geprüft, 69 Bildwechsel, 527 Töne)
- A3_ohneflow_zuhause: bis zum Ende (92 s, 0 Verstöße, 2627 Bildschirm-Frames geprüft, 81 Bildwechsel, 652 Töne)
- A4_fenster_jacke: bis zum Ende (96 s, 0 Verstöße, 2805 Bildschirm-Frames geprüft, 158 Bildwechsel, 634 Töne)
- A5_anruf_hin: bis zum Ende (87 s, 0 Verstöße, 2537 Bildschirm-Frames geprüft, 164 Bildwechsel, 506 Töne)
- A6_spaet_heim: bis zum Ende (78 s, 0 Verstöße, 2313 Bildschirm-Frames geprüft, 85 Bildwechsel, 490 Töne)
- B1_bleiben_senden: bis zum Ende (84 s, 0 Verstöße, 2747 Bildschirm-Frames geprüft, 55 Bildwechsel, 682 Töne)
- B2_bleiben_loeschen: bis zum Ende (83 s, 0 Verstöße, 2690 Bildschirm-Frames geprüft, 57 Bildwechsel, 706 Töne)
- B3_bleiben_spaeter: bis zum Ende (79 s, 0 Verstöße, 2601 Bildschirm-Frames geprüft, 55 Bildwechsel, 573 Töne)
- B4_frueh_hin: bis zum Ende (73 s, 0 Verstöße, 2243 Bildschirm-Frames geprüft, 74 Bildwechsel, 537 Töne)
- B5_s4_hin: bis zum Ende (96 s, 0 Verstöße, 2874 Bildschirm-Frames geprüft, 144 Bildwechsel, 695 Töne)
- C1_kueche_balkon_mit: bis zum Ende (75 s, 0 Verstöße, 2284 Bildschirm-Frames geprüft, 133 Bildwechsel, 332 Töne)
- C2_gluecklich: bis zum Ende (92 s, 0 Verstöße, 2736 Bildschirm-Frames geprüft, 237 Bildwechsel, 371 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (75 s, 0 Verstöße, 2157 Bildschirm-Frames geprüft, 138 Bildwechsel, 327 Töne)
- C4_bad_handyweg: bis zum Ende (86 s, 0 Verstöße, 2459 Bildschirm-Frames geprüft, 191 Bildwechsel, 491 Töne)
- C5_umdrehen_bett: bis zum Ende (100 s, 0 Verstöße, 2889 Bildschirm-Frames geprüft, 216 Bildwechsel, 627 Töne)
- C6_doch_bleiben: bis zum Ende (77 s, 0 Verstöße, 2447 Bildschirm-Frames geprüft, 78 Bildwechsel, 542 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (86 s, 0 Verstöße, 2782 Bildschirm-Frames geprüft, 193 Bildwechsel, 480 Töne)
- C8_warten_stecken: bis zum Ende (75 s, 0 Verstöße, 2343 Bildschirm-Frames geprüft, 156 Bildwechsel, 319 Töne)
- C9_warten_drauf: bis zum Ende (83 s, 0 Verstöße, 2628 Bildschirm-Frames geprüft, 146 Bildwechsel, 482 Töne)
- S1_spaet_heim: bis zum Ende (76 s, 0 Verstöße, 2325 Bildschirm-Frames geprüft, 85 Bildwechsel, 486 Töne)
- S2_spaet_bleiben: bis zum Ende (77 s, 0 Verstöße, 2483 Bildschirm-Frames geprüft, 86 Bildwechsel, 530 Töne)
- S3_spaet_tim: bis zum Ende (74 s, 0 Verstöße, 2343 Bildschirm-Frames geprüft, 86 Bildwechsel, 455 Töne)
- S4_spaet_umdrehen: bis zum Ende (79 s, 0 Verstöße, 2510 Bildschirm-Frames geprüft, 86 Bildwechsel, 643 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (74 s, 0 Verstöße, 2264 Bildschirm-Frames geprüft, 79 Bildwechsel, 557 Töne)
- X1_live_loeschen: bis zum Ende (83 s, 0 Verstöße, 2624 Bildschirm-Frames geprüft, 55 Bildwechsel, 694 Töne)
- X2_augen_zu: bis zum Ende (77 s, 0 Verstöße, 4056 Bildschirm-Frames geprüft, 55 Bildwechsel, 576 Töne)
- X3_umdrehen_hin: bis zum Ende (73 s, 0 Verstöße, 2564 Bildschirm-Frames geprüft, 74 Bildwechsel, 538 Töne)

## Zähler (Hinweise, kein Fehler)
{"B22 K10P": 18, "blinzeln": 17, "B22 SO": 5}

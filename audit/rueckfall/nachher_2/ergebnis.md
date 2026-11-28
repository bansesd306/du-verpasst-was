# Rückfall-Prüfung 28.11.2026 17:51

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
| DATEIEN | 🔴 ROT | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 18 Probleme: z394 Schleife bass_fern fehlt in audio.js; z404 Schleife bass_fern fehlt in audio.js; z460 Schleife bass_fern fehlt in audio.js; z542 Schleife oben fehlt in audio.js; z550 Schleife oben fehlt in audio.js; z919 Schleife bass_fern fehlt in audio.js; z1092 Schleife oben fehlt in audio.js; z1110 Schleife bass_fern fehlt in audio.js; z1111 Schleife bass_leiser fehlt in audio.js; z1183 Schleife bass_fern fehlt in audio.js; z1184 Schleife bass_leiser fehlt in audio.js; z1198 Schleife bass_leiser fehlt in audio.js |
| H26 | 🟢 GRÜN | Die Uhr läuft nie rückwärts (23:51 → 23:50) | – |
| H30 | 🟢 GRÜN | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | – |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H32 | 🔴 ROT | Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt) | z1285 zweimal: … [C5_umdrehen_bett] |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🟢 GRÜN | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | – |

## Wege (28)
- A1_flow_zuhause: bis zum Ende (80 s, 0 Verstöße, 2220 Bildschirm-Frames geprüft, 69 Bildwechsel, 558 Töne)
- A2_flow_handyweg: bis zum Ende (78 s, 0 Verstöße, 2159 Bildschirm-Frames geprüft, 69 Bildwechsel, 526 Töne)
- A3_ohneflow_zuhause: bis zum Ende (93 s, 0 Verstöße, 2514 Bildschirm-Frames geprüft, 81 Bildwechsel, 654 Töne)
- A4_fenster_jacke: bis zum Ende (104 s, 0 Verstöße, 2679 Bildschirm-Frames geprüft, 158 Bildwechsel, 628 Töne)
- A5_anruf_hin: bis zum Ende (96 s, 0 Verstöße, 2420 Bildschirm-Frames geprüft, 164 Bildwechsel, 501 Töne)
- A6_spaet_heim: bis zum Ende (80 s, 0 Verstöße, 2144 Bildschirm-Frames geprüft, 85 Bildwechsel, 490 Töne)
- B1_bleiben_senden: bis zum Ende (84 s, 0 Verstöße, 2556 Bildschirm-Frames geprüft, 55 Bildwechsel, 679 Töne)
- B2_bleiben_loeschen: bis zum Ende (87 s, 0 Verstöße, 2571 Bildschirm-Frames geprüft, 57 Bildwechsel, 704 Töne)
- B3_bleiben_spaeter: bis zum Ende (81 s, 0 Verstöße, 2383 Bildschirm-Frames geprüft, 55 Bildwechsel, 572 Töne)
- B4_frueh_hin: bis zum Ende (73 s, 0 Verstöße, 2178 Bildschirm-Frames geprüft, 74 Bildwechsel, 537 Töne)
- B5_s4_hin: bis zum Ende (96 s, 0 Verstöße, 2745 Bildschirm-Frames geprüft, 144 Bildwechsel, 696 Töne)
- C1_kueche_balkon_mit: bis zum Ende (75 s, 0 Verstöße, 2169 Bildschirm-Frames geprüft, 133 Bildwechsel, 333 Töne)
- C2_gluecklich: bis zum Ende (91 s, 0 Verstöße, 2630 Bildschirm-Frames geprüft, 237 Bildwechsel, 371 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (75 s, 0 Verstöße, 2081 Bildschirm-Frames geprüft, 138 Bildwechsel, 326 Töne)
- C4_bad_handyweg: bis zum Ende (85 s, 0 Verstöße, 2388 Bildschirm-Frames geprüft, 191 Bildwechsel, 490 Töne)
- C5_umdrehen_bett: bis zum Ende (103 s, 0 Verstöße, 2877 Bildschirm-Frames geprüft, 216 Bildwechsel, 629 Töne)
- C6_doch_bleiben: bis zum Ende (76 s, 0 Verstöße, 2345 Bildschirm-Frames geprüft, 78 Bildwechsel, 544 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (88 s, 0 Verstöße, 2806 Bildschirm-Frames geprüft, 193 Bildwechsel, 479 Töne)
- C8_warten_stecken: bis zum Ende (75 s, 0 Verstöße, 2265 Bildschirm-Frames geprüft, 156 Bildwechsel, 319 Töne)
- C9_warten_drauf: bis zum Ende (84 s, 0 Verstöße, 2501 Bildschirm-Frames geprüft, 146 Bildwechsel, 482 Töne)
- S1_spaet_heim: bis zum Ende (77 s, 0 Verstöße, 2288 Bildschirm-Frames geprüft, 85 Bildwechsel, 488 Töne)
- S2_spaet_bleiben: bis zum Ende (79 s, 0 Verstöße, 2301 Bildschirm-Frames geprüft, 86 Bildwechsel, 530 Töne)
- S3_spaet_tim: bis zum Ende (74 s, 0 Verstöße, 2219 Bildschirm-Frames geprüft, 86 Bildwechsel, 455 Töne)
- S4_spaet_umdrehen: bis zum Ende (79 s, 0 Verstöße, 2319 Bildschirm-Frames geprüft, 86 Bildwechsel, 643 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (74 s, 0 Verstöße, 2161 Bildschirm-Frames geprüft, 79 Bildwechsel, 557 Töne)
- X1_live_loeschen: bis zum Ende (84 s, 0 Verstöße, 2717 Bildschirm-Frames geprüft, 55 Bildwechsel, 694 Töne)
- X2_augen_zu: bis zum Ende (77 s, 0 Verstöße, 4049 Bildschirm-Frames geprüft, 55 Bildwechsel, 575 Töne)
- X3_umdrehen_hin: bis zum Ende (72 s, 0 Verstöße, 2513 Bildschirm-Frames geprüft, 74 Bildwechsel, 537 Töne)

## Zähler (Hinweise, kein Fehler)
{"B22 K10P": 18, "blinzeln": 10, "B22 SO": 5}

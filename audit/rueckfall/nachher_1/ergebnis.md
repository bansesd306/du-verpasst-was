# Rückfall-Prüfung 28.11.2026 17:05

| Fehler | Ergebnis | Regel | Befund |
|---|---|---|---|
| W01 | 🔴 ROT | Stumm-Menü/-Dialog der Gruppe blitzt bei keinem Chat-Öffnen auf; keine versteckte Handy-Ebene wird durch eine Animation sichtbar | Versteckte Handy-Ebene durch Animation sichtbar: c-menue [A1_flow_zuhause, A2_flow_handyweg, A3_ohneflow_zuhause, A4_fenster_jacke, A6_spaet_heim, B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, B4_frueh_hin, B5_s4_hin, C1_kueche_balkon_mit, C2_gluecklich, C3_balkon_kueche_schaumal, C4_bad_handyweg, C5_umdrehen_bett, C6_doch_bleiben, C7_umdrehen_doch_hin, C8_warten_stecken, C9_warten_drauf, S1_spaet_heim, S2_spaet_bleiben, S3_spaet_tim, S4_spaet_umdrehen, S5_spaet_umdrehen_flow, X2_augen_zu · 23:50 z3966]; Stumm-Menü (.c-menue) sichtbar ohne Stummschalten [A1_flow_zuhause, A2_flow_handyweg, A3_ohneflow_zuhause, A4_fenster_jacke, A6_spaet_heim, B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, B4_frueh_hin, B5_s4_hin, C1_kueche_balkon_mit, C2_gluecklich, C3_balkon_kueche_schaumal, C4_bad_handyweg, C5_umdrehen_bett, C6_doch_bleiben, C7_umdrehen_doch_hin, C8_warten_stecken, C9_warten_drauf, S1_spaet_heim, S2_spaet_bleiben, S3_spaet_tim, S4_spaet_umdrehen, S5_spaet_umdrehen_flow, X2_augen_zu · 23:50 z3966]; Versteckte Handy-Ebene durch Animation sichtbar: c-dialog [A1_flow_zuhause, A2_flow_handyweg, A3_ohneflow_zuhause, A4_fenster_jacke, A5_anruf_hin, A6_spaet_heim, B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, B4_frueh_hin, B5_s4_hin, C1_kueche_balkon_mit, C2_gluecklich, C3_balkon_kueche_schaumal, C4_bad_handyweg, C5_umdrehen_bett, C6_doch_bleiben, C7_umdrehen_doch_hin, C8_warten_stecken, C9_warten_drauf, S1_spaet_heim, S2_spaet_bleiben, S3_spaet_tim, S4_spaet_umdrehen, S5_spaet_umdrehen_flow, X2_augen_zu · 23:50 z3966]; Stumm-Dialog (.c-dialog) sichtbar ohne Stummschalten [A1_flow_zuhause, A2_flow_handyweg, A3_ohneflow_zuhause, A4_fenster_jacke, A5_anruf_hin, A6_spaet_heim, B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, B4_frueh_hin, B5_s4_hin, C1_kueche_balkon_mit, C2_gluecklich, C3_balkon_kueche_schaumal, C4_bad_handyweg, C5_umdrehen_bett, C6_doch_bleiben, C7_umdrehen_doch_hin, C8_warten_stecken, C9_warten_drauf, S1_spaet_heim, S2_spaet_bleiben, S3_spaet_tim, S4_spaet_umdrehen, S5_spaet_umdrehen_flow, X2_augen_zu · 23:50 z3966] |
| W02 | 🟢 GRÜN | Stift-Rückblende: kein Lynn-Nahbild (N38c, N38n, LP6, LP10) – im Skript und beim Spielen | Bildfolge: N38a → N38b → LP2 → N38 → LP11 → LP3 → LP5 → LP7 → LP8 → LP9 → LP4 → LP3 → LP11 → N02 |
| W03 | 🔴 ROT | Tag↔Nacht-Wechsel und Zeitsprünge (≥ 1,5 h) nie als harter Schnitt: Schwarz/Karte dazwischen oder langsame Blende | N02 (nacht, 23:10) → N1 schnitt (nacht) ohne Schwarz, Zeitsprung 1.5 h [B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, X2_augen_zu · 00:40 z3552]; N14zg (balkon, 21:54) → N14  (balkon) ohne Schwarz, Zeitsprung 1.5 h [C8_warten_stecken · 23:25 z2114] |
| W04 | 🟢 GRÜN | Nie dreimal Blinzeln innerhalb 1,5 s | – |
| W05 | 🟢 GRÜN | Lenas Live-Mund wechselt höchstens alle 0,56 s (vorher 0,28 s) | Lenas Live-Mund: 640 ms pro Phase |
| W06 | 🟢 GRÜN | Handy in der Hand → im Bild liegt es nicht noch sichtbar (Bett/Tisch) | – |
| W07 | 🟢 GRÜN | Uhr ab 20:00 oder vor 06:00 → kein Tag-Bild | – |
| W08 | 🔴 ROT | Nie dieselbe Musik doppelt, nie zwei Musikstücke länger als 3 s übereinander | Musik doppelt (gleiche Datei 2×): M1_party.mp3 [A1_flow_zuhause, A4_fenster_jacke, A5_anruf_hin, A6_spaet_heim, B5_s4_hin, C5_umdrehen_bett, S1_spaet_heim, S2_spaet_bleiben, S3_spaet_tim · 23:40 z1158] |
| W09 | 🔴 ROT | Handy stumm → kein Melde-/Vibrationston | Ton trotz stummem Handy: bzzz.mp3 [A1_flow_zuhause, A2_flow_handyweg, A3_ohneflow_zuhause, B1_bleiben_senden, B2_bleiben_loeschen, B3_bleiben_spaeter, B4_frueh_hin, C6_doch_bleiben, S4_spaet_umdrehen, S5_spaet_umdrehen_flow, X2_augen_zu · 00:12 z2909] |
| W10 | 🟢 GRÜN | Akku Montag 06:40 ≥ 95 % (lädt über Nacht) | Akku Mo 06:40 = 100 % |
| W11 | 🟢 GRÜN | Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett | So 09:00 Weg B/Afterparty: erstes Bild SO1a (Schreibtisch) |
| W12 | 🟢 GRÜN | Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle | 21 in der Liste, 21 vergeben, 21 mit Symbol |
| DATEIEN | 🔴 ROT | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 1 Probleme: z1239 Ton buegel hat keine Datei (stumm) |
| H26 | 🔴 ROT | Die Uhr läuft nie rückwärts (23:51 → 23:50) | Uhr rückwärts: 00:20 → 23:25 [C2_gluecklich · 23:25 z2315] |
| H30 | 🔴 ROT | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | nie besucht: S4_LIVE_LOESCHEN [-] |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🔴 ROT | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | HAENGT bei Zeile 358 [X1_live_loeschen] |

## Wege (27)
- A1_flow_zuhause: bis zum Ende (80 s, 14 Verstöße, 2170 Bildschirm-Frames geprüft, 69 Bildwechsel, 570 Töne)
- A2_flow_handyweg: bis zum Ende (78 s, 13 Verstöße, 2091 Bildschirm-Frames geprüft, 69 Bildwechsel, 536 Töne)
- A3_ohneflow_zuhause: bis zum Ende (90 s, 13 Verstöße, 2466 Bildschirm-Frames geprüft, 81 Bildwechsel, 662 Töne)
- A4_fenster_jacke: bis zum Ende (98 s, 12 Verstöße, 2719 Bildschirm-Frames geprüft, 158 Bildwechsel, 638 Töne)
- A5_anruf_hin: bis zum Ende (90 s, 12 Verstöße, 2460 Bildschirm-Frames geprüft, 164 Bildwechsel, 510 Töne)
- A6_spaet_heim: bis zum Ende (77 s, 13 Verstöße, 2156 Bildschirm-Frames geprüft, 85 Bildwechsel, 495 Töne)
- B1_bleiben_senden: bis zum Ende (85 s, 10 Verstöße, 2456 Bildschirm-Frames geprüft, 55 Bildwechsel, 686 Töne)
- B2_bleiben_loeschen: bis zum Ende (86 s, 10 Verstöße, 2464 Bildschirm-Frames geprüft, 57 Bildwechsel, 707 Töne)
- B3_bleiben_spaeter: bis zum Ende (81 s, 14 Verstöße, 2282 Bildschirm-Frames geprüft, 55 Bildwechsel, 576 Töne)
- B4_frueh_hin: bis zum Ende (74 s, 9 Verstöße, 2148 Bildschirm-Frames geprüft, 74 Bildwechsel, 548 Töne)
- B5_s4_hin: bis zum Ende (96 s, 55 Verstöße, 2689 Bildschirm-Frames geprüft, 144 Bildwechsel, 700 Töne)
- C1_kueche_balkon_mit: bis zum Ende (76 s, 8 Verstöße, 2141 Bildschirm-Frames geprüft, 133 Bildwechsel, 334 Töne)
- C2_gluecklich: bis zum Ende (91 s, 13 Verstöße, 2547 Bildschirm-Frames geprüft, 237 Bildwechsel, 376 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (79 s, 8 Verstöße, 1918 Bildschirm-Frames geprüft, 138 Bildwechsel, 330 Töne)
- C4_bad_handyweg: bis zum Ende (88 s, 8 Verstöße, 2173 Bildschirm-Frames geprüft, 191 Bildwechsel, 495 Töne)
- C5_umdrehen_bett: bis zum Ende (104 s, 19 Verstöße, 2550 Bildschirm-Frames geprüft, 216 Bildwechsel, 635 Töne)
- C6_doch_bleiben: bis zum Ende (77 s, 11 Verstöße, 2148 Bildschirm-Frames geprüft, 78 Bildwechsel, 551 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (88 s, 10 Verstöße, 2859 Bildschirm-Frames geprüft, 193 Bildwechsel, 483 Töne)
- C8_warten_stecken: bis zum Ende (76 s, 9 Verstöße, 2009 Bildschirm-Frames geprüft, 156 Bildwechsel, 322 Töne)
- C9_warten_drauf: bis zum Ende (84 s, 10 Verstöße, 2147 Bildschirm-Frames geprüft, 146 Bildwechsel, 485 Töne)
- S1_spaet_heim: bis zum Ende (77 s, 11 Verstöße, 2214 Bildschirm-Frames geprüft, 85 Bildwechsel, 492 Töne)
- S2_spaet_bleiben: bis zum Ende (78 s, 11 Verstöße, 2244 Bildschirm-Frames geprüft, 86 Bildwechsel, 534 Töne)
- S3_spaet_tim: bis zum Ende (76 s, 12 Verstöße, 2176 Bildschirm-Frames geprüft, 86 Bildwechsel, 458 Töne)
- S4_spaet_umdrehen: bis zum Ende (80 s, 13 Verstöße, 2262 Bildschirm-Frames geprüft, 86 Bildwechsel, 651 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (75 s, 11 Verstöße, 2145 Bildschirm-Frames geprüft, 79 Bildwechsel, 565 Töne)
- X1_live_loeschen: HAENGT bei Zeile 358 (28 s, 0 Verstöße, 674 Bildschirm-Frames geprüft, 29 Bildwechsel, 555 Töne)
- X2_augen_zu: bis zum Ende (78 s, 12 Verstöße, 3481 Bildschirm-Frames geprüft, 55 Bildwechsel, 581 Töne)

## Zähler (Hinweise, kein Fehler)
{"blinzeln": 15, "B22 K10P": 17, "B22 SO": 4}

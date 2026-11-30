# Rückfall-Prüfung 30.11.2026 14:33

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
| W09 | 🔴 ROT | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 0×, Chatliste/andere Apps 0× (alle Wege) am Sperrbildschirm kam nie ein Meldeton [-] |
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
- A1_flow_zuhause: bis zum Ende (87 s, 0 Verstöße, 1868 Bildschirm-Frames geprüft, 0 Bildwechsel, 564 Töne)
- A2_flow_handyweg: bis zum Ende (84 s, 0 Verstöße, 1802 Bildschirm-Frames geprüft, 0 Bildwechsel, 532 Töne)
- A3_ohneflow_zuhause: bis zum Ende (95 s, 0 Verstöße, 2087 Bildschirm-Frames geprüft, 0 Bildwechsel, 654 Töne)
- A4_fenster_jacke: bis zum Ende (115 s, 0 Verstöße, 2273 Bildschirm-Frames geprüft, 0 Bildwechsel, 587 Töne)
- A5_anruf_hin: bis zum Ende (110 s, 0 Verstöße, 2175 Bildschirm-Frames geprüft, 0 Bildwechsel, 513 Töne)
- A6_spaet_heim: bis zum Ende (92 s, 0 Verstöße, 1779 Bildschirm-Frames geprüft, 0 Bildwechsel, 498 Töne)
- B1_bleiben_senden: bis zum Ende (93 s, 0 Verstöße, 2126 Bildschirm-Frames geprüft, 0 Bildwechsel, 671 Töne)
- B2_bleiben_loeschen: bis zum Ende (94 s, 0 Verstöße, 2096 Bildschirm-Frames geprüft, 0 Bildwechsel, 692 Töne)
- B3_bleiben_spaeter: bis zum Ende (90 s, 0 Verstöße, 1954 Bildschirm-Frames geprüft, 0 Bildwechsel, 577 Töne)
- B4_frueh_hin: bis zum Ende (82 s, 0 Verstöße, 1853 Bildschirm-Frames geprüft, 0 Bildwechsel, 536 Töne)
- B5_s4_hin: bis zum Ende (103 s, 0 Verstöße, 2331 Bildschirm-Frames geprüft, 0 Bildwechsel, 649 Töne)
- C1_kueche_balkon_mit: bis zum Ende (86 s, 0 Verstöße, 1967 Bildschirm-Frames geprüft, 0 Bildwechsel, 341 Töne)
- C2_gluecklich: bis zum Ende (102 s, 0 Verstöße, 2244 Bildschirm-Frames geprüft, 0 Bildwechsel, 378 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (84 s, 0 Verstöße, 1787 Bildschirm-Frames geprüft, 0 Bildwechsel, 337 Töne)
- C4_bad_handyweg: bis zum Ende (93 s, 0 Verstöße, 2050 Bildschirm-Frames geprüft, 0 Bildwechsel, 497 Töne)
- C5_umdrehen_bett: bis zum Ende (111 s, 0 Verstöße, 2416 Bildschirm-Frames geprüft, 0 Bildwechsel, 633 Töne)
- C6_doch_bleiben: bis zum Ende (83 s, 0 Verstöße, 1973 Bildschirm-Frames geprüft, 0 Bildwechsel, 545 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (99 s, 0 Verstöße, 2036 Bildschirm-Frames geprüft, 0 Bildwechsel, 484 Töne)
- C8_warten_stecken: bis zum Ende (86 s, 0 Verstöße, 1949 Bildschirm-Frames geprüft, 0 Bildwechsel, 329 Töne)
- C9_warten_drauf: bis zum Ende (92 s, 0 Verstöße, 2038 Bildschirm-Frames geprüft, 0 Bildwechsel, 439 Töne)
- S1_spaet_heim: bis zum Ende (87 s, 0 Verstöße, 1937 Bildschirm-Frames geprüft, 0 Bildwechsel, 495 Töne)
- S2_spaet_bleiben: bis zum Ende (86 s, 0 Verstöße, 2053 Bildschirm-Frames geprüft, 0 Bildwechsel, 539 Töne)
- S3_spaet_tim: bis zum Ende (83 s, 0 Verstöße, 1952 Bildschirm-Frames geprüft, 0 Bildwechsel, 465 Töne)
- S4_spaet_umdrehen: bis zum Ende (85 s, 0 Verstöße, 2051 Bildschirm-Frames geprüft, 0 Bildwechsel, 647 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (83 s, 0 Verstöße, 1835 Bildschirm-Frames geprüft, 0 Bildwechsel, 560 Töne)
- X1_live_loeschen: bis zum Ende (93 s, 0 Verstöße, 2126 Bildschirm-Frames geprüft, 0 Bildwechsel, 688 Töne)
- X2_augen_zu: bis zum Ende (85 s, 0 Verstöße, 3060 Bildschirm-Frames geprüft, 0 Bildwechsel, 580 Töne)
- X3_umdrehen_hin: bis zum Ende (81 s, 0 Verstöße, 1872 Bildschirm-Frames geprüft, 0 Bildwechsel, 538 Töne)
- X4_selten_b: bis zum Ende (89 s, 0 Verstöße, 1878 Bildschirm-Frames geprüft, 0 Bildwechsel, 574 Töne)
- X5_selten_c: bis zum Ende (101 s, 0 Verstöße, 2125 Bildschirm-Frames geprüft, 0 Bildwechsel, 379 Töne)

## Zähler (Hinweise, kein Fehler)
{"blinzeln": 14}

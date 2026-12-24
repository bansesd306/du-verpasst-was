# Rückfall-Prüfung 24.12.2026 08:06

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
| W09 | 🟢 GRÜN | Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton | Meldetöne mit Handy in der Hand: Sperrbildschirm 37×, Chatliste/andere Apps 168× (alle Wege) |
| W10 | 🟢 GRÜN | Akku Montag 06:40 ≥ 95 % (lädt über Nacht) | Akku Mo 06:40 = 100 % |
| W11 | 🟢 GRÜN | Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett | So 09:00 Weg B/Afterparty: erstes Bild SO1a (Schreibtisch) |
| W12 | 🟢 GRÜN | Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle | 21 in der Liste, 21 vergeben, 21 mit Symbol |
| G01 | 🟢 GRÜN | Gemini-Prüfung 29.11.: kein @ton! hält das Spiel länger als 5 s an (Badtür 11 s, Gelächter 11 s); kein @bild … sehrlangsam, das vor dem nächsten Schnitt/Sprung keine 5 s stehen darf; „scroll“-Text nie auf dem Sperrbildschirm | 0 Stellen |
| L01 | 🟢 GRÜN | Handy, Tablet und Safari (Sparmodus): jeder Ton, den das Skript oder der Code mit spiele() abspielt, ist höchstens 300 KB groß – größere lädt der Sparmodus nicht vor, sie bleiben dort stumm (24.12.: Treppe, Teller, Aufräumen, Straße) | 54 Einzeltöne geprüft, alle ≤ 300 KB |
| L02 | 🟢 GRÜN | So 09:00 und 12:40 brennt keine Lampe, im Fenster ist überall Tag (⚑ Philip 29.11.: SO1a hatte Lampe an und ein Stück Nacht im Fenster) | SO1a: Lampe -25 gegen Wand, Dach/Himmel 0.48, SO1b: Lampe -30 gegen Wand, Dach/Himmel 0.49 |
| L03 | 🟢 GRÜN | Lern-Flow (Weg A): das Lern-Lied beginnt um 22:20 (L4) und endet erst mit dem Vibrieren um 23:40 (L5); der Partybass bleibt so lange aus (⚑ Philip 30.11.) | L4 startet das Lied: True, L5 Folge Vibrieren→Lied aus→Bass: [9]→[11]→[13] |
| DATEIEN | 🟢 GRÜN | Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer) | 0 Probleme |
| H26 | 🟢 GRÜN | Die Uhr läuft nie rückwärts (23:51 → 23:50) | – |
| H30 | 🟢 GRÜN | Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler | – |
| H05 | 🟢 GRÜN | In Gruppen-Chats bleiben die Haken grau | – |
| H32 | 🟢 GRÜN | Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt) | – |
| H25 | 🟢 GRÜN | Story-Herz ist bei jeder neuen Story wieder leer | – |
| JS | 🟢 GRÜN | Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm | – |

## Wege (30)
- A1_flow_zuhause: bis zum Ende (106 s, 0 Verstöße, 653 Bildschirm-Frames geprüft, 73 Bildwechsel, 566 Töne)
- A2_flow_handyweg: bis zum Ende (99 s, 0 Verstöße, 622 Bildschirm-Frames geprüft, 74 Bildwechsel, 535 Töne)
- A3_ohneflow_zuhause: bis zum Ende (113 s, 0 Verstöße, 717 Bildschirm-Frames geprüft, 83 Bildwechsel, 658 Töne)
- A4_fenster_jacke: bis zum Ende (110 s, 0 Verstöße, 1661 Bildschirm-Frames geprüft, 165 Bildwechsel, 590 Töne)
- A5_anruf_hin: bis zum Ende (105 s, 0 Verstöße, 1440 Bildschirm-Frames geprüft, 176 Bildwechsel, 513 Töne)
- A6_spaet_heim: bis zum Ende (90 s, 0 Verstöße, 1375 Bildschirm-Frames geprüft, 91 Bildwechsel, 498 Töne)
- B1_bleiben_senden: bis zum Ende (89 s, 0 Verstöße, 1824 Bildschirm-Frames geprüft, 62 Bildwechsel, 679 Töne)
- B2_bleiben_loeschen: bis zum Ende (88 s, 0 Verstöße, 1849 Bildschirm-Frames geprüft, 64 Bildwechsel, 696 Töne)
- B3_bleiben_spaeter: bis zum Ende (85 s, 0 Verstöße, 1772 Bildschirm-Frames geprüft, 62 Bildwechsel, 579 Töne)
- B4_frueh_hin: bis zum Ende (79 s, 0 Verstöße, 1634 Bildschirm-Frames geprüft, 78 Bildwechsel, 541 Töne)
- B5_s4_hin: bis zum Ende (99 s, 0 Verstöße, 2008 Bildschirm-Frames geprüft, 156 Bildwechsel, 649 Töne)
- C1_kueche_balkon_mit: bis zum Ende (83 s, 0 Verstöße, 1508 Bildschirm-Frames geprüft, 146 Bildwechsel, 343 Töne)
- C2_gluecklich: bis zum Ende (101 s, 0 Verstöße, 1794 Bildschirm-Frames geprüft, 250 Bildwechsel, 379 Töne)
- C3_balkon_kueche_schaumal: bis zum Ende (84 s, 0 Verstöße, 1474 Bildschirm-Frames geprüft, 153 Bildwechsel, 338 Töne)
- C4_bad_handyweg: bis zum Ende (93 s, 0 Verstöße, 1739 Bildschirm-Frames geprüft, 199 Bildwechsel, 498 Töne)
- C5_umdrehen_bett: bis zum Ende (107 s, 0 Verstöße, 2086 Bildschirm-Frames geprüft, 218 Bildwechsel, 635 Töne)
- C6_doch_bleiben: bis zum Ende (80 s, 0 Verstöße, 1819 Bildschirm-Frames geprüft, 82 Bildwechsel, 549 Töne)
- C7_umdrehen_doch_hin: bis zum Ende (93 s, 0 Verstöße, 1992 Bildschirm-Frames geprüft, 200 Bildwechsel, 484 Töne)
- C8_warten_stecken: bis zum Ende (81 s, 0 Verstöße, 1753 Bildschirm-Frames geprüft, 167 Bildwechsel, 329 Töne)
- C9_warten_drauf: bis zum Ende (88 s, 0 Verstöße, 1861 Bildschirm-Frames geprüft, 155 Bildwechsel, 440 Töne)
- S1_spaet_heim: bis zum Ende (83 s, 0 Verstöße, 1689 Bildschirm-Frames geprüft, 91 Bildwechsel, 497 Töne)
- S2_spaet_bleiben: bis zum Ende (86 s, 0 Verstöße, 1502 Bildschirm-Frames geprüft, 94 Bildwechsel, 540 Töne)
- S3_spaet_tim: bis zum Ende (82 s, 0 Verstöße, 1425 Bildschirm-Frames geprüft, 96 Bildwechsel, 465 Töne)
- S4_spaet_umdrehen: bis zum Ende (86 s, 0 Verstöße, 1560 Bildschirm-Frames geprüft, 90 Bildwechsel, 648 Töne)
- S5_spaet_umdrehen_flow: bis zum Ende (83 s, 0 Verstöße, 1526 Bildschirm-Frames geprüft, 84 Bildwechsel, 560 Töne)
- X1_live_loeschen: bis zum Ende (88 s, 0 Verstöße, 1949 Bildschirm-Frames geprüft, 62 Bildwechsel, 691 Töne)
- X2_augen_zu: bis zum Ende (82 s, 0 Verstöße, 2983 Bildschirm-Frames geprüft, 62 Bildwechsel, 580 Töne)
- X3_umdrehen_hin: bis zum Ende (78 s, 0 Verstöße, 1685 Bildschirm-Frames geprüft, 78 Bildwechsel, 541 Töne)
- X4_selten_b: bis zum Ende (85 s, 0 Verstöße, 1829 Bildschirm-Frames geprüft, 62 Bildwechsel, 577 Töne)
- X5_selten_c: bis zum Ende (96 s, 0 Verstöße, 2036 Bildschirm-Frames geprüft, 250 Bildwechsel, 380 Töne)

## Zähler (Hinweise, kein Fehler)
{"B22 K10P": 38, "blinzeln": 18, "B22 N02D": 5, "B22 SO_ICH": 6, "B22 N02": 6}

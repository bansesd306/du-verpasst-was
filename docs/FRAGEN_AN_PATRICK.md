# Fragen an Patrick (gesammelt, Stand 28.11.2026 abends)

Alles, was nur du entscheiden kannst. Bei jedem Punkt steht, was ich bis zu deiner Antwort eingebaut habe (du kannst es einfach so lassen oder Nein sagen).

1. **Abzeichen: „Hatten wir immer nur 21?“ (W12)** – Ja. Geprüft: 21 Abzeichen stehen in der Liste, alle 21 kommen im Spiel vor, alle 21 haben ein Symbol. Es fehlt keins. Soll das so bleiben?

2. **Bügel-Ton beim Umziehen (Fr, „Ich zieh das Shirt aus …“)** – Der Ton war seit Wochen leer (stumm). Eingebaut: ein leises Stoffrascheln (vorhandener Ton, keine neue Aufnahme). Vorschau: `vorschau/buegel_vorschau_stoffrascheln.mp3` im Projektordner. Okay, oder lieber ein neuer Ton (dafür müsste ich ElevenLabs benutzen, nur mit deinem Okay)?

3. **Laufweg doppelt nach „Umdrehen“ (H32)** – Wer auf dem Weg zur Party umdreht, nach Hause geht und dann doch noch losgeht, bekam „Kalt. Die Luft riecht nach nassem Laub.“ und „Ich hör schon die Musik.“ ein zweites Mal wörtlich. Eingebaut: beim zweiten Mal fallen die beiden Sätze weg (kein neuer Text). Okay so, oder willst du für das zweite Mal eigene Sätze (z. B. „Immer noch kalt.“)?

4. **Nachrichtenton am Sperrbildschirm (W09)** – Deinen Ton „bei jeder Nachricht im Sperrbildschirm“ konnte ich am Rechner nicht genau so nachspielen (dort kam pro Meldung kein eigener Ton). Gefunden und abgestellt habe ich: Wenn er das Handy schon in der Hand hat, hat es bei jeder neuen Nachricht/Meldung trotzdem vibriert bzw. den Meldeton gespielt (auch beim Wegwischen am Samstag, und manchmal noch nach dem Stummschalten). Jetzt: Handy in der Hand = kein Ton pro Nachricht; nur das Vibrieren, das im Skript ausdrücklich steht, bleibt. Bitte im Test genau an der Stelle Fr 22:20 hinhören und sagen, ob noch etwas zu hören ist.

5. **Sa → So Übergang (Weg B, Bett)** – Statt hartem Schnitt jetzt langsames Überblenden (kein Schwarz). Okay, oder lieber kurz schwarz?

6. **Abzeichen-Bildschirm auf dem Handy quer** – Schrift etwa 1,5-mal so groß, Feld breiter (geht jetzt über das Fensterbild). Bild: `vorschau/abzeichen_handy_quer_neu.png`. Gut so?

7. **Neue Bilder nötig? (nur wenn du willst, sonst bleibt es)**
   - B25 Torte/Live: Becher-Hochwerfen sieht komisch aus.
   - B29 Prüfung N25: Lynns Stift liegt noch auf dem Tisch, obwohl sie schreibt.
   - Dafür bräuchte es je ein Gemini-Bild. Sag Bescheid, dann schreibe ich die Aufträge im gewohnten Format.

8. **B03 „riesiges Haus“ (Fr 21:26)** – Alte Rückfrage: Nach der Haustür steht ein Bild/Text mit „riesigem Haus“, das keinen Sinn ergibt. Soll ich das Bild tauschen (welches?) oder bleibt es?

## Antworten Philip (28.11., 20:40)
1. 21 Abzeichen: okay. 2. Stoffrascheln: okay. 3. Laufweg ohne Wiederholung: okay. 5. Sa→So Überblenden: okay. 6. Abzeichen-Feld: okay.
4. Ton wie WhatsApp: Sperrbildschirm, Chatliste und andere Apps (Insta …) → Meldeton; im offenen Chat → kein Ton; stumm → nie. **Umgesetzt** (`phone.js meldeBzzz`, Regel W09 neu).
7. Gemini-Aufträge geschickt (N25S Stift in der Hand, LIVE2b Becher halb oben) – warten auf Bilder.
8. B03: Haus größer ist okay; Problem war, dass im zweiten Bild die Autos vorn gleich standen. **Umgesetzt:** N11 = Ausschnitt aus HAUS_WEIT (`proc/v93_haus.py`), Beweis `audit/fehler/B03_vorher|_nachher`.

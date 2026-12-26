// =====================================================================
//  PROBE (24.12.): Vorschläge und Ideen zum Ausprobieren, jeder mit eigenem Schalter.
//  Das Spiel selbst bleibt, wie es ist: Ist ein Schalter aus, läuft genau der alte Code.
//  Alle Stellen in den anderen Dateien, die davon abhängen, fragen Probe.an('…') und sind mit „PROBE“ markiert.
//  Adresse: ?probe=aus (alles aus), ?probe=name,regen (nur diese), ohne Angabe: gespeicherte Wahl, sonst alles an.
// =====================================================================
const Probe = (() => {
  const SPEICHER = 'duverpasstwas_probe';
  // k = Kürzel, art, t = Titel, i = was sich ändert, rat = 1: würde ich nehmen (sonst Geschmackssache), los = Vorführung in probe_menue.js (meist eine kurze Szene PROBE_… am Ende von story.txt)
  const LISTE = [
    { k: 'regen', rat: 1, art: 'Vorschlag', t: 'Sonntagsregen', i: 'Am Sonntag hört man Regen, aber vor dem Fenster schien die Sonne. Jetzt regnet es auch im Bild, mit Tropfen auf der Scheibe.', los: 'regen' },
    { k: 'name', rat: 1, art: 'Vorschlag', t: 'Name mittig im Schwarz', i: 'Spricht jemand im schwarzen Bild, steht der Name über dem Satz in der Mitte statt links.', los: 'name' },
    { k: 'weich', rat: 1, art: 'Vorschlag', t: 'Zwei weiche Schnitte', i: 'Zweimal sprang das Bild hart um, ohne dass etwas passiert: am offenen Fenster und bei Mia auf der Tanzfläche. Beide blenden jetzt kurz über.', los: 'schnitt' },
    { k: 'mund', rat: 1, art: 'Vorschlag', t: 'Lynns Mund in allen Bildern', i: 'In 13 Bildern blieb Lynns Mund zu, obwohl sie redet, zum Beispiel beim Stift im Hörsaal und bei der Geschichte ihrer Schwester. Jetzt ist er auch da leicht offen. Beim Laserpointer stand er dauernd offen, jetzt geht er zu, wenn du redest. Dazu drei Bilder von Mia.', los: 'mund' },
    { k: 'blinzeln', rat: 1, art: 'Vorschlag', t: 'Blinzeln in zwölf Bildern mehr', i: 'Mia flirtet fast eine halbe Minute, ohne ein Mal zu blinzeln. Auch Lynn schaut in sechs Bildern starr. Beide blinzeln jetzt überall gleich.', los: 'blinzeln' },
    { k: 'zittern', rat: 1, art: 'Vorschlag', t: 'Handy ruckelt beim Vibrieren', i: 'Das Wackeln war eingebaut, wurde aber von einer anderen Bewegung überdeckt.', los: 'zittern' },
    { k: 'blitzhinweis', rat: 1, art: 'Vorschlag', t: 'Hinweis auf Lichtblitze', i: 'Eine Zeile mehr auf der ersten Seite: „Eine Partyszene enthält Lichtblitze.“', los: 'vorspann' },
    { k: 'rascheln', art: 'Vorschlag', t: 'Rascheln statt Schritte', i: 'Wenn er am Schreibtisch wegnickt und hochschreckt, war ein Schritt zu hören. Jetzt raschelt Stoff.', los: 'wegnicken' },
    { k: 'zurueck', rat: 1, art: 'Vorschlag', t: 'Zurück-Taste am Handy', i: 'Wer im Spiel die Zurück-Taste drückt oder zurückwischt, war sofort draußen. Jetzt schließt es erst das Handy im Spiel, den Verlauf oder die Seite im Menü. Mitten in der Szene fragt es nach: „Noch mal zurück beendet das Spiel.“', los: null },
    { k: 'aufhoeren', rat: 1, art: 'Vorschlag', t: 'Aufhören ist erlaubt', i: 'Mitten im Spiel kam man nur durch Neuladen ins Hauptmenü. Jetzt steht oben im Verlauf (die drei Striche) „Aufhören“. Das Spiel hält dich nicht fest: „Klar. Leg’s weg. Du verpasst nichts. Später geht es weiter ab Samstag.“ Im Menü steht dann „Weiter: Samstag“.', los: 'aufhoeren' },
    { k: 'schnellstart', rat: 1, art: 'Vorschlag', t: 'Schneller starten', i: 'Der Ladebildschirm wartet nur noch auf den Anfang der Geschichte. Der Rest lädt beim Spielen.', los: 'vorspann' },
    { k: 'eilig', rat: 1, art: 'Vorschlag', t: 'Tippen holt die nächste Nachricht', i: 'Samstag läuft der Gruppenchat bis zu 100 Sekunden von selbst, und Tippen hat nichts bewirkt. Jetzt holt jeder Tipp die nächste Nachricht sofort, unten rechts steht dafür der Pfeil aus WhatsApp. Wer nicht tippt, sieht alles wie bisher. Bei Lynn bleibt das Warten, da gehört es zur Geschichte.', los: 'eilig' },
    { k: 'texte', rat: 1, art: 'Vorschlag', t: 'Drei Textstellen', i: '„Schuldrecht AT“ heißt „Schuldrecht BT“ (gelernt wird Delikt und Bereicherung), „ca. 20 Minuten“ heißt „ca. 30 Minuten“ (gemessen 24 bis 39), „Nach vorne gehen“ und „Umdrehen“ bekommen einen Punkt.', los: 'vorspann' },
    { k: 'folgen', rat: 1, art: 'Vorschlag', t: 'Was auf dem Spiel steht', i: 'Nach „Alles hängt an Montag.“ zwei Sätze: „Klappt’s wieder nicht, war’s das.“ „Dann darf ich das nirgends mehr studieren.“ So wiegt jeder Griff zum Handy schwerer.', los: 'folgen' },
    { k: 'kreis', rat: 1, art: 'Vorschlag', t: '„Freitag konnt ich das noch.“', i: 'Wer sonntags Deliktsrecht durchstreicht („Kommt eh nicht dran.“), bekommt montags genau das. Im Prolog konnte er es. Das Spiel sagt es bisher nicht, hier merkt er es in drei Sätzen.', los: 'kreis' },
    { k: 'nachhall', art: 'Vorschlag', t: 'Drei kleine Nachklänge', i: 'Bei Tim steht Lynn erst noch neben dir, wenn du ihr zugesagt hast. Nach dem Scrollen im Bett kommt Sophie heim und dein „Ich lern.“ zurück. Bei Lenas Fotos am Sonntag: „Auf keinem bin ich.“', los: 'nachhall' },
    { k: 'feed', rat: 1, art: 'Vorschlag', t: 'Nur echte Posts im Feed', i: 'Sieben Beiträge im Insta-Feed sind selbst gebaut. Ohne sie bleiben deine elf Screenshots und Videos und die Bilder von der Party.', los: 'feed' },
    { k: 'live', rat: 1, art: 'Vorschlag', t: 'Erfundener Name im Livestream', i: '„drachenlordofficial“ ist eine echte Person, die gemobbt wurde. Hier heißt der Kanal „marv.zockt.nachts“.', los: 'live' },
    { k: 'abspann', rat: 1, art: 'Vorschlag', t: 'Perchance aus dem Abspann', i: 'Im Spiel ist kein Bild in dem Format, das Perchance ausgibt. Solche Bilder gibt es nur bei den frühen Figurenbögen.', los: 'abspann' },
    { k: 'leicht', rat: 1, art: 'Vorschlag', t: 'Musik halb so groß', i: 'Sechs Musikstücke sind als 128-kbit-Dateien gespeichert statt als 256: 9,5 statt 18,9 MB, gleich laut, gleiche Schleifen. Hilft allen, die unterwegs mit mobilen Daten spielen.', los: null },
    { k: 'linkbild', rat: 1, art: 'Vorschlag', t: 'Vorschau beim Teilen', i: 'Wer den Link in WhatsApp verschickt, sieht dieses Bild und einen Satz dazu, statt nur nackten Text. Wirkt nur auf der öffentlichen Seite.', los: null, bild: 'app/vorschau.jpg' },
    { k: 'tiefe', rat: 1, art: 'Idee', t: 'Bilder mit echter Tiefe', i: 'Die gemalten Bilder sind nicht mehr flach: Lynn steht vor dem Geländer, dahinter die Stadt, und jede Ebene bewegt sich für sich. Die Kamera fährt langsam, und wenn du das Handy neigst, schaust du ein Stück um die Figuren herum. Alle 173 Szenenbilder.', los: 'tiefe' },
    { k: 'breit', rat: 1, art: 'Vorschlag', t: 'Ränder statt schwarzer Streifen', i: 'Alles bleibt genau so groß und genau da, wo es war. Nur die schwarzen Streifen links und rechts sind weg: Dort gehen Farbe und Muster des Bilds weich weiter, zum Rand hin dunkler.', los: 'breit' },
    { k: 'hinein', rat: 1, art: 'Idee', t: 'Vom Foto in die Szene', i: 'Dreimal wird aus einem Bild auf dem Handy eine Szene: bei Lynn ganz am Anfang, bei Lenas Story und bei Tims Wohnzimmer. Das Foto löst sich aus dem Handy, wächst auf und du bist drin, ohne Schnitt.', los: 'hinein' },
    { k: 'selbst', rat: 1, art: 'Idee', t: 'Du tippst selbst', i: 'Drei Nachrichten schreibst du mit dem eigenen Daumen. Jeder Tipp setzt die nächsten Buchstaben, die nächste Taste leuchtet: freitags deine Absage an Jonas, sonntags „lern grad“. Und samstags die Nachricht an Lynn: Du tippst sie, drückst auf Senden, und sie geht nicht raus. Dann löschst du sie selbst wieder, Tipp für Tipp. Wer nichts tut, dem schreibt es sich von allein.', los: 'selbst' },
    { k: 'tanzen', rat: 1, art: 'Idee', t: 'Mittanzen heißt mittanzen', i: 'Wer bei Mias Lied „Mittanzen.“ wählt, tanzt mit dem Daumen: Ringe laufen im Takt auf einen Punkt zu, und jeder Tipp ist ein Schritt. Triffst du den Takt, wird das Licht jedes Mal kräftiger. Tanzt du daneben, wackelt es. Nach sieben Sekunden kommt der Refrain, und die Lichtshow läuft wie bisher. Wer nicht tippt, verpasst nichts.', los: 'tanzen' },
    { k: 'hinlegen', rat: 1, art: 'Idee', t: 'Leg deins auch hin', i: 'Sonntagabend lässt er das Handy liegen. Dann steht da: „Leg deins auch hin.“ Das Spiel merkt, wenn dein echtes Handy mit dem Display nach unten auf dem Tisch liegt, und dann brummt es wirklich, viermal, und du siehst nicht, wer es ist. Nach zwanzig Sekunden klingelt es. Schaust du vorher nach, sagt es dir, wofür. Nur am Handy, am Laptop fehlt die Stelle einfach. iPhones fragen vorher einmal um Erlaubnis, und das Brummen hört man dort nur. „Lieber nicht“ überspringt sie.', los: 'hinlegen' },
    { k: 'tuerlicht', rat: 1, art: 'Idee', t: 'Licht unter der Tür', i: 'Zu Hause liegt man lange im Bett und schaut auf die Zimmertür. Jetzt brennt darunter Licht, solange Sophie da ist. Klopft sie, siehst du ihre Füße im Lichtspalt. Sagst du „Ich lern.“, gehen sie weg, und das Licht geht aus. Nachts kommt sie heim und bleibt kurz vor deiner Tür stehen. „Ich stell mich schlafend.“', los: 'tuerlicht' },
    { k: 'einstellungen', mit: 'lesen', rat: 1, art: 'Idee', t: 'Einstellungen', i: 'Aus „Lesen und Hören“ wird ein Fenster mit allem, was wirklich wichtig ist: Musik, Geräusche und Vibration einzeln leiser oder aus, der Text geht auf Wunsch von selbst weiter, das Bild wackelt nicht mit. Im Menü lässt sich dort auch der ganze Fortschritt löschen.', los: 'lesen' },
    { k: 'spielstand', mit: 'lesen', rat: 1, art: 'Idee', t: 'Spielstände', i: 'Im Verlauf (die drei Striche) steht „Speichern“: acht Plätze, an jeder Stelle im Spiel. Laden geht im Menü unter „Spielstände“. Dazu sichert das Spiel von selbst. „Weiter“ im Menü geht genau da weiter, wo du aufgehört hast, nicht mehr am Anfang des Kapitels. Die Stände bleiben, auch wenn die App eine neue Fassung bekommt.', los: 'spielstand' },
    { k: 'ueberlauf', rat: 1, art: 'Idee', t: 'Es passt nicht mehr aufs Handy', i: 'Freitag, 22:45, im Bett: Alle schreiben gleichzeitig. Bisher lösten sich die Meldungen oben im Handy ab. Jetzt fliegen sie heraus und legen sich über den ganzen Bildschirm, immer schneller. Dass Lynn nach dir gefragt hat, liegt kurz frei, dann wird es zugedeckt. Bis alles schwarz und still ist.', los: 'ueberlauf' },
    { k: 'buch', rat: 1, art: 'Idee', t: 'Das Buch füllt sich', i: 'Was er lernt, sieht man im Buch auf dem Schreibtisch: Zeilen werden angestrichen, Haken und Notizen kommen dazu, in Lila, mit Lynns Stift. Wer viel lernt, hat am Sonntag ein volles Buch. Im Flow wird um das Buch herum alles dunkel, auch das Handy, bis es vibriert.', los: 'buch' },
    { k: 'dran', rat: 1, art: 'Idee', t: 'Jetzt bist du dran', i: 'In der Prüfung am Montag sind die fünf Zeilen zu § 823 leer, und du legst die Punkte selbst in die richtige Reihenfolge. Wer Freitag gelernt hat, hat sie gesehen. Wer am Handy war, muss raten, genau wie er. Auf den Handy-Wegen vibriert es mittendrin in seiner Einbildung: Alles ist wieder weg, und du fängst von vorne an. Am Ergebnis ändert es nichts.', los: 'dran' },
    { k: 'englisch', rat: 1, art: 'Idee', t: 'Auf Englisch', i: 'Im Menü steht unten „English“. Damit läuft das ganze Spiel auf Englisch: Erzähltext, Gespräche, Chats, Menü und Endseiten. Auf Deutsch ändert sich nichts. So können es auch Leute spielen, die kein Deutsch können. Die Übersetzung ist ein Entwurf von mir, auch Lynns Bettmonolog. Echte Memes und Stimmen bleiben deutsch.', los: 'englisch' },
    { k: 'saal', rat: 1, art: 'Idee', t: 'Der Saal leert sich', i: 'Drei Stunden Prüfung in zehn Sekunden: Die Uhr an der Wand rast, einer nach dem anderen gibt ab und ist weg. Am Ende sitzt du fast allein da. Bisher lief nur die Uhr oben rechts, dann war der Raum auf einmal leer.', los: 'saal' },
    { k: 'suche', rat: 1, art: 'Idee', t: 'Bin ich drauf?', i: 'Nach der Party zieht er die drei Fotos aus der Gruppe groß und sucht sich, Gesicht für Gesicht, immer schneller. Auf dem Sofafoto bleibt er bei Lynn hängen und rutscht weiter: Neben ihr ist ein Platz frei. Dann erst: „Ich bin auf keinem Foto.“', los: 'suche' },
    { k: 'chatlog', rat: 1, art: 'Idee', t: 'Der Verlauf als Chat', i: 'Der Verlauf (Knopf oben links) war eine einfache Textliste. Jetzt sieht dein Wochenende aus wie ein Gruppenchat: Was er sagt, steht rechts. Was er nur denkt, bleibt ein Entwurf. Und was du bei einer Wahl nicht genommen hast, steht da als „Du hast diese Nachricht gelöscht.“ Antippen zeigt, was es gewesen wäre.', los: 'chatlog' },
    { k: 'flur', rat: 1, art: 'Idee', t: 'Was die anderen können', i: 'Montag, 08:40, vor der Prüfung: Aus den Heften der anderen steigen Stichworte in die Luft, jedes in einer anderen Handschrift. Was er gelernt hat, bekommt einen lila Haken und löst sich auf. Was ihm fehlt, bleibt hängen und kommt näher. Man sieht also, wie der Sonntag war. Bei „Bitte reinkommen“ fällt alles herunter.', los: 'flur' },
    { k: 'hinterdir', rat: 1, art: 'Idee', t: 'Hinter dir', i: 'Auf Tims Feier scrollt er durch Insta, und hinter ihm lachen alle über irgendwas. Bisher sah man nur den Feed. Jetzt geht das Display aus, und im schwarzen Glas spiegelt sich, was hinter ihm passiert. Er müsste sich nur umdrehen. Dein Tipp macht das Display wieder an. Neigst du dein Handy, bewegt sich das Spiegelbild mit.', los: 'hinterdir' },
    { k: 'endlos', rat: 1, art: 'Idee', t: 'Es hört nicht auf', i: 'Nach der Party, im Bett: Wer „Weiterscrollen.“ wählt, scrollt wirklich selbst. Jeder Wisch ist ein Beitrag und kostet ein bis drei Minuten, oben läuft die Uhr mit. Irgendwann steht da „Du bist auf dem neuesten Stand“, wie in der echten App, und darunter geht es einfach weiter. Die Geschichte läuft erst weiter, wenn du das Handy weglegst. Die Gedanken dazu sind Entwürfe.', los: 'endlos' },
    { k: 'nachbild', rat: 1, art: 'Idee', t: 'Es brennt sich ein', i: 'Legt er nachts im dunklen Zimmer das Handy weg, sieht er es noch: Das helle Display bleibt ein paar Sekunden auf der Netzhaut, erst grünlich, dann violett, und springt mit dem Blick mit. Man kann die Uhrzeit noch lesen. Das Handy ist weg, aber es ist noch da.', los: 'nachbild' },
    { k: 'spalt', rat: 1, art: 'Idee', t: 'Unter der Badtür', i: 'Im Bad, als draußen der Feuerlöscher losgeht: Bisher steht das Bild 15 Sekunden still, man hört nur zu. Jetzt wird das Bad dunkel, hell bleibt nur der Spalt unter der Tür: Füße rennen vorbei, Löschnebel kriecht über die Fliesen, draußen hüpfen welche vor Lachen. Alles passiert, und du siehst zwei Zentimeter davon.', los: 'spalt' },
    { k: 'beide', rat: 1, art: 'Idee', t: 'An beiden Orten', i: 'Im Bad, „Schauen, wer gerade wo ist“: Bei „Kann ich nicht einfach an beiden Orten sein?“ teilt sich der Bildschirm. Links Tims Wohnzimmer, rechts die Party hier, beide ziehen immer stärker. Dazwischen ein schmaler Streifen Bad. Dann rutschen beide weg, und er sitzt noch da.', los: 'beide' },
    { k: 'daneben', rat: 1, art: 'Idee', t: 'Daneben', i: 'Balkon, „Nur kurz schauen“: Das Bild rückt zur Seite, Lynn steht neben dem Handy. Er schaut auf die Wettermeldung, und daneben hört sie auf zu lächeln, dreht sich um und geht hinter dem Handy vorbei. Erst wenn er es weglegt, sieht er den leeren Balkon. Bisher geht sie erst, wenn das Handy schon weg ist. Und immer, wenn du im Gespräch mit ihr selbst aufs Handy drückst, merkt sie es: Erst schaut sie runter, dann weg.', los: 'daneben' },
    { k: 'gehen', rat: 1, art: 'Idee', t: 'Du gehst selbst', i: 'Der Weg zur Party war viermal „Nach vorne gehen“ und dazwischen ein stehendes Bild. Jetzt hältst du den Finger aufs Bild und gehst: Bäume und Autos ziehen vorbei, das Haus kommt näher, jeder Schritt ist zu hören, und die Musik wird mit jedem Meter klarer. Lässt du los, bleibst du stehen, und „Umdrehen“ wartet. Einmal tippen ist ein Schritt. Am Laptop geht es mit der Leertaste.', los: 'gehen' },
    { k: 'kraft', rat: 1, art: 'Idee', t: 'Weglegen kostet Kraft', i: 'Legst du nachts das Handy weg, ziehst du es selbst nach unten aus dem Bild. Es zieht zurück wie ein Gummiband, und je mehr du am Wochenende draufgeschaut hast, desto fester. In der Nacht vor der Prüfung ist es zweimal fast weg, rutscht wieder hoch, und die Uhr springt: 02:20, 03:04. Wer nur tippt, ruckt daran, wer nichts tut, dem rutscht es von allein weg.', los: 'kraft' },
    { k: 'schon', rat: 1, art: 'Idee', t: 'Das hattest du schon', i: 'Ab dem zweiten Durchgang haben Antworten, die du schon einmal genommen hast, zwei blaue Haken, wie eine gelesene Nachricht. So siehst du sofort, was du noch nicht kennst. Beim ersten Mal steht kurz dabei, was die Haken heißen.', los: 'schon' },
    { k: 'groesser', rat: 1, art: 'Idee', t: 'Eine Antwort war immer größer', i: 'Immer wenn es bei einer Frage ums Handy geht, ist die Handy-Antwort ein kleines Stück größer als die andere. Erst 5 %, am Ende 17 %. Gesagt wird nichts. Nach der Bilanz steht die letzte Frage noch mal da: „Fällt dir was auf?“ Dann verrät das Spiel den Trick und zählt, wie oft du sie genommen hast. So machen es Apps auch, mit dem großen „Akzeptieren“ und dem kleinen „Ablehnen“. Das passiert nur einmal: Beim nächsten Durchgang sind alle Antworten gleich groß.', los: 'groesser' },
    { k: 'herz', rat: 1, art: 'Idee', t: 'Das Herz in der Hand', i: 'Zweimal hört man im Spiel sein Herz: nachts vor Lynns Chat und in der Nacht vor der Prüfung. Jetzt spürst du es auch, das echte Handy klopft leise mit, und das Bild pocht im selben Takt. Es ist derselbe Motor, der sonst die Nachrichten meldet. Am iPhone und Laptop bleibt nur das Bild.', los: 'herz' },
    { k: 'zimmer', rat: 1, art: 'Idee', t: 'Das Zimmer merkt sich alles', i: 'Das Zimmer im Hauptmenü füllt sich mit dem, was du erlebt hast. Für jedes Ende hängt ein Foto an der Wand, und ein neues entwickelt sich langsam vor deinen Augen. Fehlende Enden bleiben schwarz. Auf dem Block liegt Lynns Stift, auf dem Fensterbrett steht ein Becher von der Party, zwei, wenn du auf dem Balkon geblieben bist. Und nach dem Ende mit Jonas liegt der Pizzakarton unterm Tisch.', los: 'zimmer' },
    { k: 'album', rat: 1, art: 'Idee', t: 'Die Fotowand', i: 'Alle Szenenbilder hängen als kleine Fotos an Leinen, in der Reihenfolge der Geschichte. Was du gesehen hast, ist zu sehen, alles andere bleibt schwarz: „43 von 82 Bildern. Den Rest hast du verpasst.“ Die Wand lässt sich ziehen, die Fotos schwingen mit. Antippen macht ein Bild groß, ohne Text und Knöpfe davor. Zu finden nach dem ersten Ende bei den Abzeichen und über die Fotos im Zimmer. Das Spiel merkt sich die Bilder ab jetzt, dein alter Stand fängt also schwarz an.', los: 'album' },
    { k: 'licht', rat: 1, art: 'Idee', t: 'Text im Licht des Bildes', i: 'Der Rand um Textkasten und Antworten nimmt die Farben an, die gerade im Bild sind: am Schreibtisch warm von der Lampe, auf der Party pink und blau, auf dem Balkon wie die Stadt. Wechselt das Bild, wandern die Farben weich mit. Läuft Partymusik, pulsiert der Rand mit dem Bass.', los: 'licht' },
    { k: 'doppelpunkt', rat: 1, art: 'Idee', t: 'Der Doppelpunkt blinkt schon', i: 'Nach „Spielen“ läuft der Song erst gut fünf Sekunden allein, und der Bildschirm ist leer. Mit stummem Handy sieht das aus, als hinge das Spiel. Jetzt blinkt dort schon der Doppelpunkt der Uhr, dann kommen die Zahlen um ihn herum dazu.', los: 'doppelpunkt' },
    { k: 'uhrwerk', rat: 1, art: 'Idee', t: 'Die Zeit läuft sichtbar weg', i: 'Auf den Kapitelkarten rollt die Uhr vom letzten Zeitpunkt zum neuen, „Noch … Stunden“ läuft mit. Darunter liegt das ganze Wochenende als Leiste, und der Rest bis zur Prüfung wird jedes Mal kürzer.', los: 'uhrwerk' },
    { k: 'zerfall', rat: 1, art: 'Idee', t: 'Was du nicht nimmst, zerfällt', i: 'Bei jeder Entscheidung leuchtet deine Antwort kurz auf. Die anderen zerfallen in Buchstaben und fallen aus dem Bild. Man sieht, was man gerade verpasst.', los: 'zerfall' },
    { k: 'textspiel', rat: 1, art: 'Idee', t: 'Text, der mitspielt', i: 'Großgeschriebenes wird laut, laaange Wörter schwingen, Gedanken tauchen auf, statt getippt zu werden. Außerdem springt beim Tippen kein Wort mehr in die nächste Zeile.', los: 'textspiel' },
    { k: 'spuren', rat: 1, art: 'Idee', t: 'Deine Fingerabdrücke', i: 'Ganz am Ende geht das Display aus. Ein Licht wandert darüber, und auf dem schwarzen Glas liegen alle deine Fingerabdrücke, genau dort, wo du im Spiel getippt hast. „412 Fingerabdrücke. Alle von dir.“ Bleibt auf deinem Gerät, nichts wird verschickt.', los: 'spuren' },
    { k: 'hochkant', rat: 1, art: 'Idee', t: 'Dein Handy ist sein Handy', i: 'Schaut er im Spiel auf sein Handy und du drehst deins hochkant, füllt sein Display deinen ganzen Bildschirm. Du liest Jonas’ Nachricht, als hätte er dir geschrieben, und antwortest mit dem Daumen. Das Zimmer ist weg. Drehst du zurück, sitzt du wieder am Schreibtisch.', los: 'hochkant' },
    { k: 'nurdu', rat: 1, art: 'Idee', t: 'Am Schluss bleibst nur du', i: 'Der Titel am Ende verliert zwei Wörter. „Verpasst was“ geht aus, nur „Du“ bleibt stehen, und alles andere ist ganz schwarz. Ein schwarzes Handy ist ein Spiegel: Um das Wort herum siehst du dein eigenes Gesicht. Dann geht auch das aus.', los: 'nurdu' },
    { k: 'tuerauf', rat: 1, art: 'Idee', t: 'Die Balkontür geht auf', i: '„Lynn! Wir gehen!“ ruft Tim, und bisher hörte man dazu keine Tür. Jetzt geht sie auf: Die Musik ist auf einmal klar da, buntes Licht fällt auf Lynn und das Geländer, und Tims Schatten zieht über sie. „Geht schon mal.“ Tür zu. Dunkel, dumpf, ihr zwei. Dasselbe Licht hast du im Rücken, wenn du auf den Balkon kommst, und es ist das Letzte, was du siehst, wenn sie ohne dich reingeht.', los: 'tuerauf' },
    { k: 'schein', rat: 1, art: 'Idee', t: 'Das Display ist die Lampe', i: 'Im dunklen Zimmer beleuchtet das Handy jetzt wirklich den Raum: Was auf dem Display läuft, liegt als Licht auf Wand, Tisch und Bett. Eine Party-Story zuckt bunt durchs Zimmer, ein helles Foto macht es hell, ein Chat fast nichts. Legst du das Handy weg, ist es wieder dunkel.', los: 'schein' },
    { k: 'sog', rat: 1, art: 'Idee', t: 'Das Handy zieht dich rein', i: 'Je länger eine Story oder der Feed offen ist, desto dunkler und dumpfer wird der Raum um das Handy. Legst du es weg, ist sofort alles wieder da: Licht, Regen, Stimmen.', los: 'sog' },
    { k: 'band', rat: 1, art: 'Idee', t: '„Nochmal“ spult zurück', i: 'Wer am Ende „Nochmal“ drückt, sieht das eigene Wochenende rückwärts: alle Bilder, durch die man gegangen ist, und die Uhr dreht sich von Montag auf Freitag 20:04. Dann ist man wieder am Anfang. Antippen überspringt.', los: 'band' },
    { k: 'ganzda', rat: 1, art: 'Idee', t: 'Nur noch Lynn', i: 'Wer auf dem Balkon bei Lynn bleibt, dem gehen nach ein paar Sätzen Uhr und Knöpfe aus. Übrig bleibt nur sie. Bis es vibriert, dann ist alles sofort wieder da. Oben hintippen holt die Knöpfe zurück.', los: 'ganzda' },
    { k: 'glanz', rat: 1, art: 'Idee', t: 'Abzeichen glänzen', i: 'Neigst du das Handy, läuft ein Lichtstreifen über deine Abzeichen, wie bei einer Glitzerkarte. Am Laptop folgt er der Maus.', los: 'glanz' },
    { k: 'uhrzeit', rat: 1, art: 'Idee', t: 'Echte Uhrzeit am Ende', i: 'Nach der Bilanz steht da, wie spät es wirklich ist und wie lange du gespielt hast.', los: 'uhrzeit' },
    { k: 'bescheid', mit: 'uhrzeit', rat: 1, art: 'Idee', t: '„Sag mir Bescheid.“', i: 'Nach der echten Uhrzeit fragt das Spiel: „Was hast du verpasst?“ Du antwortest „Nichts.“ oder „Sag mir Bescheid.“ Wer Bescheid will, erlaubt echte Meldungen. Legst du das Spiel dann weg, vibriert nach einer Minute dein Handy: „Du verpasst was.“ Darunter: „Nein. Tust du nicht. Leg wieder weg.“ Das passiert genau einmal, und es wird nichts verschickt. Echt geht es nur auf der öffentlichen Seite, hier und am iPhone kommt die Meldung im Spiel.', los: 'bescheid' },
    { k: 'handyzeit', mit: 'uhrzeit', rat: 1, art: 'Idee', t: 'Wie viel davon am Handy', i: 'Das Spiel misst, wie lange das Handy im Spiel offen war. Nach der echten Uhrzeit steht dann: „Du hast 34 Minuten hier verbracht. Davon 13 an einem Handy, das es nicht gibt.“', los: 'uhrzeit' },
    { k: 'strom', mit: 'uhrzeit', rat: 1, art: 'Idee', t: '„Und 9 % von deinem echten Akku.“', i: 'Unter der echten Uhrzeit am Ende steht auch, was der Durchgang dein Handy an Akku gekostet hat. Nur auf Android und in Chrome, nur wenn es nicht am Kabel hing. Die Zahl bleibt auf dem Gerät.', los: 'uhrzeit' },
    { k: 'woanders', art: 'Idee', t: 'Warst du kurz woanders?', i: 'Das Spiel merkt, wenn man mittendrin eine andere App öffnet, und fragt beim Zurückkommen: „Und? Was verpasst?“ Höchstens zweimal, nie auf dem Balkon oder im Bettmonolog. Am Ende steht, wie oft es war. Am Laptop zählt außerdem oben im Tab die Zahl hoch, solange du weg bist: „(3) Du verpasst was.“ Das bleibt auf dem Gerät.', los: 'woanders' },
    { k: 'hinter', rat: 1, art: 'Idee', t: 'Hinter der Geschichte', i: 'Neuer Punkt im Menü, sobald du ein Ende gesehen hast: Szenen aus dem Spiel, was die Forschung dazu sagt, vier Fragen an dich und fünf zum Weiterreden.', los: 'hinter' },
    { k: 'vorspulen', rat: 1, art: 'Idee', t: 'Gelesenes vorspulen', i: 'Ab dem zweiten Durchgang: ein Knopf ▶▶ neben dem Handy-Knopf. Er spult nur, was man schon kennt, und hält bei jeder Entscheidung und bei allem Neuen von selbst an.', los: 'vorspulen' },
    { k: 'fenster', rat: 1, art: 'Idee', t: 'Was du verpasst hast', i: 'Neuer Menüpunkt nach dem ersten Ende: ein Haus bei Nacht mit 24 Fenstern. Wo du warst, brennt Licht. Dunkle Fenster geben einen kleinen Hinweis, wie man hinkommt.', los: 'haus' },
    { k: 'abhier', mit: 'fenster', rat: 1, art: 'Idee', t: 'Noch mal ab hier', i: 'Gehört zum Haus darüber: Wer ein dunkles Fenster antippt, kann von dem Kapitel aus weiterspielen, von dem man dort hinkommt, statt noch mal ganz vorne anzufangen. Auf dem Knopf steht klein „geht nur im Spiel“.', los: 'haus' },
    { k: 'zugleich', rat: 1, art: 'Idee', t: 'Zur selben Zeit', i: 'Im Haus gibt es einen Knopf „Zur selben Zeit“: der Freitagabend als Regler. Auf der einen Seite laufen deine eigenen Bilder, auf der anderen das, was du nicht gesehen hast. Unten leuchtet auf, wer gerade aufs Handy schaut. Beim Geburtstagslied sind es drei.', los: 'zugleich' },
    { k: 'alle', rat: 1, art: 'Idee', t: 'Der Freitag von allen', i: 'Für Seminar, Klasse oder Freunde: Jeder Durchgang ergibt am Ende einen Code aus zehn Zeichen. Einer fügt alle Codes ein, und der Abend läuft noch einmal ab, mit allen gleichzeitig. Jeder ist ein Lichtpunkt, zu Hause, unterwegs, bei Lena, auf dem Balkon oder bei Tim. Wer am Handy ist, leuchtet blau. Im Code steht kein Name, und es braucht keinen Server. Zu finden bei „Hinter der Geschichte“ unter „Zum Weiterreden“ und am Ende von „Zur selben Zeit“.', los: 'alle' },
    { k: 'storykarte', rat: 1, art: 'Idee', t: 'Dein Wochenende als Story', i: 'Nach dem Ende gibt es bei den Abzeichen einen Knopf „Als Story“: ein Bild im Story-Format mit den eigenen Zahlen, zum Speichern oder Teilen.', los: 'storykarte' },
    { k: 'reaktion', rat: 1, art: 'Idee', t: 'Reaktionen, die hochzählen', i: 'Unter den Fotos im Gruppenchat sammeln sich 😂 und ❤️, während du hinschaust. Fragst du nach dem Feuerlöscher, lachen alle über Jonas’ Antwort. Unter deiner Frage steht nichts. Antippen setzt deine eigene dazu.', los: 'reaktion' },
    { k: 'lynnhandy', art: 'Idee', t: 'Lynns Handy', i: 'Epilog nach dem Ende „Montagabend“: dieselben Tage auf Lynns Handy. Die Texte sind ein Entwurf.', los: 'lynnhandy' },
    { k: 'atem', rat: 1, art: 'Idee', t: 'Atem in der Kälte', i: 'Auf dem Balkon sind vier Grad. Wenn Lynn redet, sieht man jetzt ihren Atem, und deinen auch.', los: 'atem' },
    { k: 'raumklang', art: 'Idee', t: 'Vibrieren hat einen Ort', i: 'Das Brummen kommt von da, wo das Handy im Bild liegt: rechts auf dem Tisch, neben dem Kopf im Bett. Mit Kopfhörern hören.', los: 'ort' },
    { k: 'leben', art: 'Idee', t: 'Leben gegenüber', i: 'Beim Blick aus dem Fenster flackert drüben ein Fernseher, jemand geht am Licht vorbei, der Nebel zieht.', los: 'fenster' },
    { k: 'lesen', rat: 1, art: 'Idee', t: 'Lesen und Hören', i: 'Wer langsamer liest, schlecht hört oder keine Lichtblitze verträgt, stellt es sich ein: Tempo, Schriftgröße, Geräusche als Text, Blitze aus. Unten im Menü und im Verlauf.', los: 'lesen' },
    { k: 'offline', art: 'Idee', t: 'Ohne Internet spielbar', i: 'Einmal ganz geladen, läuft das Spiel auch ohne Netz und lässt sich wie eine App auf den Startbildschirm legen. Geht nur auf der eigenen Internetseite, nicht hier im Test-Link.', los: null },
    { k: 'keiner', rat: 1, art: 'Inhalt', t: 'Keiner war überall', i: 'Samstag im Gruppenchat, nach Tim auf dem Sofa: Mia hat die Torte verpasst, Lena vor Heulen ihr eigenes Lied, Ben war kurz draußen, Tim weiß ab eins nichts mehr. Dann: „Alle waren da.“ „Und keiner war überall.“ FoMO haben alle, auch die, die auf der Party waren.', los: 'keiner' },
    { k: 'zuletzt', rat: 1, art: 'Inhalt', t: 'Zuletzt geschaut: gerade eben', i: 'Wer von selbst aufs Handy schaut, sieht unter der Uhrzeit, wann er zuletzt geschaut hat, in Spielzeit gemessen. Wer oft schaut, liest oft „gerade eben“. Das Spiel sagt nichts dazu.', los: 'zuletzt' },
    { k: 'vormittag', rat: 1, art: 'Inhalt', t: 'Nur kurz gucken', i: 'Am Samstag liest er 214 Nachrichten, sieht Storys und scrollt durch den Feed, und die Uhr bleibt die ganze Zeit auf 10:32 stehen. Jetzt läuft sie mit, während die Nachrichten durchrauschen. Legt er das Handy weg, ist es fast Mittag. Dann schaut er auf die Uhr: „Ich wollte nur kurz gucken.“', los: 'vormittag' },
    { k: 'nudeln', rat: 1, art: 'Inhalt', t: 'Sophie hat zu viele Nudeln gemacht', i: 'Sonntag, nur nach „Ich lern.“: Sophie klopft noch mal. Kommst du, sagt sie: „Du hast Freitag gefehlt.“ „Ich hab die Fotos gesehen.“ „Nee. Hier.“ Sagst du „Gleich.“, steht der Teller später kalt vor der Tür. Einmal fehlt nicht dir etwas, sondern du fehlst jemandem.', los: 'nudeln' },
    { k: 'ergebnis', rat: 1, art: 'Inhalt', t: 'Sechs Wochen später', i: 'Wer ein Ende gefunden hat, bekommt im Hauptmenü zwischen den unscharfen Nachrichten eine echte: „Prüfungsamt: Ihr Ergebnis liegt vor.“ Antippen startet eine kurze Szene. Ob er bestanden hat, verrät das Spiel nicht. Dann spürt man es selbst.', los: 'ergebnis' },
    { k: 'freitag', rat: 1, art: 'Inhalt', t: 'Nächster Freitag', i: 'Wer alle drei Enden gefunden hat, bekommt im Hauptmenü noch eine Nachricht von Jonas: „bist du dabei??“ Eine Woche später, dieselbe Uhrzeit, dieselbe Frage. „Diesmal hab ich keine Klausur. Diesmal hab ich keine Ausrede.“ Sagst du ab, schreibt Jonas: „du verpasst was“. Gehst du hin, steht Sophie in der Küche: „Du verpasst was.“ Beide Male ist die Antwort: „Ich weiß.“ Danach ist das Hauptmenü still. „Keine neuen Nachrichten.“', los: 'freitag' },
    { k: 'falle', rat: 1, art: 'Inhalt', t: 'Nur noch kurz: Geheime Szene', i: 'Nach dem ersten Ende taucht im Hauptmenü ein Angebot auf: „Geheime Szene“, darunter laufen zehn Minuten rückwärts. Wer tippt, liest: „Es gibt keine geheime Szene. Da stand nur, dass sie gleich weg ist.“ Und wie viele Sekunden er gebraucht hat. Wer es ablaufen lässt, liest: „Du hast nichts verpasst.“ Kommt nur ein einziges Mal.', los: 'falle' },
    { k: 'lenahandy', rat: 1, art: 'Inhalt', t: 'Lenas Handy', i: 'Derselbe Freitag auf Lenas Handy, nach deinem ersten Ende. „Alle schreiben, dass sie später kommen.“ „Keiner schreibt, wann.“ „Siebzehn Leute schauen zu, wie ich Spaß hab.“ Auch die, um die es geht, schaut nach, ob es schön war. Im Menü liegen die Handys von Lena, Jonas, Mia und Lynn nebeneinander auf einem Tisch und brummen. Der Schluss hängt davon ab, ob du gekommen bist.', los: 'lenahandy' },
    { k: 'jonashandy', rat: 1, art: 'Inhalt', t: 'Jonas’ Handy', i: 'Was Jonas dir schreibt, und was er vorher getippt und wieder gelöscht hat. „wie gehts dir“, gelöscht. „ich mach mir sorgen um dich“, gelöscht. Dann schickt er: „glaub mir, du verpasst was“. „Der denkt jetzt, ich mein die Party.“ Am Sonntag steht er schon mit zwei Kartons vor der Haustür, als er fragt: „pizza heute? 🍕“ Bei ihm heißt du „Anwalt ⚖️“. Zu sehen nach dem Ende, bei dem es klingelt.', los: 'jonashandy' },
    { k: 'miahandy', rat: 1, art: 'Inhalt', t: 'Mias Handy', i: 'Was stand auf Mias Handy, als du sie gefragt hast: „Alles okay?“ Zwei Partys, von denen sie „nur kurz“ weg ist. Beide haben es gelesen. „Keine fragt, wo ich bleib.“ Zu sehen, sobald du ihr auf der Tanzfläche begegnet bist.', los: 'miahandy' },
    { k: 'sprachi', rat: 1, art: 'Inhalt', t: 'Jonas’ Sprachnachricht', i: 'Drückst du Jonas’ Anruf weg, schickt er vierzehn Sekunden aus der Küche: Musik, Gelächter, einer singt schief. „Kein Wort von ihm. Er hält nur das Handy in den Raum.“ Du kannst sie antippen und hören oder liegen lassen. Dann wird das kleine Mikro blau: „Er weiß, dass ich’s gehört hab.“', los: 'sprachi' },
    { k: 'akku', rat: 1, art: 'Inhalt', t: 'Seit wann ist der leer?', i: 'Beim Losgehen sagt er: „Akku geht so.“ Danach kommt das nie wieder vor. Hier schon: Wer auf dem Balkon bei Lynn geblieben ist, liegt nachts im Bett und greift zum Handy. Schwarz. „Leer.“ „Seit wann?“ „Keine Ahnung.“ „Hat keiner gemerkt. Ich auch nicht.“ Im dunklen Glas sieht man nur ihn selbst. Dann steckt er es ein, und alles kommt auf einmal.', los: 'akku' },
    { k: 'serie', rat: 1, art: 'Inhalt', t: 'Sechzig Tage in Folge', i: 'Am Donnerstag fragt Jonas, ob du immer noch jede Nacht „in dem game“ bist. Danach kommt das nie wieder vor. Hier meldet es sich am Sonntagabend: „🔥 60 Tage in Folge. Deine Serie endet in 1 Std. 19 Min.“ „Ich zock ja gar nicht mehr.“ „Ich log mich nur ein.“ Loggst du dich ein, geht eine Truhe auf: fünfzig Münzen, „Keine Ahnung, wofür die sind.“ Lässt du die Serie reißen, will das Spiel nachts 2,99 € dafür.', los: 'serie' },
    { k: 'umdrehen', rat: 1, art: 'Inhalt', t: 'Nicht umdrehen', i: 'Der Heimweg allein war ein Bild und drei Sekunden Schritte. Jetzt gehst du selbst (Finger halten), und hinter dir wird die Party mit jedem Schritt leiser. Die ganze Zeit steht da: „Zurückschauen.“ Schaust du, ist das Haus jedes Mal kleiner, und die Musik ist kurz wieder da. „Von hier sieht es nach mehr aus, als es war.“ Wer sich dreimal umdreht, liest am Ende: „Dreimal umgedreht. Gesehen hat’s keiner.“ Nach dem Abend mit Lynn gibt es die Frage nicht. Die Sätze sind ein Entwurf.', los: 'umdrehen' },
    { k: 'neid', rat: 1, art: 'Inhalt', t: 'Du verpasst ein Bad', i: 'Wer im Bad „Beste Party 🎉“ postet, bekommt zwölf Aufrufe, und danach passiert nie wieder was damit. Hier antwortet einer: Paul, der zu Hause an Fall 12 sitzt. „Lohnt sichs noch zu kommen?“ Schreibst du „beste party 🎉“, schreibt er: „ich verpass immer alles“. „Nee. Du verpasst ein Bad.“ Schreibst du „ich sitz im bad“, lacht er und lernt weiter. Am Montag vor der Prüfung kommt es zurück: „Ich hab nach deiner Story nichts mehr hingekriegt.“ Einmal macht nicht das Handy der anderen dir FoMO, sondern deins einem anderen. Die Sätze sind ein Entwurf.', los: 'neid' },
    { k: 'zuspaet', art: 'Inhalt', t: 'Eine Antwort wartet nicht', i: 'Beim Geburtstagslied in der Küche hast du fünf Sekunden: „Mitsingen.“ oder „Filmen.“ Wer zögert, verpasst es: „Bis ich einsetze, klatschen alle.“ Wer filmt, sieht die Küche nur noch im Sucher, bis er auf Stopp drückt: „Auf dem Video singen alle. Außer mir.“ Nur an dieser einen Stelle. Nachteil: Wer langsam liest, fühlt sich vielleicht gehetzt.', los: 'zuspaet' },
    { k: 'volumen', rat: 1, art: 'Inhalt', t: 'Es lädt noch', i: 'Am Freitagabend meldet das Handy zweimal, dass das Datenvolumen fast weg ist: 90 %, dann 95 %. Danach passiert nie wieder was damit. Hier ist es nachts weg, genau als das Gruppenfoto kommt. Es lädt in groben Klötzchen von links nach rechts, ein Gesicht nach dem anderen, und bleibt kurz vor Lynn stehen. „Schwarz und lila. Ganz außen.“ Wer wartet, hält das Display mit Tippen wach, während 24 Minuten vergehen. „Für ein Foto.“ „Das WLAN war aus.“ Kommt nur vor, wenn man zu Hause bleibt und das Handy am Abend überläuft. Die Sätze sind ein Entwurf.', los: 'volumen' },
    { k: 'zwei', rat: 1, art: 'Inhalt', t: 'Zwei ungelesene', i: 'Vor der Party schreibt Mama: „Viel Erfolg am Montag, mein Schatz.“ und „Papa sagt auch toi toi toi 🍀“. Er antwortet nie, und das Spiel sagt nie was dazu. Hier stehen die zwei am Montag vor der Prüfung noch da, über „Viel Erfolg heute“. „214 Nachrichten hab ich am Samstag gelesen. Die zwei nicht.“ Schreibst du „danke mama ❤️“, kommen sofort drei Herzen. „Vier Sekunden hat sie gebraucht. Ich drei Tage.“ Sagst du „Nach der Prüfung.“, siehst du sie schreiben und wieder aufhören: „Sie will nicht stören.“ Kommt vor, wenn man am Freitag bis zur Party gegangen ist. Die Sätze sind ein Entwurf.', los: 'zwei' },
    { k: 'balken', rat: 1, art: 'Inhalt', t: 'Deine Woche in Balken', i: 'Montag, 06:40: Das Handy meldet, dass du es letzte Woche mehr oder weniger genutzt hast. Bisher wischt er das weg. Hier darfst du draufgehen. Sechs Balken wachsen, in der Mitte bleibt eine Lücke, dann kommt der Freitag, je nachdem, wie du gespielt hast. Zu Hause am Handy: „So lang war ich noch nie auf einer Party.“ Zu Hause gelernt: „Dafür gibt’s keinen Balken.“ Auf dem Balkon mit Lynn: „Der kleinste Balken der Woche. Für den Rest vom Abend gibt’s keinen.“ Antippen zeigt jeden Tag. „Ansehen“ zeigt jedes Mal die nächste Fassung. Die Sätze sind ein Entwurf.', los: 'balken' },
    { k: 'zehn', rat: 1, art: 'Inhalt', t: 'Die zehn Minuten gehören dir', i: 'Ich hab auf 25 Wegen gemessen: Ab Montagmorgen gibt es keine einzige Entscheidung mehr, die letzten drei bis fünf Minuten laufen von selbst. Hier gibt es eine, bei „Noch zehn Minuten.“ Welche, hängt davon ab, wie viel du gelernt hast. Viel: Du darfst früher abgeben. „Sie hätten noch zehn Minuten.“ „Ich weiß. Die nehm ich mit.“ Mittel: Fall drei fertig schreiben oder eins und zwei noch mal lesen. „Beides ging nicht.“ Wenig: Irgendwas hinschreiben oder den Stift hinlegen und den anderen zuschauen. „Das kann ich inzwischen.“ Das Ergebnis ändert sich dadurch nicht. „Ansehen“ zeigt jedes Mal die nächste Fassung. Die Sätze sind ein Entwurf.', los: 'zehn' },
    { k: 'dienstag', rat: 1, art: 'Inhalt', t: '„Frag mich Dienstag.“', i: 'Das Ende mit Lynn hat die längste Strecke ohne Entscheidung, gut fünf Minuten. Hier darfst du eine Antwort selbst geben. Auf dem Balkon bist du ausgewichen: „Frag mich Montag.“ Jetzt ist Montag, und Lynn fragt: „Bereust du’s?“ Du sagst „Nein.“ wie bisher oder „Frag mich Dienstag.“ Lynn: „Das ist morgen.“ Du: „Ich weiß.“ Sie lacht. „Acht Uhr.“ Danach geht es weiter wie bisher. Die Sätze sind ein Entwurf.', los: 'dienstag' },
    { k: 'erinnerung', art: 'Inhalt', t: 'Heute vor einem Jahr', i: 'Sonntag, endlich Ruhe. Dann holt das Handy ein altes Partyfoto hervor: „Wenn keiner was postet, nimmt es halt was Altes.“ „Sieht aus wie der beste Abend meines Lebens.“ „Ich wollte um elf nach Hause.“ Nachteil: Die Ruhe am Sonntag wird unterbrochen.', los: 'erinnerung' },
  ];
  const FEST = null;   // build.py setzt hier für die öffentliche Fassung die Liste der übernommenen Kürzel ein (PROBE_FEST=regen,name …); dann zählen Adresse und Speicher nicht mehr
  const KUERZEL = LISTE.map(x => x.k), stand = {};
  const html = document.documentElement;
  const klassen = () => KUERZEL.forEach(k => html.classList.toggle('p-' + k, stand[k]));
  (() => {
    if (FEST) { KUERZEL.forEach(k => { stand[k] = FEST.includes(k); }); klassen(); return; }
    let gespeichert = null; try { gespeichert = JSON.parse(localStorage.getItem(SPEICHER)); } catch (e) { }
    const m = location.search.match(/[?&]probe=([\w,]*)/);
    KUERZEL.forEach(k => { stand[k] = m ? m[1] === 'an' || m[1].split(',').includes(k) : !(gespeichert && gespeichert[k] === false); });
    klassen();
  })();
  function setze(k, an) { stand[k] = !!an; klassen(); mundSetzen(); if (k === 'lesen') Lesen.klassen(); try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch (e) { } }

  // ---------------- Bilder, die lebendig werden ----------------
  // Koordinaten im Originalbild (1920 breit); die Bühne zeigt es randlos (cover), daher hoehe = Höhe des Bilds
  const REGENBILD = { SO1a: 'img/SO1a_regen.webp', SO1b: 'img/SO1b_regen.webp' };
  const REGEN = {
    SO1a: { hoehe: 1072, scheiben: [[759, 118, 918, 507], [967, 118, 1124, 507]], farbe: '235,242,250', staerke: 1 },
    SO1b: { hoehe: 1072, scheiben: [[759, 118, 918, 507], [967, 118, 1124, 507]], farbe: '235,242,250', staerke: 1 },
    SO1d: { hoehe: 1080, scheiben: [[758, 118, 920, 512], [967, 118, 1131, 512]], farbe: '176,196,226', staerke: .85 },
  };
  // drüben: tv = dunkles Fenster, in dem ein Fernseher läuft; geht = helles Fenster, an dem jemand vorbeigeht; [x0,y0,x1,y1] + Scheiben als Anteile
  const GEGENUEBER = {
    K12: { hoehe: 1072, tv: [1370, 482, 1403, 550], geht: [1371, 358, 1407, 425], nebel: [1022, 330, 1590, 815], lampe: [1220, 574] },
    L4b: { hoehe: 1072, tv: [1381, 482, 1413, 551], geht: [1383, 356, 1418, 423], nebel: [930, 330, 1500, 885], lampe: [1228, 574] },
  };
  GEGENUEBER.K12N = GEGENUEBER.K12;
  const reduziert = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lage = (k, h) => { const s = 1080 / h, dx = (1920 * s - 1920) / 2; return { l: k[0] * s - dx, t: k[1] * s, w: (k[2] - k[0]) * s, h: (k[3] - k[1]) * s }; };
  const kasten = (k, h, cls) => { const d = document.createElement('div'), p = lage(k, h); d.className = cls; d.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px`; return d; };

  function regenAn(innen, r) {
    const x0 = r.scheiben[0][0], y0 = r.scheiben[0][1], x1 = r.scheiben[1][2], y1 = r.scheiben[1][3];
    const box = kasten([x0, y0, x1, y1], r.hoehe, 'pr-regen'), c = document.createElement('canvas'), W = c.width = x1 - x0, H = c.height = y1 - y0; box.appendChild(c); innen.appendChild(box);
    const x = c.getContext('2d'), z = Math.random;
    const fall = Array.from({ length: 120 }, () => ({ x: z() * W, y: z() * (H + 40) - 30, v: 9 + z() * 3, l: 9 + z() * 11, a: .16 + z() * .22 }));
    const tropf = Array.from({ length: 11 }, () => ({ x: 4 + z() * (W - 8), y: z() * H, r: 1.3 + z() * 1.2, v: .1 + z() * .3, halt: z() * 90, spur: 0 }));
    const maske = x.createLinearGradient(0, 0, 0, H); maske.addColorStop(0, '#000'); maske.addColorStop(.62, '#000'); maske.addColorStop(.78, 'transparent');   // unten stehen Kopf und Pflanze davor
    let vor = 0;
    return t => {
      const k = Math.min(3, vor ? (t - vor) / 16.7 : 1); vor = t; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.lineWidth = 1;
      fall.forEach(f => { f.y += f.v * k; if (f.y > H + 10) { f.y = -30; f.x = z() * W; } x.strokeStyle = `rgba(${r.farbe},${f.a * r.staerke})`; x.beginPath(); x.moveTo(f.x - f.y * .05, f.y); x.lineTo(f.x - (f.y + f.l) * .05, f.y + f.l); x.stroke(); });
      // Tropfen auf der Scheibe: bleiben hängen, rutschen ein Stück, bleiben wieder hängen
      tropf.forEach(d => {
        if (d.halt > 0) { d.halt -= k; d.spur = Math.max(0, d.spur - .12 * k); } else { d.y += d.v * 6 * k; d.spur = Math.min(26, d.spur + d.v * 5 * k); if (z() < .02 * k) d.halt = 20 + z() * 110; }
        if (d.y > H * .8) { d.y = -4; d.x = 4 + z() * (W - 8); d.spur = 0; }
        x.strokeStyle = `rgba(${r.farbe},${.24 * r.staerke})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(d.x, d.y - d.spur); x.lineTo(d.x, d.y); x.stroke();
        x.fillStyle = `rgba(${r.farbe},${.75 * r.staerke})`; x.beginPath(); x.ellipse(d.x, d.y, d.r, d.r * 1.35, 0, 0, 7); x.fill();
      });
      x.globalCompositeOperation = 'destination-in'; x.fillStyle = maske; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fillRect(r.scheiben[0][2] - x0, 0, r.scheiben[1][0] - r.scheiben[0][2], H);   // Rahmen zwischen den Scheiben
    };
  }

  function gegenueberAn(innen, g, dunkel) {
    const nebel = kasten(g.nebel, g.hoehe, 'pr-nebel'), [lx, ly] = g.lampe, n = lage(g.nebel, g.hoehe), l = lage([lx, ly, lx, ly], g.hoehe);
    nebel.innerHTML = '<i></i><i></i><i></i><b></b>'; nebel.style.setProperty('--lx', l.l - n.l + 'px'); nebel.style.setProperty('--ly', l.t - n.t + 'px'); innen.appendChild(nebel);
    const tv = kasten(g.tv, g.hoehe, 'pr-tv'), geht = kasten(g.geht, g.hoehe, 'pr-geht'); geht.innerHTML = '<i></i>'; tv.innerHTML = '<span><i></i></span>'; innen.appendChild(tv); innen.appendChild(geht);
    const lichter = [...innen.querySelectorAll('img.fw')], aus = k => { const e = lichter.find(x => x.src.includes(k)); return !!(e && e.classList.contains('aus')); };
    if (dunkel) { tv.remove(); geht.remove(); return null; }
    let wechsel = 0, person = performance.now() + 5000;
    return t => {
      const schluss = lichter.filter(x => x.classList.contains('aus')).length >= 3;   // wenn drüben die Lichter ausgehen, ist auch der Fernseher aus
      if (t > wechsel) {   // Filmschnitte: mal ruhig, mal schnell hintereinander, selten eine warme Einstellung
        wechsel = t + (Math.random() < .3 ? 120 + Math.random() * 200 : 500 + Math.random() * 1900);
        const h = Math.random(); tv.style.opacity = schluss ? 0 : (.22 + h * .5).toFixed(2); tv.style.setProperty('--tv', Math.random() < .16 ? '#d9b48a' : ['#6f9be0', '#8fb6f2', '#5a7fd0', '#a7c4ee'][Math.floor(Math.random() * 4)]);
      }
      if (t > person) { person = t + 14000 + Math.random() * 12000; if (!aus('K12_fe')) { const i = geht.firstChild, r = Math.random() < .5; i.animate([{ transform: `translateX(${r ? -26 : 48}px)` }, { transform: 'translateX(11px)', offset: .42 }, { transform: 'translateX(11px)', offset: .6 }, { transform: `translateX(${r ? 48 : -26}px)` }], { duration: 4200 + Math.random() * 2600, easing: 'ease-in-out' }); } }
    };
  }

  // engine.js ruft das beim Aufbau jedes Bilds auf; ein Takt für alles, er endet, sobald kein belebtes Bild mehr da ist
  let belebt = [], laeuft = false;
  function takt(t) {
    belebt = belebt.filter(b => b.neu || b.innen.isConnected); if (!belebt.length) { laeuft = false; return; }
    if (!document.hidden) belebt.forEach(b => { if (b.innen.isConnected) b.neu = false; if (b.innen.isConnected && t - b.zuletzt > 30) { b.zuletzt = t; b.fn(t); } });   // höchstens 30 Bilder pro Sekunde
    requestAnimationFrame(takt);
  }
  function belebe(innen, code, modus) {
    if (reduziert) return;
    const fns = [];
    if (stand.regen && REGEN[code]) fns.push(regenAn(innen, REGEN[code]));
    if (stand.leben && GEGENUEBER[code]) fns.push(gegenueberAn(innen, GEGENUEBER[code], modus === 'dunkel'));
    fns.filter(Boolean).forEach(fn => belebt.push({ innen, fn, zuletzt: 0, neu: true }));
    if (belebt.length && !laeuft) { laeuft = true; requestAnimationFrame(takt); }
  }

  // Wo liegt das Handy? −1 = ganz links, 1 = ganz rechts, dazu wie weit weg (0 nah, 1 fern)
  function ort(bild, offen) {
    if (offen || !bild) return { x: 0, fern: 0 };
    if (bild.fernLicht) return { x: Math.max(-.9, Math.min(.9, parseFloat(bild.fernLicht[0]) / 50 - 1)), fern: .35 };
    if (bild.handy) return { x: Math.max(-.9, Math.min(.9, (bild.handy[0] + bild.handy[2] / 2) * 2 - 1)), fern: 0 };
    if (['party', 'flur', 'balkon', 'bad', 'strasse'].includes(bild.stimmung)) return { x: .3, fern: 0 };   // rechte Hosentasche
    return { x: 0, fern: 0 };
  }
  const WEICH = { L4b: 1, N35be: 1 };   // Bilder, die im Skript hart geschnitten werden, ohne dass etwas passiert

  // ---------------- Mund leicht offen beim Reden ----------------
  // Kleine Bildstücke aus vorhandenen Bildern derselben Figur (proc/v104_muender.py): img/<Bild>p.webp, box = Lage im Bild
  const MUND = {
    LP7: { fig: 'Lynn', box: [0.2188, 0.3981, 0.1745, 0.225] },
    LP9: { fig: 'Lynn', box: [0.2755, 0.4398, 0.0849, 0.1176] },
    N38: { fig: 'Lynn', box: [0.2427, 0.3685, 0.0849, 0.1306] },
    N14d: { fig: 'Lynn', box: [0.4359, 0.4618, 0.1286, 0.167] },
    LNSl1: { fig: 'Lynn', box: [0.4182, 0.4574, 0.1516, 0.1898] },
    LNS: { fig: 'Lynn', box: [0.4365, 0.4636, 0.1286, 0.1688] },
    LNSe: { fig: 'Lynn', box: [0.4474, 0.4879, 0.0922, 0.1334] },
    N14la: { fig: 'Lynn', box: [0.613, 0.347, 0.0734, 0.0793] },
    N14ru: { fig: 'Lynn', box: [0.6151, 0.3629, 0.0714, 0.0756] },
    N14zb: { fig: 'Lynn', box: [0.6146, 0.3517, 0.0724, 0.0756] },
    N14w: { fig: 'Lynn', box: [0.4245, 0.4646, 0.0969, 0.1437] },
    N34Ll: { fig: 'Lynn', box: [0.5073, 0.4102, 0.113, 0.1491] },
    N19n: { fig: 'Lynn', box: [0.5526, 0.4037, 0.1193, 0.1491] },
    N19sk: { fig: 'Lynn', box: [0.5521, 0.4037, 0.1203, 0.1528] },
    MIA_SM: { fig: 'Mia', box: [0.6094, 0.3444, 0.0911, 0.1361] },
    MIA_SM2: { fig: 'Mia', box: [0.6, 0.3454, 0.1026, 0.1491] },
    MIA_GENh: { fig: 'Mia', box: [0.6182, 0.375, 0.063, 0.112] }
  };
  // leicht: diese Töne gibt es auch als ton/l_<Name>.mp3 (proc/v104_leichter.sh)
  const LEICHT = /^ton\/(lernflow|lofi_melancholy|restaurant_lofi|ende_warm|party_club2|crowd_cheers)\.mp3$/;
  // texte, live, abspann: einzelne Wörter, die überall gleich getauscht werden (Skript, Handy, Menü)
  const WORTE = [
    ['texte', /Schuldrecht AT/g, 'Schuldrecht BT'], ['texte', /ca\. 20 Minuten/, 'ca. 30 Minuten'], ['texte', /^(Nach vorne gehen|Umdrehen)$/, '$1.'],
    ['live', /drachenlordofficial/g, 'marv.zockt.nachts'], ['abspann', '(Gemini, Perchance)', '(Gemini)'],
  ];
  const MUNDBILD = { LP7: 'img/LP7b.webp' };   // hier stand der Mund immer offen, auch während er redet: Grundbild mit Mund zu
  // Augen zu, für Bilder, in denen bisher nie jemand geblinzelt hat: img/<Bild>pz.webp
  const AUGEN = { N35f: [0.3901, 0.3315, 0.2208, 0.1454], N35s: [0.5839, 0.2388, 0.1281, 0.0849], N35d: [0.5828, 0.238, 0.1286, 0.0796], N35be: [0.5833, 0.2389, 0.1281, 0.0806], MIA_SM: [0.6125, 0.2194, 0.1234, 0.112], MIA_SM2: [0.5818, 0.2361, 0.126, 0.088], N34Ll: [0.4807, 0.2694, 0.1651, 0.1019], N14e: [0.5568, 0.2369, 0.1984, 0.1157], N14w: [0.3771, 0.3041, 0.1932, 0.1138], N14la: [0.5844, 0.2257, 0.137, 0.0858], N14zb: [0.5849, 0.2257, 0.1365, 0.0868], N19sk: [0.5406, 0.2556, 0.1698, 0.1028] };
  function mundSetzen() {
    if (typeof OVERLAYS === 'undefined' || typeof VARIANTEN === 'undefined') return;
    Object.keys(MUND).forEach(b => {
      const { fig, box } = MUND[b], k = b + 'p';
      if (stand.mund) { OVERLAYS[k] = { basis: b, box }; VARIANTEN[b] = VARIANTEN[b] || {}; VARIANTEN[b].spricht = { [fig]: k }; }
      else { delete OVERLAYS[k]; if (VARIANTEN[b]) delete VARIANTEN[b].spricht; }
    });
    Object.keys(AUGEN).forEach(b => {
      const k = b + 'pz';
      if (stand.blinzeln) { OVERLAYS[k] = { basis: b, box: AUGEN[b] }; VARIANTEN[b] = VARIANTEN[b] || {}; VARIANTEN[b].blink = [k]; }
      else { delete OVERLAYS[k]; if (VARIANTEN[b]) delete VARIANTEN[b].blink; }
    });
  }
  mundSetzen();

  return {
    LISTE, an: k => !!stand[k], setze, stand: () => Object.assign({}, stand), belebe, ort,
    datei: (code, datei) => stand.regen && REGENBILD[code] ? REGENBILD[code] : stand.mund && MUNDBILD[code] ? MUNDBILD[code] : datei,
    wort: s => WORTE.reduce((t, [k, von, nach]) => stand[k] ? t.replace(von, nach) : t, s),
    ton: datei => stand.leicht ? datei.replace(LEICHT, 'ton/l_$1.mp3') : datei,
    modus: (code, modus) => stand.weich && modus === 'schnitt' && WEICH[code] ? 'weich' : modus,
  };
})();

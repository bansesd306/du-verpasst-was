# Je Idee: los = Startbefehl, von/bis = Ausschnitt in Sekunden ab Start, tut = Handgriffe (Zeit ab Start)
N=lambda l:f"Spiel._debug.neustart('{l}',null,true)"
SZENEN={
 'breit':dict(titel='Das ganze Handy ist Bild',los=N('PROBE_BREIT'),von=0,bis=20,tut=[]),
 'hinein':dict(titel='Vom Foto in die Szene',los=N('PROBE_HINEIN'),von=0,bis=16,tut=[]),
 'selbst':dict(titel='Du tippst selbst',los=N('PROBE_SELBST'),von=0,bis=16,tut=[]),
 'kraft':dict(titel='Weglegen kostet Kraft',los=N('PROBE_KRAFT'),von=4.6,bis=12,tut=[(5.2,'zieh',(416,150),(416,330),1.0,.2),(9.2,'zieh',(416,150),(416,340),1.0,.2),(13.2,'zieh',(416,140),(416,372),1.1,.1)]),
 'hinlegen':dict(titel='Leg deins auch hin',los=N('PROBE_HINLEGEN'),von=0,bis=20,tut=[]),
 'tanzen':dict(titel='Mittanzen heißt mittanzen',los=N('PROBE_TANZEN'),von=0,bis=22,tut=[]),
 'bescheid':dict(titel='„Sag mir Bescheid.“',los="Rahmen.echtzeitVor({bescheid:1})",von=0,bis=20,tut=[]),
 'band':dict(titel='„Nochmal“ spult zurück',los="Rahmen.bandVor()",von=0,bis=20,tut=[]),
 'zugleich':dict(titel='Zur selben Zeit',los="Rahmen.start(false);Rahmen.zugleichZeigen('vor')",von=0,bis=14,tut=[]),
 'spuren':dict(titel='Deine Fingerabdrücke',los="Rahmen.spurenVor()",von=0,bis=16,tut=[]),
 'jonashandy':dict(titel='Jonas’ Handy',los=N('EPILOG_JONAS'),von=0,bis=26,tut=[]),
 'freitag':dict(titel='Nächster Freitag',los=N('FREITAG_NEU'),von=0,bis=30,tut=[]),
}

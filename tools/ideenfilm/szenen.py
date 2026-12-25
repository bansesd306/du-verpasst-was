# Je Idee: los = Startbefehl, stuecke = Ausschnitte in Sekunden ab Start, tut = Handgriffe (Zeit ab Start), auto = so lange steht ein Text, bis er weitergetippt wird
N=lambda l:f"Spiel._debug.neustart('{l}',null,true)"
U=lambda l,u:f"Spiel._debug.neustart('{l}',V=>{{V.uhr={u};V.uhr_zeigen=true;V.typ='party';V.ankunft=1300}},true)"
LAGE=lambda b:f"dispatchEvent(new DeviceOrientationEvent('deviceorientation',{{alpha:0,beta:{b},gamma:0}}))"
# Mias Lied: die Seite steht beim Filmen still, der Ton nicht. Deshalb zählt hier die Uhr der Seite; ein Finger tippt auf jeden Schlag
TANZ="""let t0=null,p0=0;const M=Ton.musik,S=Ton.miaSpring;Ton.musik=function(n,s,...r){if(n==='mia'&&t0===null){p0=parseFloat(s)||21;t0=performance.now()}else if(n==='aus')t0=null;return M.call(Ton,n,s,...r)};
Ton.miaSpring=x=>{p0=x;t0=performance.now();return S.call(Ton,x)};Ton.miaPos=()=>t0===null?-1:p0+(performance.now()-t0)/1000;
const s=Tanz.start;Tanz.start=(l,b,w)=>{let k=0;const f=setInterval(()=>{const p=Ton.miaPos();while(k<l.length&&l[k]<p-.03)k++;if(k<l.length&&p>=l[k]-.02){k++;const z=document.querySelector('.tz-ziel').getBoundingClientRect();__finger(z.x+z.width/2,z.y+z.height/2,1);setTimeout(()=>__finger(z.x+z.width/2,z.y+z.height/2,0),140);if(!Tanz.tipp())clearInterval(f)}},20);return s(l,b,w)};"""
SZENEN={
 'breit0':dict(los="Probe.setze('breit',false);"+N('PROBE_BREIT'),stuecke=[(6.4,9.0)],tut=[]),
 'breit':dict(los=N('PROBE_BREIT'),stuecke=[(6.8,12.8)],tut=[]),
 'hinein':dict(titel='Vom Foto in die Szene',text='Das Bild wächst aus dem Handy heraus, ohne Schnitt.',los=N('PROBE_HINEIN'),marke='.hinein',stuecke=[(6.0,12.8)],tut=[]),
 'selbst':dict(titel='Du tippst selbst',text='Seine Nachrichten schreibst du mit. Welche Taste, ist egal.',los=N('PROBE_SELBST'),stuecke=[(7.2,14.2)],tut=[(8.6+i*.21+(.09 if i%3==1 else 0),'klick','.selbst .k.dran') for i in range(13)]+[(12.4,'klick','.c-eingabe .mic')]),
 'kraft':dict(titel='Weglegen kostet Kraft',text='Nachts ziehst du das Handy selbst aus dem Bild. Es zieht zurück.',los=N('PROBE_KRAFT'),stuecke=[(4.7,11.9)],tut=[(5.2,'zieh',(416,150),(416,330),1.0,.2),(9.2,'zieh',(416,150),(416,340),1.0,.2)]),
 'hinlegen':dict(titel='Leg deins auch hin',text='Dein echtes Handy, Display nach unten. Es brummt, und du siehst nicht, wer es war.',los=LAGE(0)+';'+N('PROBE_HINLEGEN'),stuecke=[(4.9,8.6),(12.4,18.4)],tut=[(7.6,'js',LAGE(180)),(13.7,'js',LAGE(0))]),
 'tanzen':dict(titel='Mittanzen heißt mittanzen',text='Tippen, im Takt. Je besser du triffst, desto heller wird das Licht.',los=TANZ+N('PROBE_TANZEN'),stuecke=[(13.6,22.6)],tut=[]),
 'bescheid':dict(titel='„Sag mir Bescheid.“',text='Am Ende die echte Uhrzeit. Und wer will, bekommt eine einzige echte Meldung.',los="Rahmen.echtzeitVor({bescheid:1})",stuecke=[(7,13.4),(15.6,20)],tut=[(10.2,'klick','#z-bescheidwahl button[data-w=ja]')]),
 'band':dict(titel='„Nochmal“ spult zurück',text='Dein Wochenende läuft rückwärts, mit den Bildern, die du gesehen hast.',los="Rahmen.bandVor()",marke='#band.an, .bandlauf',stuecke=[(6,16.5)],tut=[]),
 'zugleich':dict(titel='Zur selben Zeit',text='Was bei den anderen war, während du zu Hause warst.',los="Rahmen.start(false);Rahmen.zugleichZeigen('vor')",stuecke=[(3,10)],tut=[]),
 'spuren':dict(titel='Deine Fingerabdrücke',text='Jeder Tipp deines Durchgangs, sichtbar auf dem Glas.',los="Rahmen.spurenVor()",stuecke=[(1.2,8)],tut=[]),
 'jonashandy':dict(titel='Jonas’ Handy',text='Derselbe Freitag von der anderen Seite. Was er schreibt und wieder löscht.',los=N('EPILOG_JONAS'),stuecke=[(18,27.2)],tut=[]),
 'freitag':dict(titel='Nächster Freitag',text='Nach jedem Ende: dieselbe Uhrzeit, dieselbe Frage. Nur keine Klausur mehr.',los=N('FREITAG_NEU'),stuecke=[(25,28.6),(31.6,45)],tut=[(34.6+i*.23,'klick','.selbst .k.dran||.selbst .tastatur||.tastatur') for i in range(30)]),
 # --- zweiter Film „Sieben neue Ideen“ (25.12.); marke = daran werden Bild und Ton aneinandergelegt
 'ueberlauf':dict(los="Spiel._debug.neustart('B_UEBER',V=>{V.weg='B';V.uhr=1365;V.uhr_zeigen=true},true)",marke='#ueberlauf',stuecke=[(10.8,21.8)],tut=[]),
 'daneben':dict(los=U('PROBE_DANEBEN',1355),marke='#buehne.pr-daneben',stuecke=[(6.0,23.4)],tut=[]),
 'spalt':dict(los=U('PROBE_SPALT',1415),marke='#welt[style*="scale"]',stuecke=[(3.0,14.0)],tut=[]),
 'beide':dict(los=U('PROBE_BEIDE',1415),marke='#beide',stuecke=[(12.6,24.6)],tut=[]),
 'suche':dict(los=U('PROBE_SUCHE',1514),marke='.pr-suche',stuecke=[(19.0,37.6)],tut=[]),
 'nachbild':dict(los=U('PROBE_NACHBILD',4427),marke='#nachbild',stuecke=[(5.4,13.4)],tut=[]),
 'saal':dict(los=U('PROBE_SAAL',4860),marke='.pr-saal',stuecke=[(3.6,15.0)],tut=[]),
 # --- dazu die drei neuesten (25.12., Runde 46 bis 48): dritter Film „Zehn neue Ideen“
 'hinterdir':dict(los=N('PROBE_HINTERDIR'),marke='.pr-hd.spiegelt',stuecke=[(3.6,17.4)],tut=[(13.6,'tipp',416,210)]),
 'chatlog':dict(los="document.querySelector('#probeknopf').click();document.querySelector('.pm-z[data-k=chatlog] .pm-los').click()",marke='#verlauf.an',stuecke=[(2.4,12.4)],tut=[(4.6,'js',"const v=document.querySelector('#verlauf'),a=v.scrollTop,t0=performance.now();(function f(){const p=Math.min(1,(performance.now()-t0)/4000);v.scrollTop=a-620*Math.sin(Math.PI*p);if(p<1)requestAnimationFrame(f)})()"),(9.4,'klick','.vc-weg')]),
 'flur':dict(los="Spiel._debug.neustart('PROBE_FLUR',V=>{V.uhr=4840;V.uhr_zeigen=true;V.typ='afterparty';V.lernstand=1},true)",marke='.fl-w',stuecke=[(5.6,11.6),(20.4,29.0)],tut=[]),
}

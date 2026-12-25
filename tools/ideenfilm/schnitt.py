# Schnitt des Ideenfilms: 1920x1080, 25 B/s. Oben das Spiel (1920x887), unten ein Streifen mit Nummer, Titel und einem Satz. python3 schnitt.py bogen|film
import sys,os,subprocess,asyncio,glob,numpy as np,cv2
from PIL import Image
cv2.setNumThreads(2)
A=os.environ.get('AUS','/tmp/w/p/film'); FPS=25; W,H=1920,1080; HS=887; UE=.45   # UE = Überblendung
FILME={'zwoelf':dict(vor=('Die zwölf stärksten Ideen','Alle spielbar. Eingebaut wird nur, was du nimmst.'),nach=('Was kommt rein?','Im Test-Link rechts auf „Probe“, dann „Die zwölf stärksten“.<br>Nach jeder Idee: Nehmen oder Weglassen.'),teile=[
 ('Das ganze Handy ist Bild','Erst bisher, dann neu: kein Schwarz am Rand, kein Kopf abgeschnitten.',[('breit0',6.8,9.0),('breit',7.0,12.4)]),
 ('Vom Foto in die Szene','Das Bild wächst aus dem Handy heraus.',[('hinein',7.0,12.6)]),
 ('Du tippst selbst','Seine Nachrichten schreibst du mit. Welche Taste, ist egal.',[('selbst',7.9,14.0)]),
 ('Weglegen kostet Kraft','Nachts ziehst du das Handy selbst aus dem Bild. Es zieht zurück.',[('kraft',4.8,11.7)]),
 ('Leg deins auch hin','Dein echtes Handy, Display nach unten. Es brummt, und du weißt nicht, wer es ist.',[('hinlegen',5.0,8.6),('hinlegen',12.4,18.0)]),
 ('Mittanzen heißt mittanzen','Tippen, im Takt. Je besser du triffst, desto heller das Licht.',[('tanzen',13.8,22.6)]),
 ('„Sag mir Bescheid.“','Am Ende die echte Uhrzeit. Wer will, bekommt genau eine echte Meldung.',[('bescheid',7.2,13.2),('bescheid',15.8,19.6)]),
 ('„Nochmal“ spult zurück','Dein Wochenende läuft rückwärts, mit den Bildern, die du gesehen hast.',[('band',6.4,12.7)]),
 ('Zur selben Zeit','Was bei den anderen war, während du zu Hause warst.',[('zugleich',3.2,10.0)]),
 ('Deine Fingerabdrücke','Jeder Tipp deines Durchgangs, sichtbar auf dem Glas.',[('spuren',1.6,8.0)]),
 ('Jonas’ Handy','Derselbe Freitag von der anderen Seite: was er schreibt und wieder löscht.',[('jonashandy',18.2,27.0)]),
 ('Nächster Freitag','Nach jedem Ende dieselbe Frage. Nur ohne Klausur.',[('freitag',25.7,28.2),('freitag',32.0,34.2),('freitag',36.6,44.6)]),
]),
'neu':dict(vor=('Zehn neue Ideen','Dazugekommen seit dem ersten Film. Kein Text geändert.'),nach=('Was kommt rein?','Im Test-Link rechts auf „Probe“, dann „Die zehn neuen“.<br>Eingebaut wird nur, was du nimmst.'),teile=[
 ('Es passt nicht mehr aufs Handy','Freitag, 22:45, im Bett. Alle schreiben gleichzeitig.',[('ueberlauf',11.2,21.4)]),
 ('Daneben','Er schaut nur kurz aufs Wetter. Lynn steht daneben.',[('daneben',6.6,14.2),('daneben',16.8,23.0)]),
 ('Unter der Badtür','Draußen geht der Feuerlöscher los. Er sieht nur den Spalt.',[('spalt',3.2,13.4)]),
 ('An beiden Orten','Tims Wohnzimmer oder die Party hier. Er sitzt im Bad.',[('beide',12.9,24.2)]),
 ('Hinter dir','Bei Tim lachen alle hinter ihm. Er sieht es nur im schwarzen Display.',[('hinterdir',3.8,17.0)]),
 ('Bin ich drauf?','Nach der Party sucht er sich auf den Fotos, Gesicht für Gesicht.',[('suche',19.4,37.2)]),
 ('Es brennt sich ein','Nachts legt er das Handy weg. Und sieht es immer noch.',[('nachbild',5.6,13.0)]),
 ('Der Verlauf als Chat','Was du nicht gesagt hast, steht da als gelöscht. Antippen zeigt es.',[('chatlog',2.6,12.2)]),
 ('Was die anderen können','Montag vor der Prüfung. Haken heißt: gelernt. Der Rest bleibt hängen.',[('flur',5.8,11.4),('flur',20.6,28.8)]),
 ('Der Saal leert sich','Drei Stunden Prüfung in zehn Sekunden.',[('saal',4.0,14.6)]),
])}
WAS=os.environ.get('FILM','zwoelf'); FILM=FILME[WAS]['teile']
VOR,NACH=2.6,5.0
# Zeitleiste: jedes Stück (Name, a, e, Beginn im Film, Nummer); Stücke überlappen um UE
ST=[]; t=VOR-UE
for i,(_,_,L) in enumerate(FILM):
    for n,a,e in L: ST.append((n,a,e,t,i)); t+=e-a-UE
ENDE=t+UE+NACH-UE; ABSPANN=t
TITEL=[(min(s[3] for s in ST if s[4]==i),max(s[3]+s[2]-s[1] for s in ST if s[4]==i)) for i in range(len(FILM))]   # der alte Titel geht erst weg, dann kommt der neue
def texte():   # Streifen und Tafeln in der Spielschrift rendern
    from playwright.async_api import async_playwright
    CSS="""html,body{margin:0;background:#070b16}*{box-sizing:border-box}#s{width:1920px;height:193px;background:#070b16;color:#fff;font-family:'Bricolage Grotesque',sans-serif;display:flex;align-items:center;padding:0 64px;gap:44px}
    #s i{flex:none;width:92px;text-align:right;font:800 104px/1 'Bricolage Grotesque';font-variation-settings:'opsz' 96,'wdth' 75;color:#ff9a3c;font-style:normal}#s b{display:block;font:800 60px/1.1 'Bricolage Grotesque';letter-spacing:.2px}#s span{display:block;margin-top:9px;font:500 36px/1.2 'Bricolage Grotesque';color:#aeb9d2;white-space:nowrap}
    #t{width:1920px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;background:#070b16}#t b{font:800 128px/1.05 'Bricolage Grotesque';font-variation-settings:'opsz' 96,'wdth' 80}#t span{margin-top:36px;font:500 50px/1.35 'Bricolage Grotesque';color:#aeb9d2}"""
    async def m():
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']); g=await b.new_page(viewport={'width':1920,'height':1080}); await g.goto('http://localhost:8821/index.html?probe=aus&vorspann=aus')
            await g.evaluate("()=>{for(const e of [...document.body.children])e.remove()}"); await g.add_style_tag(content=CSS+'body{overflow:hidden}body>*{position:fixed;left:0;top:0;z-index:9}')
            async def bild(h,z,hoch): await g.evaluate("h=>document.body.innerHTML=h",h); await g.evaluate("document.fonts.ready"); await g.wait_for_timeout(200); await g.screenshot(path=f'{A}/{z}.png',clip={'x':0,'y':0,'width':1920,'height':hoch})
            for i,(a,c,_) in enumerate(FILM): 
                await bild(f'<div id="s"><i>{i+1}</i><div><b>{a}</b><span>{c}</span></div></div>',f's{i}',193)
                br=await g.evaluate("document.querySelector('#s span').getBoundingClientRect().right"); assert br<1880,(a,br)
            for z in ('vor','nach'): await bild('<div id="t"><b>%s</b><span>%s</span></div>'%FILME[WAS][z],z,1080)
            await b.close()
    asyncio.run(m())
glatt=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
_c={}
def png(n):
    if n not in _c: _c[n]=np.asarray(Image.open(f'{A}/{n}.png').convert('RGB'))
    return _c[n]
def spiel(n,t):
    k=round(t*FPS); f=f'{A}/{n}/{k:05d}.jpg'
    if not os.path.exists(f):
        L=sorted(glob.glob(f'{A}/{n}/*.jpg')); f=min(L,key=lambda x:abs(int(os.path.basename(x)[:5])-k)); print('fehlt',n,t,os.path.basename(f))
    return cv2.cvtColor(cv2.resize(cv2.imread(f),(W,HS),interpolation=cv2.INTER_CUBIC),cv2.COLOR_BGR2RGB)
def rahmen(t):
    f=np.empty((H,W,3),np.uint8); f[:]=(7,11,22); da=False
    for n,a,e,b,i in ST:
        if b<=t<b+e-a:
            p=spiel(n,a+t-b); x=glatt((t-b)/UE)
            f[:HS]=p if x>=1 else cv2.addWeighted(f[:HS],1-x,p,x,0)
    for i,(b,e) in enumerate(TITEL):
        if b+UE/2<=t<e-(0 if i==len(TITEL)-1 else UE/2):
            x=glatt((t-b-UE/2)/(UE/2))*(1 if i==len(TITEL)-1 else glatt((e-UE/2-t)/(UE/2))); f[HS:]=cv2.convertScaleAbs(png(f's{i}'),alpha=x) if x<1 else png(f's{i}')
    if t<VOR: x=glatt(t/.5)*(1-glatt((t-(VOR-UE))/UE)); v=png('vor'); f=cv2.addWeighted(f,1-x,v,x,0) if t>VOR-UE else cv2.convertScaleAbs(v,alpha=glatt(t/.5))
    if t>=ABSPANN: x=glatt((t-ABSPANN)/UE); f=cv2.addWeighted(f,1-x,png('nach'),x,0)
    if t>ENDE-.6: f=cv2.convertScaleAbs(f,alpha=max(0,(ENDE-t)/.6))
    return f
if __name__=='__main__':
    if sys.argv[1]=='texte': texte(); print('Länge',round(ENDE,1))
    elif sys.argv[1]=='bogen':
        z=[.3+x*float(sys.argv[2]) for x in range(int(ENDE/float(sys.argv[2])))]; s=6; w,h=300,169; B=np.zeros((-(-len(z)//s)*h,s*w,3),np.uint8)
        for i,t in enumerate(z): B[i//s*h:(i//s+1)*h,i%s*w:(i%s+1)*w]=cv2.resize(rahmen(t),(w,h),interpolation=cv2.INTER_AREA)
        Image.fromarray(B).save('/tmp/w/p/fbogen.jpg',quality=84); print(len(z),'Länge',round(ENDE,1))
    else:   # film A B ZIEL: Teilstück in Bildern
        a,e,z=int(sys.argv[2]),min(int(sys.argv[3]),int(ENDE*FPS)),sys.argv[4]
        o=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','50',z],stdin=subprocess.PIPE)
        for i in range(a,e): o.stdin.write(rahmen(i/FPS).tobytes())
        o.stdin.close(); o.wait()

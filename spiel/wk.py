# Kleiner WebDriver-Client für WebKitGTK (dieselbe Engine wie Safari/iPhone): nur Standardbibliothek. Braucht: apt install webkit2gtk-driver xvfb gstreamer1.0-libav
import json,urllib.request,subprocess,time,base64,os
class WK:
    def __init__(s,port=4444,w=844,h=390):
        s.env=dict(os.environ,DISPLAY=f':{port%1000+100}',WEBKIT_DISABLE_COMPOSITING_MODE='0',LIBGL_ALWAYS_SOFTWARE='1'); s.x=subprocess.Popen(['Xvfb',s.env['DISPLAY'],'-screen','0','1400x900x24'],stderr=subprocess.DEVNULL); time.sleep(.6)
        s.d=subprocess.Popen(['WebKitWebDriver',f'--port={port}'],env=s.env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); s.u=f'http://127.0.0.1:{port}'; time.sleep(.8)
        r=s.r('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation','--autoplay-policy=allow']}}}}); s.v=r['capabilities'].get('browserVersion'); s.u+='/session/'+r['sessionId']
        s.groesse(w,h)
    def r(s,m,p,d=None,t=120):
        q=urllib.request.Request(s.u+p,json.dumps(d if d is not None else {}).encode() if m=='POST' else None,{'Content-Type':'application/json'},method=m)
        try: return json.load(urllib.request.urlopen(q,timeout=t))['value']
        except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:600])
    def groesse(s,w,h):   # Fenster so, dass die Seite innen w x h groß ist
        s.r('POST','/window/rect',{'width':w,'height':h}); time.sleep(.3); a=s.js('return [innerWidth,innerHeight]'); s.r('POST','/window/rect',{'width':w+w-a[0],'height':h+h-a[1]}); time.sleep(.3)
    def geh(s,u): s.r('POST','/url',{'url':u})
    def js(s,c,*a): return s.r('POST','/execute/sync',{'script':c,'args':list(a)})
    def jsa(s,c,*a): return s.r('POST','/execute/async',{'script':c,'args':list(a)})
    def bild(s,z): open(z,'wb').write(base64.b64decode(s.r('GET','/screenshot')))
    def tipp(s,x,y): s.r('POST','/actions',{'actions':[{'type':'pointer','id':'m','parameters':{'pointerType':'mouse'},'actions':[{'type':'pointerMove','duration':0,'x':int(x),'y':int(y)},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0}]}]})
    def zu(s):
        try: s.r('DELETE','')
        except Exception: pass
        s.d.terminate(); s.x.terminate()

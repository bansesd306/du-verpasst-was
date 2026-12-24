# Kleiner WebDriver-Client für Firefox, gleiche Befehle wie wk.py. Firefox und geckodriver kommen aus conda-forge (firefox-*.conda, geckodriver-*.conda entpacken), Ordner in FFORT
import subprocess,time,os,json
from wk import WK
class FF(WK):
    def __init__(s,port=4744,w=844,h=390):
        ort=os.environ.get('FFORT','/tmp/w/ff/env/bin'); s.env=dict(os.environ,DISPLAY=f':{port%1000+100}',MOZ_DISABLE_CONTENT_SANDBOX='1',HOME='/tmp/ffheim'); os.makedirs('/tmp/ffheim',exist_ok=True)
        s.x=subprocess.Popen(['Xvfb',s.env['DISPLAY'],'-screen','0','1400x900x24'],stderr=subprocess.DEVNULL); time.sleep(.6)
        s.d=subprocess.Popen([ort+'/geckodriver','--port',str(port),'--marionette-port',str(port+1000)],env=s.env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); s.u=f'http://127.0.0.1:{port}'; time.sleep(.8)
        r=s.r('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'firefox','moz:firefoxOptions':{'binary':ort+'/FirefoxApp/firefox','prefs':{'media.autoplay.default':0,'webgl.force-enabled':True,'browser.tabs.warnOnClose':False,'datareporting.policy.dataSubmissionEnabled':False}}}}})
        s.v='Firefox '+str(r['capabilities'].get('browserVersion')); s.u+='/session/'+r['sessionId']; s.groesse(w,h)
    def js(s,c,*a):   # geckodriver führt Skripte in einem Nebenraum aus, der const-Namen der Seite nicht sieht: darum über eval in die Seite
        return s.r('POST','/execute/sync',{'script':'const r=window.eval(arguments[0]);return r===undefined?null:JSON.parse(r)','args':['(function(){const r=(function(){'+c+'\n}).apply(null,'+json.dumps(list(a))+');return r===undefined?undefined:JSON.stringify(r)})()']})

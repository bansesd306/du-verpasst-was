# python3 t_app_server.py PORT · wie GitHub Pages: /du-verpasst-was/ und /dvw-probe/ auf derselben Adresse, 10 Minuten Cache, ETag; /_/v1|v2|haengt|kaputt|normal schaltet um. v1 und v2 mit app_bauen.py bauen, v2 mit einem anderen Bild B05
import http.server,os,time,hashlib,sys,mimetypes
O={'a':'/tmp/w/p/vborig','p':'/tmp/app/v1'}; Z={'art':'normal'}
mimetypes.add_type('image/webp','.webp'); mimetypes.add_type('application/manifest+json','.webmanifest'); mimetypes.add_type('font/woff2','.woff2')
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_GET(s):
        u=s.path.split('?')[0]
        if u.startswith('/_/'):
            w=u[3:]
            if w in('v1','v2'): O['p']={'v1':'/tmp/app/v1','v2':'/tmp/app/v2'}[w]
            Z['art']=w; return s.aus(200,b'ok','text/plain',{})
        for vor,k in (('/du-verpasst-was/','a'),('/dvw-probe/','p')):
            if u.startswith(vor):
                n=u[len(vor):] or 'index.html'; p=os.path.join(O[k],n)
                if Z['art']=='haengt' and n in('index.html','fassung.json'): time.sleep(30)
                if Z['art']=='kaputt': return s.aus(503,b'GitHub hat gerade ein Problem','text/html',{})
                if not os.path.isfile(p): return s.aus(404,b'','text/plain',{})
                b=open(p,'rb').read(); e='"'+hashlib.md5(b).hexdigest()+'"'
                if s.headers.get('If-None-Match')==e: s.send_response(304); s.send_header('ETag',e); s.send_header('Cache-Control','max-age=600'); s.end_headers(); return
                return s.aus(200,b,mimetypes.guess_type(p)[0] or 'application/octet-stream',{'ETag':e,'Cache-Control':'max-age=600'})
        s.aus(404,b'','text/plain',{})
    def aus(s,c,b,t,h):
        s.send_response(c); s.send_header('Content-Type',t); s.send_header('Content-Length',str(len(b)))
        for k,v in h.items(): s.send_header(k,v)
        s.end_headers()
        try: s.wfile.write(b)
        except Exception: pass
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()

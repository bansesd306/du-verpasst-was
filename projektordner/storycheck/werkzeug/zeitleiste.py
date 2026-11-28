import json, sys, bisect, re
d=json.load(open(sys.argv[1]))
def hm(u):
    if u is None: return '--'
    u=int(u); dd=['Fr','Sa','So','Mo'][max(0,min(3,u//1440))]; m=u%1440; return f'{m//60:02d}:{m%60:02d}' if dd=='Fr' else f'{dd} {m//60:02d}:{m%60:02d}'
for name,r in d.items():
    if name.startswith('_'): continue
    log=r.get('log',[]); ev=[]
    seen=set()
    def add(t,u):
        ev.append(f'{t} {hm(u)}')
    for i,(k,x,u,pc) in enumerate(log):
        x=str(x)
        if k=='WAHL' and u==1267 and 'K1' not in seen: seen.add('K1'); add('K1:'+x.split('   ')[0][:12],u)
        if k=='==' and x in ('AUFBRUCH',): add('Aufbruch',u)
        if k=='==' and x in ('UMDREHEN_HEIM',): add('umgedreht/heim',u)
        if k=='==' and x=='PARTY_ANKUNFT': add('Tür',u)
        if k=='==' and x in ('KUECHE','TANZ','BALKON','BAD','SP1','AO_BALKON','GM_START','ABSCHIED_A','ABSCHIED_O','SP_BLEIBEN','L9','L5','L10','B_UEBER','ANRUF_A'): add(x,u)
        if k=='@musik' and x.startswith('lied') and 'aus' not in x: add('Lied('+x+')',u)
        if k=='@ton' and x.startswith('feuerloescher'): add('FEUERLÖSCHER',u)
        if k=='T:text' and 'Wir gehen' in x: add('Tim ruft Lynn',u)
        if k=='T:text' and 'Afterparty. Bei mir' in x: add('Tim lädt ein',u)
        if k=='@analoguhr' and 'aus' not in x: add('Analoguhr '+x.replace(' ecke','').replace(' ploetzlich',''),u)
        if k=='==' and x=='HEIMWEG': add('Heimweg',u)
        if k=='==' and x in('NACHT_PARTY','NACHT_ZUHAUSE','AFTERPARTY'): add(x,u)
        if k=='T:karte': add('Karte«'+x[:28]+'»',u)
        if k=='@uhr' and x.startswith('Mo 06:30') : add('Wecker',u)
    print(f"## {name}  [typ {r.get('typ')}, lynn {r.get('lynn')!r}, Ankunft {hm(r.get('ankunft')) if r.get('ankunft') else '-'}, Punkte {r.get('punkte')}, Lern {r.get('lern')}]")
    print('   '+' | '.join(e for e in ev if 'Karte«Freitag' not in e))

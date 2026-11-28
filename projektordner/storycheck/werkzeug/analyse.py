import json, sys, bisect, re
d=json.load(open(sys.argv[1]))
L=d['_labels']; inv={v:k for k,v in L.items()}; pcs=sorted(inv)
def lab(pc):
    i=bisect.bisect_right(pcs,pc)-1; return inv[pcs[i]] if i>=0 else '?'
def hm(u):
    if u is None: return '--'
    u=int(u); dd=['Fr','Sa','So','Mo'][max(0,min(3,u//1440))]; m=u%1440; return f'{dd} {m//60:02d}:{m%60:02d}'
mode=sys.argv[2] if len(sys.argv)>2 else 'rueck'
for name,r in d.items():
    if name.startswith('_'): continue
    log=r.get('log',[])
    cur='?'; prev=None; out=[]
    for k,x,u,pc in log:
        if k=='==': cur=x
        elif pc is not None: cur=lab(pc)
        if mode=='rueck':
            if prev is not None and u is not None and u<prev:
                out.append(f'   RÜCKWÄRTS {hm(prev)} -> {hm(u)} bei {cur}: {k} {str(x)[:60]}')
        if u is not None: prev=u
    if mode=='rueck':
        print(name, '| Ankunft', hm(r.get('ankunft')) if r.get('ankunft') else '-', '| typ', r.get('typ'), '| lynn', r.get('lynn'), '| punkte', r.get('punkte'), '| lern', r.get('lern'))
        for o in out: print(o)

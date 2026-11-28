import json, sys, collections
d=json.load(open(sys.argv[1]))
for name,r in d.items():
    if name.startswith('_'): continue
    c=collections.Counter(); first={}
    for k,x,u,pc in r.get('log',[]):
        x=str(x)
        if k in ('@benachrichtigung','@banner','@nachricht','@nachricht!') or (k=='@handy' and x.startswith('story ')):
            key=x.split('|')[-1].strip() if k in ('@benachrichtigung','@banner') else x
            if k=='@handy': key=' '.join(x.split()[:3])
            c[key]+=1
    dup=[f'{n}× {t[:60]}' for t,n in c.items() if n>1 and any(w in t.lower() for w in ['lynn','selfie','story','gefragt','b07','afterparty','lena.xo','mama'])]
    if dup: print(name, '|', ' || '.join(dup))

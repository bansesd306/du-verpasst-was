import json, glob, os
S='/tmp/claude-0/-home-user/63329671-15b9-5bf8-8198-13df9daf7f87/scratchpad/run/'
d={'_labels':json.load(open(S+'test1.json'))['_labels']}
for f in sorted(glob.glob(S+'w/*.json')):
    n=os.path.basename(f)[:-5]
    if n.startswith('_'): continue
    d[n]=json.load(open(f))
json.dump(d,open(S+'alle.json','w'))
print(len(d)-1)

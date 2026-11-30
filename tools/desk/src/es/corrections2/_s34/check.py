import json,sys
n=sys.argv[1]
d={x['id']:x for x in json.load(open('../../review-in/%s.json'%n))}
def strs(o):
    if isinstance(o,str): yield o
    elif isinstance(o,list):
        for v in o: yield from strs(v)
    elif isinstance(o,dict):
        for v in o.values(): yield from strs(v)
out=json.load(open('../%s.json'%n))
bad=0
for e in out:
    t='\n'.join(strs(d[e['id']]))
    c=t.count(e['find'])
    if c!=1: print('BAD',c,e['id'],e['find'][:70]); bad+=1
    if '—' in e['replace'] or '–' in e['replace']: print('DASH',e['id']); bad+=1
print(len(out),'edits',bad,'bad')

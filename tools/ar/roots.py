#!/usr/bin/env python3
"""Find the root of each verb in verbs.json: the radicals for which morph.py gives the participles (and the
verbal noun, forms II to X) that Wiktionary lists. Prints one line per verb; used once to write the roots down."""
import itertools, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import morph
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
K = json.load(open(os.path.join(HERE, 'vendor', 'kaikki-verbs.json'), encoding='utf-8'))
s = open(os.path.join(ROOT, 'arabiya', 'data', 'verbs.js'), encoding='utf-8').read()
V = json.loads(re.search(r'var V = (.*?);\n  if', s, re.S).group(1))
def norm(x): return (x or '').replace('ـ', '').replace('ٰ', '')
MK = re.compile('[ً-ٰٟ]')
for v in V:
    es = K.get(v['v'], [])
    aps = {norm(e['ap']) for e in es if e.get('ap')}; pps = {norm(e['pp']) for e in es if e.get('pp')}
    mss = {norm(m) for e in es for m in e['ms']}
    letters = sorted(set(MK.sub('', v['v']).replace('أ', 'ء').replace('إ', 'ء').replace('آ', 'ءا').replace('ؤ', 'ء').replace('ئ', 'ء').replace('ى', 'ي').replace('ا', '')) | set('وي'))
    hits = []
    for r in itertools.product(letters, repeat=3):
        if r[0] == r[1] == r[2]: continue
        try: ap, pp = morph.participles(r, v['form'])
        except Exception: continue
        if aps and norm(ap) not in aps: continue
        if pps and pp and norm(pp) not in pps: continue
        if v['form'] > 1 and mss and norm(morph.masdar(r, v['form'])) not in mss: continue
        hits.append(''.join(r))
    bare = MK.sub('', v['v'])
    hits = [h for h in hits if all(c in bare.replace('أ', 'ء').replace('إ', 'ء').replace('آ', 'ء').replace('ؤ', 'ء').replace('ئ', 'ء').replace('ى', 'ي') + 'وي' for c in h)]
    print(v['v'], v['form'], ' '.join(hits) or 'NONE')

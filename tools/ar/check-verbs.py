#!/usr/bin/env python3
"""Check arabiya/data/verbs.js against the Wiktionary (kaikki) Arabic data, form by form.
  python3 tools/ar/check-verbs.py [-v] [verb ...]     (needs tools/ar/vendor/kaikki-verbs.json, see kaikki-index.py)
Prints, per tense, how many forms agree, and every disagreement with -v. A verb the dump lacks is listed as absent."""
import json, os, re, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
K = json.load(open(os.path.join(HERE, 'vendor', 'kaikki-verbs.json'), encoding='utf-8'))
s = open(os.path.join(ROOT, 'arabiya', 'data', 'verbs.js'), encoding='utf-8').read()
V = json.loads(re.search(r'var V = (.*?);\n  if', s, re.S).group(1))
def norm(x):
    x = unicodedata.normalize('NFC', x or '').replace('ـ', '').replace('ٱ', 'ا')
    x = x.replace('ٰ', '')
    return x
def pick(v):
    c = K.get(v['v']) or K.get(norm(v['v'])) or []
    return c
args = [a for a in sys.argv[1:] if not a.startswith('-')]
verbose = '-v' in sys.argv
tot, bad, absent, per = 0, 0, [], {}
for v in V:
    if args and v['v'] not in args and re.sub('[ً-ٰٟ]', '', v['v']) not in args: continue
    es = pick(v)
    if not es: absent.append(v['v']); continue
    for key, tab in v['f'].items():
        if not isinstance(tab, dict): continue
        for p, form in tab.items():
            ok = False; seen = []
            for e in es:
                for g in (e['f'].get(key) or {}).get(p, []): seen.append(g)
            if not seen: continue
            tot += 1; per.setdefault(key, [0, 0]); per[key][0] += 1
            if norm(form) in [norm(x) for x in seen]: continue
            bad += 1; per[key][1] += 1
            if verbose: print(v['v'], key, p, form, '| kaikki:', ' / '.join(seen))
    for fld, kf in (('ap', 'ap'), ('pp', 'pp')):
        if fld in v:
            g = [e[kf] for e in es if e.get(kf) and not re.match('[a-zA-Z-]', e[kf])]
            if g:
                tot += 1; per.setdefault(fld, [0, 0]); per[fld][0] += 1
                if norm(v[fld]) not in [norm(x) for x in g]:
                    bad += 1; per[fld][1] += 1
                    if verbose: print(v['v'], fld, v[fld], '| kaikki:', ' / '.join(g))
    if 'ms' in v:
        g = [m for e in es for m in e['ms']]
        if g:
            tot += 1; per.setdefault('ms', [0, 0]); per['ms'][0] += 1
            if norm(v['ms']) not in [norm(x) for x in g]:
                bad += 1; per['ms'][1] += 1
                if verbose: print(v['v'], 'ms', v['ms'], '| kaikki:', ' / '.join(g))
print('compared', tot, 'forms, differ', bad); print({k: tuple(x) for k, x in per.items()})
print('absent from the dump:', ' '.join(absent))

#!/usr/bin/env python3
"""Index the Wiktionary (kaikki) Arabic dump for verb checking: tools/ar/vendor/kaikki-verbs.json
(gitignored). Keyed by the vocalised 3rd person masculine past of each verb. Used by check-verbs.py only.
  python3 tools/ar/kaikki-index.py
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'vendor', 'kaikki-arabic.jsonl')
OUT = os.path.join(HERE, 'vendor', 'kaikki-verbs.json')

def person(t):
    s = set(t)
    if 'first-person' in s: return 'nahnu' if 'plural' in s else 'ana'
    if 'second-person' in s:
        if 'dual' in s: return 'antuma'
        if 'plural' in s: return 'antunna' if 'feminine' in s else 'antum'
        return 'anti' if 'feminine' in s else 'anta'
    if 'third-person' in s:
        if 'dual' in s: return 'humaf' if 'feminine' in s else 'huma'
        if 'plural' in s: return 'hunna' if 'feminine' in s else 'hum'
        return 'hiya' if 'feminine' in s else 'huwa'
    return None

def tense(t):
    s = set(t)
    if 'imperative' in s: return 'amr'
    pas = 'passive' in s
    if 'past' in s: return 'madi_m' if pas else 'madi'
    if 'non-past' in s and 'indicative' in s: return 'mudari_m' if pas else 'mudari'
    if 'subjunctive' in s: return 'mansub_m' if pas else 'mansub'
    if 'jussive' in s: return 'majzum_m' if pas else 'majzum'
    return None

out = {}
for line in open(SRC, encoding='utf-8'):
    d = json.loads(line)
    if d.get('pos') != 'verb': continue
    fs = d.get('forms') or []
    conj = [f for f in fs if f.get('source') == 'conjugation']
    if not conj: continue
    e = {'f': {}, 'ms': [], 'ap': None, 'pp': None, 'head': (d.get('head_templates') or [{}])[0].get('expansion', ''), 'args': ((d.get('head_templates') or [{}])[0].get('args') or {}).get('1', ''), 'word': d.get('word')}
    canon = None
    for f in fs:
        if 'canonical' in f.get('tags', []): canon = f['form']
    for f in conj:
        t = f.get('tags', [])
        if 'participle' in t:
            e['pp' if 'passive' in t else 'ap'] = f['form']; continue
        if 'noun-from-verb' in t:
            if f['form'] not in e['ms']: e['ms'].append(f['form'])
            continue
        k, p = tense(t), person(t)
        if k and p:
            e['f'].setdefault(k, {}).setdefault(p, [])
            if f['form'] not in e['f'][k][p]: e['f'][k][p].append(f['form'])
    h = (e['f'].get('madi') or {}).get('huwa')
    if not h: continue
    e['canon'] = canon
    out.setdefault(h[0], []).append(e)
json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), 'verbs indexed ->', OUT)

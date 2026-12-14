#!/usr/bin/env python3
"""Ṭalāqa verbs: conjugate tools/ar/src/verbs.json with Qutrub (GPL, run at
build time only; only its output is shipped) into arabiya/data/verbs.js.
  tools/ar/vendor/venv/bin/python tools/ar/build-verbs.py
Rows of src/verbs.json: [verb, vowel of the present (form I), meaning, verbal noun, {root, form, np, na, lex}].
  np: no passive (the verb takes no object); na: no command; lex: keep the verbal noun as written (a lexical
  masdar, not the pattern one). The verbal noun of forms II to X, the participles and the root type come from
  morph.py, from the root and the form. Form I verbal nouns are data (Wiktionary's list).
"""
import json, os, re, sys
from libqutrub import conjugator
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import morph

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(HERE, 'src', 'verbs.json')
OUT = os.path.join(ROOT, 'arabiya', 'data', 'verbs.js')

PV = {'a': 'فتحة', 'i': 'كسرة', 'u': 'ضمة', '': 'فتحة'}
TENSES = {
    'madi': 'الماضي المعلوم', 'mudari': 'المضارع المعلوم', 'mansub': 'المضارع المنصوب',
    'majzum': 'المضارع المجزوم', 'amr': 'الأمر', 'madi_m': 'الماضي المجهول', 'mudari_m': 'المضارع المجهول',
}
PERSONS = {
    'ana': 'أنا', 'anta': 'أنت', 'anti': 'أنتِ', 'huwa': 'هو', 'hiya': 'هي', 'nahnu': 'نحن',
    'antum': 'أنتم', 'antunna': 'أنتن', 'hum': 'هم', 'hunna': 'هن',
    'antuma': 'أنتما', 'huma': 'هما', 'humaf': 'هما مؤ',
}
# Forms Qutrub gives that a learner should not meet, or where common usage differs.
OVERRIDES = {
    # the short imperatives everyone uses
    ('أَخَذَ', 'amr'): {'anta': 'خُذْ', 'anti': 'خُذِي', 'antum': 'خُذُوا', 'antunna': 'خُذْنَ', 'antuma': 'خُذَا'},
    ('أَكَلَ', 'amr'): {'anta': 'كُلْ', 'anti': 'كُلِي', 'antum': 'كُلُوا', 'antunna': 'كُلْنَ', 'antuma': 'كُلَا'},
    # Qutrub takes the past stem's vowel for these hollow imperatives (نِمْ, خِفْ)
    ('نَامَ', 'amr'): {'anta': 'نَمْ', 'antunna': 'نَمْنَ'},
    ('خَافَ', 'amr'): {'anta': 'خَفْ', 'antunna': 'خَفْنَ'},
    # nobody says جِئْ, جِيئِي: come is تَعَالَ
    ('جَاءَ', 'amr'): {'anta': 'تَعَالَ', 'anti': 'تَعَالَيْ', 'antum': 'تَعَالَوْا', 'antunna': 'تَعَالَيْنَ', 'antuma': 'تَعَالَيَا'},
    ('سَأَلَ', 'amr'): {'anta': 'اِسْأَلْ', 'anti': 'اِسْأَلِي', 'antum': 'اِسْأَلُوا', 'antunna': 'اِسْأَلْنَ', 'antuma': 'اِسْأَلَا'},
}
NO_AMR = {'تَمَّ', 'أَمْكَنَ', 'وَجَبَ', 'قَلَّ', 'حَصَلَ', 'وَقَعَ', 'وَرَدَ', 'صَدَرَ', 'تَكَوَّنَ', 'تَوَفَّرَ', 'اِنْعَكَسَ', 'اِنْفَجَرَ', 'اِنْسَحَبَ', 'كَانَ', 'رَأَى', 'اِسْتَطَاعَ', 'مَاتَ', 'حَدَثَ', 'أَصْبَحَ', 'صَارَ', 'ظَهَرَ', 'سَقَطَ', 'اِحْتَاجَ', 'بَقِيَ', 'وَجَدَ', 'أَدْرَكَ'}
DOUBLED = re.compile('[\u0651\u064e]{2}$')       # رَدَّ, أَحَبَّ, اِهْتَمَّ: the last two letters are one
def double_fix(v, key, t, subj):
    """Doubled verbs: لَمْ يَرُدَّ, not يَرْدُدْ; رُدَّ, أَحِبَّ, اِهْتَمَّ, not اُرْدُدْ."""
    t = dict(t)
    for p, q in PERSONS.items():
        x = (subj.get(q) or '').strip()
        if not DOUBLED.search(x):               # only where the subjunctive ends in the doubled letter and a
            continue
        if key == 'majzum':
            t[p] = x
        elif p == 'anta':
            rest = x[2:]                             # without the prefix and its vowel
            t[p] = ('أَ' + rest) if bare(v).startswith('أ') else rest if rest[1:2] in ('َ', 'ُ', 'ِ') else 'اِ' + rest
    return t

MARKS = re.compile('[ً-ٰٟ]')
def bare(s): return MARKS.sub('', s)

TA = re.compile('تْت([\u064e\u064f\u0650])')           # hollow verbs whose last radical is tā': مُتُّ, not مُتْتُ
YA = re.compile('^(.)\u064f(.\u0652)')                    # hollow yā passive, closed syllable: بِعْتُ, not بُعْتُ

def main():
    rows = json.load(open(SRC, encoding='utf-8'))
    band, out, rank = 'A1', [], 0
    for row in rows:
        if len(row) == 1: band = row[0]; continue
        v, pv, en, ms, x = row
        root, form = morph.nr(tuple(x['root'])), x['form']
        ty = morph.root_type(root)
        rank += 1
        r = conjugator.conjugate(v, PV[pv], True, True, True, True, True, True, False, True, display_format='DICT')
        if not r:
            print('NO CONJUGATION', v, file=sys.stderr); sys.exit(1)
        f = {}
        for key, q in TENSES.items():
            if key == 'amr' and v in NO_AMR: continue
            if key.endswith('_m') and x.get('np'): continue
            d = r.get(q, {})
            t = {}
            for p, qp in PERSONS.items():
                form_ = (d.get(qp) or '').strip()
                if form_: t[p] = form_
            t.update(OVERRIDES.get((v, key), {}))
            if key in ('madi', 'madi_m'):                  # the plural past ends in a silent m: كَتَبْتُمْ
                t = {p: re.sub('تُم$', 'تُمْ', y) for p, y in t.items()}
            if ty == 'hollow' and root[2] == 'ت' and key in ('madi', 'madi_m'):
                t = {p: TA.sub('تّ\\1', y) for p, y in t.items()}
            if key == 'madi_m' and form == 1 and ty == 'hollow' and root[1] == 'ي':
                t = {p: YA.sub('\\1\u0650\\2', y) for p, y in t.items()}
            if DOUBLED.search(v) and key in ('majzum', 'amr'):
                t = double_fix(v, key, t, r.get(TENSES['mansub'], {}))
            if key == 'madi_m' and form in (5, 6) and root[0] == 'و':   # Qutrub drops the wāw: تُقِّعَ for تُوُقِّعَ
                t = {p: ('تُوُ' + y[2:]) if y.startswith('تُ') and y[2:3] != 'و' else y for p, y in t.items()}
            if x.get('fi'):                                          # fa'ila, doubled: مَسِسْتُ, ظَلِلْتُ
                t = {p: re.sub('^(.)\u064e(.)\u064e(?=.\u0652)', '\\1\u064e\\2\u0650', y) if key == 'madi' else y for p, y in t.items()}
            if t: f[key] = t
        if form > 1 and not x.get('lex'): ms = morph.masdar(root, form)
        ap, pp = morph.participles(root, form)
        row = {'v': v, 'en': en, 'ms': ms, 'form': form, 'root': ''.join(root), 'ty': ty, 'pv': pv or None, 'b': band, 'r': rank, 'ap': ap}
        if pp and not x.get('np'): row['pp'] = pp
        row['f'] = f
        out.append(row)
    head = ('/* Ṭalāqa verbs: generated by tools/ar/build-verbs.py from tools/ar/src/verbs.json.\n'
            ' * Tenses by Qutrub (Taha Zerrouki, GPL), used at build time only; participles and verbal nouns by tools/ar/morph.py. Do not edit. */\n')
    body = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    js = head + '(function (root) {\n  var V = ' + body + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = V;\n  else root.AR_VERBS = V;\n})(this);\n'
    open(OUT, 'w', encoding='utf-8').write(js)
    print(len(out), 'verbs ->', os.path.relpath(OUT, ROOT))

if __name__ == '__main__':
    main()

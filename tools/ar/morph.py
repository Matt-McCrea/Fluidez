"""Ṭalāqa verb morphology from root and pattern: the active and passive participles of forms I to X and the
verbal nouns (masdar) of forms II to X, with the root type worked out from the root itself.
Qutrub (build-verbs.py) conjugates the tenses; this module does what Qutrub does not.
  root: a tuple of letters (3 or 4), form: 1 to 10.  Form I masdar is data, not a rule (see verbs.json).
Checked against Wiktionary (kaikki) by check-verbs.py."""
import re

A, U, I, SK, SH = 'َ', 'ُ', 'ِ', 'ْ', 'ّ'
TK, TF = 'ٍ', 'ً'              # tanwin kasra, tanwin fatha
MARKS = set([A, U, I, SK, SH, TK, TF, 'ٌ'])
HZ = 'ء'
WEAK = 'وي'

def nr(r):
    """hamza seats in a root are all the bare hamza: أ إ ؤ ئ -> ء; alif maqsura -> yā"""
    return tuple({'أ': HZ, 'إ': HZ, 'آ': HZ, 'ؤ': HZ, 'ئ': HZ, 'ى': 'ي'}.get(c, c) for c in r)

def root_type(r):
    """sound, hamzated, doubled, assimilated, hollow, defective, doubly weak (a list of labels, the first is the main one)"""
    r = nr(r)
    c1, c2, c3 = r[0], r[1], r[-1]
    n = (c1 in WEAK) + (c2 in WEAK) + (c3 in WEAK)
    if len(r) == 3 and c2 == c3 and c2 not in WEAK: return 'doubled'
    if n >= 2 and not (c1 in WEAK and c2 in WEAK and c3 not in WEAK): return 'doubly weak'
    if c3 in WEAK: return 'defective'
    if c2 in WEAK: return 'hollow'
    if c1 in WEAK: return 'assimilated'
    if HZ in r: return 'hamzated'
    return 'sound'

def seat(s):
    """put the hamza on its seat by the vowels round it: each bare hamza (U+0621) in s is resolved."""
    out = list(s)
    for i, ch in enumerate(out):
        if ch != HZ: continue
        j = i - 1
        while j >= 0 and out[j] == SH: j -= 1
        before = out[j] if j >= 0 else ''
        prev = {A: 'a', U: 'u', I: 'i', SK: 's', TK: 'i', TF: 'a'}.get(before)
        if before == 'ا': prev = 'aa'
        elif before in 'وي' and before: prev = 'uu' if before == 'و' else 'ii'
        k = i + 1
        nxt = out[k] if k < len(out) else ''
        if nxt == SH and k + 1 < len(out): nxt = out[k + 1]
        nx = {A: 'a', U: 'u', I: 'i', SK: 's', TK: 'i', TF: 'a'}.get(nxt, 'end')
        rank = {'i': 3, 'ii': 3, 'u': 2, 'a': 1, 's': 0, 'uu': 0, 'aa': 0, None: 0}
        if prev in ('uu',) and nx in ('end', 's'): out[i] = HZ; continue
        if nxt == TK and prev in ('aa', 'uu', 'ii'): out[i] = HZ; continue          # جَاءٍ
        if prev == 'ii': out[i] = HZ if nx == 'end' else 'ئ'; continue                # مَجِيء, تَهْيِئَة
        if prev == 'aa' and nx in ('a', 'end', 's'): out[i] = HZ; continue
        if prev == 'uu' and nx != 'end': out[i] = 'ؤ'; continue
        top = max([prev, nx], key=lambda x: rank.get(x, 0) if x != 'aa' else 0)
        sym = {'i': 'ئ', 'u': 'ؤ', 'a': 'أ'}.get(top)
        if prev in ('aa',) and nx in ('i', 'u'): sym = 'ئ' if nx == 'i' else 'ؤ'
        out[i] = sym or HZ
    return ''.join(out)

def fix(s):
    """seat the hamzas, then write the shadda before its vowel, as Qutrub and the rest of the course do"""
    return re.sub('([\u064b-\u0650])\u0651', '\u0651\\1', seat(s))

ASSIM8 = {(HZ, 'خ', 'ذ')}                 # اِتَّخَذَ (root أ خ ذ) assimilates like a wāw

def sub(c1, form, r=()):
    """the first radical's part of form VIII: ifta'ala assimilates"""
    if c1 in 'وي' or tuple(r) in ASSIM8: return 'تَّ'.replace('َّ', A + SH)
    if c1 in 'صضطظ': return c1 + SK + 'ط' + A
    if c1 == 'ز': return c1 + SK + 'د' + A
    if c1 in 'دذث': return c1 + A + SH
    return c1 + SK + 'ت' + A

def participles(r, form):
    """(active, passive) participles, passive None where there is none"""
    r = nr(r)
    c1, c2, c3 = r[0], r[1], r[-1]
    ty = root_type(r)
    defect = c3 in WEAK or (len(r) == 3 and c3 == HZ and False)
    hollow = c2 in WEAK and len(r) == 3 and c3 not in WEAK and not (c2 == c3)
    dbl = len(r) == 3 and c2 == c3 and c2 != HZ
    ya = c3 == 'ي' or c3 == 'ى'
    if form == 1:
        if dbl: ap = c1 + A + 'ا' + c2 + SH
        elif defect: ap = ('آ' if c1 == HZ else c1 + A + 'ا') + c2 + TK
        elif hollow:
            ap = c1 + A + 'ا' + HZ + (TK if c3 == HZ else I + c3)
            if c3 == HZ: ap = c1 + A + 'ا' + HZ + TK
        else: ap = ('آ' if c1 == HZ else c1 + A + 'ا') + c2 + I + c3
        if defect: pp = 'م' + A + c1 + SK + c2 + (I + 'ي' if c3 == 'ي' else U + 'و') + SH
        elif hollow: pp = 'م' + A + c1 + ((U + 'و') if c2 == 'و' else (I + 'ي')) + c3
        else: pp = 'م' + A + c1 + SK + c2 + U + 'و' + c3
        return fix(ap), fix(pp)
    if form == 2:
        if defect: return fix('م' + U + c1 + A + c2 + TK + SH), fix('م' + U + c1 + A + c2 + TF + SH + 'ى')
        return fix('م' + U + c1 + A + c2 + I + SH + c3), fix('م' + U + c1 + A + c2 + A + SH + c3)
    if form == 3:
        b = 'م' + U + c1 + A + 'ا'
        if defect: return fix(b + c2 + TK), fix(b + c2 + TF + 'ى')
        if dbl: return fix(b + c2 + SH), fix(b + c2 + SH)
        return fix(b + c2 + I + c3), fix(b + c2 + A + c3)
    if form == 4:
        if defect: return fix('م' + U + c1 + SK + c2 + TK), fix('م' + U + c1 + SK + c2 + TF + 'ى')
        if hollow: return fix('م' + U + c1 + I + 'ي' + c3), fix('م' + U + c1 + A + 'ا' + c3)
        if dbl: return fix('م' + U + c1 + I + c2 + SH), fix('م' + U + c1 + A + c2 + SH)
        if c1 in 'وي': return fix('م' + U + 'و' + c2 + I + c3), fix('م' + U + 'و' + c2 + A + c3)      # مُوجِد, not مُوْجِد
        return fix('م' + U + c1 + SK + c2 + I + c3), fix('م' + U + c1 + SK + c2 + A + c3)
    if form == 5:
        b = 'م' + U + 'ت' + A + c1 + A + c2
        if defect: return fix(b + TK + SH), fix(b + TF + SH + 'ى')
        return fix(b + I + SH + c3), fix(b + A + SH + c3)
    if form == 6:
        b = 'م' + U + 'ت' + A + c1 + A + 'ا'
        if defect: return fix(b + c2 + TK), fix(b + c2 + TF + 'ى')
        if dbl: return fix(b + c2 + SH), fix(b + c2 + SH)
        return fix(b + c2 + I + c3), fix(b + c2 + A + c3)
    if form == 7:
        b = 'م' + U + 'ن' + SK + c1
        if defect: return fix(b + A + c2 + TK), fix(b + A + c2 + TF + 'ى')
        if hollow: return fix(b + A + 'ا' + c3), fix(b + A + 'ا' + c3)
        if dbl: return fix(b + A + c2 + SH), fix(b + A + c2 + SH)
        return fix(b + A + c2 + I + c3), fix(b + A + c2 + A + c3)
    if form == 8:
        b = 'م' + U + sub(c1, 8, r)
        if defect: return fix(b + c2 + TK), fix(b + c2 + TF + 'ى')
        if hollow: return fix(b + 'ا' + c3), fix(b + 'ا' + c3)
        if dbl: return fix(b + c2 + SH), fix(b + c2 + SH)
        return fix(b + c2 + I + c3), fix(b + c2 + A + c3)
    if form == 9:
        return fix('م' + U + c1 + SK + c2 + A + c3 + SH), None
    if form == 10:
        b = 'م' + U + 'س' + SK + 'ت' + A + c1
        if defect: return fix(b + SK + c2 + TK), fix(b + SK + c2 + TF + 'ى')
        if hollow: return fix(b + I + 'ي' + c3), fix(b + A + 'ا' + c3)
        if dbl: return fix(b + I + c2 + SH), fix(b + A + c2 + SH)
        return fix(b + SK + c2 + I + c3), fix(b + SK + c2 + A + c3)
    raise ValueError(form)

def masdar(r, form):
    """verbal noun of forms II to X by rule (form I is data)"""
    r = nr(r)
    c1, c2, c3 = r[0], r[1], r[-1]
    defect = c3 in WEAK
    hollow = c2 in WEAK and len(r) == 3 and c3 not in WEAK and c2 != c3
    dbl = len(r) == 3 and c2 == c3 and c2 != HZ
    if form == 2:
        if defect: return fix('ت' + A + c1 + SK + c2 + I + 'ي' + A + 'ة')
        if c3 == HZ: return fix('ت' + A + c1 + SK + c2 + I + c3 + A + 'ة')
        return fix('ت' + A + c1 + SK + c2 + I + 'ي' + c3)
    if form == 3:
        b = 'م' + U + c1 + A + 'ا'
        if defect: return fix(b + c2 + A + 'ا' + 'ة')
        if dbl: return fix(b + c2 + A + SH + 'ة')
        return fix(b + c2 + A + c3 + A + 'ة')
    if form == 4:
        if c1 in (HZ, 'و', 'ي'):                  # the first radical turns to yā after the kasra: إِيمَان, إِيقَاف
            if defect or c3 == HZ: return fix('إ' + I + 'ي' + c2 + A + 'ا' + HZ)
            return fix('إ' + I + 'ي' + c2 + A + 'ا' + c3)
        if defect or c3 == HZ: return fix('إ' + I + c1 + SK + c2 + A + 'ا' + HZ)
        if hollow: return fix('إ' + I + c1 + A + 'ا' + c3 + A + 'ة')
        return fix('إ' + I + c1 + SK + c2 + A + 'ا' + c3)
    if form == 5:
        b = 'ت' + A + c1 + A + c2
        if defect: return fix(b + TK + SH)
        return fix(b + U + SH + c3)
    if form == 6:
        b = 'ت' + A + c1 + A + 'ا'
        if defect: return fix(b + c2 + TK)
        if dbl: return fix(b + c2 + SH)
        return fix(b + c2 + U + c3)
    if form == 7:
        b = 'ا' + I + 'ن' + SK + c1 + I
        if defect: return fix(b + c2 + A + 'ا' + HZ)
        if hollow: return fix(b + 'ي' + A + 'ا' + c3)
        return fix(b + c2 + A + 'ا' + c3)
    if form == 8:
        if c1 in 'وي' or tuple(r) in ASSIM8: b = 'ا' + I + 'ت' + I + SH
        elif c1 in 'صضطظ': b = 'ا' + I + c1 + SK + 'ط' + I
        elif c1 == 'ز': b = 'ا' + I + c1 + SK + 'د' + I
        elif c1 in 'دذث': b = 'ا' + I + c1 + I + SH
        else: b = 'ا' + I + c1 + SK + 'ت' + I
        if defect: return fix(b + c2 + A + 'ا' + HZ)
        if hollow: return fix(b + 'ي' + A + 'ا' + c3)
        return fix(b + c2 + A + 'ا' + c3)
    if form == 9:
        return fix('ا' + I + c1 + SK + c2 + I + c3 + A + 'ا' + c3)
    if form == 10:
        b = 'ا' + I + 'س' + SK + 'ت' + I
        if c1 in 'وي':                             # istīrād, istīlāʾ, istīqāẓ
            return fix(b + 'ي' + c2 + A + 'ا' + (HZ if defect else c3))
        if defect: return fix(b + c1 + SK + c2 + A + 'ا' + HZ)
        if hollow: return fix(b + c1 + A + 'ا' + c3 + A + 'ة')
        return fix(b + c1 + SK + c2 + A + 'ا' + c3)
    raise ValueError(form)

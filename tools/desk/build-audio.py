#!/usr/bin/env python3
"""Voices for the desk: tools/ar/vendor/venv/bin/python tools/desk/build-audio.py <lang> [--add]
Clips once into tools/desk/vendor/<lang>/ (gitignored), one bundle per chapter in desk/<lang>/audio/<ch>-<hash>.bin,
map in desk/<lang>/data/audio/<ch>.js (FNV-1a of the line -> [bundle, offset, length]). Rerun node build after, so course.audio lists them."""
import asyncio, hashlib, json, os, re, subprocess, sys, unicodedata
import edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = sys.argv[1]
BASE = ('+0Hz', '-10%')
def _p(*rows): return [(v, sx, pi, ra) for v, sx, pi, ra in rows]
def _pair(f, m):   # (female voices, male voices) -> pool, first of each sex is the voice in use before pools
    return [(v, 'f', BASE[0], BASE[1]) for v in f] + [(v, 'm', BASE[0], BASE[1]) for v in m]
def _var(f, m):   # base, lower and higher variants of one female and one male voice
    r = []
    for v, sx in ((f, 'f'), (m, 'm')): r += [(v, sx, '+0Hz', '-10%'), (v, sx, '-12Hz', '-15%'), (v, sx, '+10Hz', '-5%')]
    return r
_ar = [('JO', 'Sana', 'Taim'), ('SA', 'Zariyah', 'Hamed'), ('EG', 'Salma', 'Shakir'), ('LB', 'Layla', 'Rami'), ('SY', 'Amany', 'Laith'), ('IQ', 'Rana', 'Bassel'),
       ('KW', 'Noura', 'Fahed'), ('AE', 'Fatima', 'Hamdan'), ('BH', 'Laila', 'Ali'), ('QA', 'Amal', 'Moaz'), ('OM', 'Aysha', 'Abdullah'), ('YE', 'Maryam', 'Saleh')]
_es = [('CO', 'Salome', 'Gonzalo'), ('MX', 'Dalia', 'Jorge'), ('US', 'Paloma', 'Alonso'), ('PE', 'Camila', 'Alex'), ('VE', 'Paola', 'Sebastian'), ('CL', 'Catalina', 'Lorenzo'), ('AR', 'Elena', 'Tomas')]
# first entry of each sex = the voice used before pools, so old clips stay valid
POOLS = {'es': _pair(['es-%s-%sNeural' % (c, f) for c, f, m in _es], ['es-%s-%sNeural' % (c, m) for c, f, m in _es]),
         'fr': _pair(['fr-FR-DeniseNeural', 'fr-FR-VivienneMultilingualNeural', 'fr-FR-YvetteNeural'], ['fr-FR-HenriNeural', 'fr-FR-RemyMultilingualNeural', 'fr-FR-YvesNeural']),
         'nl': _pair(['nl-NL-FennaNeural', 'nl-NL-ColetteNeural'], ['nl-NL-MaartenNeural']) + [('nl-NL-MaartenNeural', 'm', '-12Hz', '-15%'), ('nl-NL-MaartenNeural', 'm', '+10Hz', '-5%')],   # one male voice: two variants
         'ar': _pair(['ar-%s-%sNeural' % (c, f) for c, f, m in _ar], ['ar-%s-%sNeural' % (c, m) for c, f, m in _ar]),
         'lev': _var('ar-JO-SanaNeural', 'ar-JO-TaimNeural'),   # the cast of the Levantine desk: two Jordanian voices, each at three pitches and paces
         'ga': _var('ga-IE-OrlaNeural', 'ga-IE-ColmNeural'), 'ru': _var('ru-RU-SvetlanaNeural', 'ru-RU-DmitryNeural'),
         'el': _var('el-GR-AthinaNeural', 'el-GR-NestorasNeural')}
POOL = POOLS[L]
# role names (a man, a doctor, a seller) are not one person: they take a voice per piece, like a narrator
GENERIC = {'es': {'Señor', 'Señora', 'Vendedor', 'Vendedora', 'Empleado', 'Empleada', 'Periodista', 'Policía', 'Hombre', 'Mujer', 'Recepcionista', 'Profesora', 'Profesor', 'Abuela', 'Abuelo', 'Enfermera', 'Inspector', 'Tío', 'Tía', 'Taxista', 'Gerente', 'Mesero', 'Mesera', 'Doctor', 'Doctora', 'Médico', 'Médica'},
           'ga': {'Fear', 'Bean', 'Freastalaí', 'Dochtúir', 'Garda', 'Siopadóir', 'Cailín', 'Buachaill'}, 'ar': {'Doctor', 'Neighbour'}, 'lev': {'Doctor', 'Neighbour'}, 'fr': set(), 'nl': {'Presentator', 'Buurman', 'Buurvrouw', 'Omroeper', 'Omroepster', 'Chauffeur', 'Medewerker', 'Medewerkster'}, 'ru': set(), 'el': {'Πωλητής', 'Πωλήτρια', 'Σερβιτόρος', 'Σερβιτόρα', 'Φαρμακοποιός', 'Οδηγός', 'Υπάλληλος', 'Εκφωνήτρια', 'Εκφωνητής', 'Ιερέας', 'Περαστική', 'Περαστικός'}}[L]
NARR = {'Narrator', 'Verteller', 'Narrateur', 'Narratrice', 'Narrador', 'Scéalaí', 'Рассказчик', 'Αφηγητής', 'Αφηγήτρια'}
PLAN = '--plan' in sys.argv
CL = os.path.join(ROOT, 'tools/desk/vendor', L); os.makedirs(CL, exist_ok=True)
OUT = os.path.join(ROOT, 'desk', L, 'audio'); os.makedirs(OUT, exist_ok=True)
MAP = os.path.join(ROOT, 'desk', L, 'data/audio'); os.makedirs(MAP, exist_ok=True)
def fnv(x):
    h = 0x811c9dc5
    for b in x.encode('utf-8'): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return '%08x' % h
SAY = {}   # Levantine: the text the voice is sent for a line (tools/lev/say.js from its tr); the clip key stays the line, with the respelling
LOWER = {'lev': {'Abu Ṭāriq', 'Khālid'}}   # characters that take the lower male variant
def spoken(x):
    if L == 'lev' and x in SAY: return SAY[x]
    x = x.replace('*', '')
    if L == 'ru': x = unicodedata.normalize('NFC', unicodedata.normalize('NFD', x).replace('\u0301', ''))   # the voice reads stress marks as noise
    return x
def clip(x, e):   # e = pool entry; base entries keep the old key so old clips are reused
    v, sx, pi, ra = e
    k = (x + '|say|' + SAY[x] if L == 'lev' and x in SAY else x) + '|' + v + ('|11' if L == 'ru' else '|10') + ('' if (pi, ra) == BASE else '|' + pi + '|' + ra)
    return os.path.join(CL, hashlib.sha1(k.encode()).hexdigest()[:16] + '.mp3')
def good(f): return os.path.exists(f) and os.path.getsize(f) > 1000
async def one(x, e, alt, sem, st):
    if good(clip(x, e)): return
    async with sem:
        order = (e,) * 6 + (alt, e) * 4 if L in ('ru', 'el') else (e,) * 3 + (alt,) * 3
        order += ((e[0], e[1]) + BASE,) * 3   # last resort: the same voice at its plain pitch and pace (the service refuses some variant requests for hours)
        for a, t in enumerate(order):
            try:
                await asyncio.wait_for(edge_tts.Communicate(spoken(x), t[0], rate=t[3], pitch=t[2]).save(clip(x, e)), 40)
                if good(clip(x, e)):
                    st['n'] += 1
                    if st['n'] % 200 == 0: print(st['n'], flush=True)
                    return
            except Exception: pass
            await asyncio.sleep(0.4 if L in ('ru', 'el') else 1 + a)
        st['fail'].append(x)
def assign(d):
    """Deterministic voices: characters (named speakers in 2+ pieces, not narrators) get a pool voice by rank of lines; the rest by hash of the piece."""
    sp = d['speakers']
    def sex(s):
        g = sp.get(s or 'Narrator', None)
        if g is None and s and L == 'es':
            first = s.split()[-1] if s.split()[0] in ('Doctor', 'Don', 'El', 'Tío') else s.split()[0]
            g = 'f' if first.endswith('a') and first not in ('Garcia',) or first in ('Carmen', 'Luz', 'Isabel', 'Raquel', 'Beatriz', 'Doña', 'Mujer', 'Vale') else 'm'
        return g if g in ('f', 'm') else None
    seen, cnt, pcs = set(), {}, {}
    for c in d['chapters']:
        for l in c['lines']:
            if l['x'] in seen: continue
            seen.add(l['x']); s = l['s']
            if s and s not in NARR: cnt[s] = cnt.get(s, 0) + 1; pcs.setdefault(s, set()).add(l['p'])
    chars = {s for s in cnt if len(pcs[s]) >= 2 and s not in GENERIC}
    by = {'f': [e for e in POOL if e[1] == 'f'], 'm': [e for e in POOL if e[1] == 'm']}
    unknown = sorted(s for s in chars if sex(s) is None)
    voice, rank = {}, {'f': 0, 'm': 0}
    for s in sorted(chars, key=lambda s: (-cnt[s], s)):
        g = sex(s) or 'f'; voice[s] = by[g][1] if s in LOWER.get(L, ()) and g == 'm' else by[g][rank[g] % len(by[g])]; rank[g] += 1
    def h(k): return int(hashlib.sha1(k.encode('utf-8')).hexdigest()[:12], 16)
    def pick(l):
        s = l['s']
        if s in voice: return voice[s]
        g = sex(s); pool = by[g] if g else POOL
        return pool[h(l['p'] + ('|' + s if s and s not in NARR else '')) % len(pool)]
    def alt(e):
        o = [t for t in by[e[1]] if t[0] != e[0]]
        return o[h(e[0]) % len(o)] if o else e
    return pick, alt, chars, cnt, voice, unknown, sex
async def main():
    d = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools/desk/audio-list.js'), L]))
    pick, alt, chars, cnt, voice, unknown, sex = assign(d)
    if unknown: print('sex unknown, treated as f:', ', '.join(unknown))
    jobs = {}
    for c in d['chapters']:
        for l in c['lines']:
            jobs.setdefault(l['x'], pick(l))
            if l.get('say'): SAY[l['x']] = l['say']
    if PLAN:
        tag = lambda e: '%s %s %s' % (e[0].replace('Neural', ''), e[2], e[3])
        per = {}
        for x, e in jobs.items():
            r = per.setdefault(tag(e), [0, 0]); r[0] += 1; r[1] += good(clip(x, e))
        print(L, 'lines', len(jobs), 'cached', sum(r[1] for r in per.values()), 'new', len(jobs) - sum(r[1] for r in per.values()), 'characters', len(chars))
        for k, r in sorted(per.items(), key=lambda kv: -kv[1][0]): print('  %-44s lines %5d cached %5d new %5d' % (k, r[0], r[1], r[0] - r[1]))
        print('top characters:')
        for s in sorted(chars, key=lambda s: (-cnt[s], s))[:10]: print('  %-24s %5d lines  %s' % (s, cnt[s], tag(voice[s])))
        n = len(d['chapters'])
        for c in [d['chapters'][i * (n - 1) // 5] for i in range(6)]:
            ps = []
            for l in c['lines']:
                if l['p'] not in ps: ps.append(l['p'])
            print('chapter', c['id'], 'narrators:', '; '.join('%s=%s' % (p, tag(pick({'x': '', 's': None, 'p': p}))) for p in ps[:8]))
        return
    sem, st = asyncio.Semaphore(8 if L in ('ru', 'el') else 10 if L == 'ga' else 4), {'n': 0, 'fail': []}
    print(L, len(jobs), 'lines', sum(len(x) for x in jobs), 'chars', flush=True)
    await asyncio.gather(*(one(x, e, alt(e), sem, st) for x, e in jobs.items()))
    # smaller files for the site: 32 kbit mono mp3 (Irish, the largest: 20 kbit AAC at 16 kHz, made with afconvert on a Mac); the 48 kbit originals stay in vendor/
    AAC = L in ('ga', 'lev', 'ar', 'fr', 'nl', 'ru', 'el')   # lev, ar, fr, nl, ru, el bundles live in their own repos (fluidez-audio-<lang>), served by GitHub Pages
    from concurrent.futures import ThreadPoolExecutor
    S32 = CL + ('-aac' if AAC else '-32'); os.makedirs(S32, exist_ok=True)
    def small(f): return os.path.join(S32, os.path.basename(f)[:-4] + '.aac') if AAC else os.path.join(S32, os.path.basename(f))
    def enc(f):
        if AAC:
            if os.path.exists(small(f)) and os.path.getsize(small(f)) > 300: return
            w = small(f)[:-4] + '.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', w], check=False); subprocess.run(['afconvert', '-f', 'adts', '-d', 'aac', '-b', '20000', w, small(f)], check=False); os.path.exists(w) and os.remove(w); return
        if not os.path.exists(small(f)) or os.path.getsize(small(f)) < 500: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '24000', '-b:a', '32k', small(f)], check=False)
    todo = [clip(x, e) for x, e in jobs.items() if good(clip(x, e))]
    with ThreadPoolExecutor(4) as ex: list(ex.map(enc, todo))
    keep = set(); total = 0
    if '--add' in sys.argv:   # keep the bundles there are; the new lines of a chapter go into one small extra bundle
        added = 0
        for c in d['chapters']:
            mp = os.path.join(MAP, c['id'] + '.js'); m, names = {}, []
            if os.path.exists(mp):
                body = open(mp).read(); body = body[body.index('Desk.audio(') + 11:body.rindex(');')]; m, names = json.loads('[' + body + ']')
            blob = bytearray()
            for l in c['lines']:
                f = clip(l['x'], jobs[l['x']])
                if fnv(l['x']) in m or not good(f): continue
                f = small(f) if os.path.exists(small(f)) and os.path.getsize(small(f)) > (300 if AAC else 500) else f
                b = open(f, 'rb').read(); m[fnv(l['x'])] = [len(names), len(blob), len(b)]; blob += b; added += 1
            if not blob: continue
            name = c['id'] + '-' + hashlib.sha1(bytes(blob)).hexdigest()[:8] + '.bin'; names.append(name); total += len(blob)
            open(os.path.join(OUT, name), 'wb').write(blob)
            open(mp, 'w').write('/* generated by tools/desk/build-audio.py */\nDesk.audio(%s,%s);\n' % (json.dumps(m, separators=(',', ':')), json.dumps(names)))
        print('added', added, 'lines, MB', round(total / 1e6, 1), 'new', st['n'], 'failed', len(st['fail']), st['fail'][:5]); return
    for c in d['chapters']:
        blob, m = bytearray(), {}
        for l in c['lines']:
            f = clip(l['x'], jobs[l['x']])
            if not good(f): continue
            f = small(f) if os.path.exists(small(f)) and os.path.getsize(small(f)) > (300 if AAC else 500) else f
            b = open(f, 'rb').read(); m[fnv(l['x'])] = [0, len(blob), len(b)]; blob += b
        if not m: continue
        name = c['id'] + '-' + hashlib.sha1(bytes(blob)).hexdigest()[:8] + '.bin'; keep.add(name); total += len(blob)
        p = os.path.join(OUT, name)
        if not os.path.exists(p): open(p, 'wb').write(blob)
        open(os.path.join(MAP, c['id'] + '.js'), 'w').write('/* generated by tools/desk/build-audio.py */\nDesk.audio(%s,%s);\n' % (json.dumps(m, separators=(',', ':')), json.dumps([name])))
    for f in os.listdir(OUT):
        if f.endswith('.bin') and f not in keep: os.remove(os.path.join(OUT, f))
    print('bundles', len(keep), 'MB', round(total / 1e6, 1), 'new', st['n'], 'failed', len(st['fail']), st['fail'][:5])
asyncio.run(main())

#!/usr/bin/env python3
"""Voices for the desk: tools/ar/vendor/venv/bin/python tools/desk/build-audio.py <lang> [--add]
Clips once into tools/desk/vendor/<lang>/ (gitignored), one bundle per chapter in desk/<lang>/audio/<ch>-<hash>.bin,
map in desk/<lang>/data/audio/<ch>.js (FNV-1a of the line -> [bundle, offset, length]). Rerun node build after, so course.audio lists them."""
import asyncio, hashlib, json, os, re, subprocess, sys, unicodedata
import edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = sys.argv[1]
V = {'es': ('es-CO-SalomeNeural', 'es-CO-GonzaloNeural'), 'fr': ('fr-FR-DeniseNeural', 'fr-FR-HenriNeural'), 'nl': ('nl-NL-FennaNeural', 'nl-NL-MaartenNeural'),
     'ru': ('ru-RU-SvetlanaNeural', 'ru-RU-DmitryNeural'), 'ar': ('ar-JO-SanaNeural', 'ar-JO-TaimNeural'), 'ga': ('ga-IE-OrlaNeural', 'ga-IE-ColmNeural')}[L]
CL = os.path.join(ROOT, 'tools/desk/vendor', L); os.makedirs(CL, exist_ok=True)
OUT = os.path.join(ROOT, 'desk', L, 'audio'); os.makedirs(OUT, exist_ok=True)
MAP = os.path.join(ROOT, 'desk', L, 'data/audio'); os.makedirs(MAP, exist_ok=True)
def fnv(x):
    h = 0x811c9dc5
    for b in x.encode('utf-8'): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return '%08x' % h
def spoken(x):
    x = x.replace('*', '')
    if L == 'ru': x = unicodedata.normalize('NFC', unicodedata.normalize('NFD', x).replace('\u0301', ''))   # the voice reads stress marks as noise
    return x
def clip(x, v): return os.path.join(CL, hashlib.sha1((x + '|' + v + ('|11' if L == 'ru' else '|10')).encode()).hexdigest()[:16] + '.mp3')
def good(f): return os.path.exists(f) and os.path.getsize(f) > 1000
async def one(x, vs, sem, st):
    if good(clip(x, vs[0])): return
    async with sem:
        order = (vs[0],) * 6 + (vs[1], vs[0]) * 4 if L == 'ru' else (vs[0],) * 3 + (vs[1],) * 3
        for a, v in enumerate(order):
            try:
                await asyncio.wait_for(edge_tts.Communicate(spoken(x), v, rate='-10%').save(clip(x, vs[0])), 40)
                if good(clip(x, vs[0])):
                    st['n'] += 1
                    if st['n'] % 200 == 0: print(st['n'], flush=True)
                    return
            except Exception: pass
            await asyncio.sleep(0.4 if L == 'ru' else 1 + a)
        st['fail'].append(x)
async def main():
    d = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools/desk/audio-list.js'), L]))
    sp = d['speakers']; alt = {}
    def voices(s):
        g = sp.get(s or 'Narrator', None)
        if g is None and s and L == 'es':
            first = s.split()[-1] if s.split()[0] in ('Doctor', 'Don', 'El', 'Tío') else s.split()[0]
            g = 'f' if first.endswith('a') and first not in ('Garcia',) or first in ('Carmen', 'Luz', 'Isabel', 'Raquel', 'Beatriz', 'Doña', 'Mujer', 'Vale') else 'm'
        if g is None: g = 'f'
        return V if g == 'f' else (V[1], V[0])
    sem, st = asyncio.Semaphore(8 if L == 'ru' else 10 if L == 'ga' else 4), {'n': 0, 'fail': []}
    jobs = {}
    for c in d['chapters']:
        for l in c['lines']: jobs.setdefault(l['x'], voices(l['s']))
    print(L, len(jobs), 'lines', sum(len(j) for j in jobs), 'chars', flush=True)
    await asyncio.gather(*(one(x, v, sem, st) for x, v in jobs.items()))
    # smaller files for the site: 32 kbit mono mp3 (Irish, the largest: 20 kbit AAC at 16 kHz, made with afconvert on a Mac); the 48 kbit originals stay in vendor/
    AAC = L == 'ga'
    from concurrent.futures import ThreadPoolExecutor
    S32 = CL + ('-aac' if AAC else '-32'); os.makedirs(S32, exist_ok=True)
    def small(f): return os.path.join(S32, os.path.basename(f)[:-4] + '.aac') if AAC else os.path.join(S32, os.path.basename(f))
    def enc(f):
        if AAC:
            if os.path.exists(small(f)) and os.path.getsize(small(f)) > 300: return
            w = small(f)[:-4] + '.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', w], check=False); subprocess.run(['afconvert', '-f', 'adts', '-d', 'aac', '-b', '20000', w, small(f)], check=False); os.path.exists(w) and os.remove(w); return
        if not os.path.exists(small(f)) or os.path.getsize(small(f)) < 500: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '24000', '-b:a', '32k', small(f)], check=False)
    todo = [clip(x, vs[0]) for x, vs in jobs.items() if good(clip(x, vs[0]))]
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
                f = clip(l['x'], jobs[l['x']][0])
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
            f = clip(l['x'], jobs[l['x']][0])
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

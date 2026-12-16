#!/usr/bin/env python3
"""The phone's own Ammani clips: tools/ar/vendor/venv/bin/python tools/lev/build-word-audio.py [--plan]
The lines of the Ṭalāqa Ammani track that no desk piece has (words, phrases, card examples: node tools/lev/build-phone.js --missing),
voiced as the desk voices its lines (tools/desk/build-audio.py lev): ar-JO Sana or Taim at the desk's plain pitch and pace, sent the
say respelling (tools/lev/say.js), never the display spelling; 20 kbit AAC at 16 kHz. The clips cache in tools/desk/vendor/lev (the
same names as build-audio.py, so a line the desk has voiced the same way is not voiced again) and lev-aac.
Bundles of about 120 clips, words-<hash>.bin, go into the clone of the audio repo (../fluidez-audio-lev, served at
https://matt-mccrea.github.io/fluidez-audio-lev/); the map, FNV-1a of the line -> [bundle, offset, length], into tools/lev/src/phone-audio.json.
Then run node tools/lev/build-phone.js and node tools/ar/bump-cache.js, and push the new bundles of the audio repo."""
import asyncio, hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPO = os.environ.get('LEV_AUDIO_REPO', os.path.join(os.path.dirname(ROOT), 'fluidez-audio-lev'))
CL = os.path.join(ROOT, 'tools/desk/vendor/lev'); AAC = CL + '-aac'
MAP = os.path.join(ROOT, 'tools/lev/src/phone-audio.json')
VOICES = ('ar-JO-SanaNeural', 'ar-JO-TaimNeural'); PITCH, RATE = '+0Hz', '-10%'   # build-audio.py BASE
PER = 120
def fnv(x):
    h = 0x811c9dc5
    for b in x.encode('utf-8'): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return '%08x' % h
def voice(x): return VOICES[int(hashlib.sha1(x.encode('utf-8')).hexdigest()[:8], 16) % 2]
def clip(l):   # build-audio.py clip() for a lev line with its say, at the base pitch and pace
    k = l['x'] + '|say|' + l['say'] + '|' + voice(l['x']) + '|10'
    return os.path.join(CL, hashlib.sha1(k.encode()).hexdigest()[:16] + '.mp3')
def small(f): return os.path.join(AAC, os.path.basename(f)[:-4] + '.aac')
def good(f, n=1000): return os.path.exists(f) and os.path.getsize(f) > n
async def one(l, sem, st):
    f = clip(l)
    if good(f): return
    async with sem:
        for a in range(6):
            try:
                await asyncio.wait_for(edge_tts.Communicate(l['say'], voice(l['x']), rate=RATE, pitch=PITCH).save(f), 40)
                if good(f):
                    st['n'] += 1
                    if st['n'] % 200 == 0: print(st['n'], flush=True)
                    return
            except Exception: pass
            await asyncio.sleep(1 + a)
        st['fail'].append(l['x'])
def enc(f):
    s = small(f)
    if good(s, 300): return
    w = s[:-4] + '.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', w], check=False)
    subprocess.run(['afconvert', '-f', 'adts', '-d', 'aac', '-b', '20000', w, s], check=False)
    if os.path.exists(w): os.remove(w)
async def main():
    os.makedirs(CL, exist_ok=True); os.makedirs(AAC, exist_ok=True)
    lines = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools/lev/build-phone.js'), '--missing']))
    cached = sum(good(clip(l)) for l in lines)
    print('lines', len(lines), 'cached', cached, 'new', len(lines) - cached, flush=True)
    if '--plan' in sys.argv: return
    if not os.path.isdir(REPO): sys.exit('no clone of the audio repo at ' + REPO)
    sem, st = asyncio.Semaphore(4), {'n': 0, 'fail': []}
    await asyncio.gather(*(one(l, sem, st) for l in lines))
    with ThreadPoolExecutor(4) as ex: list(ex.map(enc, [clip(l) for l in lines if good(clip(l))]))
    files, clips, total, blob, n = [], {}, 0, bytearray(), 0
    def flush():
        nonlocal blob, total
        if not blob: return
        name = 'words-' + hashlib.sha1(bytes(blob)).hexdigest()[:8] + '.bin'
        p = os.path.join(REPO, name)
        if not os.path.exists(p): open(p, 'wb').write(blob)
        files.append(name); total += len(blob); blob = bytearray()
    for l in lines:
        f = clip(l)
        if not good(f): continue
        f = small(f) if good(small(f), 300) else f
        b = open(f, 'rb').read(); clips[fnv(l['x'])] = [len(files), len(blob), len(b)]; blob += b; n += 1
        if n % PER == 0: flush()
    flush()
    for f in os.listdir(REPO):   # only this script's own bundles that no longer serve
        if f.startswith('words-') and f.endswith('.bin') and f not in files: os.remove(os.path.join(REPO, f))
    with open(MAP, 'w', encoding='utf-8') as fh: json.dump({'about': 'The Ṭalāqa phone clips of the Ammani lines no desk piece has: FNV-1a of the line -> [bundle, offset, length]. '
               'Made by tools/lev/build-word-audio.py; the bundles are in the fluidez-audio-lev repo.', 'files': files, 'clips': clips},
              fh, ensure_ascii=False, separators=(',', ':'))
    print('clips', n, 'bundles', len(files), 'MB', round(total / 1e6, 1), 'new', st['n'], 'failed', len(st['fail']), st['fail'][:5])
asyncio.run(main())

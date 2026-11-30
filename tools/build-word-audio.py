#!/usr/bin/env python3
"""Voices for the words and phrases in Juegos (es), Líofa (ga), Vlot (nl) and Couramment (fr), from
Microsoft's neural voices (edge-tts), made at build time and shipped as mp3 (same voices as
tools/build-convo-audio.py). A clip for every phrase and every A1 and A2 word, nouns with the
article as the learner sees it. Clips are made once into tools/<lang>/vendor/word-clips/ (a rerun
only makes new ones), then packed 60 to a bundle, <app>/audio/w-<hash>.bin.
  nice tools/ar/vendor/venv/bin/python tools/build-word-audio.py es|ga|nl|fr [--limit N]
Writes the bundles and <data>/word-audio.js ("<text>": "audio/x.bin#off,len"). The key is the text as
shown, without a bracketed gender note (shared/voice.js strips it the same way).
--limit N makes and packs only the first N texts (a proof run; it keeps existing bundles)."""
import asyncio, hashlib, json, os, re, subprocess, sys
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LANG = sys.argv[1] if len(sys.argv) > 1 else ''
LIMIT = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0
CFG = {
    'es': dict(app='juegos', data='data', glob='ES_WORD_AUDIO', name='Juegos',
               f='es-CO-SalomeNeural', m='es-CO-GonzaloNeural', voices='es-CO (Colombia)'),
    'ga': dict(app='gaeilge', data='gaeilge/data', glob='GA_WORD_AUDIO', name='Líofa',
               f='ga-IE-OrlaNeural', m='ga-IE-ColmNeural', voices='ga-IE'),
    'nl': dict(app='nederlands', data='nederlands/data', glob='NL_WORD_AUDIO', name='Vlot',
               f='nl-NL-FennaNeural', m='nl-NL-MaartenNeural', voices='nl-NL'),
    'fr': dict(app='francais', data='francais/data', glob='FR_WORD_AUDIO', name='Couramment',
               f='fr-FR-DeniseNeural', m='fr-FR-HenriNeural', voices='fr-FR'),
}.get(LANG)
if not CFG:
    print('usage: build-word-audio.py es|ga|nl|fr [--limit N]'); sys.exit(2)
AUD = os.path.join(HERE, LANG, 'vendor', 'word-clips')
PACK = os.path.join(ROOT, CFG['app'], 'audio')
OUT = os.path.join(ROOT, CFG['data'], 'word-audio.js')
PER = 60

# node reads the app's own data files, so the nouns carry the article the app shows
NODE = r'''
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=process.argv[1],L=process.argv[2];
const sb={window:{},console};sb.window=sb;vm.createContext(sb);
const load=f=>vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),sb,{filename:f});
const band=b=>/^A[12]$/.test(b||'A1');
let out=[];
if(L==='es'){load('data/word-rank.js');load('data/phrases.js');
  const W=sb.WORD_RANK;
  [].concat(W.words,W.verbs).forEach(w=>{if(w&&w.es&&band(w.c))out.push(w.es)});
  (sb.PHRASES||[]).forEach(p=>{if(p&&p.es)out.push(p.es)});}
if(L==='ga'){load('gaeilge/data/words.js');load('gaeilge/data/phrases.js');
  sb.GA_WORDS.forEach(w=>{if(w.ga&&band(w.b))out.push(w.ga)});sb.GA_PHRASES.forEach(p=>{if(p.ga)out.push(p.ga)});}
if(L==='nl'){load('nederlands/data/words.js');load('nederlands/data/phrases.js');
  sb.NL_WORDS.forEach(w=>{if(!w.nl||!band(w.b))return;const a=w.g==='de'?'de':w.g==='het'?'het':w.g==='dh'?'de/het':null;out.push(a?a+' '+w.nl:w.nl)});
  sb.NL_PHRASES.forEach(p=>{if(p.nl)out.push(p.nl)});}
if(L==='fr'){load('francais/data/words.js');load('francais/data/phrases.js');
  const H=/^(hache|hamac|hamburger|hanche|handicap|hangar|haricot|harpe|hasard|haut|hérisson|héros|hêtre|hibou|hockey|homard|honte|huit|hurler|hublot|hall|halte|harceler|haïr|hanter|hasch|hennir)/;
  sb.FR_WORDS.forEach(w=>{if(!w.fr||!band(w.b))return;const fr=String(w.fr).trim();let art=null;
    if(w.g==='m'||w.g==='f'||w.g==='mf'){const v=/^[aeiouyàâäéèêëîïôöùûüœ]/i.test(fr)||(/^h/i.test(fr)&&!H.test(fr.toLowerCase()));
      art=w.g==='mf'?(v?"l'":'le/la'):v?"l'":w.g==='m'?'le':'la';}
    out.push(art?(art.slice(-1)==="'"?art+fr:art+' '+fr):fr)});
  sb.FR_PHRASES.forEach(p=>{if(p.fr)out.push(p.fr)});}
process.stdout.write(JSON.stringify(out));
'''

def key_of(t):
    return re.sub(r'\s*\([^)]*\)\s*$', '', str(t)).strip()

def spoken(k):
    return re.sub(r'\s*/\s*', ', ', k)

def voice_for(k):
    return CFG['f'] if int(hashlib.sha1(k.encode('utf-8')).hexdigest()[:2], 16) % 2 == 0 else CFG['m']

def clip_name(text, voice):
    return hashlib.sha1((text + '|' + voice).encode('utf-8')).hexdigest()[:12] + '.mp3'

def other(v):
    return CFG['m'] if v == CFG['f'] else CFG['f']

async def one(text, voice, sem, fails):
    """The text's own voice first; some neural voices refuse a few texts, so then the other one."""
    if ok(os.path.join(AUD, clip_name(text, voice))) or ok(os.path.join(AUD, clip_name(text, other(voice)))): return
    async with sem:
        for v in (voice, other(voice)):
            fn = os.path.join(AUD, clip_name(text, v))
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(text, v, rate='-8%').save(fn)
                    if os.path.getsize(fn) > 1000: return
                except Exception:
                    pass
                await asyncio.sleep(1 + attempt * 2)
        fails.append(text)

def ok(fn):
    return os.path.exists(fn) and os.path.getsize(fn) > 1000

async def main():
    os.makedirs(AUD, exist_ok=True)
    raw = json.loads(subprocess.check_output(['node', '-e', NODE, '--', ROOT, LANG]))
    keys, seen = [], set()
    for t in raw:
        k = key_of(t)
        if k and k not in seen:
            seen.add(k); keys.append(k)
    keys.sort()
    if LIMIT: keys = keys[:LIMIT]
    jobs = [(k, spoken(k), voice_for(k)) for k in keys]
    sem, fails = asyncio.Semaphore(4), []
    await asyncio.gather(*(one(t, v, sem, fails) for t, v in sorted({(j[1], j[2]) for j in jobs})))
    os.makedirs(PACK, exist_ok=True)
    m, keep = {}, set()
    jobs = [(k, t, next((x for x in (v, other(v)) if ok(os.path.join(AUD, clip_name(t, x)))), None)) for k, t, v in jobs]
    good = [j for j in jobs if j[2]]
    for n in range(0, len(good), PER):
        chunk, blob, refs = good[n:n + PER], bytearray(), []
        for key, t, v in chunk:
            data = open(os.path.join(AUD, clip_name(t, v)), 'rb').read()
            refs.append((key, len(blob), len(data)))
            blob += data
        name = 'w-' + hashlib.sha1(bytes(blob)).hexdigest()[:10] + '.bin'
        keep.add(name)
        fn = os.path.join(PACK, name)
        if not os.path.exists(fn): open(fn, 'wb').write(blob)
        for key, off, ln in refs: m[key] = 'audio/%s#%d,%d' % (name, off, ln)
    if not LIMIT:
        for f in os.listdir(PACK):
            if f.startswith('w-') and f not in keep: os.remove(os.path.join(PACK, f))
    js = ('/* %s word and phrase audio: generated by tools/build-word-audio.py. Voices: Microsoft neural TTS\n'
          ' * (%s). Do not edit. */\n'
          '(function (root) {\n  var A = %s;\n'
          '  if (typeof module !== "undefined" && module.exports) module.exports = A;\n  else root.%s = A;\n})(this);\n'
          ) % (CFG['name'], CFG['voices'], json.dumps(m, ensure_ascii=False, separators=(',', ':')), CFG['glob'])
    open(OUT, 'w', encoding='utf-8').write(js)
    print(len(jobs), 'texts,', len(m), 'clips,', len(fails), 'failed')
    if fails: print('failed:', ' | '.join(fails[:10]), file=sys.stderr)

if __name__ == '__main__':
    asyncio.run(main())

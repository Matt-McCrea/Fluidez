"""Read each piece's Commons file page metadata (licence as the file page shows it) and download a 900 px thumbnail into img/.
Usage: python3 -I fetch.py pieces.json meta.json imgdir"""
import json, sys, time, urllib.request, urllib.parse, os, re
UA = {'User-Agent': 'DeskThemeBuilder/1.0 (educational course art; python urllib)'}
P = json.load(open(sys.argv[1], encoding='utf8'))
meta = {}
def get(url):
    for i in range(4):
        try:
            import subprocess
            r = subprocess.run(['curl', '-sfL', '-m', '90', '-A', UA['User-Agent'], url], capture_output=True, check=True)
            return r.stdout
        except Exception as e:
            print('retry', url[:90], e); time.sleep(3 + 4 * i)
    raise RuntimeError('failed ' + url)
meta = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
for i in (range(0, len(P), 15) if not meta else []):
    chunk = P[i:i + 15]
    titles = '|'.join('File:' + p['file'] for p in chunk)
    q = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': titles, 'prop': 'imageinfo', 'iiprop': 'extmetadata|url|size|mime', 'iiurlwidth': 900, 'format': 'json'})
    d = json.loads(get(q))
    norm = {n['to']: n['from'] for n in d['query'].get('normalized', [])}
    for pg in d['query']['pages'].values():
        t = pg['title']; t0 = norm.get(t, t)
        p = next((x for x in chunk if 'File:' + x['file'] == t0 or 'File:' + x['file'].replace('_', ' ') == t), None)
        if p is None:
            print('unmatched', t); continue
        if 'imageinfo' not in pg:
            meta[p['n']] = {'missing': True}; print(p['n'], 'MISSING'); continue
        ii = pg['imageinfo'][0]; em = ii.get('extmetadata', {})
        g = lambda k: re.sub('<[^>]+>', '', (em.get(k) or {}).get('value', '')).strip()
        meta[p['n']] = {'license': g('LicenseShortName'), 'usage': g('UsageTerms'), 'artist': g('Artist')[:120], 'date': g('DateTimeOriginal')[:60],
                        'page': ii.get('descriptionurl'), 'thumb': ii.get('thumburl'), 'w': ii.get('width'), 'h': ii.get('height'), 'mime': ii.get('mime')}
        print(p['n'], p['title'], '|', meta[p['n']]['license'])
    time.sleep(1)
json.dump(meta, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
os.makedirs(sys.argv[3], exist_ok=True)
for n, m in meta.items():
    if m.get('missing') or not m.get('thumb'):
        continue
    f = os.path.join(sys.argv[3], '%02d.%s' % (int(n), 'png' if '.png' in m['thumb'].split('?')[0][-8:] else 'jpg'))
    if os.path.exists(f):
        continue
    try:
        open(f, 'wb').write(get(m['thumb'])); time.sleep(1.5)
    except Exception as e:
        print('SKIP', n, e)
print('done')

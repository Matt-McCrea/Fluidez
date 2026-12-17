"""Parse Part 2 of docs/greek/research-theme.md into pieces.json (num, title, caption, sources, file, licence as the research states)."""
import re, json, sys
md = open('/Users/Matthew/Fluidez/docs/greek/research-theme.md', encoding='utf8').read()
part = md.split('## Part 2.')[1].split('**Wanted but')[0]
out = []
for blk in re.split(r'\n(?=\d+\. \*\*)', part):
    m = re.match(r'(\d+)\. \*\*(.+?)\*\*', blk)
    if not m:
        continue
    cap = re.search(r'Caption: (.+?)\s*\n', blk).group(1).strip()
    src = re.findall(r'<(https?://[^>]+)>', re.search(r'Fact source: (.+?)\n', blk).group(1))
    im = re.search(r'Image: \[(.+?)\]\((https://commons\.wikimedia\.org/wiki/File:[^)]+(?:\)[^)\s]*)*)\)', blk)
    lic = re.search(r'licence on the file page: \*\*(.+?)\*\*', blk)
    out.append({'n': int(m.group(1)), 'title': m.group(2), 'caption': cap, 'src': src,
                'file': im.group(1) if im else None, 'fileurl': im.group(2) if im else None, 'lic_research': lic.group(1) if lic else None})
json.dump(out, open(sys.argv[1], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(out), sum(1 for o in out if o['file']))

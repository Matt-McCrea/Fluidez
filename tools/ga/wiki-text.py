# Plain sentences from the Irish Wikipedia dump, for attestation counts only (CC BY-SA, not published).
import bz2,re,sys,os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'vendor/corpora/')
out=open(d+'wiki.txt','w');n=0;buf=[];on=False
def clean(t):
    t=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>|<[^>]+>',' ',t,flags=re.S)
    for _ in range(4): t=re.sub(r'\{[^{}]*\}',' ',t)
    t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]',r'\1',t);t=re.sub(r"'''?|\[https?[^\]]*\]",'',t);t=t.replace('&quot;','"').replace('&amp;','&').replace('&nbsp;',' ')
    return t
for line in bz2.open(d+'wiki/gawiki.xml.bz2','rt',encoding='utf8'):
    if '<text' in line: on=True; line=line.split('>',1)[1] if '>' in line else ''; buf=[]
    if on:
        buf.append(line.replace('&lt;','<').replace('&gt;','>'))
        if '</text>' in line:
            on=False; t=clean(''.join(buf).replace('</text>',''))
            for p in t.split('\n'):
                if p[:1] in '|!*#=:{}[' or len(p)<30: continue
                for s in re.split(r'(?<=[.!?])\s+',p):
                    s=s.strip()
                    if 15<len(s)<300 and re.search(r'\b(agus|an|na|ag|is|tá|bhí|ar)\b',s): out.write(s+'\n'); n+=1
print(n)

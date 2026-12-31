"""Rebuild the offline Weng index from a Europe PMC export and local JATS files."""
import collections, glob, html, json, os, re, sys
from pathlib import Path
from lxml import etree as e
root = Path(__file__).resolve().parents[1]
os.chdir(sys.argv[1])
parents = {p['id']:p for p in json.load((root/'src/weng-case.json').open())['records']}
notes={}
for line in (root/'cases/branch-notes.txt').read_text().splitlines():
    i,j,state,note=line.split(' ',3)
    notes[i,j]=(state,note)
med=json.load(open('all.json'))
spans=dict(zip('41430691 40462147 40180907 35929518 35192363 33854371 36384673 42920539 42433948 38404691 37703870 42730016 40445831 41315810 38847897 40481573'.split(),
               '25–28 20–25 17–21 27–31 15–20 35–37 10–15 36–39 31–34 12–15 18–20 23–25 47–49 65–67 75–78 49–95'.split()))
spans['36741256']='31–39'
def text(x):
    return ' '.join(''.join(x.itertext()).split())
def screen(i,j,row):
    file=Path('docs')/(i+'.xml')
    if i=='35567709' and j=='31480221':
        state,note=notes.pop((i,j))
        row.update(state=state,note=note,ref='CR99',method='Indexed PMC prose and Springer reference list')
        return
    if not file.exists(): return
    d=e.parse(str(file),e.XMLParser(resolve_entities=False,no_network=True))
    assert d.findtext('.//article-id[@pub-id-type="pmid"]')==i
    matches=[]
    for v in d.xpath('//ref-list/ref[not(ancestor::sub-article)]'):
        pm=v.findtext('.//pub-id[@pub-id-type="pmid"]') or ''
        doi=(v.findtext('.//pub-id[@pub-id-type="doi"]') or '').lower()
        base=parents[j]['doi'].lower()
        if pm==j or doi==base:
            assert (not pm or pm==j) and doi in ('',base,base+'/full')
            matches.append(v)
        elif i=='39051512' and j=='35355709' and 'Drug Discovery of DKK1 Inhibitors' in text(v) and '847387' in text(v):
            matches.append(v)
    assert len(matches)==1,(i,j)
    v=matches[0]
    key=v.get('id')
    markers=d.xpath('//xref[@rid=$k]',k=key)
    row.update(ref=key,markers=len(markers))
    if not markers:
        span=spans[i]
        a,b=map(int,span.split('–'))
        assert a<int(re.search(r'\d+',text(v))[0])<b
        assert any(re.search(r'(?<!\d)'+str(a)+r'\s*[-–—−]\s*'+str(b)+r'(?!\d)',text(p)) for p in d.xpath('//body//p|//body//tr'))
        row.update(span=span,state='range')
    else:
        row.update(state='screen')
        places=markers[0].xpath('ancestor::*[@id][1]')
        if places:row['anchor']=places[0].get('id')
    if (i,j) in notes:
        row['state'],row['note']=notes.pop((i,j))
    elif re.search(r'LINC[- ]?[O0]?[1Il][1Il]33',' '.join(text(x) for x in d.xpath('//body|//floats-group')),re.I):
        raise ValueError(('New RNA mention needs review',i,j))
rows=[]
for j,p in parents.items():
    if not p['lost']:continue
    data=json.load(open(j+'.cites'))
    assert data['request']['id']==j and len(data['citationList']['citation'])==data['hitCount']
    for item in data['citationList']['citation']:
        i=item['id']
        meta=med.get(i,item)
        assert item['source'] in ('MED','PPR')
        row=dict(id=i,parent=j,title=re.sub('<[^>]*>','',html.unescape(meta.get('title',''))),year=meta.get('pubYear',''),doi=meta.get('doi',''),pmc=meta.get('pmcid',''),state='preprint' if i.startswith('PPR') else 'missing')
        if i in med:screen(i,j,row)
        rows.append(row)
assert not notes and len(rows)==len(set((x['id'],x['parent'])for x in rows))==426
print(collections.Counter(r['state'] for r in rows))
(root/'cases/branches.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n')

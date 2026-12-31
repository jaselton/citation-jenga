"""Audit the local correction citation snapshot and JATS markers without fetching full texts."""
from pathlib import Path
from lxml import etree as e
import json,sys,collections
base=Path(sys.argv[1])
rows=json.loads((Path(__file__).resolve().parents[1]/'cases/corrections.json').read_text())
for notice,original in [('27479033','25446900'),('31825850','28494868')]:
    notices=json.loads((base/(notice+'.cites')).read_text())
    assert notices['request']['id']==notice
    subset={x['id'] for x in notices['citationList']['citation']if x['source']=='MED'}
    assert subset=={x['id'] for x in rows if x['parent']==notice}
    paired=set()
    for path in base.glob(original+'-*.json'):
        data=json.loads(path.read_text())
        assert data['request']['id']==original
        paired.update(x['id']for x in data['citationList']['citation'])
    assert len(paired)==data['hitCount']
    assert paired&subset=={x['id']for x in rows if x['parent']==notice and x['paired']}
for r in rows:
    if not r['refs']:continue
    d=e.parse(str(base/'docs'/(r['id']+'.xml')),e.XMLParser(resolve_entities=False,no_network=True))
    assert d.findtext('.//article-id[@pub-id-type="pmid"]')==r['id']
    for ref in r['refs']:
        v,=d.xpath('//ref[@id=$key]',key=ref['ref'])
        assert v.findtext('.//pub-id[@pub-id-type="pmid"]')==ref['pm']
        assert (v.findtext('.//pub-id[@pub-id-type="doi"]')or'').lower()==ref['doi']
        assert len(d.xpath('//xref[@rid=$key]',key=ref['ref']))==ref['count']
        if not ref['count']:
            assert any(ref['label'] in ' '.join(''.join(p.itertext()).split()).replace('-','–') for p in d.xpath('//body//p')),r
print(len(rows),'MED papers,',sum(bool(r['refs'])for r in rows),'XML,',sum(r['paired'] for r in rows),'also in original citation lists')

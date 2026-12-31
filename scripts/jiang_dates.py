"""Reconcile a directory of Europe PMC core batches, four PMC XMLs and Crossref records."""
import glob,json,sys,hashlib
from pathlib import Path
import xml.etree.ElementTree as ET
from datetime import date
base=Path(__file__).resolve().parents[1]
files,details=map(Path,sys.argv[1:3])
records={x['id']:x for f in files.glob('abs*.json') for x in json.load(f.open())['resultList']['result'] if x['source']=='MED'}
papers=json.loads((base/'src/data.json').read_text())['jiang']
assert len(papers)==175 and set(records)=={x['id'] for x in papers}
def online(file,doi):
    m=json.load(file.open())['message']
    assert m['DOI'].lower()==doi
    return date(*m['published-online']['date-parts'][0]).isoformat()
notice=online(details/'s41375-024-02443-z.json','10.1038/s41375-024-02443-z')
assert notice=='2024-10-22'
output={}
for x in papers:
    k=x['id'];r=records[k]
    assert r['id']==k and (not x.get('doi') or not r.get('doi') or x['doi'].lower()==r['doi'].lower())
    first=r['firstPublicationDate']
    record=dict(first=first,source='Europe PMC first publication')
    if r.get('electronicPublicationDate')==first:record['source']='Europe PMC electronic'
    if k=='39887821':
        record.update(first=online(details/(k+'.json'),r['doi']),source='Crossref online',issue=first[:7])
    if r.get('pmcid') and first>notice:
        data=(details/(k+'.xml')).read_bytes()
        doc=ET.fromstring(data)
        assert doc.findtext('.//article-id[@pub-id-type="pmid"]')==k
        history=doc.find('.//article-meta/history')
        for event in ['received','accepted']:
            node=history.find(f'date[@date-type="{event}"]')
            record[event]=date(*(int(node.findtext(f)) for f in ('year','month','day'))).isoformat()
        pmc=r['pmcid']
        ref=next(n for n in doc.iter('ref') if '10.1038/leu.2015.240' in ''.join(n.itertext()).lower())
        assert doc.findall('.//body//xref[@rid="'+ref.get('id')+'"]')
        record.update(xml=f'https://pmc-oa-opendata.s3.amazonaws.com/{pmc}.1/{pmc}.1.xml',
                      sha256=hashlib.sha256(data).hexdigest(),reference=ref.get('id'))
        record['bodyRetractionTerm']='retract' in ''.join(doc.find('body').itertext()).lower()
    output[k]=record
assert sum(x['first']>notice for x in output.values())==6
print(json.dumps({'notice':notice,'records':output},indent=2))

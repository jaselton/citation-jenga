"""Check all 20 printed DOIs against JATS, the publishing deposit and saved lookup responses."""
from pathlib import Path
import json,html,re,sys,subprocess
from lxml import etree as e
xml,pdf,deposit,cache=map(Path,sys.argv[1:])
article=e.parse(str(xml),e.XMLParser(resolve_entities=False,no_network=True))
def compact(s):return re.sub(r'\s+','',s).lower()
def plain(s):return ' '.join(re.sub('<[^>]*>','',html.unescape(s)).split())
def column(x):
    return subprocess.check_output(['pdftotext','-f','12','-l','12','-x',str(x),'-y','0','-W','298','-H','841','-layout',str(pdf),'-']).decode()
refs=json.load(deposit.open())['message']['reference']
printed=compact(column(0)+column(298))
out=[]
for v in article.xpath('//ref-list/ref'):
    key=v.get('id')
    identifier=v.findtext('.//pub-id[@pub-id-type="doi"]').lower()
    row=next(x for x in refs if x['key']==key)
    assert row['DOI'].lower()==identifier
    assert printed.count(identifier)==(2 if key in ('B13','B14')else 1),key
    title=v.findtext('.//article-title') or v.find('.//person-group').tail.strip('. ')
    dest=''
    try:record=json.load((cache/(key+'.json')).open())['message']
    except (KeyError,json.JSONDecodeError):
        handle=json.load((cache/(key+'.handle')).open())
        assert handle['responseCode']==100 and handle['handle'].lower()==identifier
    else:
        assert record['DOI'].lower()==identifier
        dest=plain(record['title'][0])
    pm=v.findtext('.//pub-id[@pub-id-type="pmid"]') or ''
    info={}
    if pm:
        a=json.load((cache/(key+'.med')).open())['resultList']['result']
        assert len(a)==1 and a[0]['id']==pm
        info=dict(medTitle=plain(a[0]['title']),medDOI=a[0]['doi'])
    out.append(dict(label='Ref '+key[1:],title=title,doi=identifier,id=pm,destination=dest,
                    audit='no record' if not dest else 'different topic' if key in ('B11','B15','B16','B18') else 'related topic',**info))
assert len(out)==20
print([(r['label'],r['id'],r.get('medDOI'))for r in out if r['id'] and r['medDOI'].lower()!=r['doi']])
(Path(__file__).resolve().parents[1]/'cases/tare.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')

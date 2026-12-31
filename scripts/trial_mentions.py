"""Search public Europe PMC records for one or two trial identifiers.
Optionally reuse a local cache. Only derived locations are exported.
"""
import argparse,hashlib,json,re,time,urllib.parse,urllib.request,urllib.error
from pathlib import Path
from datetime import datetime,timezone
from lxml import etree as E
S3='https://pmc-oa-opendata.s3.amazonaws.com/'
API='https://www.ebi.ac.uk/europepmc/webservices/rest/search'
def fetch(url,limit=18000000):
    time.sleep(.45)
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'CitationJenga/2 research-integrity'}),timeout=35)as f:
        raw=f.read(limit+1)
    if len(raw)>limit:raise ValueError('Response too large')
    return raw

def search(nct,folder):
    path=folder/(nct+'-mentions.json')
    q='"'+nct+'"'
    if not path.exists():
        raw=fetch(API+'?'+urllib.parse.urlencode({'query':q,'resultType':'core','pageSize':200,'format':'json'}))
        data=json.loads(raw)
        if data['hitCount']>200:raise ValueError('More than 200 hits. No partial result exported.')
        path.write_bytes(raw)
    data=json.loads(path.read_bytes())
    rows=data['resultList']['result']
    if data['request']['queryString']!=q or len(rows)!=data['hitCount']or len(set((x['source'],x['id'])for x in rows))!=len(rows):
        raise ValueError('Incomplete or mismatched search. Check cached query.')
    return rows

def xml(raw):
    return E.fromstring(raw,E.XMLParser(resolve_entities=False,load_dtd=False,no_network=True))
def archive(pmc):
    if not re.fullmatch(r'PMC\d+',pmc):raise ValueError('Unexpected PMC identifier')
    doc=xml(fetch(S3+'?list-type=2&prefix='+pmc+'.'))
    if doc.findtext('{*}IsTruncated')=='true':raise ValueError('Incomplete archive listing')
    keys=[x.text for x in doc.findall('.//{*}Key')]
    numbers=[int(m[1]) for key in keys if (m:=re.fullmatch(pmc+r'\.(\d+)/'+pmc+r'\.\1\.xml',key))]
    if not numbers:return None
    prefix=pmc+'.'+str(max(numbers))
    return fetch(S3+prefix+'/'+prefix+'.xml')

def extract(raw,record,nct):
    tree=xml(raw)
    d=tree if tree.tag=='article'else tree.find('article')
    if d is None:raise ValueError('Missing article')
    ids=d.xpath('./front/article-meta/article-id/text()')
    if record['id']not in ids or record['pmcid']not in ids:raise ValueError('Article identity mismatch')
    found=[]
    def save(el,kind):
        sec=el.xpath('ancestor::sec[1]/title')
        label=el.xpath('ancestor::table-wrap[1]/label')
        section=' '.join(''.join((label or sec)[0].itertext()).split())[:125] if label or sec else ''
        owner=el.xpath('ancestor-or-self::*[@id][1]')
        anchor=owner[0].get('id')if owner else ''
        hit=dict(kind=kind,section=section,anchor=anchor)
        if hit not in found:found.append(hit)
    token=re.compile(r'(?<![0-9])'+nct+r'(?![0-9])',re.I)
    for el in d.xpath('.//p[not(ancestor::td)] | .//tr | .//ref'):
        if el.xpath('ancestor::sub-article|ancestor::response'):continue
        if el.tag!='ref' and el.xpath('ancestor::ref-list'):continue
        content=' '.join(el.itertext())+' '+' '.join(el.xpath('.//@*[local-name()="href"]'))
        if not token.search(content):continue
        if el.tag=='ref':
            save(el,'Reference')
            if el.get('id'):
                for node in d.xpath('.//body//xref[@rid=$id]',id=el.get('id')):
                    save(node,'Cited registry reference')
        elif el.tag=='tr':save(el,'Detached table'if el.xpath('ancestor::floats-group')else 'Table')
        elif el.xpath('ancestor::abstract'):save(el,'Abstract')
        elif el.xpath('ancestor::caption'):save(el,'Caption')
        else:save(el,'Text')
    return found

def run(ids,folder,offline=False):
    if not 1<=len(ids)<=2 or len(set(ids))!=len(ids)or not all(re.fullmatch('NCT[0-9]{8}',n)for n in ids):raise ValueError('Use one or two distinct NCT IDs')
    folder.mkdir(parents=True,exist_ok=True)
    docs={};paths=[]
    for n in ids:
        if offline and not (folder/(n+'-mentions.json')).exists():raise ValueError('Search result absent from cache')
        for p in search(n,folder):
            key=p['source']+'/'+p['id']
            if not re.fullmatch(r'[A-Z]+/(?:PMC|PPR)?\d+',key):raise ValueError('Unexpected article ID')
            item=docs.setdefault(key,dict(title=p.get('title',''),doi=p.get('doi',''),pmc=p.get('pmcid',''),year=p.get('pubYear','')))
            found=[];issue=''
            if item['pmc']:
                file=folder/(p['id']+'.xml')
                try:
                    if not file.exists() and not offline:
                        raw=archive(item['pmc'])
                        if raw:file.write_bytes(raw)
                    if file.exists():
                        raw=file.read_bytes()
                        found=extract(raw,p,n)
                        item['sha256']=hashlib.sha256(raw).hexdigest()
                    else:issue='No public XML in this lookup'
                except (ValueError,E.XMLSyntaxError,urllib.error.URLError,TimeoutError) as e:issue=type(e).__name__
            if not found and re.search(n+r'(?!\d)',p.get('abstractText',''),re.I):
                found=[dict(kind='Indexed abstract',section='',anchor='')]
            paths.append(dict(nct=n,key=key,locations=found,issue=issue or (''if found else 'No exact marker located')))
    return dict(compiled=datetime.now(timezone.utc).date().isoformat(),queries=ids,docs=docs,paths=paths)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('ids',nargs='+')
    p.add_argument('--cache',required=True,type=Path)
    p.add_argument('--offline',action='store_true')
    a=p.parse_args()
    print(json.dumps(run(a.ids,a.cache,a.offline),ensure_ascii=False,indent=1))

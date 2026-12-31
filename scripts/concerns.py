"""Download 2026 MED expression-of-concern links via Europe PMC, or use a local cache."""
import argparse,collections,gzip,json,sys,time,urllib.parse,urllib.request
from pathlib import Path

QUERY='SRC:MED AND PUB_TYPE:"Expression of Concern" AND FIRST_PDATE:[2026-01-01 TO 2026-12-31]'
ENDPOINT='https://www.ebi.ac.uk/europepmc/webservices/rest/search'
ROOT=Path(__file__).resolve().parents[1]

def get(folder,key,query,cursor='*',online=False):
    p=folder/key
    if not p.is_file():
        if not online:raise ValueError('Missing cached response '+key)
        url=ENDPOINT+'?'+urllib.parse.urlencode(dict(query=query,format='json',resultType='core',pageSize=1000,cursorMark=cursor))
        for trial in range(3):
            try:
                req=urllib.request.Request(url,headers={'Accept-Encoding':'gzip'})
                with urllib.request.urlopen(req,timeout=100) as r:
                    data=r.read()
                    if r.headers.get('Content-Encoding')=='gzip':data=gzip.decompress(data)
                doc=json.loads(data)
                if 'resultList' not in doc:raise ValueError('No result list')
                p.write_bytes(data)
                print(key,doc['hitCount'],file=sys.stderr,flush=True)
                time.sleep(.4)
                break
            except (OSError,ValueError) as e:
                if trial==2:raise
                print(str(e),file=sys.stderr)
                time.sleep(3*(trial+1))
    doc=json.loads(p.read_bytes())
    if doc['request']['queryString']!=query:raise ValueError('Cache query mismatch')
    return doc

def links(r,kind,compact=True):
    return {c['id'] for c in r.get('commentCorrectionList',{}).get('commentCorrection',[])
        if c.get('source')=='MED' and (c.get('type')=='Expression of concern '+kind or compact and c.get('type')=='ExpressionOfConcern'+kind.title()) and c.get('id','').isdigit()}

def load(folder,online):
    folder.mkdir(parents=True,exist_ok=True)
    cursor='*'
    notes={}
    for i in range(30):
        page=get(folder,'year'+(str(i) if i else ''),QUERY,cursor,online)
        for r in page['resultList']['result']:
            if r['source']!='MED' or r['id'] in notes:raise ValueError('Unexpected notice')
            notes[r['id']]=r
        if len(notes)==page['hitCount']:break
        cursor=page['nextCursorMark']
    if len(notes)!=page['hitCount']:raise ValueError('Incomplete notice set')
    targets=sorted(set().union(*(links(n,'for',False)for n in notes.values())))
    print(len(notes),'notices',len(targets),'targets',file=sys.stderr,flush=True)
    papers={}
    for i in range(0,len(targets),60):
        group=targets[i:i+60]
        q='SRC:MED AND ('+' OR '.join('EXT_ID:'+v for v in group)+')'
        page=get(folder,'targets'+str(i),q,online=online)
        for r in page['resultList']['result']:
            if r['source']!='MED' or r['id']not in group:raise ValueError('Unexpected target')
            papers[r['id']]=r
    extra=sorted(set().union(*(links(n,'for')for n in notes.values()))-set(targets))
    if extra:
        q='SRC:MED AND ('+' OR '.join('EXT_ID:'+v for v in extra)+')'
        for r in get(folder,'compact',q,online=online)['resultList']['result']:
            if r['source']!='MED' or r['id'] not in extra:raise ValueError('Unexpected target')
            papers[r['id']]=r
    return notes,papers

def related(record,kind):
    return {r['id']for r in record.get('commentCorrectionList',{}).get('commentCorrection',[])
            if r.get('type')==kind and r.get('source')=='MED'and r.get('id','').isdigit()}

def follow(folder,papers,online):
    ids=sorted(set().union(*(related(p,'Retraction in')for p in papers.values())))
    q='SRC:MED AND ('+' OR '.join('EXT_ID:'+i for i in ids)+')'
    return {p['id']:p for p in get(folder,'retractions',q,online=online)['resultList']['result'] if p['source']=='MED'}

def make(folder,online):
    notes,papers=load(folder,online)
    retractions=follow(folder,papers,online)
    registry=json.load(gzip.open(ROOT/'cases'/'notice-index.gz'))
    existing={(r[1],r[3],r[5]):r[0] for r in registry['rows']}
    pairs=[]
    held=[]
    counts=collections.Counter()
    def add(p,n,kind):
        i,k=p['id'],n['id']
        row=existing.get((kind,i,k))
        if row:counts[kind]+=1
        pairs.append(['EPMC/'+k+'/'+i,kind,n.get('firstPublicationDate',''),i,p.get('doi','').lower(),k,n.get('doi','').lower(),row or ''])
    linked=set()
    for k,n in sorted(notes.items()):
        ids=links(n,'for')
        if not ids:held.append([k,'','No MED paper link'])
        for i in sorted(ids):
            p=papers.get(i)
            if not p or k not in links(p,'in'):
                reason='Reverse link says correction' if p and k in related(p,'Erratum in') else 'No matching reverse link'
                held.append([k,i,reason])
            elif i in notes or 'Expression of Concern' in p['pubTypeList']['pubType']:
                held.append([k,i,'Points to another notice'])
            else:
                add(p,n,'Expression of concern')
                linked.add(i)
    unresolved=[]
    for i in sorted(linked):
        for k in sorted(related(papers[i],'Retraction in')):
            n=retractions.get(k)
            if n and i in related(n,'Retraction of'):add(papers[i],n,'Retraction')
            else:unresolved.append([k,i])
    return dict(query=QUERY,registry=registry['sha256'],notices=len(notes),targets=len(papers),
                papers=len(linked),prior=counts,held=held,unresolved=unresolved,rows=pairs)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path)
    parser.add_argument('--online',action='store_true',help='Fetch absent public records from Europe PMC')
    args=parser.parse_args()
    print(json.dumps(make(args.cache,args.online),separators=(',',':')))

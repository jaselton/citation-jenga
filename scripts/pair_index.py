"""Build the offline PMID to DOI table from Europe PMC MED lite response files."""
from pathlib import Path
import json,sys,re,urllib.parse,urllib.request,time
def index(cache):
    result={}
    for f in sorted(cache.glob('*.json')):
        d=json.loads(f.read_text())
        records=d['resultList']['result']
        if len(records)!=d['hitCount']:raise ValueError('Partial batch')
        for row in records:
            key=row['id']
            if row['source']!='MED' or not re.fullmatch('[1-9][0-9]{0,8}',key) or key in result:raise ValueError('Wrong source, invalid or duplicate PMID')
            result[key]=(row.get('doi') or '').strip().lower()
    if not result:raise ValueError('No records')
    return dict(sorted(result.items()))
def refresh(keys,cache):
    cache.mkdir(exist_ok=False)
    for i in range(0,len(keys),100):
        batch=keys[i:i+100]
        q='SRC:MED AND ('+' OR '.join('EXT_ID:'+k for k in batch)+')'
        url='https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urllib.parse.urlencode(dict(query=q,resultType='lite',format='json',pageSize=101))
        time.sleep(1)
        with urllib.request.urlopen(url,timeout=45) as f: data=json.load(f)
        if set(batch)!={r['id'] for r in data['resultList']['result']}:raise ValueError('PMID set changed')
        (cache/(str(i)+'.json')).write_text(json.dumps(data))
if __name__=='__main__':
    cache=Path(sys.argv[1])
    if '--refresh' in sys.argv:
        refresh(list(json.loads((Path(__file__).resolve().parents[1]/'cases/pair-index.json').read_text())),cache)
    print(json.dumps(index(cache),indent=1))

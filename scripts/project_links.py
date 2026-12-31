"""Look up public PMIDs with the NIH RePORTER v2 API. Never reads credentials."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import time
import urllib.request

BASE='https://api.reporter.nih.gov/v2/'
ROOT=Path(__file__).resolve().parents[1]

def query(endpoint,criteria,request=None,fields=None):
    offset,total=0,None
    rows=[]
    while True:
        payload=dict(criteria=criteria,limit=250,offset=offset)
        if endpoint=='projects':
            payload['include_fields']=fields or ['ApplId','CoreProjectNum','ProjectNum','FiscalYear','ProjectStartDate','ProjectEndDate','BudgetStart','BudgetEnd','ProjectTitle']
        if request:
            response=request(endpoint,payload)
        else:
            time.sleep(1.1)
            req=urllib.request.Request(BASE+endpoint+'/search',data=json.dumps(payload).encode(),
                headers={'Content-Type':'application/json','User-Agent':'CitationJenga/2 research-integrity'})
            with urllib.request.urlopen(req,timeout=60) as r:
                response=json.load(r)
        meta=response['meta']
        if meta['offset']!=offset or (total is not None and total!=meta['total']):
            raise ValueError('Changed search window. Discard partial result.')
        total=meta['total']
        page=response['results']
        rows.extend(page)
        offset+=len(page)
        if offset==total:return rows
        if not page or offset>total or offset>14000:
            raise ValueError('Incomplete result. Use smaller sets of identifiers.')

def batches(values):
    for i in range(0,len(values),50):yield values[i:i+50]

def lookup(pmids,request=None):
    ids=sorted(set(pmids))
    if not ids or len(ids)>500 or any(not re.fullmatch(r'[1-9]\d{0,8}',str(i)) for i in ids):
        raise ValueError('Supply between 1 and 500 unique PubMed IDs.')
    links={str(k):[] for k in ids}
    pairs=set()
    for batch in batches(ids):
        for pair in query('publications',{'pmids':batch},request):
            if pair['pmid'] not in batch or type(pair.get('applid'))!=int or pair['applid']<1 or not pair.get('coreproject'):
                raise ValueError('Unexpected publication link')
            pairs.add((pair['pmid'],pair['coreproject'],pair['applid']))
    projects={}
    for batch in batches(sorted({a for _,_,a in pairs})):
        for row in query('projects',{'appl_ids':batch},request):
            key=row['appl_id']
            if key not in batch or str(key) in projects:
                raise ValueError('Ambiguous application')
            projects[str(key)]={k:(v[:10] if isinstance(v,str) and k in ('budget_start','budget_end','project_start_date','project_end_date') else v)
                for k,v in row.items() if k in ('core_project_num','project_num','project_start_date','project_end_date','budget_start','budget_end','fiscal_year','project_title')}
    for pmid,core,app in sorted(pairs):
        item=projects.get(str(app))
        if item and item.get('core_project_num')!=core:
            raise ValueError('Core project mismatch for '+str(app))
        links[str(pmid)].append(dict(core=core,application=app))
    return dict(source=BASE+'publications/search',checked=datetime.now(timezone.utc).date().isoformat(),links=links,projects=projects)

def examples():
    data=json.loads((ROOT/'src/data.json').read_text())
    audits=json.loads((ROOT/'src/audit.json').read_text())
    return [26338273,36345522]+[int(x['id']) for x in data['jiang']+data['trials']+audits]

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pmids',type=int,nargs='*')
    parser.add_argument('--examples',action='store_true',help='Include Jiang, its 175 direct citations, the trial example and image cases.')
    args=parser.parse_args()
    print(json.dumps(lookup(args.pmids+(examples() if args.examples else [])),indent=2,sort_keys=True))

"""Retrieve public RePORTER project rows without quietly adding parent and child amounts."""
from project_links import query
import argparse,json,re
from datetime import datetime,timezone
FIELDS=['ApplId','SubprojectId','FiscalYear','ProjectNum','CoreProjectNum','AwardAmount']
def load(core,start,end,request=None):
    match=re.fullmatch(r'([A-Z][A-Z0-9]{2})([A-Z]{2})([0-9]{6})',core)
    if not match or not 1985<=start<=end<=2100 or end-start>=20:raise ValueError('Specify a core number and 1–20 fiscal years.')
    criteria={'project_num_split':dict(zip(['activity_code','ic_code','serial_num'],match.groups())),'fiscal_years':list(range(start,end+1))}
    rows=query('projects',criteria,request,fields=FIELDS)
    ids=set()
    for row in rows:
        if row.get('core_project_num')!=core or row.get('fiscal_year')not in criteria['fiscal_years']:raise ValueError('Unexpected project record')
        if row['appl_id']in ids:raise ValueError('Duplicate application identifier')
        ids.add(row['appl_id'])
    return {'source':'https://api.reporter.nih.gov/v2/projects/search','checked':datetime.now(timezone.utc).date().isoformat(),'criteria':criteria,'meta':{'total':len(rows),'offset':0},'results':sorted(rows,key=lambda x:(x['fiscal_year'],x['appl_id']))}
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('core')
    p.add_argument('first',type=int)
    p.add_argument('last',type=int)
    a=p.parse_args()
    print(json.dumps(load(a.core,a.first,a.last),indent=2))

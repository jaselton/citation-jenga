import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from project_links import lookup

def fake(api,payload):
    if api=='publications':
        rows=[{'pmid':k,'applid':j,'coreproject':'A'} for j,k in [(11,1),(11,1),(11,2)]]
    else:
        rows=[{'appl_id':11,'core_project_num':'A','award_amount':500}]
    i=payload['offset']
    return dict(meta=dict(offset=i,total=len(rows)),results=rows[i:i+1])
result=lookup([1,2,3],fake)
assert result['links']=={'1':[{'application':11,'core':'A'}],'2':[{'application':11,'core':'A'}],'3':[]}
assert 'award_amount' not in result['projects']['11']
for f in [lambda api,p:{'meta':{'offset':0,'total':1},'results':[]},fake]:
    try:lookup([4],f)
    except ValueError:continue
    raise AssertionError('accepted missing data or unexpected PMID')
print('Project pagination, duplicate and mismatch tests passed')

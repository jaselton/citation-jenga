"""Recheck the SCORE point estimates from the registered OSF analyst package.
Requires rdata, pandas. Does not execute bundled R code or extract files.
"""
import hashlib,io,json,sys,zipfile
from pathlib import Path
from collections import Counter
import rdata
source=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(source).hexdigest()=='be3fcd7da8ac4d32bee0dfb330f0a50ce744996c378af41c0a45b81622ac29fd'
with zipfile.ZipFile(io.BytesIO(source)) as z:
    data=rdata.read_rda(io.BytesIO(z.read('analyst data.RData')))
r=data['repro_outcomes']
s=r[(r.is_covid==False)&(r.repro_version_of_record==True)&(r.repro_outcome_overall!='none')].copy()
assert len(s)==s.claim_id.nunique()==551
p=data['pr_outcomes']
p=p[p.covid==False].merge(data['paper_metadata'][['paper_id','COS_pub_category']],on='paper_id',validate='1:1')
t=data['rr_internal_tracking']
source_ids=set(t[(t.field!='covid')&t.type.str.contains('Source Data Reproduction',na=False)].paper_id)-set(p[p.OA_data_shared!='no'].paper_id)
assert len(source_ids)==38 and source_ids<=set(p.paper_id)
assert len(p)==600 and set(s.paper_id)<=set(p.paper_id)
profiles=[]
for i,row in p.iterrows():
    code=row.OA_data_shared if row.paper_id not in source_ids else 'reconstructed'
    counts=Counter(s[s.paper_id==row.paper_id].repro_outcome_overall)
    assert set(counts)<={'precise','push button','approximate','not','not attemptable'}
    profiles.append((row.COS_pub_category,code,counts['precise']+counts['push button'],counts['approximate'],counts['not'],counts['not attemptable']))
totals=Counter(profiles)
assert sum(x[1]!='no' for x in profiles)==182
measured=[x for x in profiles if sum(x[2:])]
assert len(measured)==143
print(Counter(x[1] for x in measured))
tracker=data['paper_status_tracking']
shared=set(p[p.OA_data_shared!='no'].paper_id)
rr=set(tracker[tracker.RR==True].paper_id)
broader=(rr&set(t[t.all_types.str.contains('Source Data Reproduction',na=False)].paper_id))-shared
table_ids=(rr&set(t[t.type.str.contains('Source Data Reproduction',na=False)].paper_id))|shared
assert table_ids==source_ids|shared
evaluated=set(s.paper_id)
print('type mix',Counter(tuple(sorted(set(s[s.paper_id==pid].repro_type))) for pid in evaluated-table_ids))
assert (len(evaluated&table_ids),len(evaluated-table_ids),len(table_ids-evaluated),len(broader))==(132,11,50,47)
print('before exclusion',len(set(r[(r.is_covid==False)&(r.repro_version_of_record==True)].paper_id)))
for ids in [source_ids,broader]:
    print('source',len(ids),'combined',len(ids|shared),'assessed outside',len(evaluated-(ids|shared)),'inside',len(evaluated&(ids|shared)),'outside frame',len(ids-set(p.paper_id)))
print('diff',len(broader-source_ids),len(source_ids-broader))
for n,target in [(3,53.6),(4,73.5)]:
    fractions=[sum(x[2:n])/sum(x[2:]) for x in measured]
    assert round(100*sum(fractions)/len(measured),1)==target
    print(n,sum(fractions),len(fractions),sum(v==1 for v in fractions),sum(v>0 for v in fractions))
print(Counter(x[1] for x in profiles))
out=[[*x,k] for x,k in sorted(totals.items())]
(Path(__file__).resolve().parents[1]/'cases/score.json').write_text(json.dumps(out,ensure_ascii=False)+'\n')

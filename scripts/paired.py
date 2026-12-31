"""Compare the registered SCORE files, with an explicit distinction between exact and related IDs."""
from pathlib import Path
from collections import Counter
import io,json,zipfile,hashlib,sys
import rdata,pandas as pd
def read(path,sha):
    b=Path(path).read_bytes()
    assert hashlib.sha256(b).hexdigest()==sha
    return rdata.read_rda(io.BytesIO(zipfile.ZipFile(io.BytesIO(b)).read('analyst data.RData')))
b=read(sys.argv[1],'be3fcd7da8ac4d32bee0dfb330f0a50ce744996c378af41c0a45b81622ac29fd')
a=read(sys.argv[2],'80a221f0deb78f49668c23e08b23b5f089f47d56f68feec0ecb405a55a437af2')
x=b['repro_outcomes']
x=x[(x.repro_version_of_record==True)&(x.is_covid==False)&(x.repro_outcome_overall!='none')].copy()
y=a['repli_outcomes']
y=y[(y.repli_version_of_record==True)&(y.is_covid==False)].copy()
assert (len(y),y.paper_id.nunique(),sum(y.repli_score_criteria_met))==(274,164,151)
assert abs(y.groupby('paper_id').repli_score_criteria_met.mean().mean()-.49266598915989157)<1e-10
ids=sorted(set(x.paper_id)&set(y.paper_id))
m=a['paper_metadata'].set_index('paper_id').loc[ids]
for k in ['DOI','title']:
    assert (m[k]==b['paper_metadata'].set_index('paper_id').loc[ids][k]).all()
aa=a['orig_outcomes'].set_index('claim_id')
bb=b['orig_outcomes'].set_index('claim_id')
common=x.merge(y,on=['claim_id','paper_id'],validate='one_to_one')
assert len(ids)==60 and len(common)==81 and common.paper_id.nunique()==46
for k in aa.columns:
    u,v=aa.loc[common.claim_id,k],bb.loc[common.claim_id,k]
    if not u.equals(v):
        assert u.isna().equals(v.isna()) and (u-v).abs().max()<1e-12,k
ep=b['extracted_claims']
keys=set(ep[ep.single_trace_equivalent==True].unique_claim_id)-{'0a3Z_mqy444','a2Yx_3lxxq3','a2Yx_single-trace'}
for df in [x,y]:
    df['tag']=df.claim_id.where(~df.claim_id.isin(keys),df.paper_id+'_single-trace')
allpairs=x.merge(y,on='paper_id')
candidate=allpairs[allpairs.tag_x==allpairs.tag_y]
extra=candidate[candidate.claim_id_x!=candidate.claim_id_y]
print('candidate, extra',len(candidate),len(extra))
out=[]
for pid in ids:
    g=common[common.paper_id==pid]
    pairs=extra[extra.paper_id==pid]
    alerts=[]
    for _,row in pairs.iterrows():
        i,j=row.claim_id_x,row.claim_id_y
        def reported(frame,key):
            if key not in frame.index or pd.isna(frame.loc[key].orig_p_value):return None
            return [dict(exact='=',**{'less-than':'<'})[frame.loc[key].orig_p_value_type],float(frame.loc[key].orig_p_value)]
        left,right=reported(bb,i),reported(aa,j)
        if left is None or right is None:flag='unavailable'
        elif left==right:flag='same'
        elif left[0]=='<' and right[0]=='=' and right[1]<left[1]:flag='compatible'
        else:raise ValueError('Check changed reporting convention',i,j)
        alerts.append([i,j,flag,left,right])
    out.append(dict(id=pid,doi=m.loc[pid].DOI,title=m.loc[pid].title,
                    a=int(sum(x.paper_id==pid)),b=int(sum(y.paper_id==pid)),related=alerts,
                    exact=[[r.claim_id,r.repro_outcome_overall,bool(r.repli_score_criteria_met),r.repli_type] for _,r in g.iterrows()]))
print('extra p flags',Counter(z[2] for g in out for z in g['related']))
print('potential joins',sum(v['a']*v['b'] for v in out))
print('matched method',Counter((r[1],r[2],r[3])for g in out for r in g['exact']))
(Path(__file__).resolve().parents[1]/'cases/paired.json').write_text(json.dumps(out,indent=1,ensure_ascii=False)+'\n')

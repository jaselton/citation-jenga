"""Rebuild the four-figure path ledger from public metadata and a local PMC corpus.
Pass a directory with pmc.json (the four source MED records), via.json
(citing PMID -> list of source PMIDs), all.json (PMID -> MED lite record),
flagged.json and notices.json (MED core responses), docs/<PMID>.xml (optional).
No article text is written. Requires Playwright Python with Chrome.
"""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
base=Path(sys.argv[1])
repo=Path(__file__).resolve().parents[1]
def load(name):return json.loads((base/(name+'.json')).read_text())
def records(name):return {r['id']:r for r in load(name)['resultList']['result']}
via=load('via')
rows=load('all')
targets=records('pmc')
flagged=records('flagged')
notices=records('notices')
def references(row,kind):
 return {c['id'] for c in row['commentCorrectionList']['commentCorrection'] if c['type']==kind and c['source']=='MED'}
def path(id,key,result):
 edge={'source':key}
 if isinstance(result,str):
  for prefix,status in [('No XML','unavailable'),('Conflicting identifiers','conflict'),('Reference listed','listed')]:
   if result.startswith(prefix):return dict(edge,status=status)
  raise ValueError((id,key,result))
 locators=[]
 for passage in result:
  label,method,kind,_=passage.split(' · ',3)
  assert method=='identifier' and label.startswith('Ref. ')
  locators.append([label[5:],kind])
 return dict(edge,status='range' if all(k=='inferred range' for _,k in locators) else 'linked',markers=locators)
assert set(via)==set(rows)
assert set(flagged)=={i for i,r in rows.items()if 'retracted publication'in r.get('pubType','').lower()}
output=[]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page()
 t.add_script_tag(content=(repo/'src/references.js').read_text().replace('export function','function'))
 for id,refs in sorted(via.items()):
  x=rows[id]
  assert id==x['id'] and x['source']=='MED' and len(set(refs))==len(refs)
  pmc=x.get('pmcid','')
  f=base/'docs'/(id+'.xml')
  results=['No XML']*len(refs)
  if f.is_file():
   results=t.evaluate("""([xml,refs,who])=>{const doc=new DOMParser().parseFromString(xml,'application/xml');return refs.map(s=>{try{return findContexts(doc,s,who)}catch(e){return e.message}})}""",[f.read_text(),[{k:targets[key][k] for k in ('id','title','doi')} for key in refs],dict(id=id,pmc=pmc,doi=x.get('doi',''))])
  item=dict(id=id,year=x.get('pubYear'),title=x['title'],pmc=pmc,edges=[path(id,k,r)for k,r in zip(refs,results)])
  if id in flagged:
   n,=references(flagged[id],'Retraction in')
   assert id in references(notices[n],'Retraction of')
   item['notice']=n
  output.append(item)
 b.close()
print(json.dumps(output,indent=1,ensure_ascii=False))

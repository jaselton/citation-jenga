"""Chrome offline checks. Optional input directory additionally checks three original publisher files."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,subprocess
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width in [360,1260]:
  t=b.new_page(viewport={'width':width,'height':850});t.set_default_timeout(4000)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
  t.goto((root/'lab.html').as_uri()+'#scaling')
  assert '27 / 38' in t.inner_text('#alignment')
  t.select_option('#marker','MMP3')
  assert '29 / 38' in t.inner_text('#alignment')
  t.click('#auditRows summary')
  for mode,n in [('open',7),('flip',5),('all',48)]:
   t.select_option('#auditMode',mode)
   assert t.locator('#pLedger article').count()==n
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  with t.expect_download() as dl:t.click('#scaleSave')
  assert len(json.load(open(dl.value.path()))['panels'])==24
  t.fill('#first','1\n2\n3\n4');t.fill('#second','2\n4\n6\n7')
  t.click('#compare')
  assert '3 of 4' in t.inner_text('#factor')
  t.click('#empty');assert not t.inner_text('#factor')
  t.click('#tryGroups');assert '0.121556' in t.inner_text('#contrastOut')
  t.select_option('#groupB','0');assert 'different' in t.inner_text('#contrastOut')
  t.click('#clearGroups');assert not t.inner_text('#contrastOut')
  assert not requests and not errors,(requests,errors)
  t.close()
 b.close()
print('Offline scaling, group calculations, export and responsive checks passed')
if len(sys.argv)<2:sys.exit(0)
sys.path.insert(0,'scripts')
from reproduce_scaling import read,grid,group
(control,table,main,extra),files=read(Path(sys.argv[1]))
a=json.load(open('cases/scaling.json'))
gs=[]
for p in a['panels']:
 s=grid(table[p['sheet']])
 c=next(c for c in range(2,17,2) if s[1,c]==p['label'])
 gs.append([v.tolist()for v in group(s,c)])
code="""import {contrasts,scaleMatches} from './src/scaling.js';import fs from 'node:fs'
const g=JSON.parse(fs.readFileSync(0))
console.log(JSON.stringify({c:g.map(g=>[contrasts(g,0,2),contrasts(g,2,3),contrasts([g[0],g[2],g[3]],0,1),contrasts([g[0],g[2],g[3]],1,2)]),s:g.slice(0,8).map((x,i)=>scaleMatches(x.slice(0,4).flat(),g[i+8].flat()))}))"""
results=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],input=json.dumps(gs).encode()))
for p,r in zip(a['scaled'],results['s']):assert p['positions']==r['positions']
for name,k in [('full',0),('shown',2)]:
 assert max(abs(p[name][i]-r[i+k]['full'])for p,r in zip(a['panels'],results['c'])for i in [0,1])<1e-7
for name in ['pooled','welch']:assert max(abs(p[name]-r[1][name])for p,r in zip(a['panels'],results['c']))<1e-7
print('All 8 ratio patterns, 96 Tukey and 48 two-group comparisons agree with SciPy archive')

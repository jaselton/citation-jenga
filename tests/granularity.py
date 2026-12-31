from pathlib import Path
import json,sys,statistics
from playwright.sync_api import sync_playwright
rows=json.loads(Path('cases/counts.json').read_text())
if len(sys.argv)>1:
 from openpyxl import load_workbook
 raw=list(load_workbook(sys.argv[1],data_only=True)['Fruit set'].values)[1:]
 for label,n,m,sd in rows:
  kind,site,color=label.split(' · ')
  v=[r[2 if kind=='Fruit'else 3] for r in raw if (site=='both sites'or site in r[0])and(color=='both colors'or color==r[1])]
  assert all(isinstance(x,int)for x in v)
  assert (len(v),format(statistics.mean(v),'.2f'),format(statistics.stdev(v),'.2f'))==(n,m,sd)
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':320,'height':844})
 t.set_default_timeout(6000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('lab.html').resolve().as_uri()+'#counts')
 assert 'No whole total' in t.inner_text('#gResult')
 t.fill('#gK','5')
 assert t.is_hidden('#gSave')
 t.click('#gRun');assert '731' in t.inner_text('#gResult')
 t.click('#gExamples summary')
 for i in range(12):
  t.select_option('#gExample',str(i))
  t.click('#gUse')
  assert 'Passed' in t.inner_text('#gResult')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if i==5:
   assert '1424' in t.inner_text('#gResult')
   with t.expect_download()as dl:t.click('#gSave')
   assert json.loads(dl.value.path().read_text())['source']['page']==7
 t.click('#gReset')
 t.fill('#gMean','0.125')
 t.fill('#gN','8')
 t.click('#gRun')
 assert 'Passed' in t.inner_text('#gResult')
 t.fill('#gMean','0.12');t.click('#gRun')
 assert 'boundary' in t.inner_text('#gResult')
 t.click('#gInspect')
 assert 'SD fails' in t.inner_text('#gResult')
 t.fill('#gSD','0.25')
 t.click('#gRun')
 assert '2 × 9 plus 28 × 10' in t.inner_text('#gResult')
 assert 'INSPECT' not in t.inner_text('#gResult')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.select_option('#gBinary',index=0)
 assert t.is_hidden('#gBounds') and t.is_hidden('#gSave')
 assert not errors,errors
 b.close()
 print('Twelve worked examples, multiple items, rounding boundary, export and mobile passed')

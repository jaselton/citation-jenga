"""Check Holm with exhaustive closed tests, BH with SciPy and both endpoints in Chrome."""
import itertools,random,json,subprocess
from pathlib import Path
from scipy.stats import false_discovery_control
from playwright.sync_api import sync_playwright
random.seed(27)
sets=[[round(random.random(),4)for _ in range(size)] for size in range(1,10)for _ in range(10)]
actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {adjust} from './src/family.js';import fs from 'node:fs';console.log(JSON.stringify(JSON.parse(fs.readFileSync(0)).map(adjust)))"""],input=json.dumps(sets).encode()))
for row,res in zip(sets,actual):
 bh=false_discovery_control(row)
 closed=[0.]*len(row)
 for k in range(1,len(row)+1):
  for group in itertools.combinations(range(len(row)),k):
   p=min(1,k*min(row[i]for i in group))
   for i in group:closed[i]=max(closed[i],p)
 for i,v in enumerate(res):
  assert abs(v['bh']-bh[i])<1e-12 and abs(v['holm']-closed[i])<1e-12 and abs(v['bonferroni']-min(1,row[i]*len(row)))<1e-12
print('450 results checked against closed tests, Bonferroni and SciPy BH')
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':850});t.set_default_timeout(4500)
 t.goto(Path('lab.html').resolve().as_uri()+'#family')
 assert '53 tests' in t.inner_text('#familyOut')
 t.select_option('#familyMode','Plasma')
 assert '0.1705' in t.inner_text('#familyOut')
 t.select_option('#familyMode','CSF');t.select_option('#adjust','raw')
 assert '1 touch' in t.inner_text('#familyOut')
 t.select_option('#familyMode','own')
 t.fill('#pList','<img>\t0.005\n0.045\nNA\n>0.85')
 t.click('#familyRun')
 assert '3 tests' in t.inner_text('#familyOut')
 assert t.locator('#familyOut img').count()==0 and t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 with t.expect_download()as dl:t.click('#familySave')
 assert json.load(open(dl.value.path()))['results'][0]['label']=='<img>'
 t.fill('#pList','-1.5');assert t.is_hidden('#familySave')
 t.click('#familyRun');assert 'decimal' in t.inner_text('#familyOut')
 b.close()
 print('Offline example, mixed bounds, labels, export, reset and mobile passed')

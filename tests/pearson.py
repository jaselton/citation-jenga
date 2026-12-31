from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess
import numpy as np
from scipy.stats import t as student
s=subprocess.check_output(['node','--input-type=module','-e',"""import {pearsonP}from './src/pearson.js'
const a=[];for(let n of [3,4,7,9,32,51,101,1000,10000])for(let k=0;k<200;k++){
const r=k/200;a.push([n,r,pearsonP(r,n)])}
console.log(JSON.stringify(a))"""])
n,r,p=np.array(json.loads(s)).T
truth=2*student.sf(r*np.sqrt((n-2)/(1-r**2)),n-2)
delta=np.max(abs(truth-p));print(len(p),'comparisons',delta)
assert delta<2e-7
with sync_playwright()as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':350,'height':810})
 t.set_default_timeout(7000)
 t.goto(Path('batch.html').resolve().as_uri())
 t.locator('summary').filter(has_text='actually say').click()
 t.click('#readNotices')
 t.locator('#results').filter(has_text='disputes').wait_for()
 assert t.locator('#results article').count()==5
 with t.expect_popup() as opened:t.locator('#results a[href="./lab.html#pearson"]').click()
 t=opened.value; t.set_default_timeout(6500)
 t.wait_for_selector('#pResult h3')
 assert 'disagree' in t.inner_text('#pResult')
 t.click('#pAlt')
 assert 'can agree' in t.inner_text('#pResult')
 t.click('#pFirst')
 with t.expect_download()as d:t.click('#saveCorrelation')
 assert json.loads(d.value.path().read_text())['first']==32
 t.fill('#pValue','1.3');assert t.is_disabled('#saveCorrelation')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 b.close()

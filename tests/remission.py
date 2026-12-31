"""Independently minimize restricted negative log likelihood, then check the browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from scipy.optimize import minimize_scalar
from scipy.special import expit
import numpy as np
import subprocess,sys,json
rows=json.loads(Path('cases/angeletti.json').read_text())
values=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {reports as a,pool} from './src/remission.js'
const out=[]
for(const c of [.25,.5,1])for(const j of [2,3])for(let k=-1;k<a.length;k++)out.push(pool(a.filter((_,i)=>i!==k),j,c))
console.log(JSON.stringify(out))
"""]))
for c in (.25,.5,1):
 for j in (2,3):
  for k in range(-1,16):
   arr=np.array([[row[1],row[j]] for i,row in enumerate(rows) if i!=k])
   n,x=arr.T
   z=c*((x==0)|(x==n))
   y=np.log(x+z)-np.log(n-x+z)
   v=1/(x+z)+1/(n-x+z)
   def loss(t):
    w=1/(t+v)
    return np.log(t+v).sum()+np.log(w.sum())+np.sum(w*(y-np.average(y,weights=w))**2)
   t=minimize_scalar(loss,method='bounded',bounds=(0,20),options={'xatol':1e-13}).x
   if loss(0)<=loss(t):t=0
   w=1/(v+t)
   x=expit(np.average(y,weights=w)+np.array([0,-1,1])*1.95996398454/np.sqrt(w.sum()))
   result=values.pop(0)
   assert np.allclose(x,[result[key]for key in ['estimate','lower','upper']],rtol=0,atol=2e-7)
assert not values
print('102 independent REML comparisons passed')
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1180,'height':900})
 t.set_default_timeout(6000)
 t.goto(Path('remission.html').resolve().as_uri())
 t.wait_for_selector('#list button')
 assert '57.2%' in t.text_content('#numbers')
 t.click('#pull')
 assert '15 reports' in t.text_content('#numbers')
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/remission.jpg',quality=90)
 t.click('#single')
 assert '11 reports' in t.text_content('#numbers')
 t.click('#series')
 assert '7 reports' in t.text_content('#numbers')
 t.click('#reset')
 t.select_option('#correction','1')
 assert '74.2%' in t.text_content('#numbers')
 t.click('#swap')
 with t.expect_download() as dl:t.click('#save')
 data=json.load(open(dl.value.path()))
 assert data['alternateComplete'] and data['complete']['events']==43 and data['any']['n']==74
 t.click('#reset')
 assert '77.3%' in t.text_content('#numbers')
 for w in (320,360,410,810):
  t.set_viewport_size({'width':w,'height':820})
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 b.close()

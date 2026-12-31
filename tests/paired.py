import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from collections import Counter
groups=json.load(open('cases/paired.json'))
assert len(groups)==60 and sum(g['a']*g['b']for g in groups)==609
assert sum(len(g['exact'])for g in groups)==81
assert Counter(f for g in groups for i,j,f,*details in g['related'])=={'same':14,'compatible':7,'unavailable':3}
with sync_playwright()as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=1190,height=950))
 t.set_default_timeout(4000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('paired.html').resolve().as_uri())
 def counts():return list(map(int,t.locator('#map strong').all_inner_texts()))
 assert counts()==[16,15,31,19],counts()
 assert t.locator('#records button').count()==46
 t.screenshot(path='../paired.jpg')
 t.select_option('#threshold','approx')
 assert counts()==[24,22,23,12],counts()
 t.select_option('#source','new data')
 assert sum(counts())==20
 t.click('#related')
 assert t.locator('#records button').count()==24
 t.click('#records button:nth-child(5)')
 old=t.inner_text('#readout')
 t.click('#readout a:last-child')
 t.reload()
 assert t.inner_text('#readout')==old
 t.fill('#filter','yJwG')
 assert 'below the reported threshold' in t.inner_text('#readout')
 t.click('#readout div a')
 assert 'Values can agree' in t.inner_text('#stat-result')
 t.go_back()
 t.click('#all')
 t.select_option('#source','')
 t.fill('#filter','9OK1')
 assert '72 possible pairs' in t.inner_text('#readout')
 t.fill('#filter','xxxxxx')
 assert 'No records' in t.inner_text('#readout')
 for w in [320,380,768,990,1200]:
  t.set_viewport_size(dict(width=w,height=820))
  for j in range(4):
   t.locator('#map button').nth(j).click()
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,j)
 assert not errors,errors
 print('Exact matches, aliases, scoring rules, filters, fragment and widths passed')
